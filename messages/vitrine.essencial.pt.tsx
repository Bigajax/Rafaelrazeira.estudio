/* ============================================================
   O TEXTO DA /vitrine-essencial (19/12/2026)

   A Vitrine Essencial, R$ 499: a prévia vai ao ar como está, com o painel.
   Decisão do Rafael em 19/12, a opção 01 do artefato "Vitrine Essencial
   R$ 499: três opções". A página é a /vitrine-digital (os mesmos
   componentes, o mesmo formulário e o mesmo quiz) com este dicionário por
   cima do pt: só muda o que fala de preço, de prazo e do que vem na loja.

   O que a Essencial NÃO tem, e a página não pode prometer: rodada de
   ajustes, domínio próprio, cadastro além das peças da prévia. A política
   de desistência dela não foi decidida: a pergunta "E se eu desistir?" da
   de R$ 999 (devolução da entrada) ficou de fora de propósito.

   Os números vêm de lib/oferta.ts (ESSENCIAL). Sem travessão em texto
   visível; "loja online", nunca "site" (só na pergunta do FAQ).
   ============================================================ */
import { ESSENCIAL, OFERTA } from "@/lib/oferta";
import { pt, type VitrineMessages } from "./vitrine.pt";

const R = OFERTA.pt.preco;                           // R$499
const preco = R(ESSENCIAL.total);
const parcela = `${ESSENCIAL.parcelas}x de R$${ESSENCIAL.parcela}`;
/* a mesma parcela com espaços que não quebram, para a linha miúda do hero */
const parcelaJunta = parcela.replace(/ /g, "\u00a0");
const prazo = `${ESSENCIAL.prazoDias} dias úteis`;
/* ---------- o cartão: a parcela só aparece se for sem juros (19/12/2026) ----------
   Ver `semJuros` em lib/oferta.ts: em 19/12 o Mercado Pago cobrava juros do
   comprador (12x de R$ 50,78), e "12x de R$ 41,58 sem juros" era falso. Com
   `semJuros` falso, todo lugar diz "em até 12x no cartão", sem parcela. */
const SJ = ESSENCIAL.semJuros;
const ate = `em até ${ESSENCIAL.parcelas}x no cartão`;
const noCartao = SJ ? `em ${parcela} sem juros` : ate;
const noCartaoJunto = (SJ ? `em ${parcelaJunta} sem juros` : ate.replace(/ /g, "\u00a0"));

export const ptEssencial: VitrineMessages = {
  ...pt,
  pagina: {
    id: "vitrine-digital-essencial",
    valor: ESSENCIAL.total,
    quizPreco: <>A Vitrine Essencial é <b>{preco}</b>, no Pix ou {noCartao}. Sem mensalidade.<span>Cabe agora?</span></>,
    /* só o @ (19/12/2026, pedido do Rafael: "sem formulário"): sem quiz e
       sem WhatsApp. A prévia volta pelo direct do Instagram da loja, então
       a confirmação diz isso, e o card do CRM também (pages/api/lead.js). */
    soArroba: {
      okTitulo: "Pedido recebido.",
      okSub: "Em até 24h o estúdio te manda a prévia da sua loja pelo direct do Instagram.",
    },
  },
  meta: {
    title: `O cliente pergunta o preço e some? Sua loja online por ${preco}`,
    description: `Na loja online o cliente vê a peça, o tamanho e o preço, e pede sem precisar te perguntar. Veja a prévia da sua em até 24h, sem custo. ${preco} uma vez só, sem mensalidade.`,
  },
  hero: {
    ...pt.hero,
    /* ---------- a manchete (19/12/2026, a terceira do dia) ----------
       1ª "Gostou da prévia? Ela vai pro ar.": supunha que quem chega do
       anúncio já viu uma prévia. 2ª "Quer vender mais pelo Instagram? Sua
       loja online por R$499.": escolhida pelo Rafael e trocada no mesmo dia,
       na conferência que ele pediu ("vê se está forte para vender"): servia
       para qualquer agência e punha a expectativa em venda, que o estúdio
       não controla. Esta, também escolha dele entre três, é a dor do dia do
       lojista, na forma do gancho da casa (pergunta sobre o dia dele, ver
       1 Processos/escrever-copy no cofre), e o preço já vem com o "uma vez
       só": "é mensal?" é a pergunta que mais chega sem ninguém levantar
       (6 Diário/leitura-whatsapp-2026-11-01).

       DUAS COISAS DE MONTAGEM, medidas no navegador:
       1. O preço e a vírgula vão na MESMA string. Com `{preco},` solto, o
          letraALetra faz duas palavras coladas e a pontuação pode cair
          sozinha na linha de baixo (o ponto final da 2ª manchete podia).
       2. "uma vez só." vai num bloco que não quebra: em tablet e notebook a
          linha partia em "uma / vez só.". No celular a linha de baixo fica
          "R$499, uma vez só." (330px na letra de 40px): cabe de 375 de
          largura para cima, e em 360 a letra cai para 38px (`.essencial`,
          no fim do vitrine.module.css).

       AO CRIAR O ANÚNCIO desta página: o gancho do vídeo diz esta pergunta,
       para quem clica reconhecer a página (a nota de 26/08 no Hero). */
    h1: <>O cliente pergunta o preço e some?<br /><em>{`Sua loja online por ${preco},`} <span style={{ whiteSpace: "nowrap" }}>uma vez só.</span></em></>,
    /* a frase da casa para tirar o risco, inteira ("A prévia é sem custo.
       Você só paga se gostar."), depois o preço e, no fim da linha do preço,
       o "sem mensalidade" (1 Processos/fechar-e-receber, item 3). A primeira
       versão trocou isso por "no ar em 3 dias úteis" e deixou "12x de
       R$41,58" sem nada ao lado, que lê como mensalidade. Os espaços que não
       quebram seguram "12x de R$41,58" e "Sem mensalidade." inteiros. */
    micro: <><b>A prévia é sem custo.</b> Você só paga se gostar: {preco} no Pix ou {noCartaoJunto}. {"Sem\u00a0mensalidade."}</>,
    /* "Na loja online ele vê": a ponte entre a pergunta de cima e o produto.
       A segunda frase diz o passo seguinte inteiro (o que mandar, em quanto
       tempo e por onde chega): sem o campo do WhatsApp a prévia vai pelo
       direct, e a pessoa precisa saber disso antes de mandar o @. */
    lead: <>Na loja online ele vê a peça, o tamanho e o preço, e <b>pede sem precisar te perguntar.</b> Manda o @: em até 24h a prévia da sua loja chega no seu direct, com as suas peças.</>,
    faixa: `No ar em ${prazo} · Sem mensalidade · Você mesmo atualiza ·`,
  },
  etiqueta: {
    ...pt.etiqueta,
    /* a janela de só o @: a prévia volta pelo direct, não pelo WhatsApp */
    sub: "Manda o @ da loja. O estúdio monta a prévia com o que já está no seu Instagram e te manda pelo direct em até 24h.",
    precoPergunta: <>A Vitrine Essencial custa <b>{preco}</b>, no Pix ou {noCartao}.<span>Cabe no seu momento?</span></>,
    micro: <><b>A prévia é por minha conta.</b> Gostou? <b>{preco}</b> e ela vai pro ar do jeito que você viu, no Pix ou {noCartao}. Não gostou? Me diz sem dó.</>,
    stub: { ...pt.etiqueta.stub, prazo: String(ESSENCIAL.prazoDias) },
  },
  /* `itens` é a lista do incluso; a seção de preço mostra as posições de
     `mb.preco.grupos`. A Essencial não tem rodada de ajustes nem domínio. */
  oferta: {
    ...pt.oferta,
    itens: ["A loja da prévia, como você viu", "Página inicial e catálogo", "Páginas de produto", "WhatsApp integrado", "As peças da prévia cadastradas", "Painel de gestão da loja", "No ar num endereço sualoja.vercel.app", "", `No ar em até ${prazo}`],
    avista: null,
    avistaCheck: null,
    plano: { parcelado: `Vitrine Essencial: ${preco} ${noCartao}`, avista: `Vitrine Essencial: ${preco} no Pix` },
  },
  faq: {
    ...pt.faq,
    duvida: { ...pt.faq.duvida, msg: "Oi Rafael, tenho uma dúvida sobre a Vitrine Essencial." },
    itens: [
      pt.faq.itens[0],
      { p: "Tem mensalidade?", r: `Não. São ${preco} uma vez só, no Pix ou ${noCartao}.`, nao: false },
      { p: "Qual a diferença para a vitrine de R$999?", r: "Na de R$999 o estúdio desenha a loja com você, cadastra até 60 peças, faz uma rodada de ajustes e configura o seu domínio. Na Essencial, a prévia vai pro ar do jeito que você viu, com as peças dela, e o resto você cadastra no painel.", nao: false },
      { p: "Posso pedir mudanças?", r: "No desenho, não: a Essencial vai pro ar como está. Preço, foto, texto e peça nova você mesmo troca no painel, pelo celular. Quem quer mudar o desenho escolhe a vitrine de R$999.", nao: true },
      pt.faq.itens[2],
      pt.faq.itens[3],
      { p: "Por que é mais barata?", r: "Porque quando você paga a loja já está pronta: o estúdio não desenha nada de novo, só publica e liga o painel.", nao: false },
      { p: "O que eu preciso mandar?", r: "Só o @ da loja: a prévia sai das fotos do seu Instagram. Para ir pro ar, você confirma o WhatsApp que recebe os pedidos e o preço das peças.", nao: false },
      pt.faq.itens[8],
    ],
  },
  mb: {
    ...pt.mb,
    etapas: {
      ...pt.mb.etapas,
      itens: [
        pt.mb.etapas.itens[0],
        { n: "02", t: `Gostou? ${preco} e ela vai pro ar`, p: `Do jeito que você viu, com as peças da prévia. No Pix ou no cartão${SJ ? ", sem juros" : ", em até 12x"}.`, chip: SJ ? `${preco} · ou ${parcela}` : `${preco} · Pix ou cartão` },
        { n: "03", t: `No ar em até ${prazo}, com o painel seu`, p: "Troca preço, foto e estoque sozinho, pelo celular. Sem mensalidade.", chip: "" },
      ],
      cartoes: { ...pt.mb.etapas.cartoes, entrada: preco, agora: "no Pix", parte: 1, saldo: SJ ? `ou ${parcela}` : `ou em até ${ESSENCIAL.parcelas}x`, saldoResto: SJ ? " no cartão, sem juros." : " no cartão.", zeroResto: " Sem domínio próprio: a loja fica num endereço do estúdio.", zeroCurto: " Sem mensalidade." },
    },
    preco: {
      ...pt.mb.preco,
      h2a: "A loja online da sua marca por", h2b: `${preco}.`,
      lead: "A prévia que você aprovou, no ar como está. Sem mensalidade.",
      linhas: [[preco, "no Pix, de uma vez"], SJ ? [parcela, "no cartão, sem juros"] : [`até ${ESSENCIAL.parcelas}x`, "no cartão"]],
      duas: {
        h2a: "A loja online da sua marca por", h2b: `${preco}.`,
        lead: "A prévia que você aprovou, no ar como está. Sem mensalidade.",
        comecar: { rotulo: "No Pix", valor: preco, texto: "De uma vez, só se você gostar da prévia." },
        entrega: { rotulo: "No cartão", valor: SJ ? parcela : `até ${ESSENCIAL.parcelas}x`, texto: SJ ? "Sem juros: os mesmos R$499, divididos." : "As parcelas aparecem antes de você confirmar." },
      },
      /* a posição 7 ("uma rodada de ajustes" na de R$ 999) fica vazia e fora dos grupos */
      grupos: [["A loja", [0, 1, 2, 4]], ["O painel", [5, 3]], ["A entrega", [6, 8]]],
      /* sem o "Já decidiu?": o Pix direto da de R$ 999 cobra os R$ 199 da entrada */
      direto: null,
    },
    fim: {
      ...pt.mb.fim,
      convite: { ...pt.mb.fim.convite, micro: ` Gostou? ${preco} e ela vai pro ar.` },
    },
  },
  contato: { ...pt.contato, abertura: "Oi Rafael! Quero a Vitrine Essencial para minha loja." },
};
