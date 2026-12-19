/* ============================================================
   A OFERTA POR IDIOMA: moeda, símbolo e os números

   Os preços em português: vitrine R$999 com entrada de R$199 (de volta em
   24/11/2026; foi 50%, R$500, de 28/10 a 23/11) e landing R$497 com entrada de R$97. Os de inglês são a conversão
   arredondada para número de prateleira, mantendo a proporção da entrada
   (~20%). São PLACEHOLDER A CONFIRMAR com o Rafael antes de a versão em
   inglês receber anúncio: ele decidiu converter os de hoje, não fixou o
   número. A landing estática não importa TS, então os mesmos valores
   aparecem como string em CONFIG_LP_EN (public/estudio/js/config.js) com
   o mesmo aviso: ao mudar aqui, mudar lá.
   ============================================================ */
import type { Lang } from "./idiomas";

export type Moeda = "BRL" | "USD";

export interface OfertaIdioma {
  moeda: Moeda;
  simbolo: string;
  /* formata um inteiro como preço da casa: "R$999" / "US$199" (sem centavos) */
  preco: (n: number) => string;
  vitrine: { total: number; entrada: number; saldo: number; avista?: number };
  landing: { total: number; entrada: number; saldo: number };
}

/* A VITRINE ESSENCIAL (/vitrine-essencial, 19/12/2026): só em português.
   Decisão do Rafael, com o fechamento travado no preço: a prévia vai ao ar
   do jeito que ele viu, com as peças dela e o painel, sem rodada de ajustes
   e sem domínio próprio. O preço baixo tem motivo verdadeiro (a loja já está
   feita), o mesmo da oferta às amostras de 17/12. À vista, sem entrada: Pix
   ou cartão em até 12x COM os juros do comprador (decisão do Rafael em
   19/12, à tarde: "deixa com juros"; de manhã tinha sido sem juros por conta
   do estúdio). O estúdio recebe os R$ 499 menos a taxa do Mercado Pago.
   `parcela` (499/12) só serve se um dia o sem juros voltar.
   A de R$ 999 (`vitrine`, abaixo) continua sendo o degrau de cima.

   ---------- `semJuros`: o que a conta do Mercado Pago faz HOJE ----------
   Em 19/12/2026, consultado na API de parcelas do Mercado Pago com a chave
   pública do site: 12x de R$ 50,78 (R$ 609,33, 22% de juros do comprador). A
   conta ainda não está sem juros, e a página dizia "12x de R$ 41,58 sem juros"
   (publicada às 12h43, corrigida na mesma tarde). Enquanto for `false`, a
   página e o quiz dizem "em até 12x no cartão", sem parcela escrita. Na mesma
   tarde o Rafael decidiu ficar com os juros do comprador: fica `false`. Virar
   `true` SÓ se ele mudar de ideia, depois de ligar o sem juros na conta e
   conferir de novo na mesma API (amount=499): installment_rate 0 no 12x. */
export const ESSENCIAL = { total: 499, parcelas: 12, parcela: "41,58", prazoDias: 3, semJuros: false } as const;

/* O SITE IMERSIVO PARA MARCAS (/site-imersivo, 15/10/2026): só em português.
   R$ 4.997 é o preço dos três primeiros projetos (preço de case, decidido pelo
   Rafael em 15/10); depois deles a ideia é subir. Metade na entrada porque o
   crédito de IA sai antes da entrega. 4.997 não divide por 2: a entrada leva o
   real a mais. */
export const IMERSIVO = { total: 4997, entrada: 2499, saldo: 2498 } as const;

/* O SITE PARA ARQUITETO (/arquitetos, 12/11/2026): o portfólio de
   escritório de arquitetura, na linha do site da NEAM. R$ 1.499,
   atualizado pelo Rafael em 16/11/2026 ao preparar a raspadinha da palestra.
   Sem mensalidade: R$ 750 + R$ 749, a entrada leva o real a mais.
   `projetos` é quantos entram na entrega; `prazoDias` conta a partir das
   fotos e textos recebidos; `amostraHoras` é a promessa da amostra. */
export const ARQUITETO = {
  total: 1499, entrada: 750, saldo: 749, parcelas: 4,
  projetos: 8, prazoDias: 15, amostraHoras: 48,
} as const;

/* O TURBINAR (/turbinar, 03/11/2026): o estúdio roda os anúncios da Meta
   da loja que já tem a vitrine, por mês. A verba vai direto da loja para a
   Meta, no cartão dela; o estúdio cobra só a gestão. Números SUGERIDOS em
   03/11 a partir da pesquisa de mercado da sessão (freelancer iniciante
   cobra R$ 500 a R$ 1.200 por conta pequena; agência, cerca de R$ 1.500;
   verba mais citada para negócio local, R$ 30 a R$ 50 por dia, piso de
   R$ 20): o Rafael confirma depois do piloto com as 2 primeiras lojas. */
export const TURBINAR = {
  gestao: 497,
  /* o preço de piloto, nos primeiros meses, em troca de usar os números como caso */
  piloto: 397,
  mesesPiloto: 3,
  /* a verba mínima e a recomendada, por dia, pagas à Meta */
  verbaDia: 20,
  verbaRecomendadaDia: 30,
  /* o prazo de começo, o tempo de o anúncio aprender e dar para medir */
  prazoMeses: 3,
} as const;

const fmt = (simbolo: string, locale: string) => (n: number) => `${simbolo}${n.toLocaleString(locale, { maximumFractionDigits: 0 })}`;

export const OFERTA: Record<Lang, OfertaIdioma> = {
  pt: {
    moeda: "BRL",
    simbolo: "R$",
    preco: fmt("R$", "pt-BR"),
    /* R$ 199 + R$ 800 de novo desde 24/11/2026, decisão do Rafael na leitura
       da conta inteira: com R$ 199 (18/09 a 27/10) saíram 7 vendas do
       anúncio; com os 50% (28/10 a 23/11), nenhum lead novo fechou, e o
       anúncio h27u dizia "R$ 199 para começar" o tempo todo. As propostas
       enviadas com R$ 500 seguem com o valor delas (lib/propostas.ts). */
    vitrine: { total: 999, entrada: 199, saldo: 800, avista: 899 },
    landing: { total: 497, entrada: 97, saldo: 400 },
  },
  en: {
    moeda: "USD",
    simbolo: "US$",
    preco: fmt("US$", "en-US"),
    /* PLACEHOLDER A CONFIRMAR: 999/5,4 ≈ 185 -> 199; entrada ~20% -> 39 */
    vitrine: { total: 199, entrada: 39, saldo: 160 },
    /* PLACEHOLDER A CONFIRMAR: 497/5,4 ≈ 92 -> 99; entrada ~20% -> 19 */
    landing: { total: 99, entrada: 19, saldo: 80 },
  },
};
