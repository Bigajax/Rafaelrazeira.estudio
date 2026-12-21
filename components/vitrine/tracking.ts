/* ============================================================
   META PIXEL + CONVERSIONS API + MIXPANEL — funil da Vitrine
   Digital (PageView → ViewContent → ClickCTA → InitiateCheckout
   → Lead/AbriuWhatsApp → Contact), espelhando o padrão da landing
   principal e a gramática da /e-commerce.
   • Lead = clique que abre o wa.me: é INTENÇÃO. A regra vive num
     lugar só, no ouvinte de cliques, lendo `data-cta-dest`.
   • Contact = formulário enviado, e nada mais. É por ELE que a
     campanha otimiza desde 11/08 (conversão personalizada filtrada
     por URL /vitrine-digital).
   • Pixel: mesmo dataset da landing (js/lib/tracking.js); os funis
     se separam no Meta por event_source_url (/vitrine-digital) e
     no Mixpanel pela propriedade `page`.
   • Lead deduplicado: mesmo event_id no Pixel (browser) e na
     Conversions API (pages/api/meta-capi.js), que hasheia o
     WhatsApp do formulário em SHA-256 no servidor. O token do
     CAPI vive só na variável de ambiente da Vercel.
   • Modelo OPT-OUT: desativa só com localStorage
     cookie_consent = "declined" (botão na Política de Privacidade).
   • ViewContent = seção da oferta visível (1x por sessão);
     InitiateCheckout = primeiro foco no formulário (1x por sessão).
   • Fire-and-forget: falha de rede nunca afeta a página.
   ============================================================ */

const MIXPANEL_TOKEN = "ef77e25ddc0285888df503694608f908";
const MP_URL = "https://api.mixpanel.com/track?ip=1";
const PIXEL_ID = "2445872572575348";
const CAPI_ENDPOINT = "/api/meta-capi";

/* ---------- a página, o valor e a moeda (11/09/2026) ----------
   Eram constantes: `page: "vitrine-digital"`, `VALOR_OFERTA = 999` e
   `currency: "BRL"` em cinco lugares. A /en/vitrine-digital usa este
   mesmo módulo com outra página ("vitrine-digital-en"), outro valor e
   outra moeda (US$, ver lib/oferta.ts), e `lang` avisa a rota da CAPI
   para não prefixar 55 num telefone que já vem com DDI. O componente
   <Analytics /> preenche no mount; sem ele, valem os valores do pt, que
   são os de sempre. O `content_name` continua "vitrine-digital" nos dois
   idiomas: é nome de catálogo da Meta, não da página. */
export interface ConfigTracking { page: string; valor: number; currency: "BRL" | "USD"; lang: "pt" | "en" }
const CFG: ConfigTracking = { page: "vitrine-digital", valor: 999, currency: "BRL", lang: "pt" };

type Fbq = (...args: unknown[]) => void;
interface FbqStub extends Fbq { callMethod?: Fbq; queue: unknown[][]; push: unknown; loaded: boolean; version: string }
declare global {
  interface Window { fbq?: FbqStub; _fbq?: unknown }
}

function getCookie(nome: string) {
  const m = document.cookie.match(new RegExp("(?:^|; )" + nome + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : "";
}

/* fbclid da URL → persistido para compor o fbc (formato fb.1.<ts>.<fbclid>) */
/* ---------- só fbclid ÍNTEGRO vira fbc (10/08) ----------
   O Events Manager acusou "modified fbclid value in fbc parameter" em 3% dos
   Contacts: o navegador interno do Instagram às vezes trunca a URL, e um
   fbclid pela metade que entra aqui vira um fbc mutilado que a Meta detecta
   e descarta, sujando o diagnóstico do dataset inteiro. fbclid de verdade é
   base64url longo; o que não passar na régua não é guardado nem enviado.
   Melhor fbc NENHUM do que fbc errado: sem ele a Meta ainda casa a conversão
   por fbp, IP e user agent. O cookie _fbc do próprio pixel segue intocado e
   preferido, esta régua só vale para o fallback que NÓS montamos. */
const fbclidIntegro = (v: string) => /^[A-Za-z0-9_-]{20,}$/.test(v);
function salvarFbclid() {
  try {
    const fbclid = new URLSearchParams(location.search).get("fbclid");
    if (fbclid && fbclidIntegro(fbclid)) localStorage.setItem("meta_fbclid", `${Date.now()}.${fbclid}`);
  } catch {}
}
function getFbc() {
  const cookie = getCookie("_fbc");
  if (cookie) return cookie;
  try {
    /* o valor guardado passa pela régua DE NOVO: aparelhos que guardaram um
       fbclid truncado antes desta guarda existir continuam com ele no
       localStorage, e é daqui que ele sairia rumo à Meta */
    const salvo = localStorage.getItem("meta_fbclid");
    if (salvo) {
      const i = salvo.indexOf(".");
      const fbclid = salvo.slice(i + 1);
      if (fbclidIntegro(fbclid)) return `fb.1.${salvo.slice(0, i)}.${fbclid}`;
    }
  } catch {}
  return "";
}

/* Loader oficial do fbevents.js (só chega aqui com consentimento) */
function carregarPixel() {
  if (window.fbq) return;
  const n = function (...args: unknown[]) {
    if (n.callMethod) n.callMethod(...args); else n.queue.push(args);
  } as FbqStub;
  n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
  window.fbq = n;
  if (!window._fbq) window._fbq = n;
  const t = document.createElement("script");
  t.async = true;
  t.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(t);
}

const fbq: Fbq = (...args) => { try { window.fbq?.(...args); } catch {} };

const consentido = () => {
  try { return localStorage.getItem("cookie_consent") !== "declined"; } catch { return true; }
};

/* ---------- onde o tracking tem permissão de rodar ----------
   Sem esta guarda, `npm run dev` e todo deploy de preview mandam PageView,
   ClickCTA e Lead para o MESMO dataset da campanha: o número que decide se o
   anúncio está funcionando passa a incluir você mexendo na página.

   Regra: só produção. Em preview e em localhost o tracking fica mudo, e o
   console avisa, para ninguém achar que quebrou.

   Para testar de propósito (Test Events do Meta, conferir o funil na
   Mixpanel), abra a página com `?tracking=on`: a permissão vale para a aba
   toda, e `?tracking=off` desliga. É a mesma chave para os três destinos,
   então não existe caso de ligar um e esquecer o outro.

   Lista de hosts em vez de variável de ambiente: ler
   `process.env.NEXT_PUBLIC_VERCEL_ENV` no escopo do módulo quebra o prerender
   do build (o macro de env do Next explode em __NEXT_PRIVATE_MINIMIZE_MACRO).
   Cada preview da Vercel tem subdomínio próprio, então cai fora sozinho.
   AO TROCAR DE DOMÍNIO, acrescente aqui: senão o tracking some em produção,
   em silêncio. O aviso no console é a única pista. */
const HOSTS_PRODUCAO = [
  "rafaelrazeira.com.br",    // o domínio do estúdio desde 11/09/2026
  "www.rafaelrazeira.com.br",
  "rafaelrazeira-estudio.vercel.app",   // o endereço antigo continua servindo (e redirecionando)
  "rafaelrazeira.com",       // ainda sem DNS, já deixado pronto
  "www.rafaelrazeira.com",
];

/* ---------- desligado NESTE APARELHO, para sempre ----------
   O `?tracking=off` valia só para a aba: fechou o navegador, voltou a medir. E
   a guarda acima libera qualquer pessoa no domínio real, inclusive quem fez o
   site conferindo a página pelo celular. Numa campanha de 26 visitantes, duas
   conferidas já mexem na leitura.

   Agora `?tracking=off` grava em localStorage e vale para o APARELHO inteiro,
   em todas as páginas do site, até alguém desfazer com `?tracking=on`. Abra
   uma vez em cada aparelho seu. Mesma chave nos três arquivos de tracking
   (vitrine, e-commerce e js/lib/tracking.js), então desligar numa página
   desliga em todas. */
const CHAVE_DESLIGADO = "tracking_desligado";

const avisados = new Set<string>();
function avisarUmaVez(msg: string) {
  if (avisados.has(msg)) return;
  avisados.add(msg);
  console.info(msg);
}

function ambientePermitido() {
  if (typeof window === "undefined") return false;
  try {
    const q = new URLSearchParams(location.search).get("tracking");
    if (q === "off") { localStorage.setItem(CHAVE_DESLIGADO, "1"); sessionStorage.removeItem("tracking_forcado"); }
    if (q === "on") { localStorage.removeItem(CHAVE_DESLIGADO); sessionStorage.setItem("tracking_forcado", "1"); }
    /* vence tudo, inclusive o host de produção */
    if (localStorage.getItem(CHAVE_DESLIGADO)) {
      avisarUmaVez("[tracking] desligado NESTE APARELHO. Para religar, abra a página com ?tracking=on.");
      return false;
    }
    if (sessionStorage.getItem("tracking_forcado")) return true;
  } catch {}
  const ok = HOSTS_PRODUCAO.includes(location.hostname);
  if (!ok) avisarUmaVez("[tracking] desligado fora de produção. Para testar nesta aba, adicione ?tracking=on na URL.");
  return ok;
}

/* Portão único dos três destinos: Pixel, Conversions API e Mixpanel */
const podeRastrear = () => consentido() && ambientePermitido();

const idAleatorio = () =>
  (crypto.randomUUID && crypto.randomUUID()) ||
  `${Date.now()}-${Math.random().toString(16).slice(2)}`;

/* ---------- o id partido no iOS (10/11/2026) ----------
   No navegador interno do Instagram e do Facebook no iPhone, a mesma visita
   chegava à Mixpanel com dois ids: o "Abriu a página" com um, o resto com
   outro (5 de 7 visitas de iOS em 09 e 10/11; Android e Safari, não). O
   localStorage lido no primeiro evento não era o mesmo dos seguintes, o que
   acontece quando o app troca o armazenamento da página pré-carregada ao
   mostrá-la. Um funil "Abriu → Enviou" perdia essa gente. A memória da página
   vence o armazenamento: decidido o id, ele vale até a página fechar, e o
   localStorage só serve para a PRÓXIMA visita. */
let idDaPagina = "";
function mpDistinctId() {
  if (idDaPagina) return idDaPagina;
  try {
    let id = localStorage.getItem("mp_distinct_id");
    if (!id) { id = idAleatorio(); localStorage.setItem("mp_distinct_id", id); }
    return (idDaPagina = id);
  } catch { return (idDaPagina = idAleatorio()); }
}

/* ---------- código da visita ----------
   Oito caracteres, e curto de propósito: ele viaja na mensagem do WhatsApp e
   alguém vai copiar na mão ao registrar a venda em /api/venda-fechada. UUID
   de 36 caracteres ninguém copia certo.

   É o MESMO valor mandado como external_id no Pixel e na Conversions API. Só
   por isso a Meta consegue amarrar a venda de quinta à visita de terça, e aí
   você descobre qual criativo traz comprador em vez de qual traz clique.
   Se este valor divergir entre os dois lados, nada quebra e nada avisa: a
   amarração simplesmente não acontece.

   Alfabeto sem I, O, 0 e 1, que são os que se confundem ao ler de um celular.
   32 símbolos e 8 posições dão 1,1 trilhão de combinações, e 256/32 é exato,
   então o resto do byte não enviesa o sorteio.
   Separado do mp_distinct_id: identidade do Mixpanel e chave de casamento da
   Meta são coisas diferentes, e juntar deixaria uma refém da outra. */
const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
let codigoDaPagina = "";
function codigoVisita() {
  /* a mesma memória do mpDistinctId: este código é o external_id da Meta, e
     dividido em dois o PageView e o Lead da mesma pessoa não casam */
  if (codigoDaPagina) return codigoDaPagina;
  try {
    let c = localStorage.getItem("visita_ref");
    if (!c) {
      c = Array.from(crypto.getRandomValues(new Uint8Array(8)))
        .map(byte => ALFABETO[byte % 32]).join("");
      localStorage.setItem("visita_ref", c);
    }
    return (codigoDaPagina = c);
  } catch { return ""; }
}

/* Vazio quando o tracking está desligado: sem consentimento não se carimba
   identificador na mensagem de ninguém. A venda ainda casa pelo telefone. */
export const refDaVisita = () => (podeRastrear() ? codigoVisita() : "");

/* O que vai para a Meta é SEMPRE em minúsculas, nos dois lados.
   Motivo: não está documentado com firmeza se o pixel normaliza o external_id
   antes de hashear. Se ele normalizar e o servidor não, os hashes divergem e a
   amarração venda-visita não acontece, sem erro nenhum aparecer em lugar
   nenhum. Mandando já em minúscula, normalizar vira operação nula e os dois
   caminhos batem nas duas hipóteses.
   O código continua exibido em maiúsculas na mensagem, que é mais fácil de
   ler e de copiar de um celular; /api/venda-fechada faz o mesmo toLowerCase
   antes do hash, então tanto faz como o Rafael digitar. */
const externalId = () => codigoVisita().toLowerCase();

/* ---------- UTMs da SESSÃO ----------
   Mesmo mecanismo da /e-commerce, e pelo mesmo motivo: o mpTrack lê a query a
   cada evento, mas a linha do lead no banco é escrita no fim da visita, e se a
   query tiver se perdido no caminho a campanha some justamente do registro que
   vai dizer se a campanha valeu.

   Primeiro toque vence, e a sessão morre com a aba. Fora do portão do tracking
   de propósito: isto não sai sozinho para lugar nenhum, só compõe o registro de
   um formulário que a pessoa escolheu enviar. */
const CHAVE_UTM = "utm_sessao";
const CAMPOS_UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

export function utmsDaSessao(): Record<string, string> {
  let guardadas: Record<string, string> = {};
  try {
    guardadas = JSON.parse(sessionStorage.getItem(CHAVE_UTM) || "{}");
  } catch {}
  try {
    const q = new URLSearchParams(location.search);
    const daUrl: Record<string, string> = {};
    CAMPOS_UTM.forEach(k => { const v = q.get(k); if (v) daUrl[k] = v; });
    if (Object.keys(daUrl).length && !Object.keys(guardadas).length) {
      guardadas = daUrl;
      sessionStorage.setItem(CHAVE_UTM, JSON.stringify(daUrl));
    }
  } catch {}
  return guardadas;
}

/* O rastro que acompanha o lead até o banco. O `ref` aqui é o código da visita
   (o mesmo que viaja na mensagem do WhatsApp e volta em /api/venda-fechada),
   e não o mp_distinct_id como na /e-commerce: nesta página é ele que amarra a
   venda à visita. As duas chaves só vão quando o tracking está ligado. */
export function contextoDaSessao() {
  const ligado = podeRastrear();
  return {
    utm: utmsDaSessao(),
    url: location.href,
    referrer: document.referrer || "",
    ref: ligado ? externalId() : "",
    distinct_id: ligado ? mpDistinctId() : "",
  };
}

/* $browser/$os pelo user agent — "Instagram" primeiro: o navegador
   interno do IG é o segmento que mais importa para os anúncios. */
function mpDispositivo() {
  const ua = navigator.userAgent || "";
  let os = "";
  if (/Windows/i.test(ua)) os = "Windows";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Macintosh/i.test(ua)) os = "Mac OS X";
  else if (/Linux/i.test(ua)) os = "Linux";
  let browser = "";
  if (/Instagram/i.test(ua)) browser = "Instagram";
  else if (/FBAN|FBAV/i.test(ua)) browser = "Facebook";
  else if (/Edg\//i.test(ua)) browser = "Microsoft Edge";
  else if (/SamsungBrowser/i.test(ua)) browser = "Samsung Internet";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome|CriOS/i.test(ua)) browser = "Chrome";
  else if (/FxiOS|Firefox/i.test(ua)) browser = "Firefox";
  else if (/Safari/i.test(ua)) browser = "Safari";
  return { $browser: browser, $os: os };
}

/* ---------- vocabulário da Mixpanel ----------
   Esquerda: o nome que vai para a Meta. Direita: o nome que aparece no painel
   da Mixpanel. Existem separados por dois motivos.

   O primeiro é que `ViewContent` e `InitiateCheckout` são nomes do catálogo da
   Meta, e lá eles são fixos: renomear na origem desliga a otimização da
   campanha. Mas eles não descrevem nada. Quem abre a Mixpanel daqui a três
   meses lê "InitiateCheckout: 2" e entende que duas pessoas começaram uma
   compra, quando duas pessoas tocaram num campo de formulário.

   O segundo é que o MESMO nome já significa coisas diferentes conforme a
   página, e as três mandam para o mesmo projeto: `ViewContent` aqui é a seção
   da oferta, e em js/lib/tracking.js é o bloco da garantia. Traduzindo na
   saída, cada página nomeia o que de fato aconteceu nela e o funil deixa de
   depender de alguém lembrar de filtrar por `page`.

   AO ACRESCENTAR UM EVENTO, acrescente aqui também: o que não estiver no mapa
   passa direto com o nome de código, e aí volta a aparecer em inglês no meio
   dos outros. */
const NOME_MP: Record<string, string> = {
  PageView:         "Abriu a página",
  Scroll:           "Rolou",
  ViewContent:      "Viu a oferta",
  ClickCTA:         "Clicou em CTA",
  InitiateCheckout: "Tocou no formulário",
  /* "Abriu o WhatsApp" desde 06/08, com artigo: a /e-commerce já chamava assim
     e ter "Abriu WhatsApp" aqui criava duas linhas no painel para a mesma
     ideia, que ninguém consegue somar sem saber de cor qual é de qual página.
     A série fica partida na data da troca; `page` separa as duas origens. */
  AbriuWhatsApp:    "Abriu o WhatsApp",
  Lead:             "Enviou o formulário",
  Saida:            "Saiu da página",
  /* o passo que passou a existir em 06/08 e é o único que não depende do
     WhatsApp: o lead está gravado no banco. Só Mixpanel, é diagnóstico. */
  LeadSalvo:        "Lead salvo",
  /* a pergunta do preço do formulário (09/12/2026): só Mixpanel */
  RespondeuPreco:   "Respondeu o preço",
  LeadFrio:         "Lead frio",
  /* o quiz da entrada (13/12/2026) */
  RespondeuQuiz:    "Respondeu o quiz",
  QuizConcluido:    "Terminou o quiz",
  LeadMorno:        "Lead morno",
  /* a auditoria de 10/12/2026: qual pergunta do FAQ a pessoa abriu. Só Mixpanel. */
  AbriuFAQ:         "Abriu uma pergunta do FAQ",
  PropostaSolicitada: "Solicitou proposta da vitrine",
  DemoVitrine: "Assistiu à demonstração da vitrine",
  ErroFormularioProposta: "Erro ao preencher a proposta",
  FalhaFormularioProposta: "Falha ao enviar a proposta",
};

export function mpTrack(evento: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined" || !MIXPANEL_TOKEN || !podeRastrear()) return;
  const utm: Record<string, string> = {};
  try {
    const q = new URLSearchParams(location.search);
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]
      .forEach(k => { const v = q.get(k); if (v) utm[k] = v; });
  } catch {}
  const corpo = [{
    event: NOME_MP[evento] || evento,
    properties: {
      token: MIXPANEL_TOKEN,
      distinct_id: mpDistinctId(),
      /* MILISSEGUNDOS, não segundos. Com segundos, quem abria e fechava dentro
         do mesmo tique gerava PageView e Saida com o MESMO `time`, e a Mixpanel
         não tinha como saber qual veio primeiro: numa amostra de 32 pessoas,
         12 tinham eventos empatados e 4 apareciam com a saída ANTES da entrada.
         Funil que começa em PageView descarta essa gente. É o comportamento
         típico de quem vem do Audience Network, ou seja, justamente a fatia que
         mais precisa ser medida. A API do /track aceita as duas unidades e
         distingue pela ordem de grandeza. */
      time: Date.now(),
      $insert_id: (props && (props.$insert_id as string)) || idAleatorio(),
      $current_url: location.href,
      $referrer: document.referrer || "",
      page: CFG.page,
      ...mpDispositivo(),
      ...utm,
      ...props,
    },
  }];
  try {
    // form-urlencoded (não JSON): evita preflight de CORS, exigência da API no browser
    fetch(MP_URL, {
      method: "POST",
      keepalive: true,
      body: new URLSearchParams({ data: JSON.stringify(corpo) }),
    }).catch(() => {});
  } catch {}
}

/* Uma vez por sessão (sobrevive a re-render, morre com a aba) */
function umaVezPorSessao(chave: string, fn: () => void) {
  try { if (sessionStorage.getItem(chave)) return; sessionStorage.setItem(chave, "1"); } catch {}
  fn();
}

/* ---------- Conversions API ----------
   Todo evento de conversão sai pelos dois caminhos com o MESMO event_id:
   o Pixel no browser e a CAPI no servidor. A Meta descarta a cópia, e o
   que chega é o que o navegador entregou OU o que o servidor entregou
   quando o navegador falhou. Isso importa aqui porque a maior parte do
   tráfego vem do navegador interno do Instagram, onde bloqueio de rastreio
   e falha do fbevents.js são rotina.
   Fire-and-forget: erro de CAPI nunca afeta a página. */
type CapiExtra = Record<string, string | number | undefined>;
function enviarCapi(evento: string, eventId: string, extra: CapiExtra = {}) {
  try {
    fetch(CAPI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        event_name: evento,
        event_id: eventId,
        external_id: externalId(),
        fbp: getCookie("_fbp"),
        fbc: getFbc(),
        event_source_url: location.href,
        ...extra,
      }),
    }).catch(() => {});
  } catch {}
}

/* Dispara Pixel + CAPI + Mixpanel amarrados pelo mesmo id */
function conversao(evento: string, dadosPixel: Record<string, unknown>, extraCapi: CapiExtra = {}, propsMp: Record<string, unknown> = {}) {
  const eventId = idAleatorio();
  fbq("track", evento, dadosPixel, { eventID: eventId });
  enviarCapi(evento, eventId, extraCapi);
  mpTrack(evento, { $insert_id: eventId, ...propsMp });
}

/* ---------- quem dispara Lead ----------
   REGRA ÚNICA: Lead sai no clique que ABRE O WHATSAPP, e em nenhum outro
   lugar. Não em PageView, não em scroll, não em "viu a oferta", não em
   botão que só rola a página.

   Desde 11/08 a campanha NÃO otimiza mais por ele: otimizar pelo clique de
   WhatsApp ensinou a Meta a buscar quem clica em botão (entre 8 e 10/08
   foram 23 "leads" a R$ 4,20, 13 deles em menos de 15s de página, para ~5
   conversas vazias). O Lead virou métrica de intenção, como na /e-commerce,
   e a otimização passou para o Contact do formulário, lá embaixo no
   trackLead. A regra de disparo daqui continua valendo igual.

   A decisão passou a ser lida do próprio `data-cta-dest="whatsapp"` em vez
   de uma lista de nomes. A lista era o vazamento: `oferta_entrada` (o "JÁ
   DECIDI: RESERVAR POR R$500", que só rola até o formulário) e
   `final_reserva` (o mesmo atalho no fim, que rola até a oferta) estavam
   nela e disparavam Lead sem ninguém sair da página. Entre 2 e 5/08 isso
   deu 16 "leads" na Meta para 1 conversa real. Amarrando no destino, um
   CTA novo entra no lugar certo sozinho e a lista não tem como envelhecer
   errado de novo.

   `reabrir_whats` fica FORA de propósito, mesmo sendo destino WhatsApp: é o
   botão de reabrir a mensagem depois de enviar o formulário, então quem clica
   nele já disparou o Lead do formulário segundos antes, e contaria a mesma
   pessoa duas vezes. Ele existe só como ClickCTA, para dar para medir quantas
   pessoas precisam do socorro quando o handoff falha. */
const DESTINO_WHATSAPP = "whatsapp";
/* `arroba_ajuda` (12/09) é o "me chama que eu te ajudo a achar o @" de quem
   teve o @ recusado duas vezes: é socorro, não intenção de compra, e a
   campanha não pode aprender com ele. */
/* `faq_duvida` (28/10): o "Me chama no WhatsApp" do FAQ é dúvida, não contratação */
/* `home_header` e `home_final_whats` (21/12): a home só conta visita e clique; o
   "Vamos conversar" dela não é pedido de vitrine e não manda Lead com valor */
const FORA_DO_LEAD = new Set(["reabrir_whats", "arroba_ajuda", "faq_duvida", "rodape_contato", "home_header", "home_final_whats"]);

/* os únicos caminhos que são contratação de verdade, e não intenção: o
   formulário da oferta e, desde 07/08, o mini-formulário do hero */
const POSICOES_FORMULARIO = new Set(["form", "hero_form"]);

/* apelido de leitura do `cta_position` no painel da Meta; o que não estiver
   aqui vai com o próprio nome do data-cta, que já é legível */
const POSICAO_LEAD: Record<string, string> = {
  hero: "hero",
  header: "topo",
  quem_faz: "quem_faz",
  como_funciona: "steps",
  final: "final",
  sticky_mobile: "sticky",
  oferta_ver: "ver_no_whats",
  pill: "flutuante",
};

/* ---------- handoff para o WhatsApp ----------
   `window.location.href`, nunca `window.open`. O navegador interno do
   Instagram, que é de onde vem quase todo o tráfego desta campanha, trata
   `open` como pop-up: ou bloqueia calado, ou abre uma aba fantasma que
   aparece em branco e morre. A pessoa acha que quebrou e volta. Trocando
   por navegação na mesma aba, o Android entrega o link ao app do WhatsApp
   e a mensagem abre pronta.

   Os 300ms existem só para o Pixel terminar de sair. O fbevents.js manda o
   evento por requisição de imagem, que a navegação cancela se acontecer no
   mesmo quadro: era Lead disparado e Lead não entregue. Mixpanel e CAPI já
   vão por fetch com keepalive e sobrevivem sozinhos.
   Sem tracking (localhost, preview, consentimento negado) não há o que
   esperar: navega na hora. */
const ESPERA_TRACKING = 300;
let navegando = false;

/* ---------- foco posto por código não conta como toque ----------
   `element.focus()` dispara um `focusin` de verdade, indistinguível do
   toque de um dedo: `isTrusted` é true nos dois casos. Então a única forma
   de separar os dois é o próprio código avisar que a mão é dele.

   A bandeira sobe e desce dentro da MESMA chamada, sem timer, porque o
   `focus()` despacha o `focusin` de forma síncrona: quando o `finally`
   roda, o ouvinte já viu a bandeira levantada e voltou. Timer aqui seria
   uma janela aberta onde um toque humano de verdade seria descartado.

   Quem quiser focar um campo de formulário sem sujar o funil usa esta
   função em vez do `.focus()` cru. */
let focoDeCodigo = false;
export function focarSemContar(el: HTMLElement | null | undefined) {
  if (!el) return;
  focoDeCodigo = true;
  try {
    el.focus({ preventScroll: true });
  } finally {
    focoDeCodigo = false;
  }
}

/* A trava contra toque duplo tem que soltar quando a pessoa VOLTA, senão ela
   vira o próximo bug: quem abre o WhatsApp, desiste de enviar e volta para a
   página encontra todos os botões mortos, inclusive o "ABRIR O WHATSAPP" que
   existe justamente como socorro. No celular a volta quase nunca recarrega
   nada (bfcache no Android, troca de app no iOS), então o estado do módulo
   sobrevive inteiro. Os dois eventos cobrem os dois caminhos de volta. */
let ouvindoVolta = false;
function soltarNaVolta() {
  if (ouvindoVolta) return;
  ouvindoVolta = true;
  const soltar = () => { navegando = false; };
  addEventListener("pageshow", soltar);
  addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") soltar(); });
}

export function irParaWhatsapp(href: string) {
  if (navegando) return;              // toque duplo não agenda dois redirects
  navegando = true;
  soltarNaVolta();
  const ir = () => { location.href = href; };
  if (!podeRastrear()) { ir(); return; }
  setTimeout(ir, ESPERA_TRACKING);
}

/* ctrl/cmd/shift/botão do meio: a pessoa pediu outra aba de propósito.
   Deixa o navegador fazer o que ele faz e não sequestra o clique.

   Exportado porque `ancora.ts` precisa da MESMA régua: duas cópias da
   pergunta "este clique é meu?" divergem caladas, e o dia em que uma
   aprender o botão do meio e a outra não, o bug não aparece em teste
   nenhum. */
export const cliqueModificado = (e: MouseEvent) =>
  e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

/* ---------- leitura da página: onde a pessoa desiste ----------
   Entre "abriu" e "viu a oferta" não existia sinal nenhum. Quem saía antes
   virava um PageView solto, e não dava para saber se leu a manchete, rolou
   metade ou fechou em dois segundos. Nos dois primeiros dias de campanha,
   20 dos 26 visitantes reais foram exatamente isso: um PageView e silêncio.

   Estes eventos vão SÓ para a Mixpanel. São diagnóstico, não conversão: na
   Meta virariam eventos custom que sujam o dataset e não otimizam nada.

   `Saida` é o mais útil dos dois, porque também conta a história de quem não
   rolou nada: sai com o tempo de permanência e a profundidade máxima. */
/* ---------- uma leitura por página (21/12/2026) ----------
   Os links entre páginas do site trocam a tela sem recarregar, e esta função
   rodava uma vez por carregamento: a rolagem feita na segunda página entrava
   na conta da primeira. Agora cada página abre a sua leitura e devolve a função
   que a fecha: grava a saída com a página e o endereço DELA (o CFG e o
   location já podem ser os da próxima) e solta os ouvintes. */
function medirLeitura(): () => void {
  const caminho = location.pathname;
  const daqui = { page: CFG.page, $current_url: location.href };
  const ouvintes = new AbortController();
  const { signal } = ouvintes;
  let fechada = false;
  /* foi para uma página do site que não tem medidor (portfólio, serviços) */
  const mudouDePagina = () => {
    if (!fechada && location.pathname !== caminho) fechar();
    return fechada;
  };
  const inicio = Date.now();
  const marcos = [25, 50, 75, 100];
  let maior = 0;
  /* 09/12/2026: o marco de 25% fica a mais de duas telas e meia do topo numa página de
     ~8.800px. Na leitura de 08 e 09/12, 18 visitantes e nenhum chegou lá, e não dava para
     saber se alguém tinha rolado uma tela ou nenhuma. `telas` guarda o máximo rolado em
     telas do aparelho, com uma casa, e sai junto no Saida. */
  let telas = 0;
  let agendado = false;

  const segundos = () => Math.round((Date.now() - inicio) / 1000);

  const medir = () => {
    agendado = false;
    if (mudouDePagina()) return;
    const rolavel = document.documentElement.scrollHeight - window.innerHeight;
    /* página menor que a tela: não há o que rolar, e dividir por zero daria
       Infinity. Conta como 100% porque a pessoa já viu tudo. */
    const pct = rolavel <= 0 ? 100 : Math.round((window.scrollY / rolavel) * 100);
    telas = Math.max(telas, Math.round((window.scrollY / Math.max(1, window.innerHeight)) * 10) / 10);
    for (const m of marcos) {
      if (pct >= m && maior < m) {
        maior = m;
        mpTrack("Scroll", { ...daqui, profundidade: m, segundos: segundos() });
      }
    }
  };

  /* passivo e agendado no próximo quadro: rolagem dispara dezenas de vezes
     por segundo e medir em cada uma travaria a página no celular */
  addEventListener("scroll", () => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(medir);
  }, { passive: true, signal });
  medir();

  /* qual campo do formulário a pessoa tocou por último. No primeiro fim de
     semana 4 pessoas tocaram no formulário e nenhuma enviou, e este número
     sozinho não diz se o atrito é o nome, a loja ou o instagram. Vai como
     propriedade do Saida em vez de virar evento próprio: é diagnóstico, e o
     Saida já é o retrato de onde a pessoa desistiu. */
  let ultimoCampo = "";
  addEventListener("focusin", (e) => {
    const alvo = e.target as HTMLInputElement | null;
    if (!alvo?.name || !alvo.closest?.("#contratar, #hero-form")) return;
    /* o prefixo diz QUAL formulário: os dois têm campo `nome`, e um
       "form_ultimo_campo: nome" ambíguo não diagnostica nada */
    ultimoCampo = alvo.closest("#hero-form") ? `hero_${alvo.name}` : alvo.name;
  }, { signal });

  /* ---------- a primeira interação (22/09/2026) ----------
     Na semana de 15 a 21/09, 40 dos 79 visitantes de iPhone do anúncio
     tinham UM evento só (abriu e sumiu, em menos de 5 s, todos no navegador
     do Instagram); no Android era 1 em 63. Isso é ou o navegador interno
     pré-carregando a página antes de a pessoa tocar (visita fantasma, que
     infla o "abriu" e não é gente) ou gente fugindo antes de a página
     aparecer. O PageView não separa os dois; o primeiro toque, rolagem ou
     tecla separa: fantasma nunca interage. Um evento por visita, com o
     tipo e o tempo até ele, só para a Mixpanel. */
  let interagiu = false;
  const aoInteragir = (tipo: string) => {
    if (mudouDePagina() || interagiu) return;
    interagiu = true;
    mpTrack("Interagiu", { ...daqui, tipo, segundos: segundos() });
  };
  addEventListener("pointerdown", () => aoInteragir("toque"), { passive: true, signal });
  /* a troca de página devolve a rolagem ao topo sozinha: chegar em 0 não é gente rolando */
  addEventListener("scroll", () => { if (window.scrollY > 0 || location.pathname !== caminho) aoInteragir("rolagem"); }, { passive: true, signal });
  addEventListener("keydown", () => aoInteragir("tecla"), { signal });

  let saiu = false;
  /* ---------- a saída que se atualiza (10/12/2026) ----------
     Abrir a loja de um cliente numa aba nova esconde esta página, e a saída era
     gravada ali, uma vez só: quem voltava e rolava até o preço ficava com as
     telas roladas de antes. Agora, se a aba volta a ficar visível, a próxima
     saída é gravada de novo, com `retorno` contando as voltas. O script de
     leitura já usa o MAIOR valor entre as saídas de um visitante. */
  let voltas = 0;
  const aoSair = () => {
    if (saiu) return;
    saiu = true;
    mpTrack("Saida", {
      ...daqui,
      ...(voltas ? { retorno: voltas } : {}),
      segundos: segundos(),
      profundidade_max: maior,
      telas_roladas: telas,
      rolou: maior > 0,
      interagiu,
      ...(ultimoCampo ? { form_ultimo_campo: ultimoCampo } : {}),
    });
  };
  /* visibilitychange é o único confiável no celular: no iOS o `unload` muitas
     vezes não roda quando a pessoa troca de app ou fecha a aba. O mpTrack usa
     fetch com keepalive, que sobrevive à página morrendo. */
  addEventListener("visibilitychange", () => {
    if (mudouDePagina()) return;
    if (document.visibilityState === "hidden") aoSair();
    else if (saiu) { saiu = false; voltas++; }
  }, { signal });
  addEventListener("pagehide", () => { if (!mudouDePagina()) aoSair(); }, { signal });

  function fechar() {
    if (fechada) return;
    fechada = true;
    aoSair();
    ouvintes.abort();
    /* voltar para cá depois é outra visita a esta página */
    if (paginaContada === caminho) paginaContada = "";
  }
  return fechar;
}

/* ---------- uma visita por PÁGINA (21/12/2026) ----------
   Era uma trava só, `iniciado`, por carregamento: quem ia da /loja-online para
   a home e de lá para a /vitrine-digital não contava na vitrine. Agora o que é
   do carregamento (pixel e ouvintes do documento) liga uma vez, e a visita, a
   leitura e a oferta são de cada página. */
let ligado = false;
let paginaContada = "";
let fecharPagina: (() => void) | null = null;

/* Chamado no mount da página (componente <Analytics />). */
export function initTracking(cfg?: Partial<ConfigTracking>) {
  /* antes da guarda: a página, o valor e a moeda valem mesmo sem consentimento */
  if (cfg) Object.assign(CFG, cfg);
  if (!podeRastrear()) return;
  if (paginaContada === location.pathname) return;   // guarda contra StrictMode/remontagem
  fecharPagina?.();
  paginaContada = location.pathname;
  const primeira = !ligado;
  ligado = true;
  if (primeira) ligarPixel();
  contarPagina();
  if (primeira) ouvirDocumento();
}

function ligarPixel() {
  salvarFbclid();
  carregarPixel();
  /* o fbevents manda um PageView próprio a cada troca de endereço, sem o
     event_id: somado ao de contarPagina, a Meta contaria a página duas vezes */
  if (window.fbq) (window.fbq as FbqStub & { disablePushState?: boolean }).disablePushState = true;
  /* external_id no init: o pixel passa a mandar essa chave em todo evento do
     browser e hasheia sozinho. É o que segura o casamento de um formulário
     sem e-mail e sem telefone, e é o mesmo código que vai na mensagem do
     WhatsApp, para a venda registrada depois amarrar nesta visita. */
  fbq("init", PIXEL_ID, { external_id: externalId() });
}

function contarPagina() {
  /* PageView pelos DOIS caminhos, deduplicado pelo mesmo event_id, desde
     06/08. Antes saía só do navegador, e no navegador interno do Instagram o
     fbevents.js falha com frequência: o PageView se perdia enquanto o Lead
     chegava pela CAPI, e a razão visita/lead saía otimista justamente no
     segmento que mais precisa ser lido. */
  const idPageView = idAleatorio();
  fbq("track", "PageView", {}, { eventID: idPageView });
  enviarCapi("PageView", idPageView);
  /* `visivel`: se a aba já nasce escondida (visibilityState "hidden" ou
     prerender), é o navegador pré-carregando e não uma pessoa olhando.
     É a outra metade da prova do "Interagiu" em medirLeitura. */
  mpTrack("PageView", { visivel: document.visibilityState === "visible" });
  const fecharLeitura = medirLeitura();
  let obs: IntersectionObserver | null = null;
  fecharPagina = () => { fecharLeitura(); obs?.disconnect(); };

  // ViewContent — visitante viu a oferta (1x por sessão)
  const oferta = document.getElementById("oferta");
  if (oferta) {
    obs = new IntersectionObserver((entradas) => {
      entradas.forEach(en => {
        if (!en.isIntersecting) return;
        obs?.disconnect();
        umaVezPorSessao("mp_vc_oferta", () => {
          conversao("ViewContent",
            { content_name: "oferta-vitrine", content_category: "vitrine-digital", value: CFG.valor, currency: CFG.currency },
            { content_name: "oferta-vitrine", content_category: "vitrine-digital", value: CFG.valor, currency: CFG.currency },
            { content_name: "oferta-vitrine" });
        });
      });
    }, { threshold: 0.3 });
    obs.observe(oferta);
  }
}

/* os ouvintes do documento valem para todas as páginas: ligam uma vez só */
function ouvirDocumento() {
  // ClickCTA — 1 evento por clique em [data-cta], com location/destination.
  // Evento custom: serve para ler a página, não para a Meta otimizar.
  document.addEventListener("click", (e) => {
    const el = (e.target as HTMLElement)?.closest?.("[data-cta]") as HTMLElement | null;
    if (!el) return;
    const cta = el.dataset.cta || "";
    const destino = el.dataset.ctaDest || "form";
    const dados = { location: cta, destination: destino };
    fbq("trackCustom", "ClickCTA", dados);
    mpTrack("ClickCTA", dados);

    /* A compra direta (V4, 19/10) não tem formulário: o InitiateCheckout é o
       toque no botão que abre o checkout do Mercado Pago. Mesma chave de
       sessão do foco no formulário, então nunca conta duas vezes. */
    if (destino === "checkout") {
      umaVezPorSessao("mp_ic_vitrine", () => {
        conversao("InitiateCheckout",
          { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency },
          { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency });
      });
      return;
    }

    /* Daqui para baixo é só o caminho do WhatsApp. Quem rola a página
       (`nav`, `hero_projetos`, `oferta_entrada`, `final_reserva`) ou abre o
       site de um cliente (`case_*`) sai aqui: vira ClickCTA e mais nada. */
    if (destino !== DESTINO_WHATSAPP) return;
    const href = (el as HTMLAnchorElement).href;
    if (!href || cliqueModificado(e)) return;

    /* Segura a navegação de propósito. Antes o clique seguia direto pelo
       href e o Lead saía numa corrida contra o descarregamento da página;
       agora dispara, espera os 300ms e só então navega. Ouvinte delegado em
       vez de onClick nos sete botões: um caminho só, impossível de esquecer
       quando nascer um CTA novo. */
    e.preventDefault();
    if (!FORA_DO_LEAD.has(cta)) trackLead({ ctaPosition: POSICAO_LEAD[cta] || cta });
    irParaWhatsapp(href);
  });

  // InitiateCheckout — primeiro foco em QUALQUER formulário de contratação
  // (o da oferta ou o do hero), 1x por sessão: a semântica é "tocou num
  // formulário", não "tocou neste formulário"
  document.addEventListener("focusin", (e) => {
    /* Foco posto por código não é gente tocando no formulário. O botão da
       oferta chama `goToForm`, que rola até o formulário e foca o campo
       "nome"; sem esta guarda o próprio clique no CTA gerava um
       InitiateCheckout, e a métrica passava a contar "foi levado até o
       formulário" como se fosse "decidiu preencher". Na leitura de 14/08
       eram 4 dos 23 toques do histórico, e é justamente a métrica que vai
       dizer se o buraco fica antes ou depois do formulário. */
    if (focoDeCodigo) return;
    if (!(e.target as HTMLElement)?.closest?.("#contratar, #hero-form")) return;
    umaVezPorSessao("mp_ic_vitrine", () => {
      conversao("InitiateCheckout",
        { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency },
        { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency });
    });
  });

  /* ---------- a primeira tecla também conta (10/12/2026) ----------
     Desde 09/12 o hero é um botão só e o formulário abre num modal, já com o
     cursor no campo do WhatsApp. Esse foco é de código e a guarda de cima o
     ignora, de propósito; só que a pessoa agora começa a digitar sem tocar em
     campo nenhum, e o "tocou no formulário" só saía quando ela passava para o
     segundo campo. Digitar é a prova mais forte de que decidiu preencher: a
     primeira tecla de verdade (isTrusted) num campo do formulário dispara o
     mesmo evento, com a mesma chave de sessão, então nunca conta duas vezes. */
  document.addEventListener("input", (e) => {
    if (!e.isTrusted) return;
    if (!(e.target as HTMLElement)?.closest?.("#contratar, #hero-form")) return;
    umaVezPorSessao("mp_ic_vitrine", () => {
      conversao("InitiateCheckout",
        { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency },
        { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency });
    });
  });

  /* qual pergunta do FAQ foi aberta (10/12/2026): diz qual dúvida trava a pessoa.
     O `toggle` do <details> não borbulha, por isso o ouvinte é de captura. Só
     Mixpanel, e só na abertura. */
  document.addEventListener("toggle", (e) => {
    const d = e.target as HTMLDetailsElement;
    if (!d?.open || !d.closest?.("#faq")) return;
    mpTrack("AbriuFAQ", { pergunta: (d.querySelector("summary")?.textContent || "").trim().slice(0, 80) });
  }, true);
}

/* ---------- o quiz da entrada (13/12/2026) ----------
   As respostas do quiz são botões, e o Safari do iPhone não dá foco a botão
   tocado: o "Tocou no formulário" do focusin não sairia. A primeira resposta
   chama este, com a mesma chave de sessão, então nunca conta duas vezes. */
export function marcarToqueNoFormulario() {
  if (!podeRastrear()) return;
  umaVezPorSessao("mp_ic_vitrine", () => {
    conversao("InitiateCheckout",
      { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency },
      { content_name: "vitrine-digital", value: CFG.valor, currency: CFG.currency });
  });
}

/* "Terminou o quiz": o lead gravado com as respostas, qualificado ou não.
   Pixel + CAPI com o mesmo event_id, e a Mixpanel com o mesmo $insert_id.
   Na Meta é evento personalizado; para a campanha otimizar por ele, criar a
   conversão personalizada no Gerenciador de Eventos. */
export function trackQuizConcluido(props: Record<string, unknown>) {
  if (!podeRastrear()) return;
  const eventId = idAleatorio();
  fbq("trackCustom", "QuizConcluido", { content_name: "vitrine-digital", ...props }, { eventID: eventId });
  enviarCapi("QuizConcluido", eventId, { content_name: "vitrine-digital", lang: CFG.lang });
  mpTrack("QuizConcluido", { $insert_id: eventId, ...props });
}

/* ---------- Lead: a conversão da campanha ----------
   Um único evento cobre todos os caminhos até o WhatsApp, com `cta_position`
   dizendo de onde veio, e SÓ é chamado de dentro do clique que abre o
   wa.me. Deduplicado: o MESMO event_id vai no Pixel (browser)
   e na Conversions API (servidor), então a Meta conta uma vez só e ainda
   recebe o evento quando o navegador falha, que é o caso comum no navegador
   interno do Instagram.

   O formulário não pede telefone (a mensagem sai do WhatsApp da própria
   pessoa), então as chaves de casamento que sobram são external_id, fbp, fbc
   e o primeiro nome, e é por isso que o nome chega até aqui. O servidor
   hasheia; nada em texto puro sai do browser.

   Fire-and-forget: nenhuma falha de rede aqui impede o WhatsApp de abrir. A
   espera dos 300ms antes do redirect é do `irParaWhatsapp`, não daqui, e é
   por conta do Pixel: Mixpanel e CAPI já sobrevivem à navegação pelo
   keepalive do fetch. */
export function trackLead({ ctaPosition, plano, nome, whatsapp, email, abriuWhats = true }: { ctaPosition: string; plano?: string; nome?: string; whatsapp?: string; email?: string; abriuWhats?: boolean }) {
  if (!podeRastrear()) return;
  const eventId = idAleatorio();
  const dados: Record<string, unknown> = { content_name: "vitrine-digital", cta_position: ctaPosition, value: CFG.valor, currency: CFG.currency };
  if (plano) dados.plano = plano;
  fbq("track", "Lead", dados, { eventID: eventId });
  /* "Abriu WhatsApp" é o espelho exato do Lead na Mixpanel: mesmo gatilho,
     mesmo momento, mesmo $insert_id. Existe para os dois painéis serem
     conferíveis um contra o outro. Enquanto a Mixpanel só recebia o Lead do
     formulário, um número (16 na Meta) não tinha par nenhum do outro lado, e
     não dava para saber se a diferença era evento falso, bloqueio de rastreio
     ou pessoa que abriu o WhatsApp e não mandou. Agora dá: se estes dois
     divergirem mais que 10%, o problema é entrega de evento, e o que falta
     entre "Abriu WhatsApp" e conversa recebida é a mensagem não enviada. */
  /* `abriuWhats: false` existe desde 06/08, e é o que impede este espelho de
     virar mentira: no caminho do formulário o WhatsApp só abre se a gravação
     do lead falhar. Dizer "Abriu o WhatsApp" quando ninguém abriu quebraria
     justamente a conferência que este evento existe para permitir. Quando o
     fallback acontece, quem dispara o evento é o próprio submit. */
  if (abriuWhats) mpTrack("AbriuWhatsApp", { $insert_id: eventId, cta_position: ctaPosition, plano });
  /* E `Lead` continua significando, na Mixpanel, formulário enviado: é um
     passo a mais do funil, não o mesmo evento com outro nome. Só o caminho
     do formulário passa por aqui. */
  if (POSICOES_FORMULARIO.has(ctaPosition)) {
    mpTrack("Lead", { $insert_id: eventId, cta_position: ctaPosition, plano });
    /* ---------- Contact: o formulário enviado, e só ele ----------
       É a conversão que a campanha otimiza desde 11/08, pela conversão
       personalizada "Vitrine: formulário enviado" (Contact + URL contém
       /vitrine-digital). Mesma gramática da /e-commerce: Lead = intenção,
       Contact = contato de verdade, com dados no banco antes de qualquer
       WhatsApp. event_id PRÓPRIO: é outro evento na Meta, não uma cópia do
       Lead para deduplicar.
       SEM mpTrack de propósito: na Mixpanel "Enviou o formulário" já é o
       Lead logo acima; mandar o Contact também criaria duas linhas no
       painel para um envio só. */
    const contactId = idAleatorio();
    fbq("track", "Contact", dados, { eventID: contactId });
    enviarCapi("Contact", contactId, {
      first_name: nome || "",
      phone: whatsapp || "",
      /* o e-mail existe só na versão em inglês (11/09): é a chave de
         casamento mais forte que a Meta aceita, e lá é o único contato */
      email: email || "",
      lang: CFG.lang,
      content_name: "vitrine-digital",
      cta_position: ctaPosition,
      value: CFG.valor,
      currency: CFG.currency,
      plano,
    });
  }
  enviarCapi("Lead", eventId, {
    first_name: nome || "",
    email: email || "",
    lang: CFG.lang,
    /* O telefone passou a existir nesta página em 06/08, quando o formulário
       começou a pedi-lo, e é a chave de casamento mais forte que a Meta aceita
       depois do e-mail. Antes daqui só saíam nome, fbp e fbc. O servidor
       normaliza e hasheia; nada em texto puro sai do browser. */
    phone: whatsapp || "",
    content_name: "vitrine-digital",
    cta_position: ctaPosition,
    value: CFG.valor,
    currency: CFG.currency,
    plano,
  });
}
