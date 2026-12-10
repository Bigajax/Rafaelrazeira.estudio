/* ============================================================
   O /portfolio desde 10/12/2026: só clientes que pagaram e estão no ar
   Decisão do Rafael ("apenas projetos publicados, mais ênfase em qualidade do
   que quantidade"; "apenas os que pagaram"). A lista longa de data/portfolio.ts
   (109, com as prévias) continua existindo: o CRM, o garimpo, os casos e o
   /en/portfolio leem dela. Aqui fica a curadoria da página em português.

   Quem entra: card em "ganho" no CRM (ou a nota do cofre dizendo que fechou),
   loja publicada e abrindo com 200 no dia. Conferido em 10/12/2026.
   - `destaques`: as seis com a foto do aparelho (public/assets/lojas-no-ar),
     todas no domínio próprio da marca.
   - `tambem`: clientes no ar sem essa foto; entram só pelo nome.
   Ficaram de fora: a JK Imports (pagou a entrada, o site abre em "pagamento
   pendente"), a Outlet Brasil (paga em parcelas, ainda no endereço da Vercel
   de amostra) e a M&M Calçados (prévia, não fechou).
   O `ramo` é fato que se vê abrindo a loja, nunca adjetivo.
   ============================================================ */
export type Cliente = { k: string; nome: string; ramo: string; url: string };

export const destaques: Cliente[] = [
  { k: "iconic", nome: "Iconic Sneakers", ramo: "Sneakers em Florianópolis, a pronta entrega e sob encomenda.", url: "https://iconicsneakers.com.br" },
  { k: "japa", nome: "Japa Modas", ramo: "Moda masculina em Ribeirão Preto desde 2018.", url: "https://www.japamodasurf.com.br" },
  { k: "sneakerspot", nome: "SneakerSpot", ramo: "Sneakers e roupa de treino, pronta entrega ou encomenda.", url: "https://sneakerspotbr.com.br" },
  { k: "arena", nome: "Arena Imports", ramo: "Chuteiras, tênis e bolsas importados, em Florianópolis.", url: "https://www.arenaimportsfloripa.com" },
  { k: "fardo", nome: "Fardo Esportes", ramo: "Artigos esportivos no centro de Erechim, RS.", url: "https://fardoesportes.com.br" },
  { k: "fulltime", nome: "Full Time Skateboards", ramo: "Skate shop na Galeria Xaxim, em Curitiba.", url: "https://fulltimeskateboards.com.br" },
];

export const tambem: { nome: string; url: string }[] = [
  { nome: "Xavier's Sports", url: "https://xavier-s-sports.vercel.app" },
  { nome: "PR Grife", url: "https://pr-grife.vercel.app" },
  { nome: "Ciclo Skate Shop", url: "https://ciclo-skate-shop.vercel.app" },
];
