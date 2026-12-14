/* ============================================================
   AS ÁREAS DO ESTÚDIO (30/11/2026)

   O Rafael: "está muito diversificado cada coisa aí dentro desse CRM... que
   tal pessoas do marketing entram, pessoas de vendas entram, do financeiro,
   mas tudo interligado. E o CEO, que sou eu, interliga com todos". Por
   enquanto só ele entra: as áreas organizam o trabalho dele, cada uma com a
   sua tela inicial e só o seu menu, e a Visão geral amarra todas.

   Era o MOMENTOS de dentro do Trilho (01/10: Vendas, Entregas, Dinheiro,
   Crescer). Mora aqui para ser o mapa único: o dia em que entrar gente, é
   este arquivo que diz "a pessoa X vê as áreas Y".

   **Esconder uma área no menu NÃO é trava de acesso.** Todo dado do CRM é
   `owner_id = auth.uid()` (50 políticas): um segundo login hoje veria o CRM
   vazio, e um login com papel precisa de política nova no banco, não só de
   menu (5 Armadilhas/trava-so-na-tela-nao-e-trava).
   ============================================================ */

import type { Contagens } from "./dados";
import type { IconePainelNome } from "@/components/crm/IconePainel";

export type Rota = {
  href: string;
  rotulo: string;
  nota: string;
  conta: keyof Contagens | null;
  icone: IconePainelNome;
};

export type AreaId = "ceo" | "vendas" | "marketing" | "entregas" | "financeiro";

export type Area = {
  id: AreaId;
  nome: string;
  /* uma linha, para o title e para o cartão da Visão geral */
  nota: string;
  inicio: string;
  icone: IconePainelNome;
  rotas: Rota[];
};

export const AREAS: Area[] = [
  {
    id: "ceo",
    nome: "Visão geral",
    nota: "o estúdio inteiro",
    inicio: "/crm/visao",
    icone: "visao",
    rotas: [
      { href: "/crm/visao", rotulo: "Visão geral", nota: "o placar das áreas", conta: null, icone: "visao" },
      { href: "/crm/agenda", rotulo: "Agenda", nota: "a sua semana", conta: null, icone: "agenda" },
      { href: "/crm/metricas", rotulo: "Indicadores", nota: "os números", conta: null, icone: "metricas" },
      { href: "/crm/plano", rotulo: "Plano", nota: "o rumo", conta: null, icone: "plano" },
    ],
  },
  {
    id: "vendas",
    nome: "Vendas",
    nota: "falar com quem pode comprar",
    inicio: "/crm",
    icone: "hoje",
    rotas: [
      /* O Atendimento saiu do menu em 10/11: era a mesma tela do Hoje em
         outro endereço. O número é quem está esperando o Rafael falar. */
      { href: "/crm", rotulo: "Hoje", nota: "quem espera você", conta: "fila", icone: "hoje" },
      /* 14/12/2026: o garimpo que nunca ouviu do Rafael ganhou tela própria,
         por segmento e só com quem tem canal (lib/crm/prospeccao.ts). */
      { href: "/crm/prospeccao", rotulo: "Prospecção", nota: "o garimpo", conta: null, icone: "buscar" },
      { href: "/crm/clientes", rotulo: "Clientes", nota: "os vínculos", conta: null, icone: "clientes" },
      /* "Funil" desde 06/10: pipeline é palavra de programador. A URL fica,
         por causa de links e favoritos. */
      { href: "/crm/pipeline", rotulo: "Funil", nota: "o quadro", conta: "ativos", icone: "funil" },
      { href: "/crm/templates", rotulo: "Templates", nota: "as mensagens", conta: "templates", icone: "templates" },
      { href: "/crm/raspadinha", rotulo: "Raspadinha", nota: "o prêmio da palestra", conta: null, icone: "presente" },
    ],
  },
  {
    id: "marketing",
    nome: "Marketing",
    nota: "o que traz o próximo lead",
    inicio: "/crm/marketing",
    icone: "marketing",
    rotas: [
      { href: "/crm/marketing", rotulo: "Marketing", nota: "os posts", conta: null, icone: "marketing" },
      /* 13/10: vídeo e imagem pelo OpenRouter, logo abaixo do Marketing que
         os usa. */
      { href: "/crm/ai-studio", rotulo: "AI Studio", nota: "vídeo e imagem", conta: null, icone: "ai" },
    ],
  },
  {
    id: "entregas",
    nome: "Entregas",
    nota: "a prévia, a loja e o suporte",
    inicio: "/crm/producao",
    icone: "producao",
    rotas: [
      { href: "/crm/producao", rotulo: "Produção", nota: "a oficina", conta: null, icone: "producao" },
      { href: "/crm/projetos", rotulo: "Projetos", nota: "as entregas", conta: null, icone: "projetos" },
      { href: "/crm/performance", rotulo: "Performance", nota: "a contagem", conta: null, icone: "performance" },
      /* 23/10: dono esperando resposta é cobrança, por isso conta. */
      { href: "/crm/suporte", rotulo: "Suporte", nota: "as lojas perguntam", conta: "suporte", icone: "suporte" },
    ],
  },
  {
    id: "financeiro",
    nome: "Financeiro",
    nota: "o que entra e o que sobra",
    inicio: "/crm/caixa",
    icone: "caixa",
    rotas: [
      { href: "/crm/caixa", rotulo: "Caixa", nota: "receber e cobrar", conta: "cobrar", icone: "caixa" },
      { href: "/crm/financeiro", rotulo: "Financeiro", nota: "resultado e despesas", conta: null, icone: "financeiro" },
    ],
  },
];

export const TODAS_AS_ROTAS = AREAS.flatMap((a) => a.rotas.map((r) => ({ ...r, area: a })));

/* Se a rota está aberta. "/crm" só acende em si mesmo; as outras acendem
   também nas telas que nascem delas (a ficha /crm/lead/[id] é do Funil, a
   conciliação é do Financeiro). */
export const rotaAtiva = (href: string, caminho: string) =>
  href === "/crm"
    ? caminho === "/crm"
    : caminho === href ||
      caminho.startsWith(`${href}/`) ||
      (href === "/crm/pipeline" && caminho.startsWith("/crm/lead/")) ||
      (href === "/crm/financeiro" && caminho === "/crm/conciliacao");

/* A área da tela aberta. Rota desconhecida cai em Vendas, que é onde o
   /crm abre. */
export const areaDoCaminho = (caminho: string): Area =>
  AREAS.find((a) => a.rotas.some((r) => rotaAtiva(r.href, caminho))) ?? AREAS[1];
