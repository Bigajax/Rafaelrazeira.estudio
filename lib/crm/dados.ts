import { cache } from "react";
import { pagamentosPorParcela, semAlocacao } from "@/lib/caixa/recebimentos";
import { conferir } from "@/lib/sistema/consultas";
import { avancouLead, valorContratado } from "@/lib/sistema/comercial";
import { lerTodos, tabelaAusente } from "@/lib/sistema/consultas";
import { diaLocal, mesLocal } from "@/lib/sistema/calendario";
import { chamadosEsperando } from "@/lib/suporte/dados";
import {
  recebimentoAnulado,
  devolucoesComLegado,
  type Devolucao,
} from "@/lib/sistema/indicadores";
/* ============================================================
   AS CONSULTAS

   Um arquivo por onde toda leitura passa. Nenhuma tela monta consulta
   própria, e a razão é o RLS: ele já filtra por dono em toda linha, então
   uma consulta escrita na tela parece inofensiva e é. O que ela não é é
   conferível: o dia em que o painel Hoje e o kanban discordarem sobre o que
   conta como "atrasado", o bug vai estar em duas telas e a correção em uma.

   Todas rodam no servidor, com a sessão do cookie.
   ============================================================ */

import { clienteServidor } from "./supabase";
import { ehPedidoNoAr, ehToqueDeBlack, ehToqueDePreco, ehVoltaDoPreco, esperaPorMim } from "./atendimento";
import {
  amostraNoLote,
  diaEmSP,
  diasEntre,
  hojeSP,
  inicioDaSemana,
  JANELA_HORIZONTE,
  ordenarColuna,
  procurouOEstudio,
  somarDias,
} from "./regras";
import {
  centavos,
  cobravel,
  deveAinda,
  mesDe,
  mesesAFrente,
  mesesDoAno,
  quitacaoDoContrato,
  quitado,
  situacaoDaParcela,
  somar,
} from "./financeiro";
import {
  ehAtivo,
  ESTAGIOS_ATIVOS,
  ESTAGIOS_NO_PIPELINE,
  type Contrato,
  type Interacao,
  type Lead,
  type LeadPainel,
  type Meta,
  type Metodo,
  type Parcela,
  type ParcelaPainel,
  type MapaDaLoja,
  type Recebimento,
  type Template,
} from "./tipos";

export const recebimentosDoCaixa = cache(async () => lerTodos<Recebimento>(await clienteServidor(), "crm_recebimentos"));

/* ============================================================
   O CARD ENXUTO (30/11/2026)

   O Rafael: "sinto que está muito pesado mexer". O `select("*")` dos cards
   trazia o `dossie` inteiro (a pesquisa: resumo, presença, dor, gancho,
   fontes), que era 52% de tudo o que o Hoje e o Quadro baixavam, e nenhuma
   das duas telas mostra isso: a pesquisa completa só aparece na ficha, que lê
   pelo `leadCompleto`. Aqui vão só os quatro campos que elas usam (o
   veredito do selo "quente", o status do lote de pesquisa, e a abertura e a
   mensagem que o "Mandar mensagem" oferece).

   **Coluna nova em `crm_leads` precisa entrar nesta lista**, senão ela chega
   vazia no Hoje e no Quadro sem erro nenhum. A ficha não depende dela.
   ============================================================ */
const CAMPOS_DO_CARD = [
  "id", "owner_id", "nome", "empresa", "instagram", "whatsapp", "email", "nicho", "cidade",
  "tipo_projeto", "ticket_estimado", "origem", "indicado_por", "estagio", "posicao",
  "proximo_passo", "proxima_acao_em", "ultimo_toque_em", "entrou_no_estagio_em",
  "motivo_perda", "valor_fechado", "fechado_em", "notas", "created_at", "updated_at",
  "campanha", "anuncio", "toques", "toques_entrada", "saidas_seguidas",
  "dossie_status:dossie->>status", "dossie_veredito:dossie->>veredito",
  "dossie_abertura:dossie->>abertura", "dossie_mensagem:dossie->>mensagem",
].join(",");
/* As Métricas (30/11/2026) leem a tabela, não a view: as mesmas colunas
   sem as da view, sem a pesquisa e sem as notas, que elas não usam. */
const CAMPOS_DO_LEAD_SEM_TEXTO = CAMPOS_DO_CARD.split(",")
  .filter((c) => !c.startsWith("dossie_") && !["notas", "toques", "toques_entrada", "saidas_seguidas"].includes(c))
  .join(",");
type CardDoBanco = Omit<LeadPainel, "dossie"> & {
  dossie_status: string | null;
  dossie_veredito: string | null;
  dossie_abertura: string | null;
  dossie_mensagem: string | null;
};
function comPesquisaCurta({ dossie_status, dossie_veredito, dossie_abertura, dossie_mensagem, ...l }: CardDoBanco): LeadPainel {
  const dossie = dossie_status
    ? ({
        status: dossie_status,
        ...(dossie_veredito ? { veredito: dossie_veredito } : {}),
        ...(dossie_abertura ? { abertura: dossie_abertura } : {}),
        ...(dossie_mensagem ? { mensagem: dossie_mensagem } : {}),
      } as NonNullable<LeadPainel["dossie"]>)
    : null;
  return { ...l, dossie } as LeadPainel;
}
const lerCards = async (supabase: Awaited<ReturnType<typeof clienteServidor>>, filtros?: Record<string, string | string[]>) =>
  (await lerTodos<CardDoBanco>(supabase, "crm_leads_painel", CAMPOS_DO_CARD, undefined, filtros)).map(comPesquisaCurta);

const ATIVOS = ESTAGIOS_ATIVOS as readonly string[];
const NO_PIPELINE = ESTAGIOS_NO_PIPELINE as readonly string[];

/* ============================================================
   A PROSPECÇÃO (14/12/2026): só o garimpo que está no funil, com o GANCHO
   do dossiê, que o card enxuto não traz. A tela /crm/prospeccao mostra o
   gancho na ficha, antes da mensagem; são umas 360 linhas, lidas só ali.
   As regras (quem entra na vez, os segmentos) moram em lib/crm/prospeccao.ts.
   ============================================================ */
export async function leadsDaProspeccao(banco?: Awaited<ReturnType<typeof clienteServidor>>): Promise<LeadPainel[]> {
  /* `banco` só existe para a conferência: a função de verdade com outra
     conexão, nunca a consulta copiada (lição da agenda, 30/11). */
  const supabase = banco ?? (await clienteServidor());
  const linhas = await lerTodos<CardDoBanco & { dossie_gancho: string | null; dossie_mapa: MapaDaLoja | null }>(
    supabase,
    "crm_leads_painel",
    `${CAMPOS_DO_CARD},dossie_gancho:dossie->>gancho,dossie_mapa:dossie->mapa`,
    undefined,
    { origem: "prospeccao", estagio: [...NO_PIPELINE] },
  );
  return linhas.map(({ dossie_gancho, dossie_mapa, ...card }) => {
    const lead = comPesquisaCurta(card);
    if (!lead.dossie) return lead;
    return { ...lead, dossie: { ...lead.dossie, ...(dossie_gancho ? { gancho: dossie_gancho } : {}), ...(dossie_mapa ? { mapa: dossie_mapa } : {}) } };
  });
}

/* ============================================================
   PAINEL HOJE — a fila de execução

   Uma consulta só, não três. Os leads ativos de um estúdio solo cabem
   folgadamente numa página, e trazer tudo de uma vez e separar em memória
   evita três idas ao banco que teriam que ser consistentes entre si.
   ============================================================ */
export async function painelHoje(banco?: Awaited<ReturnType<typeof clienteServidor>>) {
  /* `banco` só existe para a conferência, como em `leadsDaProspeccao` */
  const supabase = banco ?? (await clienteServidor());
  const hoje = hojeSP();
  const segunda = inicioDaSemana(hoje);

  /* AS LEITURAS EM PARALELO (30/11/2026). Até aqui eram em fila: os leads,
     depois as cobranças, depois as amostras, depois as interações, depois os
     fechados. O banco mora em us-west-2 e cada ida custava ~70 ms só de
     viagem; nenhuma destas depende da outra, então saem todas juntas. */
  const DIAS_DA_SERIE = 14;
  const diasDaSerie = Array.from({ length: DIAS_DA_SERIE }, (_, i) => somarDias(hoje, i - (DIAS_DA_SERIE - 1)));
  const desde = `${somarDias(hoje, -30)}T00:00:00-03:00`;

  const [
    { data: leads },
    { data: meta },
    { count: toquesSemana },
    cobrancasPorLead,
    { data: amostras },
    toques,
    { count: fechados30 },
    { data: ganhosDaSerie },
  ] =
    await Promise.all([
      // Paginação mantém novos contatos visíveis mesmo em bases com mais de mil leads.
      lerCards(supabase, { estagio: [...ATIVOS] }).then((data) => ({
        data: data.sort((a, b) => (a.proxima_acao_em ?? "9999").localeCompare(b.proxima_acao_em ?? "9999") || b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id)),
      })),
      conferir(
        supabase
          .from("crm_metas")
          .select("id, toques_semana")
          .limit(1)
          .maybeSingle<Meta>(),
      ),
      /* `head: true` traz só a contagem, sem uma linha sequer de payload: o
       número da faixa não precisa das interações, precisa de quantas são.
       O `+ 1` no fim do intervalo é o dia seguinte à meia-noite: interações
       são timestamp, e comparar com a data pura deixaria de fora tudo que
       aconteceu depois das 00h do domingo. */
      conferir(
        supabase
          .from("crm_interacoes")
          .select("id", { count: "exact", head: true })
          .eq("direcao", "saida")
          .gte("created_at", `${segunda}T00:00:00-03:00`)
          .lt("created_at", `${somarDias(segunda, 7)}T00:00:00-03:00`),
      ),
      /* a cobrança da vez (20/08), explicada logo abaixo */
      cobrancasAbertas(supabase, hoje),
      /* A amostra no ar de cada lead (09/10): o monte "Amostra no ar" do Hoje
         precisa saber quem tem vitrine pronta na Vercel. Mora na oficina, não
         no card, então vem numa consulta à parte, como a cobrança. */
      conferir(
        supabase
          .from("prod_lojas")
          .select("lead_id, previa_url")
          .not("previa_url", "is", null)
          .not("lead_id", "is", null)
          .returns<{ lead_id: string; previa_url: string }[]>(),
      ),
      /* Quem já viu o preço (01/11): o último toque de saída com um resumo de
         preço. Vem das saídas inteiras e não de um filtro no banco porque os
         títulos têm "$", "%" e ":", que o filtro `or` do PostgREST pede
         escapados; são poucas centenas de linhas. */
      lerTodos<{ lead_id: string; direcao: string; resumo: string | null; created_at: string }>(
        supabase, "crm_interacoes", "lead_id, direcao, resumo, created_at",
      ),
      /* O NÚMERO DE RESULTADO (01/11), lido mais abaixo */
      conferir(
        supabase.from("crm_leads").select("id", { count: "exact", head: true }).eq("estagio", "ganho").gte("fechado_em", desde.slice(0, 10)),
      ),
      supabase
        .from("crm_leads")
        .select("fechado_em")
        .eq("estagio", "ganho")
        .gte("fechado_em", diasDaSerie[0])
        .returns<{ fechado_em: string | null }[]>(),
    ]);

  /* ============================================================
     A COBRANÇA ENTRA NA FILA (20/08)

     Cobrar a ArraZou é uma conversa com a ArraZou, então a parcela não vira
     um segundo tipo de item de fila: ela viaja NO LEAD, e `Hoje.tsx`
     continua emendando os três grupos sem saber que alguma coisa mudou.

     A consulta é separada por um motivo que não é preguiça: um cliente que
     deve está em `ganho`, e `ganho` está FORA de `ESTAGIOS_ATIVOS`. A
     consulta lá em cima nunca o traria. O único cliente que já entregou e
     ainda não recebeu era justamente o invisível da fila.
     ============================================================ */
  const jaNaLista = new Set((leads ?? []).map((l) => l.id));
  const devedoresDeFora = [...cobrancasPorLead.keys()].filter(
    (id) => !jaNaLista.has(id),
  );

  const { data: ganhosQueDevem } = devedoresDeFora.length
    ? await conferir(
        supabase
          .from("crm_leads_painel")
          .select(CAMPOS_DO_CARD)
          .in("id", devedoresDeFora)
          .returns<CardDoBanco[]>(),
      ).then(({ data }) => ({ data: (data ?? []).map(comPesquisaCurta) }))
    : { data: [] as LeadPainel[] };

  const amostraPorLead = new Map(
    (amostras ?? []).map((a) => [a.lead_id, a.previa_url]),
  );

  const precoPorLead = new Map<string, string>();
  const blackPorLead = new Map<string, string>();
  /* A última ENTRADA de cada lead: se ela é o "pediu para colocar no ar",
     o lead fura a fila até alguém responder (01/11). */
  const ultimaEntrada = new Map<string, { resumo: string | null; created_at: string }>();
  for (const t of toques) {
    if (t.direcao === "entrada") {
      const antes = ultimaEntrada.get(t.lead_id);
      if (!antes || t.created_at > antes.created_at) ultimaEntrada.set(t.lead_id, t);
      continue;
    }
    if (ehToqueDeBlack(t.resumo)) {
      const antesBlack = blackPorLead.get(t.lead_id);
      if (!antesBlack || t.created_at > antesBlack) blackPorLead.set(t.lead_id, t.created_at);
    }
    /* A volta depois do preço não é preço de novo (10/11): se contasse, cada
       volta reiniciava o relógio da fila e ninguém chegava ao "encerrar". */
    if (!ehToqueDePreco(t.resumo) || ehVoltaDoPreco(t.resumo)) continue;
    const antes = precoPorLead.get(t.lead_id);
    if (!antes || t.created_at > antes) precoPorLead.set(t.lead_id, t.created_at);
  }
  /* As voltas DEPOIS do último preço (30/11/2026): a trilha tem três, e a
     fila precisa saber qual é a da vez. Segunda passada porque o último preço
     só se conhece depois da primeira. */
  const voltasPorLead = new Map<string, number>();
  for (const t of toques) {
    if (t.direcao !== "saida" || !ehVoltaDoPreco(t.resumo)) continue;
    const preco = precoPorLead.get(t.lead_id);
    if (preco && t.created_at > preco) voltasPorLead.set(t.lead_id, (voltasPorLead.get(t.lead_id) ?? 0) + 1);
  }

  /* O NÚMERO DE RESULTADO (01/11): nos últimos 30 dias, quantos viram o
     preço e quantos fecharam. É a pergunta que diz se o que mudou no preço
     está funcionando; os contadores das filas não respondem isso. */
  /* AS SÉRIES DO PLACAR (24/11/2026): os dois números de resultado ganham o
     desenho dos últimos 14 dias atrás deles. Só estes dois têm história por
     dia; "na fila" e "aguardando" são foto do momento e não ganham gráfico
     (um gráfico inventado ali seria enfeite mentindo).
     O preço conta pelo ÚLTIMO preço de cada loja, como o número de cima. */
  const emSP = (iso: string) => new Date(new Date(iso).getTime() - 3 * 3600000).toISOString().slice(0, 10);
  const contarPorDia = (datas: string[]) => {
    const porDia = new Map<string, number>();
    for (const d of datas) porDia.set(d, (porDia.get(d) ?? 0) + 1);
    return diasDaSerie.map((d) => porDia.get(d) ?? 0);
  };
  const resultado = {
    precos: [...precoPorLead.values()].filter((d) => d >= desde).length,
    fechados: fechados30 ?? 0,
    serie: {
      precos: contarPorDia([...precoPorLead.values()].map(emSP)),
      fechados: contarPorDia((ganhosDaSerie ?? []).flatMap((g) => (g.fechado_em ? [g.fechado_em.slice(0, 10)] : []))),
    },
  };

  const lista = [...(leads ?? []), ...(ganhosQueDevem ?? [])].map((l) => ({
    ...l,
    previa_url: amostraPorLead.get(l.id) ?? null,
    preco_em: precoPorLead.get(l.id) ?? null,
    black_em: blackPorLead.get(l.id) ?? null,
    voltas_do_preco: voltasPorLead.get(l.id) ?? 0,
    quer_no_ar: ehPedidoNoAr(ultimaEntrada.get(l.id)?.resumo) && l.saidas_seguidas === 0,
    ultima_entrada: ultimaEntrada.get(l.id)?.resumo ?? null,
    cobranca: cobrancasPorLead.get(l.id) ?? null,
  }));

  /* ---------- a data que põe na fila ----------
     A mais próxima entre as duas: o retorno marcado e a cobrança vencida.
     Nada de forjar `proxima_acao_em` no objeto com a data da parcela — um
     lead ganho não tem próximo passo agendado, e escrever um seria mentir
     justamente na coluna em que o resto do CRM confia. */
  const naFila = (l: (typeof lista)[number]) => {
    const cobranca = l.cobranca?.quando ?? null;
    if (!l.proxima_acao_em) return cobranca;
    if (!cobranca) return l.proxima_acao_em;
    return l.proxima_acao_em < cobranca ? l.proxima_acao_em : cobranca;
  };

  const atrasados = lista.filter((l) => {
    const d = naFila(l);
    return d !== null && d < hoje;
  });
  const paraHoje = lista.filter((l) => naFila(l) === hoje);
  /* Sem passo continua sendo só sobre o funil: um cliente ganho que não deve
     nada não está "sem próximo passo", ele terminou. */
  const semPasso = lista.filter(
    (l) => !l.proxima_acao_em && !l.cobranca && ehAtivo(l.estagio),
  );

  /* ---------- OS RISCADOS ----------
     Quem eu falei hoje E que já tem retorno marcado para depois de hoje.
     São as duas metades de "resolvido", e as duas são necessárias: um lead
     tocado hoje que continua sem data ainda está na fila (o modal de
     mensagem registra o toque sem marcar retorno), e riscar um nome que
     continua embaixo faria a tela dizer duas coisas sobre a mesma pessoa.

     Por que `ultimo_toque_em` e não `updated_at`: `updated_at` sobe a cada
     alteração, então corrigir a grafia de um nome carimbaria o lead como
     falado hoje. A pilha do dia é a prova do trabalho, e prova que conta a
     mais não é prova.

     Nenhuma consulta nova: sai de `lista`, que já veio inteira acima. */
  const riscados = lista
    .filter((l) => l.ultimo_toque_em && diaEmSP(l.ultimo_toque_em) === hoje)
    .filter((l) => l.proxima_acao_em && l.proxima_acao_em > hoje)
    .sort((a, b) =>
      (a.ultimo_toque_em as string).localeCompare(b.ultimo_toque_em as string),
    );

  /* ============================================================
     O HORIZONTE — o que a tela mostra quando não há nada para hoje

     A fila do dia é feita de três grupos, e um lead marcado para daqui a
     três dias não está em nenhum deles. Isso é a tela funcionando: ela
     responde "quem eu falo AGORA", e mostrar o que não é para hoje
     destruiria a pergunta.

     O efeito colateral é que uma fila zerada e um CRM vazio desenham
     exatamente a mesma tela, e quem olha não tem como saber se acabou o
     trabalho ou se a ferramenta quebrou. O horizonte responde só isso: os
     dias em que alguém volta a cobrar, sem nome e sem botão. Não dá para
     trabalhar adiantado a partir dele, que é a diferença entre um
     instrumento de status e uma segunda fila.

     Nenhuma consulta nova: sai de `lista`, que já veio inteira acima.
     ============================================================ */
  const porDia = new Map<string, number>();
  for (const l of lista) {
    if (!l.proxima_acao_em || l.proxima_acao_em <= hoje) continue;
    porDia.set(l.proxima_acao_em, (porDia.get(l.proxima_acao_em) ?? 0) + 1);
  }
  const futuros = [...porDia.entries()]
    .map(([data, n]) => ({ data, n }))
    .sort((a, b) => a.data.localeCompare(b.data));

  const limite = somarDias(hoje, JANELA_HORIZONTE);

  /* ---------- O QUENTE FURA A FILA ----------
     Dentro de cada grupo, quem a pesquisa marcou como quente vem antes:
     quente é prospect ideal identificado, e prospect ideal esfriando na
     posição 14 da fila é dinheiro parado. A ordem dos GRUPOS não muda
     aqui (quem emenda é `Hoje.tsx`, novos primeiro desde 24/08): o
     veredito só reordena dentro de cada um, e o sort estável preserva o critério
     antigo (mais atrasado, mais parado) como desempate entre iguais.
     Sem dossiê fica entre morno e frio: não sabemos, e o não-sei anda
     atrás de quem já foi conferido. */
  const FILA_VEREDITO: Record<string, number> = {
    quente: 0,
    morno: 1,
    frio: 3,
  };
  const calorDaFila = (l: (typeof lista)[number]) =>
    FILA_VEREDITO[(l.dossie?.status === "ok" && l.dossie.veredito) || ""] ?? 2;
  /* Todo sort daqui tem o id como último desempate: cards importados no
     mesmo segundo (o garimpo entra em lote) empatam em qualquer data, e
     ordem que depende de empate é ordem que muda entre dois refreshes. */
  const porId = (a: { id: string }, b: { id: string }) =>
    a.id.localeCompare(b.id);
  const quentePrimeiro = <T extends (typeof lista)[number]>(grupo: T[]) =>
    [...grupo].sort((a, b) => calorDaFila(a) - calorDaFila(b) || porId(a, b));

  return {
    hoje,
    resultado,
    // Inteiro, independente da agenda: novos e respostas não podem sumir no futuro.
    contatos: lista,
    /* Mais atrasado primeiro: a fila é de execução, e o que espera há mais
       tempo é o que corre mais risco de virar "sumiu, sem resposta". */
    atrasados: quentePrimeiro(atrasados),
    paraHoje: quentePrimeiro(paraHoje),
    /* ---------- QUEM PEDIU VEM ANTES DE QUEM FOI GARIMPADO (18/09) ----------
       Até aqui o grupo inteiro ordenava do mais parado para o mais novo, e
       o veredito da pesquisa furava a fila. O resultado, com 366 na fila:
       a primeira carta era uma confeitaria garimpada em agosto, e as doze
       pessoas que preencheram o formulário hoje estavam na posição 300.
       Duas metades, cada uma com a ordem que lhe cabe:
         1. quem procurou o estúdio (anúncio, formulário), da MAIS NOVA
            para a mais antiga: a que preencheu há uma hora é a que ainda
            está com o telefone na mão;
         2. o garimpo, como antes: quente primeiro, depois o mais parado.
       A pesquisa com IA só existe no garimpo, então o "quente" não tem
       como furar a fila de quem pediu. */
    semPasso: [
      ...semPasso
        .filter(procurouOEstudio)
        .sort(
          (a, b) => b.created_at.localeCompare(a.created_at) || porId(a, b),
        ),
      ...quentePrimeiro(
        semPasso
          .filter((l) => !procurouOEstudio(l))
          .sort(
            (a, b) =>
              a.entrou_no_estagio_em.localeCompare(b.entrou_no_estagio_em) ||
              porId(a, b),
          ),
      ),
    ],
    /* Na ordem em que foram riscados: a pilha do dia se lê de cima para
       baixo, como a folha foi sendo preenchida. */
    riscados,
    /* O monte "Amostra no ar" (09/10): toda amostra parada do funil, com ou
       sem retorno marcado, e não só a fatia que caiu na fila de hoje. Sai de
       `lista`, que já veio inteira. Do toque mais antigo para o mais novo:
       quem espera há mais tempo esfria primeiro. */
    amostras: lista
      .filter((l) => ehAtivo(l.estagio) && amostraNoLote(l))
      .sort(
        (a, b) =>
          (a.ultimo_toque_em ?? "").localeCompare(b.ultimo_toque_em ?? "") ||
          porId(a, b),
      ),
    /* Os dentes da linha: só o que cabe na janela. */
    horizonte: futuros.filter((d) => d.data <= limite),
    /* E o próximo retorno inteiro, caia ele onde cair. É ele que impede a
       linha de mentir: com o retorno mais próximo a vinte dias, o filete
       fica reto por não ter dente nenhum na janela, e é este campo que
       escreve a data de verdade logo abaixo. */
    proximoRetorno: futuros[0] ?? null,
    toquesSemana: toquesSemana ?? 0,
    metaSemana: meta?.toques_semana ?? 50,
    /* Pipeline aberto: só ticket estimado, e só de quem está no jogo AGORA.
       Ganho já não é pipeline, é faturamento, e vive na tela de métricas; a
       geladeira é ativa mas está dormindo, e somar o ticket de quem pediu
       para ser chamado em novembro faria o número prometer dinheiro que
       ninguém está perseguindo neste ciclo. Mesma conta da faixa do quadro
       e da tela de métricas: os três precisam bater. */
    pipelineAberto: lista
      .filter((l) => NO_PIPELINE.includes(l.estagio))
      .reduce((soma, l) => soma + (l.ticket_estimado ?? 0), 0),
    /* `ativos` conta o quadro de pé, geladeira incluída: ela É um lead vivo
       que ainda vai voltar, e o número existe para dizer o tamanho da
       carteira, não o do ciclo. */
    ativos: lista.length,
  };
}

/* ============================================================
   AS CONTAGENS DO TRILHO

   Três números, um por rota que tem o que contar. Eles existem porque a
   navegação sabia os NOMES das telas e não sabia nada sobre elas: "Hoje"
   com sete pessoas esperando e "Hoje" com a fila zerada eram exatamente o
   mesmo rótulo, e a única forma de descobrir era abrir.

   Métricas não conta nada de propósito. Ela não acumula trabalho: é a tela
   que se olha quando se quer olhar, e um número ali seria um número para
   ter número.

   Ela roda no layout, ou seja, em toda navegação do CRM. São duas consultas
   curtas e o volume de um estúdio solo é de centenas de linhas: o custo é
   menor que o de manter a contagem em cache e descobrir que ela mentiu.
   ============================================================ */
/* com o cache do React (30/11/2026): o menu (no layout) e a Visão geral
   pedem as contagens na mesma abertura de tela, e cada uma ia ao banco */
export const contagens = cache(async function contagens() {
  const supabase = await clienteServidor();
  const hoje = hojeSP();

  const [{ data: leads }, { count: templates }, { data: cobrancas }, entradas, suporte] =
    await Promise.all([
      /* Da view, e não da tabela, desde 10/11: o número do Hoje no trilho
         passou a ser "quem espera eu falar", e isso pede os toques. */
      lerTodos<EsperaNoTrilho>(
        supabase,
        "crm_leads_painel",
        "estagio, origem, toques, toques_entrada, saidas_seguidas, created_at, ultimo_toque_em",
        undefined,
        { estagio: [...ATIVOS] },
      ).then((data) => ({ data })),
      conferir(
        supabase
          .from("crm_templates")
          .select("id", { count: "exact", head: true }),
      ),
      /* As parcelas vivas que já chegaram no dia de cobrar. Traz as linhas em
       vez de `head: true` porque quitação é soma de recebimentos, e o banco
       não sabe disso sozinho: quem decide se ainda deve é a conta em
       JavaScript logo abaixo. São poucas dezenas de linhas. */
      conferir(
        supabase
          .from("crm_parcelas")
          .select(
            "id, lead_id, valor, vence_em, cobrar_em, cancelada_em, crm_contratos(status), crm_recebimentos(*)",
          )
          .is("cancelada_em", null)
          .returns<ParcelaComRecebimentos[]>(),
      ),
      recebimentosDoCaixa(),
      /* as conversas do Suporte esperando o estúdio; sem a tabela, zero */
      chamadosEsperando(),
    ]);
  const pagamentos = pagamentosPorParcela(entradas);

  const lista = leads ?? [];

  return {
    /* Quem está esperando o Rafael falar: escreveu por último, ou procurou
       o estúdio nos últimos 14 dias e ainda não ouviu nada (10/11). Até
       aqui era "atrasado, hoje e sem próximo passo", que em 10/11 dava 574
       de 574 ativos: um ponto rosa aceso para sempre não avisa de nada. A
       régua é a `esperaPorMim`, a mesma dos dois primeiros grupos da fila. */
    fila: lista.filter((l) => esperaPorMim(l, hoje)).length,
    ativos: lista.length,
    templates: templates ?? 0,
    suporte,
    /* Quem está para cobrar, pela MESMA régua do Hoje e do Caixa
       (`cobravel`, 06/10), e contando LEADS e não parcelas: o Hoje mostra
       uma carta por cliente, e o trilho dizendo "3" com duas cartas na
       tela é pior do que não dizer nada. Ela ganha cor no trilho pela
       regra que o próprio Trilho.tsx já escreve, "no trilho inteiro, quem
       fala é quem vai te cobrar". */
    cobrar: new Set(
      (cobrancas ?? [])
        .filter((p) =>
          cobravel(
            {
              ...p,
              valor: Number(p.valor),
              recebido: pagamentos.get(p.id) ?? 0,
              contrato_status: p.crm_contratos?.status ?? null,
            },
            hoje,
          ),
        )
        .map((p) => p.lead_id),
    ).size,
  };
});

/* A forma que o PostgREST devolve quando a parcela pede os recebimentos
   junto. `crm_recebimentos` vem como array embutido pelo relacionamento. */
type ParcelaComRecebimentos = {
  id: string;
  lead_id: string;
  valor: number;
  vence_em: string;
  cobrar_em: string | null;
  cancelada_em: string | null;
  crm_contratos: { status: string } | null;
  crm_recebimentos:
    | { valor: number; estornado_em: string | null; valor_estornado?: number }[]
    | null;
};


export type Contagens = Awaited<ReturnType<typeof contagens>>;
type EsperaNoTrilho = Pick<
  LeadPainel,
  "estagio" | "origem" | "toques" | "toques_entrada" | "saidas_seguidas" | "created_at" | "ultimo_toque_em"
>;

/* ============================================================
   KANBAN
   ============================================================ */
/* A última fala de cada lead (07/12/2026), de qualquer lado, para o card do
   Funil. Só os toques dos últimos 120 dias: quem não falou nada nesse tempo
   não precisa da linha, e a leitura do Funil fica leve. */
type ToqueCurto = { lead_id: string; direcao: string; resumo: string | null; created_at: string };
export function ultimaFalaPorLead(toques: ToqueCurto[]) {
  const mapa = new Map<string, ToqueCurto>();
  for (const t of toques) {
    const antes = mapa.get(t.lead_id);
    if (!antes || t.created_at > antes.created_at) mapa.set(t.lead_id, t);
  }
  return mapa;
}

export async function quadro() {
  const supabase = await clienteServidor();
  const desde = `${somarDias(hojeSP(), -120)}T00:00:00-03:00`;

  /* O card enxuto, e paginado (30/11/2026): o `select("*")` de uma vez só
     parava nas 1.000 linhas do PostgREST, e o estúdio já tem 795. */
  const [cards, toques] = await Promise.all([
    lerCards(supabase),
    lerTodos<ToqueCurto>(supabase, "crm_interacoes", "lead_id, direcao, resumo, created_at", {
      coluna: "created_at",
      inicio: desde,
      fim: `${somarDias(hojeSP(), 1)}T00:00:00-03:00`,
    }),
  ]);
  const ultimas = ultimaFalaPorLead(toques);
  const data = cards
    .map((l) => {
      const u = ultimas.get(l.id);
      return {
        ...l,
        ultima_fala: u?.resumo ?? null,
        ultima_direcao: (u?.direcao as "entrada" | "saida" | undefined) ?? null,
        ultima_em: u?.created_at ?? null,
      };
    })
    .sort((a, b) => a.posicao - b.posicao);

  const leads = ordenarColuna(data);

  /* Os nichos do filtro saem do próprio dado, e não de uma lista fixa: o
     estúdio prospecta o ramo que aparecer, e uma lista escrita à mão
     começaria errada e envelheceria. */
  const nichos = [
    ...new Set(
      leads.map((l) => l.nicho).filter((n): n is string => Boolean(n?.trim())),
    ),
  ].sort((a, b) => a.localeCompare(b, "pt-BR"));

  /* Os anúncios pela mesma regra dos nichos: os nomes são os do Gerenciador
     e mudam a cada lote de criativos. Quem mais trouxe lead vem primeiro,
     porque é dele que se quer ver o funil. */
  const porAnuncio = new Map<string, number>();
  for (const l of leads)
    if (l.anuncio?.trim())
      porAnuncio.set(l.anuncio, (porAnuncio.get(l.anuncio) ?? 0) + 1);
  const anuncios = [...porAnuncio.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([a]) => a);

  return { leads, nichos, anuncios, hoje: hojeSP() };
}

/* ============================================================
   DETALHE DO LEAD
   ============================================================ */
/* A FICHA NUMA RODADA SÓ (30/11/2026). Eram três em fila: o lead, depois
   as interações, os indicados e os templates, depois os contratos. Tudo isso
   só precisa do `id`, que já vem da URL, então sai junto; só "quem indicou"
   espera o lead. E o `cache` do React: a página da ficha chama esta função
   duas vezes (o título da aba e a tela), e cada uma refazia tudo. */
export const leadCompleto = cache(async (id: string) => {
  const supabase = await clienteServidor();

  const [
    { data: lead },
    { data: interacoes },
    { data: indicados },
    { data: templates },
    contratos,
  ] = await Promise.all([
    conferir(
      supabase
        .from("crm_leads_painel")
        .select("*")
        .eq("id", id)
        .maybeSingle<LeadPainel>(),
    ),
    conferir(
      supabase
        .from("crm_interacoes")
        .select("*")
        .eq("lead_id", id)
        .order("created_at", { ascending: false })
        .returns<Interacao[]>(),
    ),
    conferir(
      supabase
        .from("crm_leads")
        .select("id, nome, empresa, estagio")
        .eq("indicado_por", id)
        .order("created_at", { ascending: false })
        .returns<Pick<Lead, "id" | "nome" | "empresa" | "estagio">[]>(),
    ),
    conferir(
      supabase
        .from("crm_templates")
        .select("*")
        .order("ordem", { ascending: true })
        .returns<Template[]>(),
    ),
    contratosDoLead(id),
  ]);

  if (!lead) return null;

  /* o aceite dos valores (14/12/2026) mora só na tabela: a view lista as
     colunas uma por uma e não o tem. Falha aqui não derruba a ficha, só
     deixa o botão "Aceitou os valores" aparecer como se não tivesse. */
  const { data: aceite } = await supabase
    .from("crm_leads")
    .select("qualificado_em")
    .eq("id", id)
    .maybeSingle<{ qualificado_em: string | null }>();
  lead.qualificado_em = aceite?.qualificado_em ?? null;

  const { data: quemIndicou } = lead.indicado_por
    ? await conferir(
        supabase
          .from("crm_leads")
          .select("id, nome, empresa, estagio")
          .eq("id", lead.indicado_por)
          .maybeSingle<Pick<Lead, "id" | "nome" | "empresa" | "estagio">>(),
      )
    : { data: null };

  return {
    lead,
    interacoes: interacoes ?? [],
    indicados: indicados ?? [],
    quemIndicou: quemIndicou ?? null,
    templates: templates ?? [],
    contratos,
    hoje: hojeSP(),
  };
});

/* ============================================================
   O DINHEIRO DE UM LEAD — o bloco que a ficha desenha

   Contratos, parcelas e o que já entrou em cada uma. Consulta separada da
   `leadCompleto` para poder ser chamada sozinha pela tela do Caixa, e o
   `recebido` de cada parcela é somado AQUI, em JavaScript, e não por uma
   view: view congela colunas no create (a nota de 16/08 no crm.sql conta o
   que isso custou), e três leads por tela não justificam a rigidez.
   ============================================================ */
export type ContratoPainel = Contrato & {
  parcelas: ParcelaPainel[];
  /* Recebimentos que não caíram em parcela nenhuma mas são deste lead. */
  avulsos: Recebimento[];
};

export async function contratosDoLead(
  leadId: string,
): Promise<ContratoPainel[]> {
  const supabase = await clienteServidor();

  const [{ data: contratos }, { data: parcelas }, { data: recebimentos }] =
    await Promise.all([
      conferir(
        supabase
          .from("crm_contratos")
          .select("*")
          .eq("lead_id", leadId)
          .order("created_at", { ascending: false })
          .returns<Contrato[]>(),
      ),
      conferir(
        supabase
          .from("crm_parcelas")
          .select("*")
          .eq("lead_id", leadId)
          .order("numero", { ascending: true })
          .returns<Parcela[]>(),
      ),
      conferir(
        supabase
          .from("crm_recebimentos")
          .select("*")
          .eq("lead_id", leadId)
          .order("recebido_em", { ascending: false })
          .returns<Recebimento[]>(),
      ),
    ]);

  const pagoPorParcela = pagamentosPorParcela(recebimentos ?? []);

  const avulsos = (recebimentos ?? []).filter((r) => semAlocacao(r) > .005);

  return (contratos ?? []).map((c) => ({
    ...c,
    parcelas: (parcelas ?? [])
      .filter((p) => p.contrato_id === c.id)
      .map((p) => ({
        ...p,
        recebido: centavos(pagoPorParcela.get(p.id) ?? 0),
        contrato_titulo: c.titulo,
        lead_nome: "",
        lead_whatsapp: null,
        lead_instagram: null,
      })),
    /* Os avulsos moram no contrato mais recente e não em todos: repetir a
       mesma linha de dinheiro em dois blocos faria o total parecer dobrado
       para quem lê de relance. */
    avulsos: c.id === contratos?.[0]?.id ? avulsos : [],
  }));
}

/* ============================================================
   TEMPLATES
   ============================================================ */
export async function listarTemplates() {
  const supabase = await clienteServidor();
  const { data } = await conferir(
    supabase
      .from("crm_templates")
      .select("*")
      .order("ordem", { ascending: true })
      .returns<Template[]>(),
  );
  return data ?? [];
}

/* ============================================================
   MÉTRICAS

   Tudo sai de duas leituras: as interações do período e os leads. As contas
   acontecem aqui em JavaScript, e não em SQL, por um motivo prático: o
   volume de um estúdio solo é de centenas de linhas, não de milhões, e sete
   funções de agregação no Postgres seriam sete lugares para conferir
   quando um número parecer errado. O critério de aceite é "as métricas
   batem com uma conferência manual de 10 leads", e conferir à mão é muito
   mais fácil contra código que se lê de cima para baixo.
   ============================================================ */
export async function metricas(dias: 7 | 30 | 90) {
  const supabase = await clienteServidor();
  const hoje = hojeSP();
  const inicio = somarDias(hoje, -(dias - 1));

  const [interacoes, leads, metaConsulta, historico, contratos] =
    await Promise.all([
      lerTodos<Interacao>(
        supabase,
        "crm_interacoes",
        "id,lead_id,canal,direcao,created_at",
        {
          coluna: "created_at",
          inicio: inicio + "T00:00:00-03:00",
          fim: somarDias(hoje, 1) + "T00:00:00-03:00",
        },
      ),
      lerTodos<Lead>(supabase, "crm_leads", CAMPOS_DO_LEAD_SEM_TEXTO),
      conferir(
        supabase
          .from("crm_metas")
          .select("id,toques_semana")
          .limit(1)
          .maybeSingle<Meta>(),
      ),
      lerTodos<{
        id: string;
        lead_id: string;
        etapa: string;
        anterior: string | null;
        motivo: string | null;
        ocorrido_em: string;
        inicial: boolean;
      }>(supabase, "crm_eventos_etapa").catch((e) => {
        if (tabelaAusente(e)) return null;
        throw e;
      }),
      lerTodos<Contrato>(supabase, "crm_contratos"),
    ]);
  if (metaConsulta.error)
    throw new Error("Não foi possível carregar a meta comercial.");
  const meta = metaConsulta.data;
  const eventos = historico ?? [];
  const antigos = new Set(
    eventos.filter((e) => e.inicial).map((e) => e.lead_id),
  );
  const avancou = (l: Lead, alvo: number) =>
    avancouLead(l, historico, ordem[alvo]);

  const toques = interacoes ?? [];
  const todos = leads ?? [];
  const metaSemana = meta?.toques_semana ?? 50;

  const noPeriodo = (data: string | null) =>
    Boolean(data && data >= inicio && data <= hoje);

  /* ---------- atividade: toques de saída por semana ----------
     Só saída. Entrada é resposta do outro lado, e contar resposta como
     esforço próprio faria a meta ser batida por uma semana em que o Rafael
     não prospectou e três clientes antigos escreveram. */
  const semanas = new Map<string, number>();
  const primeiraSemana = inicioDaSemana(inicio);
  const totalSemanas = Math.floor(diasEntre(primeiraSemana, hoje) / 7) + 1;
  for (let i = 0; i < totalSemanas; i++)
    semanas.set(somarDias(primeiraSemana, i * 7), 0);

  for (const t of toques) {
    if (t.direcao !== "saida") continue;
    const dia = diaLocal(t.created_at);
    const semana = inicioDaSemana(dia);
    if (semanas.has(semana))
      semanas.set(semana, (semanas.get(semana) ?? 0) + 1);
  }

  const porCanal = new Map<string, number>();
  for (const t of toques)
    porCanal.set(t.canal, (porCanal.get(t.canal) ?? 0) + 1);

  /* ---------- conversão por etapa ----------
     A pergunta é "de quem eu contatei no período, quantos chegaram até
     aqui?". Por isso a base é o lead que JÁ PASSOU de `lista`, e não o
     estágio em que ele está agora: um lead ganho passou por conversa e por
     proposta, e contar só a coluna atual mostraria zero em todas as etapas
     do meio.

     O que o dado permite afirmar: `crm_leads` guarda o estágio de agora e a
     data de entrada nele, não o histórico completo de passagens. Então
     "chegou até conversa" é lido como "está em conversa ou em qualquer
     estágio à frente dela, ganho incluído". É exato para o caminho normal e
     conta a menos para um lead que voltou atrás. Registrado aqui porque é a
     única imprecisão conhecida desta tela. */
  const ordem = [
    "lista",
    "contatado",
    "follow_up",
    "conversa",
    "previa",
    "proposta",
    "negociacao",
    "ganho",
  ];
  const indice = (e: string) => (e === "perdido" ? -1 : ordem.indexOf(e));
  const criadosNoPeriodo = todos.filter((l) =>
    noPeriodo(diaLocal(l.created_at)),
  );

  const chegaramA = (estagio: string) =>
    criadosNoPeriodo.filter((l) => avancou(l, ordem.indexOf(estagio))).length;

  /* Cinco degraus, e a prévia entrou entre conversa e proposta porque é ali
     que ela mora no processo. Ela é a etapa mais informativa do funil: é a
     única em que o estúdio investe trabalho antes de cobrar, e a queda de
     "prévia" para "proposta" responde se esse investimento se paga. */
  const funil = [
    { etapa: "contatado", nome: "Contatado", n: chegaramA("contatado") },
    { etapa: "conversa", nome: "Conversa", n: chegaramA("conversa") },
    { etapa: "previa", nome: "Prévia", n: chegaramA("previa") },
    { etapa: "proposta", nome: "Proposta", n: chegaramA("proposta") },
    { etapa: "ganho", nome: "Ganho", n: chegaramA("ganho") },
  ];

  /* ---------- por anúncio (18/09/2026) ----------
     O mesmo funil, fatiado pelo `anuncio` que trouxe o lead. A pergunta
     desta tabela é a que decide qual criativo continua ligado: não "qual
     traz mais lead" (isso o Gerenciador já diz), e sim "qual traz lead que
     vira prévia, proposta e Pix". Um anúncio de 12 leads e zero prévias
     perde para um de 4 leads e 2 propostas.

     A base é o lead CRIADO no período com anúncio preenchido, com a mesma
     leitura de "chegou a" do funil geral (estágio atual ou à frente), e a
     mesma imprecisão declarada lá. Ordem: quem mais avançou primeiro,
     desempate por volume. */
  const porAnuncio = new Map<string, Lead[]>();
  for (const l of criadosNoPeriodo) {
    if (!l.anuncio?.trim()) continue;
    porAnuncio.set(l.anuncio, [...(porAnuncio.get(l.anuncio) ?? []), l]);
  }
  const chegaram = (grupo: Lead[], estagio: string) => {
    const alvo = ordem.indexOf(estagio);
    return grupo.filter((l) => avancou(l, alvo)).length;
  };
  const anuncios = [...porAnuncio.entries()]
    .map(([anuncio, grupo]) => ({
      anuncio,
      campanha: grupo.find((l) => l.campanha)?.campanha ?? null,
      leads: grupo.length,
      previa: chegaram(grupo, "previa"),
      proposta: chegaram(grupo, "proposta"),
      ganho: chegaram(grupo, "ganho"),
      valor: grupo.reduce((s, l) => s + valorContratado(l, contratos), 0),
    }))
    .sort(
      (a, b) =>
        b.ganho - a.ganho ||
        b.proposta - a.proposta ||
        b.previa - a.previa ||
        b.leads - a.leads,
    );

  /* ---------- taxa de resposta ----------
     Leads com ao menos uma interação de entrada, sobre o total de leads que
     receberam ao menos uma de saída. O denominador é "contatado de verdade"
     e não "está na coluna Contatado": quem eu movi de coluna sem mandar
     mensagem nenhuma não pode entrar na conta de quem não me respondeu. */
  const comSaida = new Set(
    toques.filter((t) => t.direcao === "saida").map((t) => t.lead_id),
  );
  const comEntrada = new Set(
    toques.filter((t) => t.direcao === "entrada").map((t) => t.lead_id),
  );
  const responderam = [...comSaida].filter((id) => {
    const primeira = toques.find(
      (t) => t.lead_id === id && t.direcao === "saida",
    );
    return (
      primeira &&
      toques.some(
        (t) =>
          t.lead_id === id &&
          t.direcao === "entrada" &&
          t.created_at > primeira.created_at,
      )
    );
  }).length;

  /* ---------- ciclo médio ----------
     Dias entre criar o lead e fechar como ganho, nos ganhos do período. */
  const ganhosNoPeriodo = todos.filter(
    (l) => l.estagio === "ganho" && noPeriodo(l.fechado_em),
  );
  const ciclos = ganhosNoPeriodo.map((l) =>
    diasEntre(diaLocal(l.created_at), l.fechado_em as string),
  );
  const cicloMedio = ciclos.length
    ? Math.round(ciclos.reduce((a, b) => a + b, 0) / ciclos.length)
    : null;

  const perdas =
    historico === null
      ? todos
          .filter(
            (l) => l.estagio === "perdido" && noPeriodo(diaLocal(l.updated_at)),
          )
          .map((l) => ({ lead_id: l.id, motivo: l.motivo_perda }))
      : eventos.filter(
          (e) =>
            !e.inicial &&
            e.etapa === "perdido" &&
            noPeriodo(diaLocal(e.ocorrido_em)),
        );
  const perdidosNoPeriodo = [
    ...new Map(perdas.map((p) => [p.lead_id, p])).values(),
  ];
  const porMotivo = new Map<string, number>();
  for (const p of perdidosNoPeriodo) {
    const m = p.motivo ?? "desistiu";
    porMotivo.set(m, (porMotivo.get(m) ?? 0) + 1);
  }
  const comContrato = new Set(
    contratos.filter((c) => c.tipo === "projeto").map((c) => c.lead_id),
  );
  const contratados = contratos.filter(
    (c) =>
      c.tipo === "projeto" && c.status === "ativo" && noPeriodo(c.assinado_em),
  );
  const ganhosLegados = ganhosNoPeriodo.filter((l) => !comContrato.has(l.id));

  return {
    historicoDisponivel: historico !== null,
    baseAproximada:
      historico === null
        ? criadosNoPeriodo.length
        : criadosNoPeriodo.filter((l) => antigos.has(l.id)).length,
    historicoDesde:
      eventos
        .filter((e) => e.inicial)
        .map((e) => e.ocorrido_em)
        .sort()
        .at(0) ?? null,
    dias,
    inicio,
    hoje,
    metaSemana,
    semanas: [...semanas.entries()].map(([semana, n]) => ({ semana, n })),
    canais: [...porCanal.entries()].sort((a, b) => b[1] - a[1]),
    funil,
    baseFunil: criadosNoPeriodo.length,
    anuncios,
    respostas: { responderam, contatados: comSaida.size },
    cicloMedio,
    /* NO_PIPELINE e não ATIVOS: a geladeira é ativa (o painel Hoje devolve
       o lead na data marcada) mas o ticket de quem pediu para ser chamado
       daqui a dois meses não é dinheiro deste ciclo. Mesma conta da faixa
       do quadro, e o número precisa bater entre as duas telas. */
    pipelineAberto: todos
      .filter((l) => NO_PIPELINE.includes(l.estagio))
      .reduce((s, l) => s + (l.ticket_estimado ?? 0), 0),
    /* VENDIDO, e não "faturamento" (06/10): é o espelho dos contratos de
       projeto, o que foi combinado no período. O que entrou é o RECEBIDO,
       e mora no Caixa. Os quatro números estão em tipos.ts, "O DINHEIRO". */
    vendido: somar([
      ...contratados.map((c) => Number(c.valor_total ?? 0)),
      ...ganhosLegados.map((l) => l.valor_fechado ?? 0),
    ]),
    ganhos: contratados.length + ganhosLegados.length,
    motivos: [...porMotivo.entries()].sort((a, b) => b[1] - a[1]),
    perdidos: perdidosNoPeriodo.length,
    toquesPeriodo: toques.filter((t) => t.direcao === "saida").length,
  };
}

/* ============================================================
   O CAIXA — a aba do dinheiro

   Três leituras e toda a conta em memória, como o resto do arquivo. Ela
   responde quatro perguntas, e a ordem delas na tela é a ordem em que se
   pensa no dinheiro de um estúdio solo:

     1. quanto entra este mês        (previsto contra recebido)
     2. quem está me devendo         (o equivalente ao "atrasado" do Hoje)
     3. quanto cada cliente já pagou (a régua de quitação por contrato)
     4. o ano, mês a mês             (o estúdio está crescendo?)

   E uma quinta que ninguém pede e todo mundo precisa: o dinheiro que
   chegou e não bate com parcela nenhuma.

   ---------- por que ela lê o ano inteiro ----------
   O gráfico do ano precisa de doze meses, e um estúdio solo fecha algumas
   dezenas de contratos por ano: são centenas de linhas, não milhares.
   Trazer tudo de uma vez e fatiar em memória evita quatro consultas que
   teriam que concordar entre si sobre o que é "este mês".
   ============================================================ */
export async function caixa(ano: number) {
  const supabase = await clienteServidor();
  const hoje = hojeSP();
  const mesAtual = mesDe(hoje);
  const inicio = `${ano}-01-01`;
  const fim = `${ano}-12-31`;

  const [contratos, parcelas, recebimentos, leads, devolucoes] =
    await Promise.all([
      lerTodos<Contrato>(supabase, "crm_contratos"),
      lerTodos<Parcela>(supabase, "crm_parcelas"),
      lerTodos<Recebimento>(supabase, "crm_recebimentos"),
      lerTodos<
        Pick<Lead, "id" | "nome" | "empresa" | "whatsapp" | "instagram">
      >(supabase, "crm_leads", "id,nome,empresa,whatsapp,instagram"),
      lerTodos<Devolucao>(supabase, "crm_devolucoes").catch((e) => {
        if (tabelaAusente(e)) return [];
        throw e;
      }),
    ]);
  const movimentosDevolucao = devolucoesComLegado(recebimentos, devolucoes);

  const porLead = new Map((leads ?? []).map((l) => [l.id, l]));
  const porContrato = new Map((contratos ?? []).map((c) => [c.id, c]));

  /* O que entrou em cada parcela, estornos fora. */
  const pagoPorParcela = pagamentosPorParcela(recebimentos ?? []);

  const enriquecida = (p: Parcela): ParcelaPainel => {
    const lead = porLead.get(p.lead_id);
    return {
      ...p,
      valor: Number(p.valor),
      recebido: centavos(pagoPorParcela.get(p.id) ?? 0),
      contrato_titulo: porContrato.get(p.contrato_id)?.titulo ?? "",
      lead_nome: lead?.nome ?? "",
      lead_whatsapp: lead?.whatsapp ?? null,
      lead_instagram: lead?.instagram ?? null,
    };
  };

  const todasParcelas = (parcelas ?? []).map(enriquecida);
  /* Viva é não cancelada E de contrato de pé: a parcela de um contrato
     cancelado não é dívida de ninguém. */
  const vivas = todasParcelas.filter(
    (p) =>
      !p.cancelada_em && porContrato.get(p.contrato_id)?.status !== "cancelado",
  );

  /* ---------- 1. o mês ----------
     Previsto é o que VENCE no mês, recebido é o que ENTROU no mês, e os
     dois quase nunca são o mesmo conjunto: a parcela de julho paga em
     agosto conta como previsto de julho e recebido de agosto. É assim que
     tem que ser, e é justamente a diferença entre as duas linhas que diz
     se o estúdio está recebendo em dia. */
  const doMes = vivas.filter((p) => mesDe(p.vence_em) === mesAtual);
  const recebidoNoMes = (recebimentos ?? []).filter(
    (r) => !recebimentoAnulado(r) && !r.estornado_em && mesDe(r.recebido_em) === mesAtual,
  );

  /* ---------- 2. para cobrar ----------
     A régua única do dinheiro (`cobravel`, 06/10): o que já chegou no dia
     de cobrar, inclusive HOJE, que antes caía em "a vencer" aqui enquanto
     o Hoje e o trilho já mandavam cobrar. Do maior atraso para o menor: a
     fila do dinheiro tem a mesma ordem da fila do dia, e pelo mesmo motivo
     (quem espera há mais tempo é quem corre mais risco de nunca pagar). */
  const devendo = vivas
    .filter((p) => cobravel(p, hoje))
    .map((p) => ({ parcela: p, s: situacaoDaParcela(p, hoje) }))
    .sort(
      (a, b) => b.s.atraso - a.s.atraso || a.s.quando.localeCompare(b.s.quando),
    );

  const aReceber = vivas
    .map((p) => ({ parcela: p, s: situacaoDaParcela(p, hoje) }))
    .filter((x) => deveAinda(x.s.situacao));

  /* ---------- O QUE VEM ----------
     A lista que faltava. Até aqui o "a receber" era um número solto na
     folha e a única lista longa da tela era a de contratos, que cresce para
     sempre: com vinte contratos ela vira duas telas de barras quase
     idênticas, metade delas verdes dizendo "quitado", que é a informação
     com menos trabalho dentro do CRM inteiro.

     Esta é limitada pelo HORIZONTE e não pelo histórico, e por isso não
     cresce com o tempo: só o que vence nos próximos 30 dias. Trinta e não
     quatorze (a janela do painel Hoje) porque as parcelas daqui são
     mensais, e uma janela menor que o ciclo esconde a parcela do fim do mês
     até ela estar em cima. */
  const limite = somarDias(hoje, 30);
  const aVencer = aReceber
    .filter((x) => !cobravel(x.parcela, hoje) && x.s.quando <= limite)
    .sort((a, b) => a.s.quando.localeCompare(b.s.quando));

  /* A projeção por mês: altura fixa, seis colunas, sempre. O vencido cai no
     mês corrente e não no mês em que venceu, porque a pergunta desta barra é
     "quanto ainda pode entrar daqui para frente", e dívida velha continua
     sendo dinheiro de agora. O que passa do sexto mês vira uma coluna
     "depois", para o total da barra bater com o `aReceber` da folha. */
  const HORIZONTE_MESES = 6;
  const janela = mesesAFrente(mesAtual, HORIZONTE_MESES);
  const previsao = new Map<string, { total: number; vencido: number }>(
    janela.map((m) => [m, { total: 0, vencido: 0 }]),
  );
  let depois = 0;

  for (const { s, parcela } of aReceber) {
    const m = mesDe(parcela.vence_em);
    const alvo = previsao.get(m > janela[0] ? m : janela[0]);
    if (alvo) {
      alvo.total += s.saldo;
      if (parcela.vence_em < hoje) alvo.vencido += s.saldo;
    } else {
      depois += s.saldo;
    }
  }

  /* ---------- 3. a régua de cada contrato ----------
     Cancelados fora, quitados no fim: a tela existe para mostrar o que
     ainda anda, e um contrato fechado no topo empurra para baixo o que
     precisa de atenção. */
  const clientes = (contratos ?? [])
    .filter((c) => c.status === "ativo")
    .map((c) => {
      const suas = todasParcelas.filter((p) => p.contrato_id === c.id);
      return {
        contrato: {
          ...c,
          valor_total: c.valor_total == null ? null : Number(c.valor_total),
        },
        lead: porLead.get(c.lead_id) ?? null,
        parcelas: suas,
        q: quitacaoDoContrato(c, suas),
      };
    })
    .sort(
      (a, b) =>
        Number(a.q.quitado) - Number(b.q.quitado) || b.q.saldo - a.q.saldo,
    );

  /* ---------- 4. o ano ----------
     Doze meses sempre, mesmo os vazios: um gráfico que só desenha os meses
     com dinheiro mente sobre o ritmo, porque some justamente com os meses
     em que não entrou nada, que são os que se precisa ver. */
  const porMes = new Map<string, number>(mesesDoAno(ano).map((m) => [m, 0]));
  for (const r of recebimentos) {
    if (recebimentoAnulado(r)) continue;
    const m = mesLocal(r.recebido_em);
    if (porMes.has(m)) porMes.set(m, (porMes.get(m) ?? 0) + Number(r.valor));
  }
  for (const d of movimentosDevolucao) {
    const m = mesLocal(d.devolvido_em);
    if (porMes.has(m)) porMes.set(m, (porMes.get(m) ?? 0) - Number(d.valor));
  }

  /* ---------- 5. o dinheiro sem dono ----------
     O que o webhook gravou e não conseguiu amarrar. Fica em rosa na tela
     porque é a única coisa ali que pede uma decisão, e de qualquer ano: o
     órfão de dezembro continua pedindo decisão em janeiro. */
  const semDono = (recebimentos ?? []).filter(
    (r) =>
      semAlocacao(r) > 0 &&
      !r.estornado_em &&
      !r.mp_external_reference?.startsWith("perf:"),
  );

  /* ---------- 6. o que não fecha ----------
     Contrato cujo plano de pagamento não cobre o total. Não é erro de
     banco, é furo do plano, e ele fica visível pela mesma regra do dossiê
     da carta: some da tela, some da cabeça. */
  const desencontros = clientes.filter((c) => c.q.semParcela > 0.005);

  return {
    ano,
    hoje,
    mesAtual,
    previstoNoMes: somar(doMes.map((p) => p.valor)),
    recebidoNoMes:
      somar(
        recebimentos
          .filter((r) => !recebimentoAnulado(r) && mesLocal(r.recebido_em) === mesAtual)
          .map((r) => Number(r.valor)),
      ) -
      somar(
        movimentosDevolucao
          .filter((d) => mesLocal(d.devolvido_em) === mesAtual)
          .map((d) => Number(d.valor)),
      ),
    vencidoContratual: somar(
      aReceber.filter((x) => x.parcela.vence_em < hoje).map((x) => x.s.saldo),
    ),
    parcelasDoMes: doMes.length,
    recebimentosDoMes: recebidoNoMes.length,
    emAtraso: somar(devendo.map((x) => x.s.saldo)),
    aReceber: somar(aReceber.map((x) => x.s.saldo)),
    aReceberN: aReceber.length,
    parcelasAbertas: aReceber,
    contratado: somar(clientes.map((c) => c.q.total)),
    devendo,
    aVencer,
    /* A projeção de altura fixa, mais o resto num balde só. */
    previsao: [...previsao.entries()].map(([mes, v]) => ({
      mes,
      total: centavos(v.total),
      vencido: centavos(v.vencido),
    })),
    depois: centavos(depois),
    clientes,
    /* Os quitados saem da lista e viram uma linha: eles são a parte que
       cresce para sempre e a que não tem trabalho nenhum dentro. */
    quitados: clientes.filter((c) => c.q.quitado).length,
    quitadoTotal: somar(
      clientes.filter((c) => c.q.quitado).map((c) => c.q.pago),
    ),
    meses: [...porMes.entries()].map(([mes, valor]) => ({
      mes,
      valor: centavos(valor),
    })),
    recebimentos,
    contratos,
    todasParcelas,
    devolucoes: movimentosDevolucao,
    leads,
    semDono,
    desencontros,
    /* Os anos em que houve dinheiro, para o seletor não oferecer 2019. */
    anos: [...new Set([ano, new Date().getUTCFullYear()])].sort(
      (a, b) => b - a,
    ),
  };
}

export type Caixa = Awaited<ReturnType<typeof caixa>>;

/* ============================================================
   AS COBRANÇAS ABERTAS — quem me deve, indexado por lead

   Uma parcela por lead: a mais antiga que ainda deve. Um cliente com duas
   parcelas vencidas de dois contratos aparece uma vez na fila, com a mais
   velha, e a conversa cobre as duas — porque é uma conversa só. Mostrar duas
   cartas do mesmo nome seguidas seria o CRM pedindo para ligar duas vezes.

   O corte é `quando <= hoje`, a mesma régua de tudo mais nesta tela: o que
   vence amanhã não é trabalho de hoje.
   ============================================================ */
async function cobrancasAbertas(
  supabase: Awaited<ReturnType<typeof clienteServidor>>,
  hoje: string,
): Promise<Map<string, NonNullable<LeadPainel["cobranca"]>>> {
  const { data } = await conferir(
    supabase
      .from("crm_parcelas")
      .select(
        "id, lead_id, rotulo, valor, vence_em, cobrar_em, cancelada_em, metodo_previsto, " +
          "crm_contratos(titulo, status), crm_recebimentos(*)",
      )
      .is("cancelada_em", null)
      .order("vence_em", { ascending: true })
      .returns<ParcelaDaFila[]>(),
  );

  const pagamentos = pagamentosPorParcela(await recebimentosDoCaixa());
  const porLead = new Map<string, NonNullable<LeadPainel["cobranca"]>>();

  for (const p of (data ?? []).sort((a,b)=>(a.cobrar_em||a.vence_em).localeCompare(b.cobrar_em||b.vence_em)||a.vence_em.localeCompare(b.vence_em))) {
    const quando = p.cobrar_em || p.vence_em;
    const recebido = pagamentos.get(p.id) ?? 0;
    const saldo = centavos(Number(p.valor) - recebido);
    /* A régua única (`cobravel`, 06/10): adiada para depois de hoje sai da
       fila (é para isso que servem +3d e +7d, e o vencimento continua
       intacto no banco), quitada sai, e parcela de contrato cancelado sai. */
    if (
      !cobravel(
        {
          ...p,
          valor: Number(p.valor),
          recebido,
          contrato_status: p.crm_contratos?.status ?? null,
        },
        hoje,
      )
    )
      continue;

    /* A primeira que aparece é a mais antiga (a consulta vem ordenada), e é
       ela que fica: `has` em vez de `set` incondicional. */
    if (porLead.has(p.lead_id)) continue;

    porLead.set(p.lead_id, {
      parcela_id: p.id,
      rotulo: p.rotulo,
      valor: centavos(Number(p.valor)),
      saldo,
      vence_em: p.vence_em,
      quando,
      metodo_previsto: (p.metodo_previsto as Metodo | null) ?? null,
      contrato_titulo: p.crm_contratos?.titulo ?? "",
    });
  }

  return porLead;
}

/* A forma que o PostgREST devolve com os dois relacionamentos embutidos. */
type ParcelaDaFila = {
  id: string;
  lead_id: string;
  rotulo: string;
  valor: number;
  vence_em: string;
  cobrar_em: string | null;
  cancelada_em: string | null;
  metodo_previsto: string | null;
  crm_contratos: { titulo: string; status: string } | null;
  crm_recebimentos:
    | { valor: number; estornado_em: string | null; valor_estornado?: number }[]
    | null;
};
