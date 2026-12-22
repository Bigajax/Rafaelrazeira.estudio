# Lote 18: os estáticos da /loja-online (prompts)

Escrito em 10/11/2026. Os L16 e L17 são só vídeo e fizeram 2 envios em R$ 75,87, com hook de
14% a 26%. A pesquisa do mesmo dia na Biblioteca de Anúncios (36 estáticos da Nuvemshop e da
Loja Integrada, no cofre em `6 Diário/referencias-anuncios-estaticos-2026-11-10.md`) deu o
molde: uma ideia por peça, título curto, o produto como pedaço de tela, o botão desenhado na
arte, um rosto com balão de fala.

Entram no conjunto `loja-online · L16 · br`, **no lugar** do `l16-lo-c1` e do `l16-lo-b1`, que
não entregam. Nomes: `L18-LO-E1`, `L18-LO-E2`, `L18-LO-E3`.

## Como gerar

1. **Nano Banana Pro, 4:5, 2K** (no CRM, `/crm/ai-studio`; ou no Flow).
2. **Anexar o que é real.** A tela da loja e a sua foto entram como imagem anexada, nunca
   inventadas pelo gerador: a prova é print de verdade.
3. **A logo não é gerada.** O prompt deixa o alto vazio; a logo RR entra depois, do arquivo.
4. **O 9:16 é EDIÇÃO do 4:5** (o prompt está no fim): mesma arte, só o quadro cresce.
5. **Conferir letra por letra** antes de subir: acento, cedilha, o "@" e a palavra "Pix". Se
   uma letra sair errada, pedir de novo com "fix only the text, keep everything else".
6. **Nenhum travessão, nenhum número de resultado, nenhum preço** que não esteja no print.

## O estilo (já está dentro de cada prompt)

```
Clean static ad, calm and bright, lots of empty space. Pure white background (#FFFFFF).
Rounded light grey cards (#F2F2F0) with very large corner radius. Typography: a thin
grotesque sans serif like Instrument Sans, weight 400, sentence case, tight letter spacing,
color near black (#14181A). One phrase of the headline in green (#0C9159), same size and
weight. One pill shaped button in pink (#E31B62) with white text. Soft natural shadows only.
No gradients, no glow, no neon, no outlined text, no badges, no stickers, no emojis, no
uppercase words, no extra text beyond what is written here, no brand logos.
```

---

## E1: a amostra (`L18-LO-E1`)

**Anexar:** o print da Iconic no celular (a página da peça ou a capa da loja).

```
Vertical 4:5 static ad. Pure white background. Leave the top 10% of the canvas empty (a
logo will be added later).

Upper left, a small grey line of text (#6B7072): "Para quem vende roupa e tênis pelo
Instagram"

Below it, a large headline in a thin grotesque sans serif like Instrument Sans, weight 400,
sentence case, tight letter spacing, near black (#14181A), in two lines:
"A sua loja online,"
"com as suas peças."
The second line "com as suas peças." is green (#0C9159), same size and weight.

Below the headline, one smaller line in dark grey (#4A4F52): "Veja a amostra antes de pagar."

Lower right, taking about half of the canvas: a hand holding a modern smartphone, slightly
tilted, photographed from above the wrist, no face, no body. The phone screen shows EXACTLY
the attached screenshot, unchanged: same layout, same photos, same words, no redrawing. The
phone sits partly over a rounded light grey card (#F2F2F0) with a very large corner radius.
Soft natural shadow.

Lower left, a pill shaped button in pink (#E31B62) with white text: "Pedir a minha amostra"

Clean, calm, lots of empty space. No gradients, no glow, no outlined text, no badges, no
emojis, no uppercase words, no other text, no brand logos.
```

## E2: o Rafael com o balão (`L18-LO-E2`)

**Anexar:** uma foto sua de frente, do peito para cima, com luz clara (ou um quadro do L11).

```
Vertical 4:5 static ad. Pure white background. Leave the top 10% of the canvas empty (a
logo will be added later).

Upper area, a large headline in a thin grotesque sans serif like Instrument Sans, weight
400, sentence case, tight letter spacing, near black (#14181A), in two lines:
"Eu monto"
"a sua loja online."
The second line "a sua loja online." is green (#0C9159), same size and weight.

Center left: the man from the attached photo, cut out from the chest up, placed inside a
rounded light grey shape (#F2F2F0) with a very large corner radius. Keep his face, hair,
skin and clothes EXACTLY as in the photo: do not retouch, do not change his age or
expression, do not restyle. Natural light, no filter.

To his right, at mouth height, a white chat bubble with a thin light grey border (#E6E6E3)
and a soft shadow, with this text in near black, in three short lines:
"Manda o @ da sua loja."
"Em até 24h a amostra"
"chega no seu WhatsApp."

Under the bubble, a tiny grey caption (#6B7072): "Rafael Razeira, designer"

Bottom center, a pill shaped button in pink (#E31B62) with white text:
"Pedir a minha amostra"

Clean, calm, lots of empty space. No gradients, no glow, no outlined text, no badges, no
emojis, no uppercase words, no other text, no brand logos.
```

## E3: a dor em pergunta (`L18-LO-E3`)

**Anexar:** o print da página de uma peça da Iconic, com os tamanhos aparecendo.

```
Vertical 4:5 static ad. Pure white background. Leave the top 10% of the canvas empty (a
logo will be added later).

Upper area, a large headline in a thin grotesque sans serif like Instrument Sans, weight
400, sentence case, tight letter spacing, near black (#14181A), in two lines:
"O cliente perguntou"
"o tamanho e sumiu?"
The words "e sumiu?" are green (#0C9159), same size and weight.

Below, one smaller line in dark grey (#4A4F52):
"Na loja online ele escolhe o tamanho e paga na hora."

Center and lower area: two floating rounded cards with soft shadows, slightly overlapping,
tilted a few degrees in opposite directions.
Card 1 (larger, white): a crop of the attached screenshot showing the product photo, its
name, its price and the size options, EXACTLY as in the attachment, with one size selected
in black.
Card 2 (smaller, light grey #F2F2F0): a green check mark (#0C9159) and the words
"Pix aprovado" in near black. No amount, no number.

Bottom center, a pill shaped button in pink (#E31B62) with white text:
"Pedir a minha amostra"

Clean, calm, lots of empty space. No gradients, no glow, no outlined text, no badges, no
emojis, no uppercase words, no other text, no brand logos.
```

---

## O 9:16 de cada uma (edição do 4:5)

**Anexar:** o 4:5 aprovado.

```
Edit this exact image. Extend the canvas to vertical 9:16 by adding pure white space above
and below. Keep every element identical: same text, same letters, same colors, same phone
or person, same cards, same button. Do not redraw or rewrite anything. Keep all text and the
button inside the middle 66% of the height: the top 14% and the bottom 20% stay empty white.
```

## Depois de gerar

- A logo RR no alto, do arquivo (nunca escrita pelo gerador).
- Passar pelo `scripts/webp.mjs` só se for para o site; **para a Meta sobe o PNG ou JPG**.
- Na subida: texto, título, descrição e link dos `L16-LO` (`docs/lotes/lote-16-17-subida.md`),
  com `utm_content=l18-lo-e1`, `e2`, `e3`.

## Gerados e conferidos (10/11/2026, 17h43)

Os seis arquivos estão em `C:\Users\Rafael\Downloads\Criativo estatico\`, `L18-LO-E1`, `E2` e
`E3`, cada um em `-4x5.png` (1728x2160) e `-9x16.png` (1728x3072). Conferido: todo o texto
letra por letra, o monograma RR igual ao `public/assets/marca/rr-monograma.webp`, a tela da
Iconic e a peça iguais às capturas, e no 9:16 o alto (15%) e o pé (22%) livres.

## No ar (11/11/2026, 9h30)

Os três foram publicados no conjunto `loja-online · L16 · br`, duplicados do `L16-LO-A`: mesmo
texto, título e descrição, `utm_content=l18-lo-e1`, `e2` e `e3`, a imagem 4:5 e a 9:16 de cada
um, sem as variações de proporção da Meta, sem imagem de IA, sem aprimoramentos e sem vários
anunciantes. O `L16-LO-B1` e o `L16-LO-C1` foram pausados; o `L16-LO-A` segue. A verba do
conjunto foi de R$ 25 para R$ 30 por dia.

**As ciladas desta subida:**
- **A cópia religa "Multi-advertiser ads".** Desmarcar em cada anúncio duplicado, na seção do
  formato, e conferir "Off" na prévia de publicação.
- **Ao marcar uma imagem, a Meta inclui 3 a 5 variações de proporção** (cortes e extensões de
  IA). No balão da imagem, clicar na caixa "Aspect ratios" até sobrar "1 included". Um clique
  por vez, esperando: dois cliques seguidos não contam.
- **Tirar o vídeo herdado da bandeja pede confirmação** ("Remove this media?") quando sobra
  uma mídia só. Sem o Confirm, o vídeo fica.
- **O upload pelo Claude no Chrome só aceita arquivo da pasta da sessão:** copiar os PNG para
  o scratchpad antes. Na aba Images, o input capturado aceita imagem; na Videos, só vídeo.
- **O "Fix error" do Review and publish** nestes três era só um aviso: a prévia de cada um não
  trazia erro e os três publicaram.

## O que nunca fazer

- Deixar o gerador desenhar a tela da loja: ele inventa peça, preço e nome.
- Escrever "sem juros", número de resultado ou prazo de entrega da loja.
- Somar os três ao conjunto sem tirar os dois vídeos parados: com R$ 25 por dia, anúncio a
  mais é anúncio sem impressão.
