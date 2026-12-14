/* ============================================================
   AS REGRAS, EM FUNÇÕES PURAS

   Nenhuma delas toca banco, rede ou React. É de propósito: as mesmas
   respostas precisam valer no servidor (que decide se a movimentação
   persiste) e no navegador (que decide se abre o modal antes de tentar).
   Se as duas metades divergirem, o CRM vira uma tela que pede um campo e
   um servidor que recusa outro.
   ============================================================ */

import {
  ehAtivo,
  MOTIVOS_PERDA,
  type CategoriaTemplate,
  type Direcao,
  type Estagio,
  type Lead,
  type LeadPainel,
  type MotivoPerda,
  type Resposta,
} from "./tipos";
import { dataValida } from "@/lib/sistema/calendario";

/* ============================================================
   DATAS

   O CRM roda em Maringá e o servidor da Vercel roda em UTC. São três horas
   de diferença, o que significa que das 21h à meia-noite o servidor já
   virou o dia: sem fuso explícito, todo lead agendado para amanhã aparece
   como "hoje" na hora em que o Rafael está fechando o dia, e todo lead de
   hoje aparece como atrasado. Por isso "hoje" nunca vem de `new Date()`
   direto, vem daqui.
   ============================================================ */
export const FUSO = "America/Sao_Paulo";

/* `en-CA` porque é o único locale que o Intl formata nativamente como
   YYYY-MM-DD, que é exatamente a forma que a coluna `date` do Postgres
   usa. Com isso a comparação de datas vira comparação de string, sem
   nenhuma conversão no meio. */
const ISO = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const hojeSP = (base: Date = new Date()) => ISO.format(base);

/* ---------- a saudação, pela hora de Maringá ----------
   "Boa tarde" às nove da manhã é o erro mais barato de cometer e o mais
   caro de mandar: quem recebe entende na hora que o texto foi escrito
   antes, por outra pessoa ou por uma máquina, e a conversa morre na
   primeira linha. Dois caminhos levavam a isso: a mensagem da pesquisa
   nasce horas ou dias antes de ser mandada (a saudação de quando foi
   ESCRITA não é a de quando é MANDADA), e o servidor da Vercel roda em
   UTC, três horas à frente, então das 21h em diante ele já acha que é
   outro dia. Por isso a saudação nunca vem escrita no texto: vem daqui,
   no instante em que o modal monta a mensagem, sempre no fuso da casa.

   `hourCycle: "h23"` porque `hour12: false` devolve "24" para a
   meia-noite em algumas versões do ICU, e "24" cairia no ramo errado. */
const HORA = new Intl.DateTimeFormat("en-GB", { timeZone: FUSO, hour: "2-digit", hourCycle: "h23" });

export function saudacaoSP(base: Date = new Date()): string {
  const h = Number(HORA.format(base)) % 24;
  if (h < 12) return "bom dia";
  if (h < 18) return "boa tarde";
  return "boa noite";
}

/* Soma dias a uma data ISO sem passar por Date local: `Date.UTC` ao meio-dia
   evita que horário de verão em qualquer ponto do intervalo empurre o
   resultado para o dia anterior. */
export function somarDias(iso: string, dias: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  const t = Date.UTC(a, m - 1, d, 12) + dias * 86400000;
  const dt = new Date(t);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

/**
 * N meses à frente, no MESMO dia do mês. Dia 31 em mês de 30 cai no 30, e
 * fevereiro segura o que couber: uma mensalidade que "pula" um mês porque o
 * dia não existe é pior do que uma que vence dois dias antes.
 */
export function somarMeses(iso: string, meses: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  const alvo = new Date(Date.UTC(a, m - 1 + meses, 1, 12));
  const ultimo = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0, 12)).getUTCDate();
  const dia = Math.min(d, ultimo);
  return `${alvo.getUTCFullYear()}-${String(alvo.getUTCMonth() + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/** Dias inteiros entre duas datas ISO. Positivo quando `fim` é depois. */
export function diasEntre(inicio: string, fim: string): number {
  const p = (iso: string) => {
    const [a, m, d] = iso.split("-").map(Number);
    return Date.UTC(a, m - 1, d, 12);
  };
  return Math.round((p(fim) - p(inicio)) / 86400000);
}

/* ---------- até onde o horizonte enxerga ----------
   A janela da linha do horizonte do painel Hoje, em dias. Vive aqui e não na
   tela porque duas partes precisam do mesmo número e elas não podem
   discordar: a consulta corta os retornos que entram na linha, e o
   componente calcula a posição de cada dente sobre ela. Com o número escrito
   em dois lugares, um dente cairia fora da própria régua no dia em que
   alguém mudasse um só.

   Quatorze e não trinta: a linha existe para dizer "a máquina está
   carregada", não para planejar o mês. Em trinta dias os dentes se
   amontoam perto da esquerda e a forma para de significar alguma coisa. */
export const JANELA_HORIZONTE = 14;

/* Em que DIA de Maringá um timestamp do banco caiu. O banco grava em UTC, e
   um toque das 22h de sexta é `2026-08-15T01:00:00Z`: comparado como texto,
   ele aconteceu no sábado. Toda pergunta do tipo "isto foi hoje?" passa
   por aqui. */
export const diaEmSP = (timestamp: string) => ISO.format(new Date(timestamp));

/** Dias inteiros entre um timestamp do banco e hoje, no fuso de Maringá. */
export function diasDesde(timestamp: string | null, hoje = hojeSP()): number {
  if (!timestamp) return 0;
  return diasEntre(diaEmSP(timestamp), hoje);
}

/* ---------- a semana começa na segunda ----------
   A meta é "toques por semana", e semana de prospecção é a semana de
   trabalho: segunda a domingo. O padrão do JavaScript é domingo a sábado, o
   que jogaria o domingo de trabalho para dentro da semana seguinte e faria
   a régua da meta zerar no meio de um fim de semana produtivo. */
export function inicioDaSemana(iso: string): string {
  const [a, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d, 12));
  const diaDaSemana = dt.getUTCDay(); // 0 = domingo
  const recuo = diaDaSemana === 0 ? 6 : diaDaSemana - 1;
  return somarDias(iso, -recuo);
}

/** Rótulo curto de semana para o eixo do gráfico: "12/08". */
export const rotuloSemana = (iso: string) => dataCurta(iso).slice(0, 5);

export function dataCurta(iso: string | null): string {
  if (!iso) return "";
  const [a, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${a.slice(2)}`;
}

/* "hoje às 16:47", "ontem", "há 5 dias": para a linha da conversa no card
   (07/12/2026). Pelo dia de Maringá e não pelo relógio, para o servidor e o
   navegador escreverem a mesma coisa. */
export function quandoFoi(timestamp: string | null | undefined, hoje = hojeSP()): string {
  if (!timestamp) return "";
  const dias = diasDesde(timestamp, hoje);
  if (dias <= 0)
    return `hoje às ${new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit" }).format(new Date(timestamp))}`;
  if (dias === 1) return "ontem";
  return `há ${dias} dias`;
}

export function horaCurta(timestamp: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

/* ============================================================
   DINHEIRO
   ============================================================ */
const BRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export const dinheiro = (v: number | null | undefined) => (v ? BRL.format(v) : "");

/* Forma compacta para cabeçalho de coluna, onde a soma de sete cards não
   pode empurrar a contagem para fora. "R$ 24 mil" em vez de "R$ 24.000". */
export function dinheiroCurto(v: number | null | undefined): string {
  if (!v) return "";
  if (v >= 1000) {
    const mil = v / 1000;
    return `R$ ${mil % 1 === 0 ? mil : mil.toFixed(1).replace(".", ",")} mil`;
  }
  return BRL.format(v);
}

/* ============================================================
   URGÊNCIA — a pergunta do painel Hoje

   Quatro respostas, e a ordem delas é a ordem de leitura da tela:
   atrasado primeiro, hoje depois, sem_passo por último. `agendado` é o
   estado saudável, e por isso ele não aparece em lugar nenhum do painel:
   lead com data futura é lead que não precisa de nada agora.
   ============================================================ */
export type Urgencia = "atrasado" | "hoje" | "agendado" | "sem_passo";

/* ---------- QUEM PROCUROU O ESTÚDIO (18/09/2026) ----------
   Tráfego pago e formulário do site são a mesma coisa para a fila: a
   pessoa preencheu, está esperando, e cada hora que passa esfria. O
   garimpo é o contrário: ninguém está esperando. É a linha que separa a
   fila em duas metades (quem pediu primeiro, quem foi garimpado depois)
   e que dá ao Hoje o monte "Anúncio e site". Indicação fica de fora: é
   morna, mas ninguém preencheu nada. */
export const procurouOEstudio = (lead: Pick<Lead, "origem">): boolean =>
  lead.origem === "trafego_pago" || lead.origem === "inbound";

/* ---------- CONTATO QUENTE (06/10/2026) ----------
   Quem está esperando EU falar, e por isso abre a fila do dia. Dois casos:
     1. a última palavra da conversa é da pessoa: escreveu no WhatsApp,
        preencheu o formulário de novo, respondeu o garimpo. Vale para
        qualquer origem, porque quem responde deixou de ser garimpo;
     2. procurou o estúdio e ainda não recebeu nada meu (zero saídas).
   O caso que pediu a regra: quem chega pela bio, pelo site ou pela
   landing e escreve direto no WhatsApp não vira card sozinho (o leitor
   ignora número que não é lead), é anotado à mão, e o "Anotar lead"
   nascia como Prospecção: o card caía na metade do garimpo, que anda do
   mais parado para o mais novo, então o recém-chegado ia para o FIM da
   fila de 500. Em 06/10 havia ainda 50 cards do formulário sem nenhuma
   mensagem minha, atrás de quem eu já estava cobrando.
   O que nunca fazer: usar a data de cadastro para ordenar quem é quente.
   Um card de agosto que me escreveu hoje é o mais quente da fila. */
export const contatoQuente = (
  lead: Pick<LeadPainel, "origem" | "toques" | "toques_entrada" | "saidas_seguidas">,
): boolean =>
  (lead.toques_entrada > 0 && lead.saidas_seguidas === 0) ||
  (procurouOEstudio(lead) && lead.toques === lead.toques_entrada);

/* ---------- A AMOSTRA PARADA (09/10/2026) ----------
   Quem tem uma vitrine de amostra no ar (`prod_lojas.previa_url`) e está
   em silêncio: a última palavra é minha (`saidas_seguidas` de 1 para
   cima). Em 09/10 eram cerca de 46 vitrines prontas na Vercel com o card
   parado em Prévia, Contatado, Follow-up e Lista, e o Rafael decidiu voltar
   a cada uma UMA vez com a condição única de R$ 899 e tirar do ar quem não
   seguir. É o monte "Amostra no ar" do Hoje, e o modal abre neste
   template quando o monte está escolhido.
   Ficam de fora Proposta e Negociação, que já viram preço (a condição
   única por cima de uma proposta aberta seria desconto em cima de
   desconto), e quem respondeu por último, que está esperando EU falar. */
export const TITULO_AMOSTRA_PRONTA = "Amostra pronta: condição única";

const ETAPAS_DA_AMOSTRA = new Set(["lista", "contatado", "follow_up", "previa"]);

/* E o card sem histórico NENHUM (zero toques, nem o formulário) também
   entra: é a vitrine feita fora do CRM que o `ligar-vitrines.ts` ganhou
   card em 09/10 (Sejanous, Princess...). O CRM não sabe o que já foi dito,
   e o Rafael decidiu que elas vão no lote. Quem só preencheu o formulário
   (toque de entrada, nenhuma saída) continua fora: esse pede a entrega. */
export const amostraParada = (
  lead: Pick<LeadPainel, "estagio" | "previa_url" | "saidas_seguidas" | "toques">,
): boolean =>
  Boolean(lead.previa_url) && ETAPAS_DA_AMOSTRA.has(lead.estagio) && (lead.saidas_seguidas > 0 || lead.toques === 0);

/* ---------- o lote da condição única (09/10/2026) ----------
   O monte "Amostra no ar" mostra TODA amostra parada, com ou sem retorno
   marcado (o Rafael: "o CRM não está puxando a maioria"). Mas a condição
   sai uma vez só, e quem acabou de recebê-la continua "sem resposta":
   sem este corte, o card voltaria ao monte no dia seguinte, pedindo a
   mesma mensagem de novo. Quem teve toque desde o começo do lote já
   recebeu, e sai. Para um lote novo, mudar a data. */
export const INICIO_DO_LOTE_DA_AMOSTRA = "2026-10-09";

export const amostraNoLote = (
  lead: Pick<LeadPainel, "estagio" | "previa_url" | "saidas_seguidas" | "toques" | "ultimo_toque_em">,
): boolean =>
  amostraParada(lead) && !(lead.ultimo_toque_em && diaEmSP(lead.ultimo_toque_em) >= INICIO_DO_LOTE_DA_AMOSTRA);

/* Quando a pessoa chegou: o último toque (que, no quente, é dela) ou o
   cadastro, para o card anotado sem toque nenhum. */
export const momentoDoContato = (lead: Pick<Lead, "ultimo_toque_em" | "created_at">): string =>
  lead.ultimo_toque_em ?? lead.created_at;

/* ---------- A FALA LIMPA (07/12/2026) ----------
   O resumo de um toque carrega o jeito como ele foi registrado: a varredura
   grava `WhatsApp (varredura de 07/12): "texto"`, o modal grava
   `Título do template · "texto"`. O card mostra só o que foi dito. Quando o
   resumo é só um título ("Preencheu o formulário"), ele mesmo é a fala. */
export function limparFala(resumo: string | null | undefined): string {
  if (!resumo) return "";
  let t = resumo.trim();
  const citado = t.match(/"([\s\S]+)"\s*$/);
  if (citado) t = citado[1];
  t = t.replace(/^WhatsApp \([^)]*\):\s*/, "").replace(/^\[áudio\]\s*/, "(áudio) ");
  return t.replace(/\s+/g, " ").trim();
}

/* ---------- A GELADEIRA AUTOMÁTICA (07/12/2026) ----------
   Decisão do Rafael: 494 de 763 cards estavam "atrasados", e aviso em tudo
   não avisa de nada. Quem recebeu a minha última mensagem e não teve toque
   nenhum em 30 dias vai para a Geladeira, com retorno em 60 dias (ele volta
   ao Hoje nessa data, não some). Conversa, Proposta e Negociação ficam de
   fora: ali a pessoa já falou, e a decisão é minha. */
export const DIAS_PARA_GELADEIRA = 30;
export const ETAPAS_QUE_ESFRIAM: readonly Estagio[] = ["lista", "contatado", "follow_up", "previa"];
export function vaiParaGeladeira(
  lead: Pick<Lead, "estagio" | "proxima_acao_em" | "ultimo_toque_em" | "created_at"> & { saidas_seguidas: number },
  hoje = hojeSP(),
): boolean {
  if (!ETAPAS_QUE_ESFRIAM.includes(lead.estagio)) return false;
  if ((lead.saidas_seguidas ?? 0) < 1) return false;
  if (lead.proxima_acao_em && lead.proxima_acao_em >= hoje) return false;
  return diasDesde(lead.ultimo_toque_em ?? lead.created_at, hoje) > DIAS_PARA_GELADEIRA;
}

export function urgencia(lead: Pick<Lead, "estagio" | "proxima_acao_em">, hoje = hojeSP()): Urgencia {
  if (!ehAtivo(lead.estagio)) return "agendado";
  if (!lead.proxima_acao_em) return "sem_passo";
  if (lead.proxima_acao_em < hoje) return "atrasado";
  if (lead.proxima_acao_em === hoje) return "hoje";
  return "agendado";
}

/* ============================================================
   TEMPERATURA — quanto tempo o lead está parado no mesmo estágio

   Os cortes vêm do escopo: 8 a 14 dias é "esfriando", 15 ou mais é "frio".
   Não vale para ganho e perdido, que são destinos: um projeto ganho há
   noventa dias não está frio, está entregue.
   ============================================================ */
export type Temperatura = "normal" | "esfriando" | "frio";

export function temperatura(
  lead: Pick<Lead, "estagio" | "entrou_no_estagio_em">,
  hoje = hojeSP(),
): { estado: Temperatura; dias: number } {
  const dias = diasDesde(lead.entrou_no_estagio_em, hoje);
  /* A geladeira entra na mesma isenção de ganho e perdido, e pelo mesmo
     motivo: "parado" é uma acusação, e um lead que está parado PORQUE FOI
     GUARDADO não está esfriando, está esperando a data. Sem esta linha, um
     lead posto na geladeira por sessenta dias apareceria como "Parado 60
     dias" em vez de "Volta 19/10" no dia seguinte ao sexagésimo, e o papel
     da ficha desbotaria por obedecer. */
  if (!ehAtivo(lead.estagio) || lead.estagio === "geladeira") return { estado: "normal", dias };
  if (dias >= 15) return { estado: "frio", dias };
  if (dias >= 8) return { estado: "esfriando", dias };
  return { estado: "normal", dias };
}

/* REGRA DOS 2 RETORNOS. Sugestão visual, nunca ação: o card mostra o aviso
   e o Rafael decide. Um lead que não respondeu duas vezes pode estar de
   férias, e mover sozinho para perdido seria o CRM inventando um fato. */
export const doisRetornos = (lead: Pick<LeadPainel, "saidas_seguidas">) => lead.saidas_seguidas >= 2;

/* ============================================================
   A ESCADA DO SILÊNCIO

   Um lead que não respondeu não precisa da mesma frase de novo, mais
   educada. Precisa de OUTRO TRABALHO. Repetir "passando para não sumir"
   três vezes é a forma mais rápida de virar a pessoa que a gente arquiva
   sem ler, porque cada mensagem dessas custa alguma coisa para quem
   recebe e não traz nada de novo. Então cada degrau tem uma função
   diferente, e nenhuma delas é insistir:

   1º retorno .. TROCA A PERGUNTA. A primeira pode ter sido a errada, ou
                 ter chegado numa terça de movimento. Curto, sem cobrança,
                 sem "você viu minha mensagem?" (que só faz a pessoa
                 lembrar que escolheu não responder).
   2º retorno .. PARA DE PEDIR E MOSTRA. Nada de pergunta: uma prova do
                 trabalho, de graça, sem pedir nada em troca. É o único
                 degrau em que o link é bem-vindo, porque agora ele é o
                 presente e não a isca.
   3º ......... ENCERRA. A saída honrosa é o que mais recebe resposta em
                 prospecção, e é a única honesta: sem culpa, sem "última
                 chance", dizendo de verdade que vai parar de chamar.

   O CRM SUGERE, o Rafael decide: mesma regra do aviso dos 2 retornos. E
   ele só palpita em quem NUNCA respondeu, porque a partir da primeira
   resposta quem conduz é a conversa, não a escada (aí entra o
   SugerirResposta, que lê a linha do tempo).
   ============================================================ */
export type Degrau = {
  categoria: "abertura_fria" | "abertura_morna" | "follow_up" | "encerramento";
  /* Qual template DAQUELA categoria, na ordem em que eles chegam da
     consulta, que é `order("ordem")` em lib/crm/dados.ts: o primeiro
     retorno é o primeiro follow-up, o segundo é o segundo. Por isso a
     coluna `ordem` deixou de ser só arrumação de tela e passou a
     significar alguma coisa; a migração de 19/08 renumera tudo por causa
     disso. Um terceiro follow-up escrito à mão não vira degrau 3 sozinho:
     depois de dois retornos no vácuo, o próximo passo honesto é encerrar,
     e é isso que a escada devolve. */
  indice: number;
  /* Quando a categoria tem mais de um texto e a ordem não basta: o
     começo do título que a escada quer (o "Chegou pelo anúncio" entre as
     aberturas mornas). Quem procura cai no índice se não achar. */
  titulo?: string;
  porque: string;
};

/* O começo do título do único template que pode ser o primeiro disparo
   de quem veio do anúncio. Vive aqui e não no banco porque é a escada
   que o escolhe; mudar o título no CRM sem mudar aqui devolve a abertura
   fria para quem preencheu o formulário. */
export const TITULO_CHEGOU_PELO_ANUNCIO = "Chegou pelo anúncio:";
/* E o irmão dele para o card cujo @ a Meta não achou: a /api/lead deixa a
   nota "@ NÃO CONFERIDO NA META" no cadastro, e o primeiro toque desse
   card pede o @ certo em vez de se apresentar como se tivesse aberto o
   perfil (21/09/2026). */
export const TITULO_ARROBA_NAO_ABRIU = "Chegou pelo anúncio, mas o @ não abriu";
export const arrobaNaoConferido = (lead: Pick<LeadPainel, "notas">) =>
  /NÃO CONFERIDO NA META/i.test(lead.notas ?? "");
/* A abertura das lojas de celular do garimpo (01/10/2026). As 40 de
   Cascavel vieram do Google Maps, quase nenhuma com @, e a abertura fria
   de sempre fingia ser cliente que "entrou no perfil", com a prévia só no
   terceiro toque. O Rafael pediu direto: quem sou, a prévia grátis já na
   primeira mensagem, e a pergunta do aparelho que mais sai. */
export const TITULO_LOJA_DE_CELULAR = "Loja de celular:";
/* A abertura fria de todo lead que não é de celular (06/11/2026). Até
   aqui a escada caía no índice 0, o "Primeiro toque, só a pergunta", que
   fingia ser cliente ("entrei no perfil procurando..."). O Rafael escolheu
   a da Loja online: diz quem é, o que faz, e pede licença para mostrar. */
export const TITULO_LOJA_ONLINE_FRIA = "Loja online: o que eu faço";
/* A LOJA ONLINE TEM OS TEXTOS DELA (10/11/2026). Quem chegava pelo anúncio
   da /loja-online recebia "Você pediu a vitrine grátis": a @isis._sttore
   estava no topo da fila assim em 10/11. O card da Loja online nasce como
   e-commerce (a /api/lead grava o tipo), e é por ele que a escada e a
   etapa escolhem. O que nunca fazer: citar caso ou número de venda nesses
   textos enquanto o checkout não estiver no ar em loja nenhuma. */
export const TITULO_ANUNCIO_LOJA_ONLINE = "Loja online: chegou pelo anúncio";
export const TITULO_AMOSTRA_LOJA_ONLINE = "Loja online: amostra pronta";
export const ehLojaOnline = (lead: Pick<LeadPainel, "tipo_projeto">) => lead.tipo_projeto === "ecommerce";
export const ehLojaDeCelularTitulo = (titulo: string) => titulo.startsWith(TITULO_LOJA_DE_CELULAR);
/* A volta da prévia sem resposta (ver templateDaEtapa). */
export const TITULO_PREVIA_NOVIDADE = "Prévia sem resposta:";
export const ehLojaDeCelular = (lead: Pick<LeadPainel, "nicho">) =>
  /celular|iphone/i.test(lead.nicho ?? "");
/* A abertura do atacado (14/12/2026). O garimpo do dia trouxe 23 atacados e
   distribuidoras, e a escada sugeria a eles o texto de varejo ("a cliente
   escolhe a peça, paga no Pix ou no cartão"). O Rafael aprovou uma abertura
   própria, de três que leu: quem compra é o LOJISTA, que monta o pedido, e
   ele chega pronto no WhatsApp. O produto continua se chamando loja online
   ("loja online eu quero que fale"), nunca catálogo. Nunca prometer aqui
   pedido mínimo, grade nem preço escondido: a vitrine não foi conferida
   para isso. O atacado vem antes do celular: "distribuidora de acessórios
   para celular" é atacado. */
export const TITULO_ATACADO = "Atacado:";
export const ehAtacado = (lead: Pick<LeadPainel, "nicho">) => /atacad|distribuid/i.test(lead.nicho ?? "");
export const ehAtacadoTitulo = (titulo: string) => titulo.startsWith(TITULO_ATACADO);

export function degrauDoSilencio(
  lead: Pick<LeadPainel, "toques" | "toques_entrada" | "saidas_seguidas" | "origem" | "notas" | "nicho" | "tipo_projeto">,
): Degrau | null {
  /* ---------- o formulário não é resposta (21/09/2026) ----------
     O card que nasce do anúncio já nasce com UM toque de entrada: a
     /api/lead grava o envio do formulário como interação recebida (e
     cada reenvio grava outra). Para a escada isso lia como "já
     respondeu", o degrau saía nulo e o modal caía no primeiro template
     da lista, a abertura fria, para quem tinha acabado de pedir a
     vitrine. Para quem veio do anúncio, a conta é outra: enquanto eu
     não mandei NADA (nenhuma saída no histórico), o toque da vez é a
     apresentação; depois da primeira saída, vale o silêncio desde ela
     (`saidas_seguidas`, que zera quando a pessoa responde de verdade). */
  if (lead.origem === "trafego_pago") {
    const saidas = lead.toques - lead.toques_entrada;
    if (saidas === 0) {
      if (arrobaNaoConferido(lead)) {
        return {
          categoria: "abertura_morna",
          indice: 0,
          titulo: TITULO_ARROBA_NAO_ABRIU,
          porque: "Veio do anúncio e o @ do cadastro não abriu na Meta: o primeiro toque pede o @ certo",
        };
      }
      if (ehLojaOnline(lead)) {
        return {
          categoria: "abertura_morna",
          indice: 0,
          titulo: TITULO_ANUNCIO_LOJA_ONLINE,
          porque: "Pediu a amostra da Loja online no anúncio e ninguém falou com ela ainda",
        };
      }
      return {
        categoria: "abertura_morna",
        indice: 0,
        titulo: TITULO_CHEGOU_PELO_ANUNCIO,
        porque: "Veio do anúncio e ninguém falou com ela ainda: o primeiro toque diz quem sou e o que ela pediu",
      };
    }
    if (lead.saidas_seguidas === 0) return null;
  } else if (lead.toques_entrada > 0) {
    return null;
  }

  const n = lead.saidas_seguidas;
  if (n === 0) {
    if (ehAtacado(lead)) {
      return {
        categoria: "abertura_fria",
        indice: 0,
        titulo: TITULO_ATACADO,
        porque: "Atacado ou distribuidora que ninguém chamou ainda: a loja online para o lojista montar o pedido",
      };
    }
    if (ehLojaDeCelular(lead)) {
      return {
        categoria: "abertura_fria",
        indice: 0,
        titulo: TITULO_LOJA_DE_CELULAR,
        porque: "Loja de celular que ninguém chamou ainda: a prévia grátis já na primeira mensagem",
      };
    }
    return {
      categoria: "abertura_fria",
      indice: 0,
      titulo: TITULO_LOJA_ONLINE_FRIA,
      porque: "Ninguém falou com este lead ainda",
    };
  }
  if (n === 1) {
    return {
      categoria: "follow_up",
      indice: 0,
      porque: "Uma mensagem, sem resposta: troque a pergunta em vez de repetir",
    };
  }
  if (n === 2) {
    return {
      categoria: "follow_up",
      indice: 1,
      porque: "Duas sem resposta: pare de pedir e mostre alguma coisa",
    };
  }
  return {
    categoria: "encerramento",
    indice: 0,
    porque: `${n} toques sem resposta: a saída honrosa recebe mais resposta que o quarto pedido`,
  };
}

/* ============================================================
   O TEMPLATE DA ETAPA

   A escada do silêncio cuida de quem nunca respondeu; quem já respondeu
   caía sempre na mensagem 2 da pesquisa, que é texto de APRESENTAÇÃO. O
   caso real foi a Carina Melo em Negociação com o modal abrindo na
   revelação do primeiro contato ("tipo cada etapa tinha que ter um
   template", 24/08). De Prévia em diante o funil já tem categoria de
   template própria, então a etapa escolhe a partida.

   O índice segue a mesma lógica da escada: `saidas_seguidas` zera a cada
   resposta, então zero significa "é a minha vez de mandar" (o envio da
   prévia, o envio da proposta) e um ou mais significa "mandei e ficou no
   vácuo" (a cobrança daquela etapa). Clamp em quem usa, porque objeção e
   reativação têm um texto só.

   Até `conversa` a resposta é null de propósito: ali a mensagem 2 da
   pesquisa e a escada continuam sendo os textos certos.
   ============================================================ */
export function templateDaEtapa(
  lead: Pick<LeadPainel, "estagio" | "saidas_seguidas" | "tipo_projeto">,
): { categoria: CategoriaTemplate; indice: number; titulo?: string; porque: string } | null {
  const cobrando = lead.saidas_seguidas > 0;
  /* A entrega da amostra da Loja online é outra mensagem: a da vitrine diz
     "A vitrine da {empresa} ficou pronta". */
  if (lead.estagio === "previa" && !cobrando && ehLojaOnline(lead)) {
    return { categoria: "previa", indice: 0, titulo: TITULO_AMOSTRA_LOJA_ONLINE, porque: "Loja online em Prévia: a mensagem da vez é a entrega da amostra" };
  }
  switch (lead.estagio) {
    case "previa":
      /* Com silêncio, o índice 1 da categoria é a MENSAGEM DO PREÇO (#10):
         o modal sugeria o preço a quem nem reagiu à amostra, contra a regra
         de que o preço só sai depois da reação. A leitura de 01/11/2026
         (212 conversas) achou ~16 "você tem interesse?" sem uma resposta;
         a volta é com novidade, e vai pelo título para não depender da
         ordem da categoria, que cresceu para 17. */
      return {
        categoria: "previa",
        indice: cobrando ? 2 : 0,
        titulo: cobrando ? TITULO_PREVIA_NOVIDADE : undefined,
        porque: cobrando
          ? "Prévia mandada e silêncio: volte com novidade na vitrine, não com cobrança"
          : "Lead em Prévia: a mensagem da vez é a entrega da prévia",
      };
    case "proposta":
      return {
        categoria: "proposta",
        indice: cobrando ? 1 : 0,
        porque: cobrando
          ? "Proposta mandada, sem resposta: cobre a decisão"
          : "Lead em Proposta: a mensagem da vez é o envio da proposta",
      };
    case "negociacao":
      return {
        categoria: "objecao",
        indice: 0,
        porque: "Lead em Negociação: a conversa agora é destravar o fechamento, não se apresentar",
      };
    case "geladeira":
      return {
        categoria: "reativacao",
        indice: 0,
        porque: "Lead na geladeira: a mensagem da vez é a reativação",
      };
    default:
      return null;
  }
}

/* ============================================================
   O TRILHO DO FUNIL — para onde um toque leva o lead

   Ele morava dentro de `registrarToque` (app/crm/acoes.ts) e subiu para cá
   em 20/08 pelo motivo de sempre nesta pasta: agora a TELA também precisa
   da resposta, para escrever "vai para a geladeira" embaixo do botão antes
   de o Rafael apertar. Duas metades calculando destino por conta própria é
   o desenho que produz um modal prometendo uma coisa e um servidor
   gravando outra.

   O toque registrado JÁ DIZ em que pé o lead está, e obrigar a arrastar o
   card depois de cada mensagem é registrar o mesmo fato duas vezes.

   ---------- a saída anda sozinha só nos degraus mecânicos ----------
     saída em lista ........ contatado   (a primeira mensagem foi)
     saída em contatado .... follow_up   (segunda sem resposta é follow-up
                                          por definição)
   De conversa em diante nada anda sozinho: prévia, proposta e negociação
   são julgamento do Rafael, não consequência de um toque.

   ---------- a entrada anda pelo TEOR, não pela direção ----------
   Esta é a mudança de 20/08. Antes, qualquer entrada em lista/contatado/
   follow_up virava Conversa, o que promovia um "não tenho interesse" a
   lead vivo e devolvia ele na fila do dia seguinte pedindo a mensagem 2.
   Agora quem decide é a resposta:

     interesse .. Conversa, e só a partir dos três primeiros estágios
     depois ..... Geladeira, de QUALQUER estágio ativo
     nao ........ Perdido, de QUALQUER estágio ativo

   Sem teor (o registro automático do modal de mensagem e do SugerirResposta,
   onde a pessoa demonstrou interesse pelo simples fato de ter escrito) o
   comportamento é o antigo: `interesse`.

   Devolve `null` quando o toque não move nada, que é o caso mais comum.
   ============================================================ */
export function destinoDoToque(
  direcao: Direcao,
  estagio: Estagio,
  resposta?: Resposta,
): Estagio | null {
  if (direcao === "saida") {
    if (estagio === "lista") return "contatado";
    if (estagio === "contatado") return "follow_up";
    return null;
  }

  /* As duas saídas do teor valem de onde quer que o lead esteja: um "é
     não" depois da proposta é tão final quanto um "é não" na abertura, e
     mandar a decisão para o quadro só porque o lead já andou seria pedir
     um arrasto para registrar um fato que acabou de ser registrado. Fora
     de estágio ativo (ganho, perdido) ninguém mexe: reabrir um negócio é
     decisão de quadro. */
  if (!ehAtivo(estagio)) return null;
  if (resposta === "nao") return "perdido";
  if (resposta === "depois") return "geladeira";
  if (["lista", "contatado", "follow_up"].includes(estagio)) return "conversa";
  return null;
}

/* O passo e o prazo que cada destino ganha QUANDO O CAMPO ESTÁ VAZIO. O que
   o Rafael digitou vence sempre; isto só existe porque a primeira versão do
   trilho parava o card por falta de próximo passo e a Mister Tattoo ficou na
   Lista com a mensagem já mandada. Nos degraus mecânicos o próximo passo
   também é mecânico.

   Sessenta dias para a geladeira, e não trinta: quem diz "mais pra frente"
   quase nunca quer dizer "mês que vem", e voltar cedo demais transforma a
   reativação num quarto follow-up. O modal deixa a data à mão para os casos
   em que a pessoa deu um mês. */
export const PADRAO_DO_DESTINO: Partial<Record<Estagio, { passo: string; dias: number }>> = {
  contatado: { passo: "Cobrar retorno no WhatsApp", dias: 3 },
  follow_up: { passo: "Cobrar retorno no WhatsApp", dias: 3 },
  conversa: { passo: "Responder a conversa", dias: 0 },
  geladeira: { passo: "Reativar: pediu para chamar mais pra frente", dias: 60 },
};

/* ============================================================
   UM SINAL POR FICHA

   A primeira versão da ficha mostrava tudo o que sabia ao mesmo tempo:
   "ATRASADO 5 DIAS", "FRIO: 22 DIAS PARADO", "R$ 2.500" e "2 RETORNOS SEM
   RESPOSTA", os quatro em mono maiúscula de 9,5px, um embaixo do outro.
   Quatro avisos do mesmo tamanho e da mesma voz não são quatro avisos: são
   ruído, e o olho para de ler todos eles. Numa coluna com oito cards, isso
   é a diferença entre ver o quadro e ler o quadro.

   Agora a ficha tem UM sinal, escolhido por esta escada. A ordem não é
   estética, é a ordem em que os fatos mudam o que fazer AGORA:

     1. sem próximo passo   este lead não está em fila nenhuma e vai sumir
     2. atrasado            já venceu, e o número de dias é a dívida
     3. dois retornos       falei e não responderam; a decisão é encerrar
                            ou espaçar
     4. é hoje              foi marcado para agora
     5. parado N dias       esfriando ou frio
     6. volta DD/MM         saudável, e por isso o sinal mais quieto

   ---------- o que NÃO se perde ao mostrar um só ----------
   A temperatura continua visível: ela é o TOM DO PAPEL da ficha, não uma
   frase. Um lead frio e atrasado aparece como papel desbotado com o sinal
   rosa em cima, e as duas informações chegam juntas sem competir por linha.
   O ticket também sai daqui: ele é um número, não um estado, e vive na voz
   de display do lado direito do nome.

   ---------- a única linha com dois fatos ----------
   Atrasado E sem resposta é a pior combinação possível de um lead, e é a
   única que ganha a segunda metade da frase. Um caso, uma exceção: se toda
   linha pudesse ter dois fatos, a escada não teria servido para nada.
   ============================================================ */
export type TomDoSinal = "alerta" | "agora" | "morno" | "quieto";

export function sinalDaFicha(
  lead: Pick<
    LeadPainel,
    "estagio" | "proxima_acao_em" | "entrou_no_estagio_em" | "saidas_seguidas" | "motivo_perda" | "valor_fechado"
  > & { cobranca?: LeadPainel["cobranca"] },
  hoje = hojeSP(),
): { texto: string; tom: TomDoSinal } {
  /* ---------- O DEGRAU QUE O DINHEIRO ABRIU (20/08) ----------
     Ele vem antes de tudo, inclusive de ganho e perdido, e a justificativa
     é curta: nada em prospecção é mais urgente do que dinheiro já ganho e
     não recebido. Um cliente em Ganho mostrava "Ganho" e mais nada, ou
     seja, a ficha do único caso em que o estúdio já entregou e ainda não
     recebeu era a mais silenciosa do quadro.

     A regra do UM SINAL POR FICHA continua valendo: este é um sinal, não
     um quarto aviso empilhado. */
  if (lead.cobranca) {
    const atraso = diasDesde(lead.cobranca.quando, hoje);
    if (atraso > 0) {
      return {
        texto: `A receber ${dinheiro(lead.cobranca.saldo)}, venceu há ${atraso} ${atraso === 1 ? "dia" : "dias"}`,
        tom: "alerta",
      };
    }
    return { texto: `A receber ${dinheiro(lead.cobranca.saldo)} hoje`, tom: "agora" };
  }

  if (lead.estagio === "ganho") return { texto: "Ganho", tom: "agora" };
  if (lead.estagio === "perdido") {
    return {
      texto: lead.motivo_perda ? `Perdido: ${NOME_MOTIVO_CURTO[lead.motivo_perda]}` : "Perdido",
      tom: "quieto",
    };
  }

  const urg = urgencia(lead, hoje);
  const semResposta = doisRetornos(lead);

  /* Sem próximo passo, a ficha JÁ diz isso de dois jeitos: o filete de
     margem está interrompido e a linha de ação diz "Decida o próximo
     passo". Um terceiro "Sem próximo passo" aqui seria a mesma frase pela
     terceira vez no mesmo objeto. Então o sinal aproveita a linha para
     dizer o que ninguém sabe: há quanto tempo isso está parado. */
  if (urg === "sem_passo") {
    if (semResposta) return { texto: `${lead.saidas_seguidas} toques sem resposta`, tom: "alerta" };
    const { dias } = temperatura(lead, hoje);
    /* "Parado 0 dias" é o que um lead anotado agora mostrava, e é uma frase
       que acusa alguém de nada: ninguém está atrasado no minuto em que
       entra. No primeiro dia o sinal diz que ele é novo, que é o fato. */
    if (dias === 0) return { texto: "Entrou hoje", tom: "quieto" };
    return {
      texto: `Parado ${dias} ${dias === 1 ? "dia" : "dias"}`,
      tom: dias >= 15 ? "alerta" : "morno",
    };
  }

  if (urg === "atrasado") {
    const atraso = diasDesde(lead.proxima_acao_em, hoje);
    const base = `Atrasado ${atraso} ${atraso === 1 ? "dia" : "dias"}`;
    return { texto: semResposta ? `${base}, ${lead.saidas_seguidas} sem resposta` : base, tom: "alerta" };
  }

  if (semResposta) return { texto: `${lead.saidas_seguidas} toques sem resposta`, tom: "alerta" };
  if (urg === "hoje") return { texto: "É hoje", tom: "agora" };

  const { estado, dias } = temperatura(lead, hoje);
  if (estado !== "normal") return { texto: `Parado ${dias} dias`, tom: "morno" };

  return { texto: `Volta ${dataCurta(lead.proxima_acao_em).slice(0, 5)}`, tom: "quieto" };
}

/* A forma curta do motivo, para caber numa linha de card. A forma inteira
   (lib/crm/tipos.ts) continua sendo a do dropdown e da tela de métricas,
   onde há espaço e onde a frase precisa ser precisa. */
const NOME_MOTIVO_CURTO: Record<MotivoPerda, string> = {
  preco: "preço",
  sem_interesse: "sem interesse",
  sem_resposta: "sumiu",
  timing: "timing",
  fechou_com_outro: "outro fornecedor",
  fora_do_perfil: "fora do perfil",
  desistiu: "desistiu",
};

/* ============================================================
   AS EXIGÊNCIAS DE CADA PASSAGEM (regras 1 a 4)

   `exigencias` diz o que aquele estágio pede. `oQueFalta` confere contra o
   lead e contra o que o modal já coletou, e devolve os campos que ainda
   estão vazios. O servidor chama a mesma função antes de gravar: a tela
   abre o modal por cortesia, o servidor recusa por segurança.
   ============================================================ */
export type CampoExigido =
  | "proximo_passo"
  | "proxima_acao_em"
  | "ticket_estimado"
  | "motivo_perda"
  | "valor_fechado"
  | "fechado_em";

export function exigencias(estagio: Estagio): CampoExigido[] {
  if (estagio === "perdido") return ["motivo_perda"];
  if (estagio === "ganho") return ["valor_fechado", "fechado_em"];
  // Todo estágio ativo pede próximo passo com data (regra 1). Proposta pede
  // o ticket por cima (regra 4): proposta sem valor estimado é o que faz a
  // soma do pipeline mentir justo na coluna que mais importa.
  const base: CampoExigido[] = ["proximo_passo", "proxima_acao_em"];
  return estagio === "proposta" ? [...base, "ticket_estimado"] : base;
}

export type Passagem = {
  proximo_passo?: string | null;
  proxima_acao_em?: string | null;
  ticket_estimado?: number | null;
  motivo_perda?: MotivoPerda | null;
  valor_fechado?: number | null;
  fechado_em?: string | null;
};

const vazio = (v: unknown) =>
  v === null || v === undefined || (typeof v === "string" && v.trim() === "");

export function oQueFalta(estagio: Estagio, lead: Lead, coletado: Passagem = {}): CampoExigido[] {
  return exigencias(estagio).filter((campo) => {
    const novo = coletado[campo];
    // O que o modal mandou vale; o que ele não mandou cai para o que o lead
    // já tinha. É isso que faz "mover um lead que já tem próximo passo
    // marcado" não abrir modal nenhum.
    const valor = novo === undefined ? lead[campo] : novo;
    if (vazio(valor)) return true;
    if (campo === "proxima_acao_em" || campo === "fechado_em") return !dataValida(valor);
    if (campo === "ticket_estimado" || campo === "valor_fechado")
      return typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0;
    if (campo === "motivo_perda") return !MOTIVOS_PERDA.includes(valor as MotivoPerda);
    return false;
  });
}

export const NOME_CAMPO: Record<CampoExigido, string> = {
  proximo_passo: "Próximo passo",
  proxima_acao_em: "Data do próximo passo",
  ticket_estimado: "Ticket estimado",
  motivo_perda: "Motivo da perda",
  valor_fechado: "Valor fechado",
  fechado_em: "Data do fechamento",
};

/* ---------- A FORMA DE UMA PALAVRA, PARA O CARD EM VOO ----------
   `NOME_CAMPO` é o rótulo do formulário, onde a frase precisa ser precisa
   porque alguém vai preencher. Estas são as mesmas exigências ditas dentro
   do cabeçalho de uma coluna de 210px, enquanto a mão está no ar: ali cabe
   uma palavra por campo e não cabe mais nada. */
const CAMPO_EM_UMA_PALAVRA: Record<CampoExigido, string> = {
  proximo_passo: "passo",
  proxima_acao_em: "data",
  ticket_estimado: "ticket",
  motivo_perda: "motivo",
  valor_fechado: "valor",
  fechado_em: "data",
};

/* O que aquela coluna vai pedir deste lead, em uma linha. Devolve string
   vazia quando não vai pedir nada, e é essa string vazia que faz a coluna
   ficar calada: no quadro inteiro, quem fala é só quem vai cobrar.

   O `Set` não é preciosismo: ganho exige `valor_fechado` e `fechado_em`, que
   viram "valor" e "data", mas proposta exige `proxima_acao_em` junto de
   outros, e sem ele um dia sai "pede data e data". */
export function oQuePede(falta: CampoExigido[], verbo = "Pede"): string {
  const nomes = [...new Set(falta.map((c) => CAMPO_EM_UMA_PALAVRA[c]))];
  if (!nomes.length) return "";
  const ultimo = nomes.pop() as string;
  return `${verbo} ${nomes.length ? `${nomes.join(", ")} e ${ultimo}` : ultimo}`;
}

/* ---------- O QUE É EXIGIDO EM TODA PARTE ----------
   A regra 1 vale em qualquer etapa ativa: todas pedem próximo passo com
   data. Então um lead sem próximo passo é recusado pelas sete colunas do
   quadro, e escrever a mesma exigência nas sete é dizer sete vezes a mesma
   coisa no segundo em que a pessoa mais precisa comparar uma com a outra.

   Isto devolve a exigência que TODAS as colunas fazem deste lead. Ela sai
   das colunas e vai para o card em voo, que é onde ela pertence: não é uma
   condição de destino, é uma falta do próprio lead, e ele a carrega para
   onde quer que vá. O que sobra na coluna é só o que é notícia ali. */
export function exigenciaDeTodas(estagios: readonly Estagio[], lead: Lead): CampoExigido[] {
  const porEstagio = estagios.map((e) => oQueFalta(e, lead));
  if (!porEstagio.length) return [];
  return porEstagio[0].filter((campo) => porEstagio.every((falta) => falta.includes(campo)));
}

/* ============================================================
   TEMPLATES

   Quatro variáveis do cadastro, e o que falta vira uma lacuna visível em
   vez de sumir. Um "Oi, !" enviado por engano custa o lead inteiro; um
   "Oi, [nome]!" na pré-visualização é impossível de não ver antes de
   mandar.

   E uma quinta que não vem do cadastro nem pode faltar: `{saudacao}`, que
   o relógio resolve no instante do envio. `{Saudacao}` é a mesma coisa
   com inicial maiúscula, para quem abre a frase com ela.

   ---------- as variáveis da oficina (18/09/2026) ----------
   Os toques da prévia saíam com colchetes para preencher à mão ("[link]",
   "[o que tem dentro]"), e o Rafael pediu que a mensagem já saísse pronta
   para enviar. O que preenche isso não é o cadastro do lead, é a loja da
   oficina vinculada a ele: `{link}` é o endereço da prévia no ar,
   `{pecas}` é quantas peças o catálogo tem, `{destaques}` são as três
   primeiras estreladas ("Samba, Air Force 1 Black Camel e Dunk Low
   Reverse") e `{topo}` é a primeira delas. `{instagram}` vem do cadastro
   mesmo, com o @ garantido. Sem oficina rodada, viram lacuna visível como
   as outras, e o aviso do modal diz o que falta.
   ============================================================ */
export type DadosOficina = {
  link: string | null;
  pecas: number | null;
  destaques: string[];
};

export type DadosTemplate = Pick<Lead, "nome" | "empresa" | "nicho" | "cidade"> & {
  instagram?: string | null;
  oficina?: DadosOficina | null;
  /* {saldo} (10/11): o que falta da parcela, para a cobrança sair com o
     valor escrito. Só o lead que deve o tem; nos outros vira lacuna. */
  cobranca?: { saldo: number } | null;
};

const VARIAVEIS_RE = /\{(nome|empresa|nicho|cidade|instagram|link|pecas|destaques|topo|saldo)\}/g;

/* "A, B e C": a lista lida como se fala, sem vírgula antes do "e". */
function listar(nomes: string[]): string | null {
  const lista = nomes.map((n) => n.trim()).filter(Boolean).slice(0, 3);
  if (!lista.length) return null;
  if (lista.length === 1) return lista[0];
  return `${lista.slice(0, -1).join(", ")} e ${lista[lista.length - 1]}`;
}

/* O card que nasce do formulário do anúncio sem nome de pessoa recebe o
   @ da loja como nome, e "Fala, @houseskateboarding! já abri o
   @houseskateboarding" foi mandado assim em 18/09. Um @ não é nome de
   gente: nesse caso a saudação sai sem nome ("Fala! Chegou aqui..."), e
   o @ continua entrando por {instagram}. */
function nomeDeGente(nome: string | null, arroba: string): string | null {
  const n = (nome ?? "").trim();
  if (!n || n.startsWith("@")) return null;
  if (arroba && n.replace(/^@+/, "").toLowerCase() === arroba.toLowerCase()) return null;
  return n;
}

/* ", {nome}" antes de pontuação sai inteiro quando não há nome de gente:
   "Fala, {nome}!" vira "Fala!" em vez de "Fala, [nome]!". */
const SEM_NOME_RE = /,\s*\{nome\}(?=\s*[!?.,])/g;

/* E o nome que ABRE a mensagem (10/11/2026): "{nome}, {saudacao}! atualizei
   a sua vitrine" saía como "[nome], bom dia! atualizei..." para todo card
   cujo nome é o @ da loja, que é quase todo lead do anúncio. Estava assim
   na "Prévia sem resposta" sugerida ao @denisddsstore. Sem nome de gente a
   abertura cai e a frase começa em maiúscula: "Bom dia! atualizei...". */
const NOME_NA_ABERTURA_RE = /^\{nome\},\s*(\{saudacao\})?([\s\S])?/;
const semNome = (conteudo: string) =>
  conteudo
    .replace(SEM_NOME_RE, "")
    .replace(NOME_NA_ABERTURA_RE, (_, saudacao: string | undefined, letra: string | undefined) =>
      saudacao ? `{Saudacao}${letra ?? ""}` : (letra ?? "").toUpperCase(),
    );

function valoresDe(lead: DadosTemplate, paraRender: boolean): Record<string, string | null> {
  const arroba = (lead.instagram ?? "").trim().replace(/^@+/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "");
  const o = lead.oficina ?? null;
  const nome = nomeDeGente(lead.nome, arroba);
  return {
    nome: nome ? (paraRender ? primeiroNome(nome) : nome) : null,
    /* O nome do Google Maps traz o slogan junto ("Eletrotok | Especialista
       em Celulares e Acessórios"); na mensagem vai só o nome da loja. */
    empresa: lead.empresa ? lead.empresa.split(" | ")[0].trim() : null,
    nicho: lead.nicho,
    cidade: lead.cidade,
    instagram: arroba ? `@${arroba}` : null,
    link: o?.link ?? null,
    pecas: o?.pecas ? String(o.pecas) : null,
    destaques: o ? listar(o.destaques) : null,
    topo: o?.destaques[0]?.trim() || null,
    saldo: lead.cobranca ? dinheiro(lead.cobranca.saldo) || null : null,
  };
}

/* Aplicada separada do resto porque a mensagem da pesquisa NÃO passa pelo
   render de variáveis (ela já nasce escrita para este lead), mas passa
   por esta: o texto foi escrito ontem, e a saudação é de agora. */
export function aplicarSaudacao(texto: string, base: Date = new Date()): string {
  const s = saudacaoSP(base);
  return texto.replace(/\{(saudacao|Saudacao)\}/g, (_, chave: string) =>
    chave === "Saudacao" ? s.charAt(0).toUpperCase() + s.slice(1) : s,
  );
}

export function renderTemplate(conteudo: string, lead: DadosTemplate, agora?: Date): string {
  const mapa = valoresDe(lead, true);
  const texto = mapa.nome ? conteudo : semNome(conteudo);
  const comDados = texto.replace(VARIAVEIS_RE, (_, chave: string) => {
    const v = mapa[chave];
    return v && v.trim() ? v.trim() : `[${chave}]`;
  });
  return aplicarSaudacao(comDados, agora);
}

/** Quais variáveis do texto ficariam sem valor para este lead. */
export function lacunas(conteudo: string, lead: DadosTemplate): string[] {
  const mapa = valoresDe(lead, false);
  const texto = mapa.nome ? conteudo : semNome(conteudo);
  const achadas = [...texto.matchAll(VARIAVEIS_RE)].map((m) => m[1]);
  return [...new Set(achadas)].filter((c) => !mapa[c] || !String(mapa[c]).trim());
}

/* Abordagem por WhatsApp é conversa, e conversa começa pelo primeiro nome.
   "Oi, Maria Fernanda Albuquerque!" tem cara de mala direta. */
export const primeiroNome = (nome: string) => (nome || "").trim().split(/\s+/)[0] || "";

/* ============================================================
   LINKS
   ============================================================ */

/** Só os dígitos, com o 55 na frente. É a forma que o wa.me exige. */
export function numeroWhatsapp(bruto: string | null): string | null {
  const d = String(bruto || "").replace(/\D/g, "");
  if (!d) return null;
  const semPais = d.startsWith("55") && d.length > 11 ? d.slice(2) : d;
  if (semPais.length < 10) return null;
  return `55${semPais}`;
}

export function linkWhatsapp(bruto: string | null, texto?: string): string | null {
  const n = numeroWhatsapp(bruto);
  if (!n) return null;
  /* Com texto, NUNCA pelo wa.me nem pelo api.whatsapp.com (04/11): os dois
     passam o texto pelo servidor do WhatsApp, que troca emoji de 4 bytes
     por "�" (o 🔥 da Black chegou como "Oi! �"; conferido com curl). O
     web.whatsapp.com/send lê o texto no navegador e mantém o emoji
     (conferido no WhatsApp Web do Rafael). No celular, o whatsapp://send
     abre o app direto, sem passar pelo servidor. */
  if (!texto) return `https://wa.me/${n}`;
  const q = `phone=${n}&text=${encodeURIComponent(texto)}`;
  const celular = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  return celular ? `whatsapp://send?${q}` : `https://web.whatsapp.com/send?${q}`;
}

/** Aceita "@loja", "loja" ou a URL inteira colada, e devolve sempre a URL. */
/* "@Loja", "instagram.com/loja/" e "LOJA " viram "Loja": o @ limpo do
   cadastro, do jeito que a carta e as teclas da fila mostram. */
export function arrobaDe(bruto: string | null | undefined): string {
  return (bruto ?? "").trim().replace(/^@+/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "");
}

export function linkInstagram(bruto: string | null): string | null {
  const v = String(bruto || "").trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const usuario = v.replace(/^@/, "").replace(/^instagram\.com\//i, "").replace(/\/$/, "");
  return usuario ? `https://instagram.com/${usuario}` : null;
}

/** O wa.me do Instagram: ig.me/m/ cai direto na caixa de mensagem, não no
    perfil. Sem parâmetro de texto de propósito, porque o Instagram não
    aceita mensagem pré-escrita na URL; quem chama copia o texto antes. */
export function linkDirectInstagram(bruto: string | null): string | null {
  const v = String(bruto || "").trim();
  if (!v) return null;
  const usuario = v
    .replace(/^https?:\/\/(www\.)?/i, "")
    .replace(/^instagram\.com\//i, "")
    .replace(/^@/, "")
    .split(/[/?#]/)[0];
  return usuario ? `https://ig.me/m/${usuario}` : null;
}

/* ============================================================
   POSIÇÃO NO KANBAN

   Reordenar por arrastar não pode reescrever a coluna inteira: com vinte
   cards, cada arrasto viraria vinte updates e um rollback impossível de
   fazer direito. A posição é numérica e o card novo recebe a MÉDIA entre o
   vizinho de cima e o de baixo, o que altera uma linha só.

   O limite conhecido: depois de umas cinquenta inserções sempre no mesmo
   ponto, a média deixa de caber na precisão do `numeric` e dois cards ficam
   com a mesma posição. Não é hipótese urgente (o desempate por `created_at`
   mantém a ordem estável), e o conserto, quando for a hora, é renumerar a
   coluna de mil em mil.
   ============================================================ */
export const PASSO_POSICAO = 1000;

export function posicaoEntre(anterior: number | null, seguinte: number | null): number {
  if (anterior == null && seguinte == null) return PASSO_POSICAO;
  if (anterior == null) return (seguinte as number) - PASSO_POSICAO;
  if (seguinte == null) return anterior + PASSO_POSICAO;
  return (anterior + seguinte) / 2;
}

/** Na mesma coluna, descer um card o coloca DEPOIS do alvo; subir, antes. */
export function posicaoAoSoltar(
  coluna: readonly { id: string; posicao: number }[],
  leadId: string,
  sobreId: string | null,
): number {
  const origem = coluna.findIndex((l) => l.id === leadId);
  const sobre = coluna.findIndex((l) => l.id === sobreId);
  if (origem >= 0 && sobreId === leadId) return coluna[origem].posicao;
  const semLead = coluna.filter((l) => l.id !== leadId);
  let indice = semLead.length;
  if (sobre >= 0) {
    indice = origem >= 0 && origem < sobre
      ? sobre
      : semLead.findIndex((l) => l.id === sobreId);
  }
  return posicaoEntre(semLead[indice - 1]?.posicao ?? null, semLead[indice]?.posicao ?? null);
}

/** A ordem que o kanban usa: posição, e `created_at` para desempatar. */
/* ---------- quem pediu vem no topo da coluna (18/09) ----------
   A ordem manual (`posicao`) continua mandando entre iguais, mas a coluna
   se parte em duas metades como a fila do Hoje: quem chegou por anúncio ou
   pelo site em cima, do mais novo para o mais antigo; o garimpo embaixo,
   na ordem de sempre. Sem isso, com 300 cards em Lista, o lead que
   preencheu o formulário de madrugada nascia na posição 300 e o quadro
   inteiro parecia garimpo. */
export function ordenarColuna<T extends { posicao: number; created_at: string; origem?: string }>(leads: T[]): T[] {
  const pediu = (l: T) => (l.origem ? procurouOEstudio({ origem: l.origem as Lead["origem"] }) : false);
  return [...leads].sort((a, b) => {
    const pa = pediu(a) ? 0 : 1;
    const pb = pediu(b) ? 0 : 1;
    if (pa !== pb) return pa - pb;
    /* A ordem manual continua valendo dentro de cada metade (arrastar um
       card de anúncio para cima do outro precisa pegar); o desempate é o
       que muda: mais novo primeiro entre quem pediu. */
    if (pa === 0) return a.posicao - b.posicao || b.created_at.localeCompare(a.created_at);
    return a.posicao - b.posicao || a.created_at.localeCompare(b.created_at);
  });
}

/* ============================================================
   NORMALIZAÇÃO NA GRAVAÇÃO

   O índice único de duplicata (ver supabase/crm.sql) compara strings. Se o
   mesmo telefone entrar como "(44) 99124-6187" pela tela e como
   "44991246187" pela rota de inbound, o banco vê dois leads diferentes e a
   regra 7 não vale nada. Toda escrita passa por aqui.
   ============================================================ */
export const soDigitos = (v: string | null | undefined) => {
  const d = String(v ?? "").replace(/\D/g, "");
  if (!d) return null;
  return d.startsWith("55") && d.length > 11 ? d.slice(2) : d;
};

export const emailNormal = (v: string | null | undefined) => {
  const e = String(v ?? "").trim().toLowerCase();
  return e || null;
};
