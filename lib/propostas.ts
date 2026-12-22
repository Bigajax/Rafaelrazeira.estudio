/* ============================================================
   OS PLANOS DE PAGAMENTO DAS PROPOSTAS

   Ela morava dentro de pages/api/proposta-pagamento.js e saiu para cá em
   20/08 sem mudar de forma. A razão é o CRM: até aqui o estúdio tinha os
   planos de pagamento exatos de cada cliente escritos num lugar e um Caixa
   que não sabia deles em outro, e montar o contrato da vérít.lab significava
   redigitar R$ 199 e R$ 800 na mão, torcendo para bater com o que o botão
   da proposta cobra de verdade.

   Agora as duas pontas leem o MESMO objeto. Ele continua sendo a autoridade
   sobre preço, e continua sendo a única: a REGRA DE OURO da rota de
   pagamento não mudou, o valor nunca vem do browser, o client só manda o id
   do item.

   ---------- por que continua em código e não virou tabela ----------
   O checkout é público e roda em toda abertura de proposta: virar tabela
   significaria ler banco com service role a cada carga de página, e trocar
   um preço revisado em revisão de código por uma linha que alguém digita
   errado às onze da noite. O plano é escrito uma vez por cliente e nunca
   editado. O CRM precisa LER isto, não possuir.

   ---------- a armadilha que ele esconde ----------
   `maxParcelas` NÃO é cronograma de recebimento. Quando o cliente paga
   R$ 800 em 4x no cartão, o Mercado Pago repassa de uma vez e quem parcela é
   o banco dele. Cada ITEM aqui é um recebimento; as vezes do cartão são
   problema do cliente. Ver a nota longa na migração de 20/08 do crm.sql.

   Para criar uma proposta nova com checkout: acrescente a entrada aqui e os
   botões no HTML (ver proposta/CHECKOUT.md).
   ============================================================ */

import { ESSENCIAL } from "./oferta";

export type ItemProposta = {
  label: string;
  valor: number;
  metodo: "pix" | "card";
  maxParcelas?: number;
};

export type Proposta = {
  titulo: string;
  whatsapp?: string;
  itens: Record<string, ItemProposta>;
};

export const PROPOSTAS: Record<string, Proposta> = {
  baixudos: {
    titulo: "Rafael Razeira Estúdio — Projeto Baixudos.PR",
    itens: {
      avista_pix: { label: "À vista no Pix, com desconto", valor: 1790, metodo: "pix" },
      avista_card: { label: "No cartão, em até 12x", valor: 1990, metodo: "card", maxParcelas: 12 },
      entrada_pix: { label: "Entrada do modelo em 3 etapas", valor: 790, metodo: "pix" },
    },
  },
  "pr-grife": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital PR Grife",
    itens: {
      avista_pix: { label: "À vista no Pix, com desconto", valor: 2690, metodo: "pix" },
      avista_card: { label: "No cartão, em até 6x", valor: 2990, metodo: "card", maxParcelas: 6 },
      entrada_pix: { label: "Entrada do modelo em 3 etapas", valor: 1190, metodo: "pix" },
      painel_pix: { label: "Módulo painel da vitrine (contratação junto)", valor: 1290, metodo: "pix" },
      /* Cobrado na página de entrega (/entrega/pr-grife.html), não na proposta. */
      saldo_pix: { label: "Saldo final da entrega", valor: 700, metodo: "pix" },
    },
  },
  "xavier-sports": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Xavier's Sports",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 200, metodo: "pix" },
      saldo_card: { label: "Saldo do projeto no cartão, em 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* Duas parcelas iguais no molde da ArraZou, e cada uma paga uma etapa:
     a primeira o desenho, a segunda a entrega. O saldo é `saldo_pix` e
     não `saldo_card` de propósito: no cartão o Mercado Pago repassa de
     uma vez e o Caixa perderia a data da segunda cobrança, que aqui é o
     gatilho de "aprovou, agora paga". */
  "carina-melo": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Carina Melo Shop",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "1ª parcela: design do projeto", valor: 500, metodo: "pix" },
      saldo_pix: { label: "2ª parcela: na entrega", valor: 499, metodo: "pix" },
    },
  },
  arrazou: {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital ArraZou Semijoias",
    whatsapp: "5544991246187",
    /* Duas parcelas iguais, e cada uma paga uma etapa: a primeira o
       desenho, a segunda a entrega. Diferente do modelo de entrada
       simbólica das propostas antigas (199 + 800), aqui a metade da
       frente cobre o trabalho que acontece antes de existir site. */
    itens: {
      entrada_pix: { label: "1ª parcela: design do projeto", valor: 500, metodo: "pix" },
      saldo_pix: { label: "2ª parcela: na entrega", valor: 499, metodo: "pix" },
    },
  },
  "verit-lab": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital vérít.lab",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "À vista no Pix", valor: 999, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_card: { label: "Saldo do projeto no cartão, em 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  "picorelli-premium": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Picorelli Premium",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  sacrazen: {
    titulo: "Rafael Razeira Estúdio — Portal SacraZen",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "À vista no Pix, com 10% de desconto (até 18/09)", valor: 899.1, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  fantoche: {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Fantoche",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  tshoes: {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital T-Shoes",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A LOJA ONLINE da Fardo (25/09), proposta separada da vitrine, com
     duas opções: "vender perto" (a vitrine com Pix e cartão, entrega em
     Erechim e região ou retirada) por R$ 1.990, e o e-commerce completo
     (sacola, estoque por tamanho, frete calculado) por R$ 3.499, o valor
     de tabela da /e-commerce. Metade de entrada e metade na entrega, as
     duas no Pix: a maior parte do trabalho acontece antes de existir loja,
     por isso aqui não cabe a entrada simbólica da vitrine. Os saldos são
     cobrados na entrega.
     SE A VITRINE DE R$ 999 JÁ ESTIVER PAGA, ela abate e a Valeria paga só a
     diferença: R$ 991 no "vender perto" e R$ 2.500 no e-commerce. Não dá
     para abater do saldo (no "vender perto" a diferença é MENOR que a
     entrada), então esse caso ganha itens próprios aqui quando acontecer. */
  "fardo-esportes-loja": {
    titulo: "Rafael Razeira Estúdio, loja online Fardo Esportes",
    whatsapp: "5544991246187",
    itens: {
      perto_entrada_pix: { label: "Vender perto: entrada, metade do projeto", valor: 995, metodo: "pix" },
      perto_saldo_pix: { label: "Vender perto: saldo na entrega", valor: 995, metodo: "pix" },
      ecommerce_entrada_pix: { label: "E-commerce: entrada, metade do projeto", valor: 1749.5, metodo: "pix" },
      ecommerce_saldo_pix: { label: "E-commerce: saldo na entrega", valor: 1749.5, metodo: "pix" },
    },
  },
  /* A Japa Modas fecha na condição padrão (25/09): R$ 199 de entrada no
     Pix e R$ 800 na entrega, no Pix ou no cartão em até 4x com os juros
     do Mercado Pago. Cada item é um recebimento: o saldo no cartão cai
     de uma vez, quem parcela é o banco do cliente. */
  "japa-modas": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Japa Modas",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A segunda proposta da Japa (02/10/2026): o painel de visitas, uma
     aba nova no painel que ele já usa. A vitrine está paga. R$ 499 uma
     vez só, sem mensalidade (decisão do Rafael), pago no dia em que a
     aba entra no ar: no cartão em até 4x com os juros do Mercado Pago, ou
     no Pix. Um recebimento só nos dois casos. */
  "japa-modas-painel": {
    titulo: "Rafael Razeira Estúdio, painel de visitas Japa Modas",
    whatsapp: "5544991246187",
    itens: {
      avista_card: { label: "Painel de visitas, no cartão em até 4x", valor: 499, metodo: "card", maxParcelas: 4 },
      avista_pix: { label: "Painel de visitas, pagamento único no Pix", valor: 499, metodo: "pix" },
    },
  },
  /* World Strong (02/10/2026): não é vitrine, é o sistema de cobrança da
     academia de Muay Thai do André (mensalidade, camiseta e graduação, com
     aviso de atraso). R$ 1.997 uma vez só, sem mensalidade, decisão do
     Rafael. Entrada + saldo na entrega, como as vitrines: dois
     recebimentos. Ficha: 3 Clientes/projeto-world-strong-pg.md. */
  "world-strong": {
    titulo: "Rafael Razeira Estúdio, sistema de cobrança World Strong",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 497, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 1500, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 1500, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A Fardo (refeita em 19/10/2026, a condição do Rafael no mesmo dia):
     R$ 899 À VISTA no Pix, ou R$ 999 no CARTÃO em até 12x com os juros do
     Mercado Pago (o Brick calcula cada parcela na hora e o MP repassa de
     uma vez: UM recebimento). Sem entrada. Antes (25/09) era R$ 999 num
     Pix só. O domínio, R$ 40 por 1 ano, é cobrado à parte e não tem botão. */
  "fardo-esportes": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Fardo Esportes",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix", valor: 899, metodo: "pix" },
      avista_card: { label: "Vitrine digital, no cartão em até 12x", valor: 999, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A VAYLW abriu como a Fardo (01/10/2026): R$ 999 no Pix, sem entrada.
     No mesmo dia o Rafael mudou: o pagamento é no CARTÃO, em até 12x COM
     os juros do Mercado Pago. O valor é o mesmo R$ 999 (nada somado); o
     Brick calcula cada parcela na hora e o MP repassa de uma vez, então é
     UM recebimento. O Pix fica como alternativa. Sem item de entrada de
     propósito. Domínio à parte, sem botão. */
  vaylw: {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital VAYLW",
    whatsapp: "5544991246187",
    itens: {
      avista_card: { label: "Vitrine digital, no cartão em até 12x", valor: 999, metodo: "card", maxParcelas: 12 },
      avista_pix: { label: "Vitrine digital, pagamento único no Pix", valor: 999, metodo: "pix" },
    },
  },
  /* A SneakerSpot (05/10/2026), decisão do Rafael: R$ 997 À VISTA no Pix,
     com a opção de parcelar no cartão em até 12x COM os juros do Mercado
     Pago. O valor do cartão é o mesmo R$ 997 (nada somado); o Brick
     calcula cada parcela na hora. Consultado na conta em 05/10: só o 1x
     sai a R$ 997 cravados, e de 2x em diante o juro é do comprador (12x =
     R$ 1.217,44). Sem entrada, como a VAYLW. Domínio à parte, sem botão. */
  sneakerspot: {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital SneakerSpot",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix", valor: 997, metodo: "pix" },
      avista_card: { label: "Vitrine digital, no cartão em até 12x", valor: 997, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A Full Time fecha em R$ 799 (28/09): pediu para melhorar o valor
     ("estamos no começo e as vendas não estão fácil, época de eleição").
     Em 29/09 o Rafael mudou a forma: 20% de entrada no Pix, no aceite, e o
     resto 5 dias DEPOIS DA ENTRADA (não da entrega), também no Pix. Sem
     cartão de propósito. O motivo do desconto na página passou a ser o
     momento da loja; o "à vista e adiantado" deixou de valer. */
  fulltime: {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Full Time Skateboards",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada de 20%, no Pix, no aceite", valor: 159.8, metodo: "pix" },
      saldo_pix: { label: "Saldo, no Pix, 5 dias depois da entrada", valor: 639.2, metodo: "pix" },
    },
  },
  /* A Store Blessed (29/09): o Fabio gostou da prévia e travou no
     orçamento ("deu uma apertada"). O Rafael faz R$ 799 À VISTA, um Pix
     só no aceite, e o motivo do desconto é esse pagamento na frente. A
     condição padrão fica ao lado (199 + 800), para ele escolher. */
  "store-blessed": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Store Blessed",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix, no aceite", valor: 799, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* O Garimpo do Atleta (29/09): o Estevão gostou e adiou ("assim que
     tivermos estoque bom, pensaremos novamente no site"). Mesma condição
     da Store Blessed: R$ 799 À VISTA, um Pix só no aceite, motivo escrito
     (o pagamento na frente), e a condição padrão (199 + 800) ao lado. */
  "garimpo-do-atleta": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Garimpo do Atleta",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix, no aceite", valor: 799, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A Shopping do Tênis (29/09): o Edney recebeu o preço cheio em 21/09,
     foi "analisar com o sócio" e, na reativação, respondeu "no momento a
     gente tem outras prioridades". Mesma condição da Store Blessed: R$ 799
     À VISTA, um Pix só no aceite, motivo escrito (o pagamento na frente),
     e a condição padrão (199 + 800) ao lado. */
  "shopping-do-tenis": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Shopping do Tênis",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix, no aceite", valor: 799, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A One Tênis (29/09): a Adriana disse "eu me interesso sim" e "vou fazer
     a partir do mês que vem". No WhatsApp o Rafael ofereceu 10% à vista
     no Pix: R$ 899,10, um Pix só no aceite. A condição padrão fica ao lado.
     19/10: refeita na condição da amostra pronta, a que ela recebeu em 14/10
     ("R$ 899 em vez de R$ 999; R$ 199 pra começar e o resto na entrega, ou
     no cartão em até 12x com os juros"). Os R$ 899 valem nas três formas:
     um Pix, o cartão em até 12x (juros do MP, calculados no Brick), ou
     R$ 199 + R$ 700 na entrega (Pix ou cartão em até 4x). Nada de 999. */
  "one-tenis": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital One Tênis",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix (condição da amostra pronta)", valor: 899, metodo: "pix" },
      avista_card: { label: "Vitrine digital, no cartão em até 12x", valor: 899, metodo: "card", maxParcelas: 12 },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 700, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 700, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A Ciclo Skate Shop (29/09): o San disse "não está caro, mas estou um
     pouco apertado" e volta no começo do mês. R$ 799 À VISTA, um Pix só no
     aceite. 06/10: a forma dividida é sobre os MESMOS 799 (o Rafael pegou
     a entrada de 20% calculada sobre os 999): R$ 160 + R$ 639. O estoque
     por tamanho entra NO MESMO VALOR (decisão do Rafael). */
  "ciclo-skate": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Ciclo Skate Shop",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix, no aceite", valor: 799, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto (20% de 799)", valor: 160, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 639, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 639, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A Minas fecha SEM ENTRADA: um pagamento só, no Pix, no dia da
     publicação. Não existe item de entrada nem de cartão aqui de
     propósito, senão um botão antigo continuaria cobrando R$ 199. */
  "minas-decor": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Minas Brasil Decor",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, pagamento único no Pix", valor: 999, metodo: "pix" },
    },
  },
  /* A Arena disse que fecha no cartão. O valor é o mesmo do Pix (nada
     somado) e as parcelas são COM juros: o Brick do Mercado Pago
     calcula na hora, no padrão da conta, sem mexer em nada. Entrada 200
     e saldo 799 fecham os mesmos R$ 999 das outras propostas. */
  "arena-imports": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Arena Imports Floripa",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 200, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 799, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 799, metodo: "card", maxParcelas: 4 },
    },
  },
  "ortobom-aracaju": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Ortobom Aracaju",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  "ws-style-mens": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital WS Style Mens",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "À vista no Pix, com 10% de desconto", valor: 899.1, metodo: "pix" },
      entrada_pix: { label: "Entrada no Pix (mais R$ 499,50 na entrega)", valor: 499.5, metodo: "pix" },
      avista_card: { label: "No cartão, em até 6x", valor: 999, metodo: "card", maxParcelas: 6 },
    },
  },
  "pisada-de-ouro": {
    titulo: "Rafael Razeira Estúdio — E-commerce Pisada de Ouro",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "À vista no Pix, com 10% de desconto", valor: 2691, metodo: "pix" },
      entrada_pix: { label: "Entrada no Pix (mais R$ 1.495 na entrega)", valor: 1495, metodo: "pix" },
      avista_card: { label: "No cartão, em até 6x", valor: 2990, metodo: "card", maxParcelas: 6 },
    },
  },
  /* Campanha Gol Vermelho. NÃO confundir com a entrada "baixudos" acima,
     que pertence à proposta antiga em /proposta/baixudos.html e segue viva
     com os valores dela. */
  "baixudos-pr": {
    titulo: "Rafael Razeira Estúdio — Campanha Gol Vermelho Baixudos.PR",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "À vista no Pix, com 10% de desconto", valor: 5850, metodo: "pix" },
      entrada_pix: { label: "Entrada no Pix (mais 2x R$ 1.950 na entrega)", valor: 2600, metodo: "pix" },
      avista_card: { label: "No cartão, em até 12x", valor: 6500, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A Ivone fecha em R$ 499: metade do preço de tabela, combinado com o
     Rafael por WhatsApp em 22/09. A entrada segue a mesma de todas as
     outras (199), e o saldo cai para 300. */
  "ivone-calcados": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Ivone Calçados SBC",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 300, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 300, metodo: "card", maxParcelas: 4 },
    },
  },
  "narciso-store": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital Narciso Store",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A ÚNICA que não segue os R$ 999 de tabela. O Santana recuou do preço
     cheio no WhatsApp em 22/09 ("achei que era um valor mensal") e fechou
     em R$ 500, com a entrada menor para caber no mês. O desconto tem motivo
     amarrado a este caso na página: é a primeira loja de chuteira do
     portfólio. Não é tabela nova. */
  "jk-imports": {
    titulo: "Rafael Razeira Estúdio — Vitrine Digital JK Imports",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Entrada para início do projeto", valor: 100, metodo: "pix" },
      saldo_pix: { label: "Saldo depois da entrega aprovada, no Pix", valor: 400, metodo: "pix" },
      saldo_card: { label: "Saldo depois da entrega aprovada, no cartão em até 4x", valor: 400, metodo: "card", maxParcelas: 4 },
      /* 28/09: o saldo de R$ 400 virou duas partes no Pix, combinadas com
         o Santana. A vitrine mostra "pagamento pendente" a partir de cada
         data até a parte ser marcada como paga (lib/cobranca.ts dela). */
      saldo_parte1_pix: { label: "Saldo, 1ª parte (até 30/09), no Pix", valor: 200, metodo: "pix" },
      saldo_parte2_pix: { label: "Saldo, 2ª parte (até 10/10), no Pix", valor: 199, metodo: "pix" },
    },
  },
  /* A segunda proposta da Arena (24/09/2026), só do tráfego pago: a
     vitrine já está paga. A tabela é a de referência do estúdio
     (497/697/997, aprovada na Ortobom em 15/09). Cada item é o PRIMEIRO
     mês de um plano, com a instalação da medição inclusa; os meses 2 e 3
     do mínimo de três são cobrados por fora, mês a mês. */
  "arena-imports-trafego": {
    titulo: "Rafael Razeira Estúdio · Tráfego pago Arena Imports Floripa",
    whatsapp: "5544991246187",
    itens: {
      mes1_inicio: { label: "Primeiro mês do plano Início, com a instalação da medição", valor: 497, metodo: "pix" },
      mes1_ritmo: { label: "Primeiro mês do plano Ritmo, com a instalação da medição", valor: 697, metodo: "pix" },
      mes1_escala: { label: "Primeiro mês do plano Escala, com a instalação da medição", valor: 997, metodo: "pix" },
    },
  },
  /* A vitrine V2 (05/10/2026): o TESTE da landing nova com VSL e compra
     direta, sem prévia e sem conversa obrigatória. Não substitui a oferta
     de sempre (999, entrada 199, em lib/oferta.ts), que segue no ar.
     Decisão do Rafael: R$ 997 no Pix à vista, ou no cartão em até 12x
     COM o juro do comprador, no padrão da conta, como na Arena e na
     VAYLW: o valor é o mesmo R$ 997 (nada somado aqui) e o Brick calcula
     cada parcela na hora. O juro NÃO é do estúdio: nunca ligar o
     parcelado vendedor por causa desta oferta.

     O "12x de R$ 97,90" da página é o que o Rafael espera ver no
     checkout; o número que vale é o do Brick. Conferir no checkout de
     verdade antes de imprimir a parcela na página, e se a taxa da conta
     mudar, a página muda junto. */
  "vitrine-v2": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital, à vista no Pix", valor: 997, metodo: "pix" },
      avista_card: { label: "Vitrine digital, no cartão em até 12x", valor: 997, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A compra direta da V4 (19/10/2026), decisão do Rafael: a página cobra
     só a entrada da tabela, R$ 199 no Pix, e os R$ 800 vêm na entrega pela
     página de entrega da loja, como em toda proposta (lib/oferta.ts). A
     vitrine-v2 acima segue intacta, com o R$ 997 do teste antigo. */
  /* 24/11/2026: a entrada da tabela voltou para R$ 199 (lib/oferta.ts), e os
     R$ 800 vêm na entrega (foi R$ 500 + R$ 499 de 28/10 a 23/11). Esta é a única do arquivo que segue a tabela
     em vez de uma proposta enviada, então é a única que muda. */
  "vitrine-direta": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "Vitrine digital: entrada para início do projeto", valor: 199, metodo: "pix" },
    },
  },
  /* A Vitrine Essencial (19/12/2026), decisão do Rafael: R$ 499 inteiros, no
     Pix ou no cartão em até 12x. O link vai para quem gostou da prévia:
     /proposta/vitrine-essencial (public/proposta/vitrine-essencial.html).
     O "sem juros" que a página e o anúncio prometem NÃO mora aqui: é a
     configuração de parcelamento da conta do Mercado Pago (o Brick só mostra
     o que a conta oferece). Sem ela, o cartão sai com os juros do comprador e
     o "12x de R$ 41,58 sem juros" vira promessa falsa. O webhook avisa a Meta
     da compra (lib/meta/compra.js). Os números vêm de ESSENCIAL. */
  "vitrine-essencial": {
    titulo: "Razeira Studio, Vitrine Essencial",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine Essencial, pagamento único no Pix", valor: ESSENCIAL.total, metodo: "pix" },
      avista_card: { label: `Vitrine Essencial, no cartão em até ${ESSENCIAL.parcelas}x`, valor: ESSENCIAL.total, metodo: "card", maxParcelas: ESSENCIAL.parcelas },
    },
  },
  /* A AGS Outlet Shoes (21/12/2026): a vitrine de R$ 999 por R$ 499, a
     condição da oferta às amostras prontas de 17/12 (a vitrine já está
     feita). O Angelo pediu 6x no cartão: maxParcelas 6, COM os juros do
     Mercado Pago (o Brick calcula; nada somado aqui). O Pix fica ao lado.
     O HTML é public/proposta/ags-outlet-shoes.html. */
  "ags-outlet-shoes": {
    titulo: "Razeira Studio, Vitrine AGS Outlet Shoes",
    whatsapp: "5544991246187",
    itens: {
      avista_card: { label: "Vitrine AGS Outlet Shoes, no cartão em até 6x", valor: 499, metodo: "card", maxParcelas: 6 },
      avista_pix: { label: "Vitrine AGS Outlet Shoes, pagamento único no Pix", valor: 499, metodo: "pix" },
    },
  },
  /* A Mari Make (21/12/2026): a Loja online para uma amostra que ainda não
     pagou a vitrine, então o valor cheio de DEGRAUS.loja (R$ 1.990), não a
     diferença de R$ 991. Inteiros, no Pix ou no cartão em até 12x COM os
     juros do Mercado Pago (o Brick calcula; nada somado aqui). Os R$ 249,90
     por mês começam depois da entrega e NÃO são cobrados por esta página.
     O HTML é public/proposta/mari-make.html. */
  "mari-make": {
    titulo: "Razeira Studio, Loja online Mari Make",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Loja online Mari Make, pagamento único no Pix", valor: 1990, metodo: "pix" },
      avista_card: { label: "Loja online Mari Make, no cartão em até 12x", valor: 1990, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A Mary Shoes (21/12/2026), lead do L22 (/loja-online): a Loja online
     cheia, R$ 1.990 inteiros, como a da Mari Make. Os R$ 249,90/mês começam
     depois da entrega e não têm botão na página. */
  "maryshoesbag": {
    titulo: "Razeira Studio, Loja online Mary Shoes",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Loja online Mary Shoes, pagamento único no Pix", valor: 1990, metodo: "pix" },
      avista_card: { label: "Loja online Mary Shoes, no cartão em até 12x", valor: 1990, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A La Luna Move (22/12/2026), lead do L22 (/loja-online): a Loja online
     cheia, R$ 1.990 inteiros, como a da Mary Shoes. Os R$ 249,90/mês começam
     depois da entrega e não têm botão na página. */
  "la-luna-move": {
    titulo: "Razeira Studio, Loja online La Luna Move",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Loja online La Luna Move, pagamento único no Pix", valor: 1990, metodo: "pix" },
      avista_card: { label: "Loja online La Luna Move, no cartão em até 12x", valor: 1990, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A Tigre Store (22/12/2026), lead do L22 (/loja-online): a Loja online
     cheia, R$ 1.990 inteiros, como a da La Luna Move. Os R$ 249,90/mês
     começam depois da entrega e não têm botão na página. */
  "tigre-store": {
    titulo: "Razeira Studio, Loja online Tigre Store",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Loja online Tigre Store, pagamento único no Pix", valor: 1990, metodo: "pix" },
      avista_card: { label: "Loja online Tigre Store, no cartão em até 12x", valor: 1990, metodo: "card", maxParcelas: 12 },
    },
  },
  /* A Black (04/11/2026), decisão do Rafael: a página /black
     (public/black/index.html), o link da transmissão comercial do WhatsApp
     para as amostras. R$ 799 inteiros na frente, no Pix ou no cartão em até
     12x COM os juros do Mercado Pago (o Brick calcula; nada somado aqui),
     e a condição normal ao lado, como no banner: R$ 199 de entrada no Pix e
     R$ 800 na entrega (era R$ 500 + R$ 499 até 23/11). Vale até 30/11 (2 Regras da casa/entrada-199-regra).
     Em 01/12, tirar a página do ar e estas linhas, ou decidir com o Rafael. */
  "black-799": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital (Black)",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "Vitrine digital na Black: R$ 799 à vista no Pix", valor: 799, metodo: "pix" },
      avista_card: { label: "Vitrine digital na Black: R$ 799 no cartão em até 12x", valor: 799, metodo: "card", maxParcelas: 12 },
      entrada_pix: { label: "Vitrine digital: entrada de R$ 199 (o resto, R$ 800, na entrega)", valor: 199, metodo: "pix" },
    },
  },
  /* A HG Surf Wear (06/10/2026), decisão do Rafael: duas formas na mesma
     página. À vista no Pix, R$ 899, um recebimento só (o desconto de pagar
     de uma vez, sem bloco de condição especial). Ou os R$ 999 de tabela em
     duas partes: entrada de R$ 199 no Pix no aceite e saldo de R$ 800 na
     entrega, no Pix ou no cartão em até 4x COM os juros do Mercado Pago
     (o Brick calcula; nada somado aqui). Domínio à parte, sem botão. */
  "hg-surf-wear": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital HG Surf Wear",
    whatsapp: "5544991246187",
    itens: {
      avista_pix: { label: "À vista no Pix", valor: 899, metodo: "pix" },
      entrada_pix: { label: "Entrada para início do projeto", valor: 199, metodo: "pix" },
      saldo_pix: { label: "Saldo na entrega, no Pix", valor: 800, metodo: "pix" },
      saldo_card: { label: "Saldo na entrega, no cartão em até 4x", valor: 800, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A Iconic Sneakers (22/10/2026), decisão do Rafael: os R$ 999 de tabela
     em duas metades, no molde da Carina Melo e da ArraZou. R$ 500 no Pix no
     aceite e R$ 499 depois de entregar e aprovar, no Pix ou no cartão em até
     4x COM os juros do Mercado Pago (o Brick calcula; nada somado aqui). A
     exceção do caso: 60 produtos cadastrados pelo estúdio (a tabela é 20),
     oferecida na conversa pelo WhatsApp e sem custo a mais. Domínio à parte,
     sem botão. */
  "iconic-sneakers": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Iconic Sneakers",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "1ª metade: início do projeto", valor: 500, metodo: "pix" },
      saldo_pix: { label: "2ª metade: na entrega, no Pix", valor: 499, metodo: "pix" },
      saldo_card: { label: "2ª metade: na entrega, no cartão em até 4x", valor: 499, metodo: "card", maxParcelas: 4 },
    },
  },
  /* A Outlet Brasil (27/11/2026), fechada pelo Rafael no WhatsApp: R$ 600 no
     lugar dos R$ 999, e o motivo é a amostra já pronta e no ar
     (outlet-brasil.vercel.app). Três pagamentos de R$ 200: um nesta semana,
     um na semana que vem e o último na entrega, aprovada. Os dois primeiros
     só no Pix; o da entrega no Pix ou no cartão em até 4x COM os juros do
     Mercado Pago (o Brick calcula; nada somado aqui). Cada item é UM
     recebimento no Caixa. Domínio à parte, sem botão. */
  "outlet-brasil": {
    titulo: "Rafael Razeira Estúdio, Vitrine Digital Outlet Brasil",
    whatsapp: "5544991246187",
    itens: {
      entrada_pix: { label: "1ª parcela: nesta semana, no Pix", valor: 200, metodo: "pix" },
      parcela2_pix: { label: "2ª parcela: na semana que vem, no Pix", valor: 200, metodo: "pix" },
      saldo_pix: { label: "3ª parcela: na entrega, no Pix", valor: 200, metodo: "pix" },
      saldo_card: { label: "3ª parcela: na entrega, no cartão em até 4x", valor: 200, metodo: "card", maxParcelas: 4 },
    },
  },
};
