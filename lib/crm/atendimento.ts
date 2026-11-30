import { ehAtivo, ehNoPipeline, type Interacao, type LeadPainel } from "./tipos";
import { diaEmSP, diasDesde, ehLojaOnline, momentoDoContato, procurouOEstudio } from "./regras";

export const ABAS_ATENDIMENTO = [
  { id: "novos", nome: "Novos contatos", descricao: "Quem ainda precisa do primeiro atendimento. Continua aqui até você registrar que falou." },
  { id: "responder", nome: "Preciso responder", descricao: "Quem escreveu por último e está esperando sua resposta, mesmo com retorno futuro." },
  { id: "retornos", nome: "Retornos", descricao: "Acompanhamentos vencidos, de hoje e contatos que precisam de um próximo passo." },
  { id: "prospeccao", nome: "Prospecção", descricao: "Trabalhe seus contatos por segmento e mantenha o acompanhamento em dia." },
  { id: "preco", nome: "Viu o preço", descricao: "Quem já recebeu o valor ou está em proposta. É aqui que o funil trava: o preço mais recente no topo." },
  { id: "black", nome: "Black", descricao: "As amostras que recebem a condição de Black: R$ 799 à vista no Pix até 30/11. Quem ainda não recebeu fica no topo." },
] as const;

/* ============================================================
   QUEM VIU O PREÇO (01/11/2026)

   A leitura de 212 conversas mostrou que o funil morre no preço: cerca de
   40 receberam o valor e nenhum fechou pela conversa. E o CRM não sabia
   quem eram: a aba "Em negociação" só via o estágio proposta/negociação,
   e quase ninguém chega lá, porque o preço sai na Prévia.

   O preço é reconhecido pelo RESUMO do toque, que o "Mandar mensagem"
   grava com o título do template. Por isso os prefixos abaixo seguem os
   títulos de `crm_templates`: renomear um template de preço lá pede a
   mesma troca aqui, senão quem recebeu some da fila em silêncio.
   "Preço enviado" é o toque do botão "Já mandei o preço", para o que foi
   por fora do CRM.

   Até 01/11, a "Prévia, mensagem 2: o preço" nunca tinha sido registrada
   (0 de 415 saídas): os ~40 da leitura entram só pelo botão.
   ============================================================ */
export const RESUMOS_DE_PRECO = [
  "Prévia, mensagem 2: o preço",
  "Amostra pronta: condição única R$ 899",
  "Desconto de 10%",
  "Quando o preço trava",
  "Quero colocar no ar: o botão da amostra",
  "Vou ver com o sócio: o resumo",
  "Enviando a proposta",
  "Proposta sem resposta",
  "Proposta comercial",
  "Preço enviado",
  "Black R$ 799",
  /* Os dois textos de preço da Loja online (10/11). */
  "Loja online: o preço",
  "Loja online: quem já tem a vitrine",
] as const;
export const RESUMO_PRECO_A_MAO = "Preço enviado (marcado à mão)";
export const ehToqueDePreco = (resumo: string | null | undefined) => Boolean(resumo && RESUMOS_DE_PRECO.some((p) => resumo.startsWith(p)));
/* "QUERO COLOCAR NO AR" (01/11): o botão da amostra é o lead mais quente
   que existe, e a leitura achou dois sem a resposta certa (Paraíso Perdido
   sem resposta nenhuma, Carol com "qual é o @?"). O leitor do WhatsApp está
   desligado desde 01/10, então o CRM não vê a mensagem chegar: ela é
   marcada à mão, num clique, como entrada com este resumo. O lead fura as
   filas até a resposta sair, e o "Mandar mensagem" já abre no template do
   botão. */
export const RESUMO_QUER_NO_AR = "Pediu para colocar no ar";
export const TEMPLATE_QUER_NO_AR = "Quero colocar no ar: o botão da amostra";
export const ehPedidoNoAr = (resumo: string | null | undefined) => Boolean(resumo?.startsWith(RESUMO_QUER_NO_AR));

/* AS DUAS MARCAS (01/11): "manda um áudio" e "vou ver com o sócio". Os seis
   do sócio morreram sem o resumo, e nenhum dos três do áudio recebeu áudio.
   Elas moram no PRÓXIMO PASSO, para hoje, porque é isso que elas são: a
   próxima coisa a fazer com aquele lead. Sem coluna nova no banco. */
export const MARCAS = [
  { id: "audio", nome: "Pediu áudio", passo: "Gravar o áudio explicando", template: null },
  { id: "socio", nome: "Vai ver com o sócio", passo: "Mandar o resumo pro sócio", template: "Vou ver com o sócio: o resumo" },
] as const;
export const marcaDe = (l: Pick<LeadPainel, "proximo_passo">) => MARCAS.find((m) => l.proximo_passo?.startsWith(m.passo)) ?? null;

/* OS PARADOS (01/11): 297 em Novos e 255 em Retornos não são fila, são
   arquivo. Parado é quem está no funil sem nada acontecendo há mais de 30
   dias, sem retorno marcado para o futuro, sem cobrança e sem pedido de
   colocar no ar. Arquivar é passar a Perdido, "sumiu, sem resposta", com
   desfazer na mesma tela. */
export const DIAS_PARADO = 30;
export function parado(l: LeadPainel, hoje: string): boolean {
  if (!ehNoPipeline(l.estagio) || l.cobranca || l.quer_no_ar) return false;
  if (l.proxima_acao_em && l.proxima_acao_em > hoje) return false;
  return diasDesde(l.ultimo_toque_em ?? l.created_at, hoje) > DIAS_PARADO;
}

/* A BLACK (03/11/2026): o Rafael decidiu que o R$ 799 à vista, que era o
   último degrau da escada, vira a oferta de Black até 30/11, sempre ao lado
   do normal (R$ 999, metade na entrada). Quem entra na lista leva o passo
   PASSO_BLACK; quando o template sai, o resumo começa com "Black R$ 799",
   conta como preço visto e o passo vira "cobrar a resposta" (registrarToque).
   Sem coluna nova no banco, como as marcas. O template se escolhe pelo
   preço: quem já viu o valor recebe o "já viu", quem só tem a amostra recebe
   o outro. Quando a Black passar (01/12), decidir com o Rafael se a aba sai. */
export const PASSO_BLACK = "Black: mandar a oferta de R$ 799";
export const PASSO_BLACK_COBRAR = "Black: cobrar a resposta";
export const TEMPLATE_BLACK_VIU = "Black R$ 799 até 30/11: já viu o preço";
export const TEMPLATE_BLACK_AMOSTRA = "Black R$ 799 até 30/11: só a amostra";
/* O banner da Black (03/11), que vai como imagem com o texto de legenda. O
   wa.me só leva texto: o modal copia a imagem para colar na conversa. */
export const IMAGEM_BLACK = "/assets/crm/black-799.png";
export const ehToqueDeBlack =(resumo: string | null | undefined) => Boolean(resumo?.startsWith("Black R$ 799"));
export const naBlack = (l: Pick<LeadPainel, "proximo_passo" | "black_em">) => Boolean(l.black_em) || Boolean(l.proximo_passo?.startsWith("Black:"));
/* O último dia da Black (26/11/2026). Até aqui o 30/11 só existia nos
   textos; agora a fila usa a data: depois dela ninguém entra como "Mandar a
   Black" e o grupo da última chamada some sozinho. */
export const FIM_DA_BLACK = "2026-11-30";
export const blackNoAr = (hoje: string) => hoje <= FIM_DA_BLACK;
/* Na lista da Black e ainda sem a oferta. Pede que o estúdio já tenha falado
   com a loja (26/11): 12 garimpos com ZERO toques estavam em "Amostra enviada,
   sem resposta" só por estarem na lista. Quem nunca ouviu de mim é
   prospecção, não volta. */
export const blackPorMandar = (l: Pick<LeadPainel, "proximo_passo" | "black_em" | "toques">, hoje: string) =>
  blackNoAr(hoje) && naBlack(l) && !l.black_em && l.toques > 0;

export const viuOPreco =(l: LeadPainel) => Boolean(l.preco_em) || ["proposta", "negociacao"].includes(l.estagio);
export type AbaAtendimento = (typeof ABAS_ATENDIMENTO)[number]["id"];
export type HistoricoAtendimento = Pick<Interacao, "id" | "canal" | "direcao" | "resumo" | "created_at">;

/** Entrada no CRM e primeira saída registrada são fatos distintos da agenda. */
export function novoContato(lead: LeadPainel): boolean {
  return ehNoPipeline(lead.estagio) && lead.toques === lead.toques_entrada;
}
export function precisaResponder(lead: LeadPainel): boolean {
  return ehAtivo(lead.estagio) && !novoContato(lead) && lead.toques_entrada > 0 && lead.saidas_seguidas === 0;
}
export function filasAtendimento(leads: LeadPainel[], hoje: string) {
  const todos = [...new Map(leads.map((l) => [l.id, l])).values()];
  const ativos = todos.filter((l) => ehNoPipeline(l.estagio));
  const dataRetorno = (l: LeadPainel) => [l.cobranca?.quando, l.proxima_acao_em].filter((d): d is string => Boolean(d)).sort()[0] ?? "";
  const prioridade = (l: LeadPainel) => procurouOEstudio(l) ? 0 : l.origem === "indicacao" ? 1 : l.origem === "prospeccao" ? 3 : 2;
  const desempate = (a: LeadPainel, b: LeadPainel) => a.id.localeCompare(b.id);
  const noAr = (l: LeadPainel) => (l.quer_no_ar ? 0 : 1);
  return {
    // Quem acabou de chegar está quente; a espera antiga já esfriou (20/10/2026).
    novos: ativos.filter(novoContato).sort((a, b) => noAr(a) - noAr(b) || prioridade(a) - prioridade(b) || b.created_at.localeCompare(a.created_at) || desempate(a, b)),
    responder: todos.filter(precisaResponder).sort((a, b) => noAr(a) - noAr(b) || momentoDoContato(a).localeCompare(momentoDoContato(b)) || desempate(a, b)),
    retornos: todos.filter((l) => !novoContato(l) && !precisaResponder(l) && (l.cobranca ? l.cobranca.quando <= hoje : ehAtivo(l.estagio) && (l.estagio === "geladeira" ? Boolean(l.proxima_acao_em && l.proxima_acao_em <= hoje) : !l.proxima_acao_em || l.proxima_acao_em <= hoje))).sort((a, b) => dataRetorno(a).localeCompare(dataRetorno(b)) || desempate(a, b)),
    prospeccao: ativos.filter((l) => l.origem === "prospeccao"),
    // O preço mais recente no topo: os primeiros dias depois do valor são os que ainda fecham.
    preco: ativos.filter(viuOPreco).sort((a, b) => (b.preco_em ?? "").localeCompare(a.preco_em ?? "") || (a.proxima_acao_em || "").localeCompare(b.proxima_acao_em || "") || desempate(a, b)),
    // Quem ainda não recebeu a Black primeiro; depois, a mandada há mais tempo (é a que pede cobrança).
    black: ativos.filter(naBlack).sort((a, b) => Number(Boolean(a.black_em)) - Number(Boolean(b.black_em)) || (a.black_em ?? "").localeCompare(b.black_em ?? "") || (b.preco_em ?? "").localeCompare(a.preco_em ?? "") || desempate(a, b)),
  } satisfies Record<AbaAtendimento, LeadPainel[]>;
}

/* ============================================================
   A FILA DA VEZ (10/11/2026)

   As seis abas viraram uma fila só, na ordem do dinheiro. A revisão de
   10/11 mediu o banco: 574 leads ativos e NENHUM com retorno para hoje ou
   para a frente (310 vencidos, 264 sem data). Com tudo atrasado, "atrasado"
   não separava ninguém, e as abas tinham 273, 298 e 351 nomes. Das 98
   pessoas que viram o preço, 45 nunca receberam mais nada.

   Por isso a fila NÃO confia na data marcada à mão para pôr alguém na
   frente: ela sai do que aconteceu (quem escreveu por último, há quantos
   dias o preço saiu). A data marcada só serve para TIRAR alguém da fila:
   retorno no futuro é o Rafael dizendo "ainda não".

   Quatro grupos, e fora deles ninguém aparece:
     responder .. escreveu por último, pediu para colocar no ar, pediu áudio
                  ou resumo pro sócio, ou tem parcela para cobrar
     novos ...... procurou o estúdio e ainda não ouviu de mim, até 14 dias
     preco ...... viu o preço e ficou em silêncio: UMA volta aos 3 dias e,
                  aos 10, encerrar ("Não rolou"). A regra da casa proíbe
                  cobranças em sequência depois do preço (cofre,
                  abordagem-whatsapp-previas, 01/11), então não há 2ª volta
     amostra .... amostra entregue, sem preço e sem reação há 3 dias, ou
                  na lista da Black sem ter recebido a oferta

   A prospecção (garimpo) ficou de fora em 10/11: 392 leads e 2 ganhos,
   contra 7 de 9 vindos do anúncio.
   O que nunca fazer: devolver um grupo "todo mundo que tem data vencida".
   Foi ele que encheu as abas.

   ---------- 11/11/2026: a cobrança que se repetia e a prospecção do dia ----------
   O Rafael, no dia seguinte: "parece que estou meio limitado a novos
   clientes. E tá aparecendo esses repetidos aqui."

   OS REPETIDOS. Quem tinha parcela vencida entrava em "Responder agora"
   todo dia, sem olhar se a cobrança já tinha saído. A HG Surf Wear recebeu
   mensagem em 10/11 e em 11/11, tinha retorno para 13/11 e seguia no topo.
   Agora, depois de uma mensagem minha, a cobrança sai da fila e volta na
   data do próximo passo; sem data, em DIAS_ENTRE_COBRANCAS dias. Dívida
   que nunca foi cobrada não some por causa de data marcada.

   A PROSPECÇÃO DO DIA. Havia 236 leads de garimpo que nunca receberam
   mensagem (89 de roupas femininas), só alcançáveis pelo Funil. Entram
   como QUINTO grupo, no fim, com as três travas que faltavam à aba antiga
   (351 nomes): só quem nunca ouviu de mim, um segmento por vez e
   PROSPECCAO_POR_DIA por dia, contando os que já saíram hoje. A regra de
   saída é o próprio toque: mandou, saiu. Se a pessoa responder, sobe para
   "Responder agora".
   ============================================================ */
export const DIAS_NOVO = 14;
export const DIAS_ENTRE_COBRANCAS = 3;
export const PROSPECCAO_POR_DIA = 10;
export const NICHO_PADRAO = "roupas femininas";
export const DIAS_PARA_VOLTAR = 3;
export const DIAS_PARA_ENCERRAR = 10;

/* A volta depois do preço NÃO é um toque de preço: se contasse, cada volta
   reiniciava o relógio e o lead nunca chegava ao "encerrar". Os títulos dos
   dois templates novos começam assim; a "Proposta sem resposta", que já
   existia, é a volta de quem recebeu proposta. */
export const TITULO_VOLTA_DO_PRECO = "Depois do preço:";
export const TITULO_VOLTA_DA_BLACK = "Depois da Black:";

/* A TRILHA DE TRÊS VOLTAS (30/11/2026). O Rafael: "a gente não está
   conseguindo manter um ritmo de conversa por os argumentos serem muito
   diretos e sem reforço". A volta única de 10/11 ("Deixo mais uns dias ou
   posso tirar?") não levava argumento nenhum. Agora são três, cada uma com UM
   argumento novo (é a "novidade" da regra de 18/09), nos dias 2, 5 e 9 depois
   do preço, e nunca duas com menos de 3 dias entre elas. Sem resposta depois
   da terceira, no dia 10, encerrar. Os títulos começam todos por "Depois do
   preço:" para o `ehVoltaDoPreco` não reiniciar o relógio.
   Quem viu o preço ANTES de 30/11 segue a regra antiga (uma volta e encerrar):
   sem isso a fila acordava de uma vez os parados há semanas. */
export const VOLTAS_DO_PRECO = [
  { dia: 2, titulo: "Depois do preço: volta 1, a hospedagem", argumento: "a hospedagem por minha conta" },
  { dia: 5, titulo: "Depois do preço: volta 2, o painel", argumento: "o painel (mande o vídeo junto)" },
  { dia: 9, titulo: "Depois do preço: volta 3, uma loja no ar", argumento: "uma loja entregue, e a saída" },
] as const;
export const INICIO_DA_TRILHA = "2026-11-30";
const DIAS_ENTRE_VOLTAS = 3;
/* Quantas voltas este lead tem direito: 3 na trilha, 1 pela regra antiga, 1
   na Loja online (a trilha dela ainda não foi escrita). */
export const voltasPermitidas = (l: LeadPainel) =>
  (l.preco_em ?? "") >= INICIO_DA_TRILHA && !ehLojaOnline(l) ? VOLTAS_DO_PRECO.length : 1;
/* Quantas voltas já saíram. Pela regra antiga (e sem a contagem, lead
   montado fora do Hoje), qualquer toque depois do preço conta como uma, como
   era o `jaVoltei`; na trilha, só as voltas de verdade. */
const algumToqueDepoisDoPreco = (l: LeadPainel) =>
  Boolean(l.preco_em && l.ultimo_toque_em && Date.parse(l.ultimo_toque_em) - Date.parse(l.preco_em) > 60000);
export const voltasDadas = (l: LeadPainel) =>
  voltasPermitidas(l) > 1 && l.voltas_do_preco !== undefined ? l.voltas_do_preco : Number(algumToqueDepoisDoPreco(l));
/* A volta que está na vez, ou null. A primeira sai no dia da trilha (ou no
   DIAS_PARA_VOLTAR da regra antiga); as outras, também com 3 dias desde a
   última mensagem. */
export const voltaNaVez = (l: LeadPainel, hoje: string) => {
  const dadas = voltasDadas(l);
  if (dadas >= voltasPermitidas(l)) return null;
  const naTrilha = voltasPermitidas(l) > 1;
  const dia = naTrilha ? VOLTAS_DO_PRECO[dadas].dia : DIAS_PARA_VOLTAR;
  if (diasDoPreco(l, hoje) < dia) return null;
  if (dadas > 0 && diasDesde(l.ultimo_toque_em ?? l.created_at, hoje) < DIAS_ENTRE_VOLTAS) return null;
  return naTrilha ? { numero: dadas + 1, ...VOLTAS_DO_PRECO[dadas] } : { numero: 1, dia, titulo: TITULO_VOLTA_DO_PRECO, argumento: "" };
};
/* Começa por "Depois do preço:" como a outra, para a fila reconhecer a volta. */
export const TITULO_VOLTA_DA_LOJA_ONLINE = "Depois do preço: a amostra da loja online";
export const ehVoltaDoPreco = (resumo: string | null | undefined) =>
  Boolean(resumo && [TITULO_VOLTA_DO_PRECO, TITULO_VOLTA_DA_BLACK, "Proposta sem resposta"].some((p) => resumo.startsWith(p)));

/* A resposta marcada num clique (10/11): com o leitor do WhatsApp desligado
   desde 01/10, a semana de 130 saídas tinha 4 entradas registradas, porque
   registrar pedia um modal. */
export const RESUMO_RESPONDEU = "Respondeu (marcado à mão)";

/* A cobrança da parcela (10/11): o Santana devia R$ 400 desde 26/09 e o
   "Mandar mensagem" não tinha texto nenhum para isso. */
export const TITULO_COBRANCA = "Cobrança da parcela";

/* A ordem da tela. Os novos no alto (10/11, pedido do Rafael: "quero que os
   novos leads cheguem primeiro"): quem acabou de pedir a amostra é quem
   esfria mais rápido. */
export const GRUPOS_DA_FILA = [
  { id: "novos", nome: "Novos contatos" },
  { id: "responder", nome: "Responder agora" },
  /* A ÚLTIMA CHAMADA DA BLACK (26/11/2026). A medição de 26/11 achou 94 dos
     96 de "Preço enviado" marcados para encerrar: a Black de 06 e 07/11, 22
     dias sem resposta, e NENHUM tinha recebido a volta dos 3 dias. O Rafael
     decidiu: a volta que eles nunca tiveram sai agora, com a data de 30/11
     ("Depois da Black: uma volta, com a data"), e em 01/12 quem não
     respondeu é encerrado em lote. É a primeira volta, não a segunda. */
  { id: "black", nome: "Black: última chamada até 30/11" },
  { id: "preco", nome: "Preço enviado, sem resposta" },
  { id: "amostra", nome: "Amostra enviada, sem resposta" },
  { id: "prospeccao", nome: "Prospecção do dia" },
  /* A COBRANÇA TEM O GRUPO DELA, NO FIM (25/11/2026). Parcela vencida entrava
     em "Responder agora" e ainda passava na frente de quem tinha escrito: o
     Rafael abriu a fila com quatro "A receber" no topo e 16 no grupo, e
     disse "o meu CRM é voltado para clientes". Ela não sai do Hoje (o
     Santana ficou devendo R$ 400 de 26/09 a 10/11 sem aparecer em lugar
     nenhum): fica à vista, depois de tudo que é venda. Quem deve E escreveu
     por último continua em "Responder agora": ali tem alguém esperando. */
  { id: "receber", nome: "A receber" },
] as const;
export type GrupoDaFila = (typeof GRUPOS_DA_FILA)[number]["id"];
/* `esfriou` só existe em "Responder agora": alguém escreveu, mas faz tempo
   ou foi para dizer não. O item continua à vista, no fim do grupo. */
export type ItemDaFila = { lead: LeadPainel; grupo: GrupoDaFila; encerrar: boolean; esfriou?: "tempo" | "recusou" };

/* ============================================================
   A QUALIDADE DE QUEM VEM DEPOIS DOS NOVOS (26/11/2026)

   O Rafael: "quero melhorar a qualidade dos clientes que estão em seguida".
   A medição de 26/11 (o próprio filaDaVez sobre o banco): 142 "para atender",
   dos quais 94 eram "encerrar" e 12 garimpos que nunca ouviram de mim.
   E "Responder agora" abria em quem esperava havia 33 e 23 dias, com quem
   escreveu ontem e hoje no fim; a Custela, que escreveu "Não tenho
   interesse, obrigado", estava ali como quem espera resposta.

   - Responder agora: o mais quente primeiro (pedido do Rafael). Até
     DIAS_QUENTE no topo, do mais recente; depois até DIAS_ESFRIOU, também do
     mais recente; quem passou disso, ou recusou, vai para o fim com a
     opção de encerrar. Nada é encerrado sozinho.
   - Encerrar não é item de fila: sai da lista um a um e da conta do placar,
     e vira uma linha "N para encerrar" no fim do grupo, com a revisão em
     lote e o Desfazer (`paraEncerrar`).
   ============================================================ */
export const DIAS_QUENTE = 3;
export const DIAS_ESFRIOU = 14;
/* A lista é curta e explícita de propósito: só RECOMENDA encerrar. */
const RECUSAS = ["não tenho interesse", "nao tenho interesse", "sem interesse", "não quero", "nao quero", "não preciso", "nao preciso", "não, obrigad", "nao, obrigad"];
export const ehRecusa = (resumo: string | null | undefined) => {
  const t = (resumo ?? "").toLocaleLowerCase("pt-BR");
  return Boolean(t) && RECUSAS.some((r) => t.includes(r));
};

type CamposDaEspera = Pick<LeadPainel, "estagio" | "origem" | "toques" | "toques_entrada" | "saidas_seguidas" | "created_at" | "ultimo_toque_em">;
const escreveuPorUltimo = (l: CamposDaEspera) => ehAtivo(l.estagio) && l.toques !== l.toques_entrada && l.toques_entrada > 0 && l.saidas_seguidas === 0;
const chegouAgora = (l: CamposDaEspera, hoje: string) =>
  ehNoPipeline(l.estagio) && l.toques === l.toques_entrada && l.origem !== "prospeccao" && diasDesde(l.ultimo_toque_em ?? l.created_at, hoje) <= DIAS_NOVO;

/** Quem está esperando o Rafael falar. É o número do trilho, e por isso só
    usa o que a view `crm_leads_painel` já traz, sem ler as interações. */
export const esperaPorMim = (l: CamposDaEspera, hoje: string) => escreveuPorUltimo(l) || chegouAgora(l, hoje);

/* Há quantos dias o preço saiu. Quem está em Proposta ou Negociação sem
   toque de preço registrado conta da entrada na etapa. */
export const diasDoPreco = (l: LeadPainel, hoje: string) => diasDesde(l.preco_em ?? l.entrou_no_estagio_em, hoje);

/* O segmento como chave: "Roupas femininas " e "roupas femininas" são o mesmo. */
export const nichoDe = (l: Pick<LeadPainel, "nicho">) => (l.nicho ?? "").trim().toLocaleLowerCase("pt-BR");

/* A parcela vencida pede cobrança hoje? Não, se a cobrança já saiu e ainda
   não é hora de voltar (ver a nota de 11/11 acima). */
export function cobrancaNaVez(l: LeadPainel, hoje: string): boolean {
  if (!l.cobranca || l.cobranca.quando > hoje) return false;
  const faleiDepois = l.saidas_seguidas > 0 && Boolean(l.ultimo_toque_em) && diaEmSP(l.ultimo_toque_em!) >= l.cobranca.quando;
  if (!faleiDepois) return true;
  if (l.proxima_acao_em && l.proxima_acao_em > hoje) return false;
  /* O retorno marcado para depois da minha última mensagem chegou: é hoje.
     Data mais velha que a mensagem não conta, senão a cobrança voltava todo
     dia de novo assim que a data passasse. */
  if (l.proxima_acao_em && l.proxima_acao_em > diaEmSP(l.ultimo_toque_em!)) return true;
  return diasDesde(l.ultimo_toque_em, hoje) >= DIAS_ENTRE_COBRANCAS;
}

export function filaDaVez(leads: LeadPainel[], hoje: string, nichoEscolhido: string | null = null) {
  const todos = [...new Map(leads.map((l) => [l.id, l])).values()];
  const desempate = (a: LeadPainel, b: LeadPainel) => a.id.localeCompare(b.id);
  const itens: ItemDaFila[] = [];
  const usados = new Set<string>();
  const por = (grupo: GrupoDaFila, lista: LeadPainel[], encerrar: (l: LeadPainel) => boolean = () => false, esfriou: (l: LeadPainel) => ItemDaFila["esfriou"] = () => undefined) => {
    for (const l of lista) {
      if (usados.has(l.id)) continue;
      usados.add(l.id);
      const e = esfriou(l);
      itens.push({ lead: l, grupo, encerrar: encerrar(l), ...(e ? { esfriou: e } : {}) });
    }
  };
  const adiado = (l: LeadPainel) => Boolean(l.proxima_acao_em && l.proxima_acao_em > hoje);
  /* Já cobrei e estou esperando: não é fila, e também não é "preço sem resposta, encerrar". */
  const cobrancaEsperando = (l: LeadPainel) => Boolean(l.cobranca && l.cobranca.quando <= hoje) && !cobrancaNaVez(l, hoje);

  /* Responder agora, o mais quente primeiro (26/11). Quem pediu para colocar
     no ar abre; depois a faixa de até DIAS_QUENTE dias, a de até DIAS_ESFRIOU
     e, no fim, quem esfriou ou recusou. Dentro de cada faixa, o mais recente. */
  const esfriouNoResponder = (l: LeadPainel): ItemDaFila["esfriou"] =>
    l.quer_no_ar ? undefined : ehRecusa(l.ultima_entrada) && escreveuPorUltimo(l) ? "recusou" : diasDesde(momentoDoContato(l), hoje) > DIAS_ESFRIOU ? "tempo" : undefined;
  const faixa = (l: LeadPainel) => (l.quer_no_ar ? 0 : esfriouNoResponder(l) ? 3 : diasDesde(momentoDoContato(l), hoje) <= DIAS_QUENTE ? 1 : 2);
  por(
    "responder",
    todos
      .filter((l) => l.quer_no_ar || escreveuPorUltimo(l) || (ehAtivo(l.estagio) && Boolean(marcaDe(l)) && !adiado(l)))
      .sort((a, b) => faixa(a) - faixa(b) || momentoDoContato(b).localeCompare(momentoDoContato(a)) || desempate(a, b)),
    (l) => Boolean(esfriouNoResponder(l)),
    esfriouNoResponder,
  );
  /* A cobrança da vez, logo depois de quem escreveu e ANTES dos outros
     grupos: quem deve não pode cair em "preço sem resposta: encerrar". A
     parcela mais antiga primeiro. Na tela o grupo é o último. */
  por(
    "receber",
    todos
      .filter((l) => cobrancaNaVez(l, hoje))
      .sort((a, b) => (a.cobranca?.vence_em ?? "").localeCompare(b.cobranca?.vence_em ?? "") || desempate(a, b)),
  );
  // Quem acabou de chegar está quente; a espera antiga já esfriou (20/10/2026).
  por("novos", todos.filter((l) => chegouAgora(l, hoje)).sort((a, b) => momentoDoContato(b).localeCompare(momentoDoContato(a)) || desempate(a, b)));

  const ativos = todos.filter((l) => ehNoPipeline(l.estagio) && !usados.has(l.id) && !cobrancaEsperando(l));
  let aguardando = todos.filter((l) => !usados.has(l.id) && cobrancaEsperando(l)).length;

  /* Quem está na lista da Black e ainda não recebeu a oferta tem uma
     mensagem por mandar, não um silêncio para encerrar. A Vallox viu o preço
     em 14/10, entrou na lista em 03/11 e saía como "encerrar" (10/11). */
  const porMandar = (l: LeadPainel) => blackPorMandar(l, hoje);
  const comPreco = ativos.filter((l) => viuOPreco(l) && (l.saidas_seguidas > 0 || porMandar(l)));
  /* Quem recebeu a Black não é encerrado antes de ela acabar (26/11): a
     última chamada sai com 22 dias de preço, e sem esta trava o contato ia
     de "última chamada" direto para "encerrar" no mesmo clique. Em 01/12,
     todos os que não responderam aparecem juntos para encerrar. */
  /* Na trilha (30/11), só encerra quem recebeu as três voltas e passou um
     dia em silêncio depois da última; antes disso a vez é da volta. */
  const trilhaAberta = (l: LeadPainel) => voltasPermitidas(l) > 1 && (voltasDadas(l) < voltasPermitidas(l) || diasDesde(l.ultimo_toque_em ?? l.created_at, hoje) < 1);
  const deveEncerrar = (l: LeadPainel) => !porMandar(l) && !(blackNoAr(hoje) && l.black_em) && !trilhaAberta(l) && diasDoPreco(l, hoje) >= DIAS_PARA_ENCERRAR;
  const jaVoltei = (l: LeadPainel) => Boolean(l.preco_em && l.ultimo_toque_em && Date.parse(l.ultimo_toque_em) - Date.parse(l.preco_em) > 60000);

  /* A última chamada da Black (26/11): recebeu a Black, ficou em silêncio e
     nunca recebeu a volta. Até FIM_DA_BLACK, ninguém aqui é "encerrar", nem
     com 22 dias: a volta sai primeiro. A data marcada à mão não adia (o passo
     "Black: cobrar a resposta" de 06/11 está vencido em todos). Depois de
     enviada, `jaVoltei` tira o contato daqui e o deixa aguardando; em 01/12
     o grupo some e quem não respondeu aparece para encerrar. */
  const ultimaChamada = comPreco.filter((l) => blackNoAr(hoje) && Boolean(l.black_em) && !jaVoltei(l) && diasDoPreco(l, hoje) >= DIAS_PARA_VOLTAR);
  por("black", ultimaChamada.sort((a, b) => (b.black_em ?? "").localeCompare(a.black_em ?? "") || desempate(a, b)));

  const naVezDoPreco = comPreco.filter((l) => !usados.has(l.id) && !adiado(l) && (porMandar(l) || deveEncerrar(l) || Boolean(voltaNaVez(l, hoje))));
  aguardando += comPreco.filter((l) => !usados.has(l.id)).length - naVezDoPreco.length;
  // A volta primeiro, o preço mais recente no topo; quem é para encerrar fica no fim.
  por("preco", naVezDoPreco.sort((a, b) => Number(deveEncerrar(a)) - Number(deveEncerrar(b)) || (b.preco_em ?? "").localeCompare(a.preco_em ?? "") || desempate(a, b)), deveEncerrar);

  const comAmostra = ativos.filter((l) => !usados.has(l.id) && !viuOPreco(l) && (porMandar(l) || ((Boolean(l.previa_url) || l.estagio === "previa") && l.saidas_seguidas > 0)));
  const paradoDemais = (l: LeadPainel) => !porMandar(l) && diasDesde(l.ultimo_toque_em ?? l.created_at, hoje) > DIAS_PARADO;
  const naVezDaAmostra = comAmostra.filter((l) => !adiado(l) && (porMandar(l) || diasDesde(l.ultimo_toque_em ?? l.created_at, hoje) >= DIAS_PARA_VOLTAR));
  aguardando += comAmostra.length - naVezDaAmostra.length;
  por("amostra", naVezDaAmostra.sort((a, b) => Number(paradoDemais(a)) - Number(paradoDemais(b)) || (b.ultimo_toque_em ?? "").localeCompare(a.ultimo_toque_em ?? "") || desempate(a, b)), paradoDemais);

  /* A prospecção do dia (11/11): quem veio do garimpo e nunca ouviu de mim,
     um segmento por vez, até PROSPECCAO_POR_DIA por dia. Quem tem WhatsApp
     primeiro (é por onde a mensagem sai), depois o garimpo mais recente. */
  const nuncaOuviu = todos.filter((l) => l.origem === "prospeccao" && ehNoPipeline(l.estagio) && !usados.has(l.id) && l.toques === l.toques_entrada && !adiado(l));
  const contagem = new Map<string, number>();
  for (const l of nuncaOuviu) contagem.set(nichoDe(l), (contagem.get(nichoDe(l)) ?? 0) + 1);
  const nichos = [...contagem].map(([nicho, quantos]) => ({ nicho, quantos })).sort((a, b) => b.quantos - a.quantos || a.nicho.localeCompare(b.nicho));
  const nicho = nichos.some((n) => n.nicho === nichoEscolhido) ? nichoEscolhido! : nichos.some((n) => n.nicho === NICHO_PADRAO) ? NICHO_PADRAO : (nichos[0]?.nicho ?? null);
  const feitosHoje = todos.filter((l) => l.origem === "prospeccao" && l.toques - l.toques_entrada === 1 && Boolean(l.ultimo_toque_em) && diaEmSP(l.ultimo_toque_em!) === hoje).length;
  const doNicho = nuncaOuviu.filter((l) => nichoDe(l) === nicho).sort((a, b) => Number(Boolean(b.whatsapp)) - Number(Boolean(a.whatsapp)) || b.created_at.localeCompare(a.created_at) || desempate(a, b));
  por("prospeccao", doNicho.slice(0, Math.max(0, PROSPECCAO_POR_DIA - feitosHoje)));
  const prospeccao = { nichos, nicho, feitosHoje, noNicho: doNicho.length };

  /* Fora da fila: todo o resto do funil, alcançado pela busca. */
  const fora = todos.filter((l) => ehNoPipeline(l.estagio) && !usados.has(l.id)).sort((a, b) => momentoDoContato(b).localeCompare(momentoDoContato(a)) || desempate(a, b));
  /* Os grupos são montados na ordem de quem tem a preferência (quem pediu
     para colocar no ar é "responder" mesmo sendo novo), mas a lista sai na
     ordem da tela: é dela que saem o primeiro aberto e o próximo do lote. */
  const lugar = new Map<GrupoDaFila, number>(GRUPOS_DA_FILA.map((g, i) => [g.id, i]));
  itens.sort((a, b) => lugar.get(a.grupo)! - lugar.get(b.grupo)!);
  /* Encerrar não é item de fila (26/11): os de preço e amostra saem da lista
     e da conta, e a tela os mostra numa linha só no fim do grupo, com a
     revisão em lote. Quem esfriou em "Responder agora" fica: alguém escreveu. */
  const ehParaEncerrar = (i: ItemDaFila) => i.encerrar && (i.grupo === "preco" || i.grupo === "amostra");
  const paraEncerrar = itens.filter(ehParaEncerrar);
  return { itens: itens.filter((i) => !ehParaEncerrar(i)), paraEncerrar, fora, aguardando, prospeccao };
}

export function tempoDeEspera(instante: string, agora: number): string {
  const minutos = Math.max(0, Math.floor((agora - Date.parse(instante)) / 60000));
  if (!Number.isFinite(minutos)) return "Horário indisponível";
  if (minutos < 1) return "Agora";
  if (minutos < 60) return `${minutos} min de espera`;
  if (minutos < 1440) return `${Math.floor(minutos / 60)} h de espera`;
  const dias = Math.floor(minutos / 1440);
  return `${dias} ${dias === 1 ? "dia" : "dias"} de espera`;
}
