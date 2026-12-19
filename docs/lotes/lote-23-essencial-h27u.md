# Lote 23: o h27u na Vitrine Essencial (R$ 499)

Escrito em 19/12/2026, a pedido do Rafael ("é o h27, faz o texto novo no anúncio"). **Nada foi
criado na Meta.** Este arquivo é o texto e a montagem, para aprovar antes de subir.

## Por que o h27u

- É o único anúncio que vendeu: R$ 1.774, 179 lojas, 85 amostras, 13 propostas e **8 clientes**.
  Os outros R$ 2.857 da conta não fecharam ninguém (`6 Diário/leitura-anuncios-2026-12-09`).
- O público dele morria no preço de R$ 999. A Essencial existe para isso.
- **O vídeo não fala preço nem prazo** (a fala está abaixo): só o texto do anúncio fala. Troca-se
  o texto e o destino, sem regravar.
- A etiqueta da página ("Para lojas físicas que vendem pelo Instagram") já é o gancho do vídeo, e
  o "me manda o @" do vídeo é o campo único da página.

**O cuidado: o h27u cansou.** Em dezembro o formulário saía a R$ 25 (era R$ 8), o clique caiu
para 0,7% (era 1,5 a 2%) e ninguém passou da prévia. Por isso entram as **três versões com começo
novo** (lote 07, 01/10): o corpo e o áudio são os do original, só os 4 primeiros segundos mudam.
Elas mal rodaram em outubro (a Meta pôs a verba no original), e já saíram sem o
"(cód. SP-AD-0002)" no balão.

## A fala do vídeo (lida na legenda queimada, 25,7 s)

"Você tem loja física de tênis ou streetwear e vende pelo Instagram? Essa é a Star Point, de
Maringá. Nós montamos uma loja online usando os produtos que ela já vende. O cliente vê o modelo,
o preço, escolhe a numeração e chama o WhatsApp, e já sabe: retira na loja. Me manda o @ da sua
loja e nós montamos uma prévia com os seus produtos. Quer ver como fica a sua? Clique no botão
abaixo." Na tela: "PRÉVIA EM ATÉ 24H" e "QUERO VER A MINHA LOJA ↓".

Nada nela briga com a Essencial. **O que destoa:** o rodapé do vídeo ainda tem a logo antiga
"RR" e "VITRINE DIGITAL · STAR POINT MARINGÁ" (a marca virou razeira.studio em 09/12). Não
impede rodar; trocar é refazer o render (`output/2026-10-01-h27u-ganchos/`, ~15 min e ~950 MB
por versão), e a pasta do vídeo original, de onde o render lê, saiu do disco.

## Os três anúncios

| Nome | Vídeo | Anúncio de outubro (para reaproveitar o vídeo) | utm_content |
|---|---|---|---|
| `L23-H27-A dividido` | fotos no painel de cima, ela embaixo | `21 · pip-h27u-fotos-dividido` (120251493506400201) | `l23-h27-a` |
| `L23-H27-B tela cheia` | as fotos ocupam o cartão, a voz por cima | `22 · pip-h27u-fotos-tela-cheia` (120251493506380201) | `l23-h27-b` |
| `L23-H27-C polaroides` | ela em tela cheia, polaroides embaixo | `23 · pip-h27u-polaroides` (120251493506390201) | `l23-h27-c` |

O original (`15 · pip-h27u-loja-fisica`, 120251261821900201) fica de fora: é o que cansou.

## O texto (o mesmo nos três)

**Texto principal** (a primeira linha é a que aparece sem abrir):

> Tem loja de tênis ou roupa e vende pelo Instagram?
>
> Na loja online, o cliente vê a peça, o tamanho e o preço, e o pedido chega pronto no seu
> WhatsApp. Sem ele precisar te perguntar.
>
> Manda o @ da sua loja: em até 24h a prévia chega no seu direct, montada com as suas peças. Sem
> custo.
>
> Gostou? Por R$ 499 ela vai pro ar em 3 dias úteis, do jeito que você viu. No Pix ou em até 12x
> no cartão. Uma vez só, sem mensalidade.

> [!warning] Com juros do comprador, decisão do Rafael (19/12/2026)
> "Deixa com juros": o texto fica "em até 12x no cartão", sem parcela.
> Consultado na API de parcelas do Mercado Pago no dia: hoje o 12x sai a R$ 50,78 (R$ 609,33, juros
> do comprador). Enquanto for assim, o texto é "em até 12x no cartão". Depois de ligar o sem juros na
> conta e virar `semJuros` em `lib/oferta.ts`, a frase volta a ser "No Pix ou em 12x de R$ 41,58 sem
> juros".

**A primeira linha, três opções** (o resto não muda):

1. "Tem loja de tênis ou roupa e vende pelo Instagram?" **(recomendada)**: é a linha que separa
   quem tem loja, a mesma do L22 desde 14/12, e repete o gancho do vídeo.
2. "O cliente pergunta o preço e some?": a manchete da página. Mais forte na dor, mas não filtra
   quem tem loja.
3. "Loja física que vende pelo Instagram?": a etiqueta da página, e o filtro mais estreito.

**Título** (embaixo do vídeo), três opções:

1. "Sua loja online por R$ 499, uma vez só" **(recomendada)**: a segunda metade da manchete da
   página; quem clica reconhece o lugar.
2. "Você vê pronta antes de pagar": o título do h27u quando ele vendeu, em setembro. Saiu da
   manchete da /vitrine-digital em 09/12 por atrair quem não tem caixa; com R$ 499 o risco é menor,
   mas existe.
3. "Prévia em até 24h, sem custo".

**Descrição:** "Prévia em até 24h, sem custo."  **Botão:** Saiba mais.

**URL:** `https://rafaelrazeira.com.br/vitrine-essencial`, **sem `#`**. **Parâmetros:**
`utm_source=facebook&utm_medium=paid&utm_campaign=essencial-2026-12&utm_content=<o da tabela>`.

Conferido contra `1 Processos/escrever-copy.md`: sem "site", sem travessão, sem "grátis", sem
promessa de venda; cada número vem de `ESSENCIAL` em `lib/oferta.ts`; a promessa é a da página
(prévia em 24h pelo direct, R$ 499 uma vez só, no ar como está).

## O conjunto

`essencial · L23 · reels · br`, na campanha de sempre, **criado pausado**. Oferta nova, então
conjunto próprio (regra de 11/08). Igual ao L22 no que deu certo:

- Otimiza o **Contact** do pixel. Na Essencial ele sai para todo @ que a Meta confirma: não há
  quiz. O criativo se julga pela venda, nunca pelo custo do Contact (lição de 24/11).
- **Público aberto** (Advantage+, 25 a 55 como sugestão, os 8 estados): os 8 clientes vieram do
  aberto. Excluir "Leads 180d" e "Formulário enviado 180d".
- **Só Reels e Stories do Instagram**, escritos à mão no conjunto: o feed corta o 9:16 em 4:5 e a
  legenda do vídeo fica embaixo. Conjunto criado pela API nasce com posicionamento automático
  (11/12): escrever os posicionamentos e, no primeiro dia, abrir o recorte por posicionamento.
- Atribuição 7 dias de clique; **aprimoramentos automáticos desligados** (`standard_enhancements`
  OPT_OUT); `utm_content` próprio em cada anúncio (anúncio duplicado leva a UTM do original, 12/12).
- **Verba:** R$ 50/dia é o padrão da casa. Em 18/12 sobravam R$ 388 no limite da conta, e o L22
  gasta perto de R$ 50/dia: os dois juntos acabam o saldo em 3 ou 4 dias. Recarregar ou pausar o
  L22 é decisão do Rafael.

## Antes de ligar

1. **A /vitrine-essencial no ar** (commit, push, a página conferida em `rafaelrazeira.com.br`).
2. **A cobrança de R$ 499 existe** desde 19/12 (`vitrine-essencial` em `lib/propostas.ts`, a página
   `/proposta/vitrine-essencial`). O sem juros é a conta do Mercado Pago: até ligar, o texto não escreve parcela.
3. **Os termos e a desistência** da Essencial: a página não promete nada sobre isso ainda.

## Como ler (proposta, o Rafael decide os números)

- A régua de 24/11: o lead que chega à amostra em 7 dias e **paga**. Marcar "Aceitou os valores" no
  CRM no dia do aceite (o `LeadQualificado` só vale até 7 dias).
- A R$ 999 o h27u saía a ~R$ 147 por cliente. Na Essencial sobram ~R$ 420 por venda (12x sem juros
  por conta do estúdio): o custo por cliente tem de ficar bem abaixo disso.
- **Parar e ler com R$ 300 gastos sem nenhuma venda.** Antes disso, só olhar se a Meta está
  entregando nos posicionamentos certos.
