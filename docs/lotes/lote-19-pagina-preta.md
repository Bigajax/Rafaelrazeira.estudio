# Lote 19: os anúncios da página preta (09/12/2026)

**Por quê:** o h27u cansou (pedido do Rafael em 09/12) e a /vitrine-digital foi refeita no
mesmo dia, com manchete nova e a pergunta do preço no formulário. O lote 19 fala como a página
fala. Destino de todos: `/vitrine-digital`.

**O que entra:** três estáticos, prontos, e um vídeo com três começos, a gravar
(`lote-19-para-gravar.md`). Seis anúncios no total, dentro do teto de nove por lote.

**O que não entra:** preço no anúncio (decisão de 09/12: primeiro a pergunta do formulário
filtra; preço no anúncio é o degrau seguinte) e o roteiro "O cliente gostou. Onde ele paga?"
na forma original, porque promete pagamento no site e isso é a /loja-online, não a vitrine.
O gancho dele entrou como o começo B, sem a promessa de pagamento.

## Os estáticos (prontos)

Em `Desktop/Estúdio/campanhas/L19 pagina preta/`, cada um em 4:5 (1080x1350) e 9:16
(1080x1920). São HTML fotografado, com telas reais das lojas e a logo do arquivo: nada foi
gerado por IA, então não há letra para conferir. Regerar: `l19-gerador.mjs`, guardado na mesma pasta (as imagens de origem estavam no
scratchpad da sessão de 09/12; os textos estão no script).

| Nome | Título da arte | O que mostra |
|---|---|---|
| `L19-VD-E1` | Seu Instagram já vende? Falta a loja online. | A Iconic num notebook e a fala "Mande o @ da sua loja. O estúdio monta a prévia com as suas peças em até 24h." |
| `L19-VD-E2` | O cliente perguntou o preço e sumiu? Na loja online ele vê e pede. | A SneakerSpot no celular com o pedido chegando no WhatsApp |
| `L19-VD-E3` | Mais de 100 lojas criadas. A sua pode ser a próxima. | Seis lojas de clientes em grade |

O E1 leva no pé "Para loja de rua, de galeria ou com estoque próprio": é o filtro dito na
cara, o que o Rafael aprovou no estático 3 do canvas.

## Os vídeos (a gravar)

| Nome | Começo |
|---|---|
| `L19-VD-A` | Seu Instagram já vende? Então só falta a loja online. |
| `L19-VD-B` | O cliente gostou da peça, perguntou o preço e sumiu? |
| `L19-VD-C` | Quer vender pela internet sem montar um e-commerce inteiro? |

## Os textos do anúncio

- **Texto principal (todos):**
  Seu Instagram já vende. Falta a loja online: o cliente vê a peça, o tamanho e o preço, e o
  pedido chega pronto no seu WhatsApp. Mande o @ da sua loja e veja a prévia da sua em até
  24h, sem custo.
- **Título:** Seu Instagram já vende. Falta a loja online
- **Descrição:** Prévia com as suas peças em até 24h
- **Botão:** Saiba mais
- **Link:** `https://rafaelrazeira.com.br/vitrine-digital`
- **UTM:** `utm_source=facebook&utm_medium=paid&utm_campaign=<campanha>&utm_content=<nome do anúncio em minúsculas>`

## A subida

1. No conjunto que já existe (`previa-gratis · br · 13 criativos`, pausado em 09/12). Nada de
   conjunto novo: é a régua da matriz.
2. Subir cada estático com as duas artes (4:5 no feed, 9:16 em Stories e Reels). Anúncio novo
   não sobe só com o 9:16.
3. Pausar o h27u no nível do anúncio, sem apagar: ele é o único que já vendeu e fica de
   reserva. **Conferir se os novos recebem verba:** em novembro, criativo novo no mesmo
   conjunto ficou com R$ 4 enquanto o h27u levava o resto.

## A régua, antes de rodar

O `Contact` só dispara para quem responde "Cabe" desde 09/12: o custo por lead sobe e não se
compara com o de antes. Julgar pelo lead que chega à amostra em 7 dias. Se mais de 80%
responderem "Cabe" e ninguém avançar, o próximo degrau é o preço no anúncio.

## O vídeo animado, sem voz (09/12/2026, à noite)

`L19-VD-V1`, 20,2 s, em `Desktop/Estúdio/campanhas/L19 pagina preta/`: `L19-VD-V1-9x16.mp4`
(1080x1920) e `L19-VD-V1-4x5.mp4` (1080x1350). Saiu em quatro esboços no canvas, no mesmo dia.

**O que cada rodada ensinou:**
1. O Rafael quis a compra **como ela é de verdade** na SneakerSpot, o logo do WhatsApp e o
   gancho "O cliente perguntou o preço e sumiu?".
2. A abertura com balão, pergunta e linha pequena: "muita informação e rápido demais, cliente
   não vai entender". **Uma ideia por tela, e tempo para ler.**
3. O Codex, pelo bastão: o celular inteiro repetido três vezes deixava a loja minúscula.
   **Enquadramentos de perto** (a peça, o campo, a mensagem), sem aparelho em volta. Foi a
   mudança que mais melhorou a leitura. A sugestão dele de encolher a letra não foi seguida.

As cinco cenas: a pergunta (3 s); a página do adidas Samba de perto, da foto ao nome e ao
preço (4,5 s); o campo "Qual o seu número?" com o 41 e o toque no botão, que muda sozinho
para "Tem o 41?" (4,5 s); a conversa do WhatsApp com a mensagem que o botão envia (5 s); o
fecho com a manchete da página (3,5 s).

- **As telas são capturas reais** de `sneakerspotbr.com.br`, no celular, em 09/12. A mensagem
  do WhatsApp é o texto exato do `href` do botão depois de digitar o 41. Nenhuma mensagem foi
  enviada à loja.
- **A tela do WhatsApp é desenhada**, só com a mensagem real dentro: sem hora e sem tiques de
  lido, que seriam inventados.
- **No 9:16 tudo fica dentro da zona segura** de Stories e Reels (fora dos 14% de cima e dos
  20% de baixo), conferido com as faixas marcadas numa prancha do arquivo final.
- É HTML animado fotografado a 30 quadros por segundo e montado no ffmpeg, com uma faixa de
  áudio muda. Regerar: `video3.mjs` (as cenas) e `render.mjs` (a gravação), na mesma pasta.
- **Antes de subir:** confirmar com a SneakerSpot que a loja pode aparecer em anúncio pago.

A versão com a voz do Rafael entra depois, como um segundo anúncio (um áudio de WhatsApp com
as cinco frases; ver `1 Processos/voz-nos-criativos.md` no cofre).

**Na Meta (09/12, à noite):** o vídeo entrou como `L19-VD-V1` (id 120252571743480201) no
conjunto `previa-gratis · L19 · lojista-qualificado · br`, pausado, com o 4:5 no feed e o 9:16
em Stories e Reels. A conta só aceita vídeo por endereço público, e a pasta `anuncios/` é
ignorada pelo git de propósito (o material pesado fica na máquina): os dois MP4 e as capas
foram para o armazenamento do estúdio, em `marketing/anuncios/l19/` (pasta pública do
Supabase), e a Meta buscou de lá. Depois de a Meta copiar, esses arquivos podem ser apagados.

**A exclusão de quem já é lead (09/12, à noite):** o conjunto novo exclui dois públicos do
pixel: `Formulário enviado · Contact · 180d` (criado hoje, id 120252571762460201) e o antigo
`Leads 180d`. Quem já enviou o formulário nos últimos 180 dias não vê os anúncios. **O que ela
não pega:** quem respondeu "Agora não" (esse envio não dispara evento na Meta, de propósito) e
quem virou lead por fora do site. O público novo leva algumas horas para a Meta preencher.

**O público do remarketing, só acumulando (09/12, à noite):** `Visitou a /vitrine-digital · 30d`
(id 120252571775670201), criado para ir enchendo. **Nenhum conjunto usa ele ainda.** O
remarketing fica para depois de uma semana do conjunto novo rodando: quem visitou e não pediu
a prévia, excluindo quem já enviou o formulário, com três anúncios que respondem as travas das
conversas (mensalidade, painel, preço) e R$ 10 a R$ 15 por dia. O `/vitrine-digital` também
casa com `/en/vitrine-digital`; para o público de hoje isso não pesa.

**Ligado em 09/12/2026, à noite**, com o ok do Rafael: o conjunto e os quatro anúncios. R$ 50
por dia. Primeira leitura em 16/12, pelo lead que chega à amostra.
