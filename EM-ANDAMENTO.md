# Em andamento

O bastão entre os agentes. Leia antes de começar; atualize ao terminar. As regras de uso
estão no `AGENTS.md`.

## A copy da /en/vitrine-digital corrigida (Claude, 30/12/2026): NO AR

- O preço dizia "metade e metade" e cobra US$39 + US$160: agora "In two parts".
- A prévia chega por e-mail em toda a página (era WhatsApp num cartão).
- O depoimento do Luciano foi traduzido ao pé da letra, com "Translated from Portuguese" embaixo.
- O "it's me" virou a voz de estúdio que o pt já usa, e "The site" virou "The store".
- Arquivos: `messages/vitrine.en.tsx`, `messages/vitrine.pt.tsx` (só a chave `traduzido`), `components/vitrine/mobbin.tsx`. O texto do pt não mudou.
- **Sugestão guardada para depois da leitura de 01/01:** a linha de baixo do hero em português abrir com a prévia em até 24h.

## O quiz da /vitrine-digital virou conversa (Claude, 30/12/2026): NO AR

O Rafael escolheu a versão A entre duas (artefato 258688e8). A janela é uma conversa: onde vende, se os R$ 999 cabem, o @ e o WhatsApp. Saíram o faturamento e a pergunta de réplica: de 12 que abriram o quiz, 2 deixaram contato e nenhum passou no corte de R$ 5 mil.
- **Regra nova na rota:** qualificado é quem responde "Cabe". "Daqui a 30 dias" volta em 30 dias, "Agora não" em 60.
- **O evento da campanha:** o `QuizConcluido` dependia do faturamento em `lead-flow.ts`; agora depende do canal e do preço. O Contact passa a sair para todo "Cabe": não comparar com antes.
- Arquivos: `quiz-entrada.tsx`, `sections.tsx`, `lead-flow.ts`, `vitrine.module.css`, `messages/vitrine.pt.tsx` e `.en.tsx`, `pages/api/lead.js`.
- Percorrido do build em 390, 375, 360 e 1440 (com lead, Meta e Mixpanel interceptados) e a rota com o banco simulado; com a tela encolhida pelo teclado, a pergunta e o campo ficam à vista. **Não testado:** iPhone de verdade, dentro do Instagram.
- **Os três pontinhos** (pedido do Rafael, 30/12): 650ms antes de cada fala, desde a abertura, e enquanto o pedido grava. O campo do @ e o do WhatsApp não esperam por eles, senão o teclado do iPhone pode não abrir.
- Para o Codex: a janela mudou de desenho, ver "O design hoje".

## Leitura do L24, os criativos da Prince (Claude, 30/12/2026): só leitura, nenhum código mudou

18 horas no ar, R$ 27,10, um quiz terminado e desqualificado. Cedo para veredito. Números em `6 Diário/leitura-anuncios-2026-12-30.md` do cofre.
- **Pendente:** o Rafael conferir no Gerenciador de Eventos se o `QuizConcluido` de 29/12, 20h32, chegou à Meta; ela não mostra nenhum no L24. A leitura de 01/01 continua de pé.
- Para o Codex: nenhuma regra de design mudou.

## O R$ 999 no topo da /vitrine-digital (Claude, 29/12/2026): NO AR

A linha embaixo do botão passou a abrir com "R$999 no total: R$199 para começar e R$800 só depois de você aprovar.", para bater com o anúncio Prince-Oferta, que abre no R$ 999. Só `messages/vitrine.pt.tsx` (o inglês já dizia o total). Visto do build em 390 e 1440; tsc 0, build 0.
- Aprovado pelo Rafael em 29/12.
- Para o Codex: mudou uma linha de copy, o desenho não.

## Os criativos da Prince para a Meta (Claude, 28/12/2026): SÓ NA MÁQUINA

Dos nove vídeos de `~/Downloads/Criativos`, dois ficaram prontos em `Para subir/`: Prince-Problema-v12 e Prince-Oferta-v12, cada um em 9:16 e 4:5: conversa do WhatsApp com o link, telas reais da loja, o painel real (gravado numa cópia local) e a grade do hero no fundo. A fonte está em `Para subir/fonte dos videos`. São iguais do segundo 4 em diante, para comparar só a abertura. Nada subiu na Meta. Neste repositório só este arquivo mudou, sem commit.
- **Na Meta desde 29/12, LIGADO:** conjunto L24 (120252897613080201), R$ 30/dia, com os dois 9:16, destino /vitrine-digital. O L22 foi pausado. Detalhe em `1 Processos/matriz-anuncios-vitrine.md`.
- O ok do Lucas foi dado ao Rafael em 29/12. A recarga deu R$ 263,55 de verba. Régua: parar sem ninguém aceitar o valor.
- **Pendente:** primeira leitura em 01/01, com o breakdown por posicionamento.
- Os Razeira-Demo, Editorial e Loja-3D esperam: a faixa verde corta o título, e a Iconic e a Evokin não têm ok registrado.
- Para o Codex: nenhuma regra de design mudou.

## O topo novo da /vitrine-digital e o saldo em 12x (Claude, 28/12/2026): NO AR

Manchete "Chega de mandar preço um por um. Manda o link da sua loja.", escolhida pelo Rafael entre quatro, com a linha de baixo e a do preço novas, e a Prince of Sneakers na moldura (pt e en). Na seção de preço, o saldo de R$ 800 passou de "até 4x" para "no Pix ou em até 12x no cartão, com os juros do cartão". Visto do build em 390 e 1440; tsc 0, build 0.
- **Pendente:** proposta e entrega NOVAS levam o `saldo_card` com `maxParcelas: 12` em `lib/propostas.ts`; as já enviadas ficam em 4x. O vídeo novo (Prince) ainda não subiu na Meta, e a conta segue no limite de gastos.
- Para o Codex: mudou a copy, o desenho não. Parcela nunca com valor escrito nem "sem juros".

## Leitura de anúncios (Claude, 28/12/2026): só leitura, nenhum código mudou

A conta da Meta bateu no limite de gastos em 26/12 e o L22 está parado. Números em `6 Diário/leitura-anuncios-2026-12-28.md` do cofre.
- **Pendente:** o modelo "o @ não abriu" do CRM fala em "vitrine grátis" para quem pediu a loja online.
- Para o Codex: nenhuma regra de design mudou.

## Amostra da DRK Shoes (Claude, 24/12/2026): NO AR em drk-shoes.vercel.app

`~/Desktop/vitrines/drk-shoes`, na estrutura da Arezzo, sem checkout e sem painel. Seis pares sem marca: o resto do catálogo tem sinal de réplica e ficou fora. Ficha `pronta` e card em Prévia. Neste repositório nada mudou além deste arquivo.
- **Pendente:** o Rafael enviar a mensagem da amostra. Nota: `3 Clientes/vitrine-drk-shoes.md`.
- Para o Codex: nenhuma regra de design mudou.

## Amostra da Evokin (Claude, 23/12/2026): NO AR

https://evokin.vercel.app, em `~/Desktop/vitrines/evokin`. Loja online com sacola, sem painel. **Segunda versão no mesmo dia**, na estrutura da Sneakersnstuff, com os filmes e as artes do Rafael (commit `42321c9` da vitrine). Ficha ligada e card em `previa`. Detalhes na nota `vitrine-evokin` do cofre.
- **Neste repositório:** só `scripts/importar-nuvemshop.mjs`, que não lia o `Product` separado da Nuvemshop nova e descartava a loja inteira.
- Para o Codex: nenhuma regra de design do estúdio mudou.

## Prince of Sneakers no Performance (Claude, 23/12/2026): NO AR

A loja não aparecia em `/crm/performance` porque nunca tinha sido criada. Criada, ligada ao card, com as `PERF_*` na Vercel, liberada até 22/01/2027 e republicada; evento de teste conferido e apagado. No código do estúdio, só as três linhas abaixo.
- **Corrigido junto:** o lançamento do gasto do Turbinar recusava todo mês (`acoes-performance.ts:241`, faltava a barra em `\d{4}`) e, passando dali, gravaria R$ 0 (`ListaLojas.tsx:356`, faltava a barra em `\.`).
- **Corrigido também:** a mesma barra faltava em `marketing/criar/page.tsx:56`, e o + de um dia do calendário criava o post sem data.
- Para o Codex: nenhuma regra de design mudou.

## Hoje e Prospecção: uma linha na janela do Rafael (Claude, 22/12/2026): NO AR

Na janela real (1347 menos a barra de rolagem) "Recusou ou adiou" e "Ver todos os segmentos" caíam para a segunda linha. As respostas ficaram mais juntas; a linha dos segmentos agora se mede e esconde os últimos que não cabem, nunca o escolhido (`Prospeccao.tsx`). Medir tela do CRM sempre com a barra de rolagem à vista.

## Hoje: a faixa no alto e o fim da barra de baixo (Claude, 22/12/2026): NO AR

O Rafael aprovou o desenho ao lado da tela antiga. Nenhuma regra da fila mudou.
- A dobra preta e os quatro cartões viraram a faixa clara da Prospecção; os grupos viraram botões; a busca foi para o alto da fila; contato em duas linhas; a barra de baixo sai só no Hoje e os números dela vão para o alto (`DiaDoEstudio.tsx`).
- O botão do tema foi da barra de baixo para o pé do menu, em todas as telas. `PlacarVivo.tsx` apagado (ficou sem uso).
- Arquivos: `CentralAtendimento.tsx`, `atendimento.module.css`, `BarraEstado.tsx`, `DiaDoEstudio.tsx`, `Trilho.tsx`, `TemaELuz.tsx`, `crm.module.css` e o `page.tsx` do Hoje.
- Visto com contatos inventados em 1440, 1347x667, 1024, 390 e 360, e o tema escuro. tsc 0, build 0, atendimento 25 de 26 e teste-crm com 11 falhas, as mesmas da versão no ar.
- **Pendente:** levar a faixa às outras telas.

## Prospecção: os segmentos numa linha só (Claude, 22/12/2026): NO AR

Com os 19 segmentos reais, o ajuste fino virava cinco fileiras. O Rafael escolheu, entre dois desenhos, a linha única: quem anuncia, as cinco lojas com mais contatos e o escolhido; o resto em "Ver todos os segmentos". Só `components/crm/Prospeccao.tsx` e `prospeccao.module.css`. Visto em 1440, 1024, 390 e 360, e o tema escuro.

## Prospecção: o ajuste fino do desenho (Claude, 22/12/2026): NO AR

O Rafael viu três opções num artefato e escolheu a 1, "ajuste fino". Só `components/crm/Prospeccao.tsx` e `prospeccao.module.css`; nenhuma regra do funil mudou.
- Título, abas e números numa faixa só; segmentos sem caixa e sem fio; contato numa linha; "Ver os anúncios" ao lado de "Ver o Instagram"; descarte e links no rodapé da ficha; o estudo com bolinha.
- Visto em 1440, 1024, 390 e 360, nas duas abas, e o tema escuro em 1440. tsc 0, build 0, teste-prospeccao 12 de 12.

## Prospecção sem o teto de 10 por dia (Claude, 22/12/2026): NO AR

A pedido do Rafael. `lib/crm/prospeccao.ts`, `lib/crm/atendimento.ts`, `components/crm/Prospeccao.tsx` e `scripts/teste-prospeccao.cjs` (12 de 12).

## Proposta da Tigre Store (Claude, 22/12/2026): NO AR

https://rafaelrazeira.com.br/proposta/tigre-store.html (`public/proposta/tigre-store.html` e `lib/propostas.ts`). A Loja online, R$ 1.990 + R$ 249,90/mês, no molde da La Luna Move. Nota: `3 Clientes/proposta-tigre-store.md`. **Pendente:** o Rafael mandar o link e mover o card.
- Para o Codex: nenhuma regra de design mudou.

## Tigre Store: a amostra de loja online (Claude, 22/12/2026): NO AR em tigre-store.vercel.app

`~/Desktop/vitrines/tigre-store`, segunda versão: a home na estrutura da Pro:Direct Soccer, a pedido do Rafael, com a cara da Tigre e os três banners que ele mandou no topo. 88 peças, nenhuma
com preço; a sacola está pronta e liga nas 3 chuteiras quando a loja mandar preço e numeração. Sem painel. tsc, lint e
build com exit 0; compra percorrida em 390 e 1366 numa compilação de teste com preço fictício, já retirado.
- **Pendente:** o Rafael mandar a mensagem; ficha e card do CRM com o link.
- Detalhe em `3 Clientes/vitrine-tigre-store.md`. Para o Codex: nenhuma regra de design mudou.

## Proposta da La Luna Move (Claude, 22/12/2026): NO AR

https://rafaelrazeira.com.br/proposta/la-luna-move.html (só `public/proposta/la-luna-move.html` e `lib/propostas.ts`). A Loja online, R$ 1.990 + R$ 249,90/mês, na versão didática da Mary Shoes. Nota: `3 Clientes/proposta-la-luna-move.md`. **Pendente:** o Rafael mandar o link e mover o card para Proposta.
- Para o Codex: nenhuma regra de design mudou.

## La Luna Move: a amostra de loja online (Claude, 22/12/2026): NO AR

https://la-luna-move.vercel.app, em `~/Desktop/vitrines/la-luna-move` (`Bigajax/la-luna-move`, privado, commit
`ef6844d`). Estrutura da NAKED Copenhagen, a pedido do Rafael, com os três banners dele. 38 peças, sacola de
demonstração só nas 3 com preço, sem painel. tsc, lint e build com exit 0; compra percorrida no ar em 390.
- **Pendente com a loja:** os preços de julho, a numeração do 9060 bege, o comprimento da camiseta roxa e o
  WhatsApp dos pedidos. Detalhe em `3 Clientes/vitrine-la-luna-move.md`.
- Para o Codex: nenhuma regra de design mudou.

## Estilo Surf: a amostra de loja online (Claude, 22/12/2026): NO AR

`~/Desktop/vitrines/estilo-surf`, no desenho da oficina.com (pedido do Rafael). 55 peças, sacola e Finalizar de
demonstração, sem painel. tsc, lint e build com exit 0; a compra percorrida em 390 e 1440.
- No GitHub: `Bigajax/estilo-surf`, privado.
- https://estilo-surf.vercel.app, com a ficha e o card do CRM em dia.
- **Pendente:** o Rafael mandar a prévia; a contagem de visitas não foi ligada.
- Banners do Rafael no lugar (22/12).
- Para o Codex: nenhuma regra de design mudou.

## Prospecção: quem anuncia (Claude, 22/12/2026): NO AR

- **No banco:** 45 lojas do CRM ganharam `dossie.mapa` e 34 novas entraram na Lista. Nenhuma etapa
  mudou, nenhuma mensagem saiu. Desfazer: `tmp/garimpo-anunciantes-2026-12-22/antes.json`.
- **No ar, commit `9119a18` (com o botão "Ver o Instagram"):** o botão "Anunciam agora" e os sinais na ficha (`lib/crm/prospeccao.ts`,
  `dados.ts`, `tipos.ts`, `components/crm/Prospeccao.tsx` e o CSS), o `mapa` preservado em
  `api/crm/pesquisa`, `pesquisar-lote` e `gravar-dossies`, e o `scripts/ler-biblioteca-anuncios.cjs`.
- **Não conferido:** a tela logada em produção.
- **Pendente:** o Rafael descartar Style Vip Premium e Aerial (têm site).
- Para o Codex: nenhuma regra de design mudou.

## Prospecção: botão do Instagram e aberturas novas (Claude, 22/12/2026)

- **Botão "Ver o Instagram"** ao lado do rosa, nas duas abas de `/crm/prospeccao`: NO AR (`9119a18`)
  (`components/crm/Prospeccao.tsx` e `prospeccao.module.css`). Visto em 1736, 1366 e 390 px.
- **Quatro aberturas reescritas: RECUSADAS pelo Rafael e desfeitas no mesmo dia** (ele prefere a estrutura da antiga, com fala de gente; escolhendo a nova). `scripts/aberturas-humanas-2026-12-22.mjs`
  tem `--voltar`; o texto de antes em `supabase/templates-antes-2026-12-22.json`.
- **Pendente:** medir as respostas em ~20 envios; os retornos seguem os antigos.
- Para o Codex: nenhuma regra de design mudou. A abertura fria agora pergunta em vez de explicar.

## O medidor conta uma visita por página (Claude, 21/12/2026): NO AR

Commit `940d96c` (`components/vitrine/tracking.ts` e `components/estudio/EstudioNoite.tsx`). A trava era
por carregamento: na navegação sem recarregar, a segunda página não contava. Agora cada página tem a
sua visita, leitura e saída, e a home entrou com `page = "home"` (só visita e clique, sem Lead).
- **Testado em produção com os envios barrados:** loja, home e vitrine contam uma vez cada.
- **Não testado:** o pixel do navegador (não envia em navegador automatizado); conferir no
  Gerenciador de Eventos.
- **Ao ler os números:** a partir de 21/12 as visitas sobem um pouco só por esta mudança.

## A home nova (Claude, 21/12/2026): NO AR

https://rafaelrazeira.com.br/estudio, commit `51a66c2` (só `app/(pt)/estudio`, `components/estudio`,
`next.config.ts` e a remoção de `public/estudio/index.html`). O Rafael confirmou a manchete "Lojas
online para quem vende pelo Instagram.". tsc e build com exit 0. Isto encerra os avisos mais abaixo
que dizem "só na máquina, sem commit" para a home.
- **Pendente:** os títulos de Termos e Privacidade ainda têm a marca antiga; o
  `IG_GRAPH_TOKEN` vence em 28/12, 9h13.
- Para o Codex: nenhuma regra de design ou de copy mudou.

## Proposta da Mary Shoes (Claude, 21/12/2026): NO AR

https://rafaelrazeira.com.br/proposta/maryshoesbag.html, commit `d8ba4aa` (só `public/proposta/maryshoesbag.html` e `lib/propostas.ts`). A Loja online, R$ 1.990 + R$ 249,90/mês, em versão didática (três partes, commit `c7d2f39`). Nota: `3 Clientes/proposta-maryshoesbag.md`. Pendente: o Rafael mandar o link e mover o card para Proposta.

## Amostra da Mary Shoes (Claude, 21/12/2026): NO AR

Lead do L22. Loja online com sacola demo, sem painel, desenho Padrão, levada a ficar "igual à
Arezzo" a pedido do Rafael, com os três banners editoriais dele. No ar em
https://maryshoesbag.vercel.app (repositório `Bigajax/maryshoesbag`; nada neste repositório mudou).
A ficha da oficina está `pronta` e o card está em `previa`. Só nesta loja, e por pedido dele: o
"Ver todas" virou link e o "Ver a peça" saiu (a foto leva à peça). Detalhe em
`3 Clientes/vitrine-maryshoesbag.md`. **Pendente:** a contagem do Performance e qual WhatsApp
recebe os pedidos.

## O L22 religado, só ele (Claude, 21/12/2026): NO AR na Meta

Decisão do Rafael: rodar só o L22 (/loja-online). A campanha `[ESTUDIO] vitrine-digital ·
previa-gratis` (120250858154230201, conta Eco) estava **pausada**; liguei pela Windsor depois de
conferir que o L22 era o único conjunto ACTIVE dentro dela. O L23 segue pausado. Dentro do L22,
**só o R02 ligado**; R01 e R03 pausados no mesmo dia, a pedido do Rafael. Nenhum código
mudou. Régua: parar com R$ 500 na vida do L22 sem ninguém aceitar os valores (~R$ 220 de folga).
Detalhe em `1 Processos/matriz-anuncios-vitrine.md`.

## Proposta da AGS Outlet Shoes (Claude, 21/12/2026): NO AR

A vitrine de R$ 999 por R$ 499 (a oferta às amostras de 17/12), em até 6x no cartão ou Pix, em
https://rafaelrazeira.com.br/proposta/ags-outlet-shoes.html, commit `256e35a` (só
`lib/propostas.ts` e o HTML). Desenho da /loja-online, como a da Mari Make, com o bloco do desconto
da JK. Detalhe em `3 Clientes/proposta-ags-outlet-shoes.md`. **Não testado:** pagamento de verdade.

## Proposta da Mari Make (Claude, 21/12/2026): NO AR

A Loja online para a Mari Make em https://rafaelrazeira.com.br/proposta/mari-make.html, commit
`764e222` (só `lib/propostas.ts` e `public/proposta/mari-make.html`; o resto da árvore ficou como
estava). R$ 1.990 inteiros no Pix ou em até 12x + R$ 249,90/mês depois da entrega, no desenho
"Da amostra à loja" que o Rafael escolheu entre dois. Primeira proposta com a marca razeira.studio.
Ainda em 21/12 ele pediu o conceito da /loja-online: refeita no commit `2844548` (hero preto com a
grade, Schibsted, os cartões de preço, "Antes de contratar"). Detalhe em `3 Clientes/proposta-mari-make.md`.
- **Não testado:** um Pix ou um cartão de verdade pelo botão (a API devolve os dois itens certos).
- Para o Codex: copy nova só nesta proposta; nenhuma regra mudou. O `template.html` segue com a
  marca antiga.

## Amostra da Mari Make (Claude, 20/12/2026): NO AR

**Virou à moda da Sol de Janeiro no mesmo dia** (o Rafael recusou o Índice e mandou a
soldejaneiro.com, três banners e um vídeo do verão). Estão no ar o cabeçalho e a home próprios em
`components/mm/` e a League Gothic. O amarelo-sol nos botões de pedir sempre leva letra escura. O
resto abaixo vale como estava; a cara antiga (Bellota, índice enorme) saiu. Depois, ainda em
20/12, a abertura virou SÓ os três banners do Rafael, inteiros e sem frase (o vídeo saiu).

A vitrine da @marimake_store (maquiagem e acessórios, Peabiru PR) no desenho Índice, sem checkout
e sem painel: https://mari-make-gules.vercel.app (repo privado `Bigajax/mari-make`, pasta
`~/Desktop/vitrines/mari-make`). 203 produtos: 192 do catálogo dela no Meu Comércio com o preço de
lá e 11 relógios do Instagram, sem preço. A ficha `prod_lojas` foi gravada como `pronta` com a
`previa_url`. **Não tem card no CRM.** **Neste repo nada mudou.** Tudo está na nota
`3 Clientes/vitrine-mari-make.md`.
- **Falta:** a faixa de marcas (nenhuma logo oficial foi baixada); a contagem do Performance
  (`PERF_*`); a arte definitiva dos banners (`banners/prompts.md`); o arquivo original da logo.
- **A conferência um para um deu 10, nenhuma de texto da loja:** 6 por trocar "peça" por "produto"
  na estrutura, 3 de categorias depois da quarta e 1 da faixa de marcas vazia.
- Para o Codex: nenhuma regra de design ou de copy mudou. O molde ainda fala "peça" em loja
  que não vende roupa, e isso está anotado na nota da loja como trabalho para o molde.

## Folha do lote 24, a loja online com o celular na mão (Claude, 20/12/2026): SÓ ROTEIRO

O Rafael disse que quer pôr um vídeo da loja online na Meta e que grava em 21/12. Saiu
`docs/lotes/lote-24-para-gravar.md`: três começos e sete falas para a /loja-online, no formato do
lote 21 (ele na câmera com um celular na mão). O preço é dito em voz alta (R$ 1.990), com uma
versão comprida da fala 6 que diz também os R$ 249,90 por mês, porque o L22 trouxe 9 lojas e
nenhuma aceitou os valores. **Só na máquina, sem commit. Nada gravado, montado nem subido; nada
mudado na Meta.** A pasta `Desktop/Estúdio/campanhas/L24 loja online/brutos/` foi criada, vazia.
- **Lido de novo na Meta (só leitura):** L23 com R$ 37,45 e 0 formulário; gasto na vida
  R$ 5.118,68, sobram R$ 289,28 até o limite (se ele segue em R$ 5.407,96).
- **Falta:** o Rafael aprovar as falas e gravar; decidir se o L24 roda junto com o L23 ou no
  lugar dele; o ok do Luciano (a tela é a compra simulada na Iconic, a do L22).
- Para o Codex: copy nova só nessa folha (os começos B e C e as falas 2 a 7); o começo A é o
  gancho já aprovado em `escrever-copy`. Nenhuma regra mudou.

## Leitura dos anúncios (Claude, 20/12/2026): SÓ LEITURA

O Rafael perguntou se volta ao L22 (/loja-online) ou deixa o L23 (Essencial) rodar. Lido na Meta
(`ler-meta --desde 2026-12-14`, sem gravar) e no banco por SELECT. **Nada mudado na Meta, no CRM
nem no código.**
- **L23, do começo (19/12 à tarde) até 20/12:** R$ 36,14, 941 impressões, 7 cliques, 5 LPV, 0
  Contact. 80% no original (`l23-h27-o`, R$ 29,03); A, B e C com R$ 7,07 juntos. Só Reels
  (R$ 29,36) e Stories (R$ 6,78) do Instagram, como escrito no conjunto. Um formulário (20/12,
  7h54, `rafasshoes`) com `suspeito:arroba`: sem Contact e, sem WhatsApp, sem outro caminho.
- **L22 na vida (pausado em 19/12):** R$ 253,36, 11 formulários, 9 lojas novas (R$ ~28 cada),
  nenhuma com `qualificado_em`. A régua dele era parar com R$ 500.
- **Saldo:** R$ 290,50 até o `spend_cap` (se o limite segue em R$ 5.407,96), uns 6 dias a R$ 50.
- **Recomendação dada:** deixar o L23 rodar até a régua (R$ 300 sem venda, perto de 25/12); o L22
  se julga pelas conversas já abertas, sem verba nova. **Espera o Rafael decidir.**

## A ideia da atendente do Direct (Claude, 20/12/2026): SÓ CONVERSA, nenhum código

O Rafael perguntou qual produto de IA complementa o que ele tem. A resposta foi uma atendente que
responde preço e tamanho no direct e no comentário do Instagram, com o catálogo da loja, e chama a
dona para fechar. **Nada decidido, nada construído, nada no ar.** A explicação em telas está em
https://claude.ai/artifact/MebtWxAsUE6jbSd8mFJCW8 (o arquivo: `outputs/atendente-do-direct/index.html`,
sem commit). Lido no banco no dia, só leitura: 14 lojas ativas no Performance, 11 com movimento,
mediana de 103 pessoas em 30 dias, 295 de 1.813 chamaram no WhatsApp; 0 pagamentos de Performance,
0 Turbinar ativo, 0 chamados no Suporte.

**RECUSADA pelo Rafael no mesmo dia:** "não vejo isso como um produto vendável". Os motivos que ele
marcou: lojista não paga mensalidade, e é complicado demais para o que rende. O filtro dele para
produto novo: **mostrar pronto e cobrar uma vez** (regra nova no cofre,
`2 Regras da casa/produto-vendavel-mostra-pronto-cobra-uma-vez.md`). A ideia seguinte, só em
conversa: vender à parte o editorial da loja (fotos de campanha e vídeo curto do mais vendido, por
IA, como na amostra da Santa Karmem). **Pendente:** ele dizer se testa em 10 conversas.

## A /vitrine-essencial, R$ 499 (Claude, 19/12/2026): NO AR

**No ar desde 19/12** (commits `69c628c`, `fd13dda`, `e9aa3c2`, Vercel Ready, conferido por curl):
https://rafaelrazeira.com.br/vitrine-essencial e o pagamento em
https://rafaelrazeira.com.br/proposta/vitrine-essencial (`vitrine-essencial` em `lib/propostas.ts`;
o webhook avisa a Meta da compra, `lib/meta/compra.js`).

- **Testado no ar** (o @ do estúdio, Meta e Mixpanel interceptados e barrados, lead e card
  apagados depois): lead e card certos; o pixel e a CAPI sairiam com Lead e Contact de valor 499;
  a Mixpanel com `page=vitrine-digital-essencial`. O pagamento abriu sem cobrar: a config devolve os
  dois itens de R$ 499, a janela do Pix e o Brick do cartão carregam.
- **Achado 1, corrigido:** a conta do Mercado Pago cobra juros do comprador (12x de R$ 50,78,
  R$ 609,33, consultado na API de parcelas). A página dizia "12x de R$ 41,58 sem juros" de 12h43
  até a correção (`e9aa3c2`): agora `ESSENCIAL.semJuros = false` e tudo diz "em até 12x no cartão".
  **Decidido pelo Rafael na mesma tarde: fica com juros do comprador.** O `semJuros` fica falso.
- **Achado 2, corrigido (todas as páginas, o L22 incluso):** o `IG_GRAPH_TOKEN` da produção foi
  invalidado pela Meta (log: "The session has been invalidated because the user changed their
  password"). **Trocado em 19/12 com o ok dele** (o do `.env.local`, redeploy do deploy no ar) e
  conferido no ar: o @ volta "ok". **Vence em 28/12/2026, 9h13**: renovar com login do Rafael antes disso.
- E-mail e aviso no celular seguem sem configurar na produção (desde 01/09, nota
  `avisos-de-lead-em-producao`): o lead se vê pelo CRM.

- **O L23 LIGADO (19/12, tarde, decisão do Rafael):** conjunto `essencial · L23 · reels · br`
  (120252739983370201), cópia do L22 pela Windsor (só Reels e Stories, os 8 estados, Advantage+,
  exclusões, Contact, 7 dias de clique), R$ 50/dia, ATIVO. Três anúncios com o texto aprovado do lote
  23 e os vídeos de outubro: A dividido (120252739995280201), B tela cheia (120252740005520201), C
  polaroides (120252740006110201) e, a pedido do Rafael, o ORIGINAL do h27u (L23-H27-O, 120252740203380201, vídeo do anúncio 15, com o "cód. SP-AD-0002" no balão e a logo RR antiga), UTM `l23-h27-a|b|c|o`, os 83 aprimoramentos desligados; em revisão
  da Meta às 14h. **O L22 foi PAUSADO** (120252652851550201). Saldo no limite: R$ 326,98, uns 6 dias.
  Régua: parar e ler com R$ 300 sem nenhuma venda.

### Antes (19/12, manhã): a construção

Decisão do Rafael: a Vitrine Essencial (a prévia vai ao ar como está, R$ 499 no Pix ou 12x sem
juros). A página é a /vitrine-digital com outro dicionário. **Esperando o Rafael aprovar pelo
print** (`~/Desktop/Estúdio/comercial/vitrine-essencial-2026-12-19/`) antes de commitar.

- **Arquivos meus:** `app/(pt)/vitrine-essencial/page.tsx` (novo),
  `messages/vitrine.essencial.pt.tsx` (novo), `lib/oferta.ts` (`ESSENCIAL`),
  `messages/vitrine.pt.tsx` e `vitrine.en.tsx` (a chave `pagina`), `components/vitrine/sections.tsx`
  (Analytics e os dois formulários leem `t.pagina`), `components/vitrine/quiz-entrada.tsx`
  (`tituloPreco`), `pages/api/lead.js` (tipo, quiz e nota do card para `vitrine-digital-essencial`).
- **Conferido:** tsc 0, build 0 (`.next-build`); no navegador automático em 390 e 1440 a página
  renderiza inteira, sem rolagem lateral e sem erro de script, e o quiz pergunta pelos R$ 499.
- **NÃO conferido:** um envio real do formulário (o lead não foi gravado nem o card criado), a
  /vitrine-digital depois da mudança (só o build), celular de verdade.
- **Pendente:** termos e desistência da Essencial, o item de cobrança em `lib/propostas.ts`,
  confirmar no Mercado Pago o 12x sem juros, anúncio apontando para a página.
- Para o Codex: página nova sem regra de design nova; a copy está no dicionário.
- **Rodada 2 (19/12, pedido do Rafael):** hero "Quer vender mais pelo Instagram? Sua loja online
  por R$499." e **sem formulário: só o campo do @** (`pagina.soArroba`, `FormSoArroba` em
  `sections.tsx`), no hero e na janela dos outros botões; sem quiz e sem WhatsApp. A rota aceita
  o lead da Essencial sem WhatsApp (coluna vazia) e o card diz "chamar pelo DIRECT". CSS novo no
  fim de `vitrine.module.css` (`.soArroba*`). tsc 0, build 0, prints em `v2-so-arroba/`. **Envio
  real do @ não testado** (gravaria lead).
- **Rodada 3 (19/12, o Rafael pediu "vê se a copy do hero está forte para vender"):** veredito
  "ainda não" (o preço sem "uma vez só", a prévia sem dizer por onde chega, a linha miúda com três
  promessas e a pergunta genérica). Ele escolheu entre três, olhando as telas: **"O cliente
  pergunta o preço e some? Sua loja online por R$499, uma vez só."** O apoio e a linha miúda
  mudaram junto (texto só em `messages/vitrine.essencial.pt.tsx`); a classe `essencial` no
  invólucro da página baixa a manchete para 38px até 374px de largura (fim do
  `vitrine.module.css`). Conferido na página rodando em nove larguras (360 a 1920): quebra limpa,
  sem rolagem lateral, sem erro, e a /vitrine-digital igual (letra e manchete medidas). tsc 0,
  build 0. Telas em `~/Desktop/Estúdio/comercial/vitrine-essencial-2026-12-19/v3-hero-opcoes/`.
  A copy e as medidas ficaram em `1 Processos/escrever-copy.md` (seções 6 e 7) e no `AGENTS.md`.
  **Visto e não mexido (já era assim, vale para a /vitrine-digital também):** o texto do leitor de
  tela da manchete sai sem espaço na quebra ("some?Sua", o `textoDe` devolve vazio no `<br>`), e
  no iPhone pequeno (375 por 553 úteis) o botão termina 6px abaixo da primeira tela.
- **Rodada 4 (19/12, "é o h27, faz o teste, faz o texto novo no anúncio"):**
  - **O teste de verdade** (servidor local com o banco de produção, o @ do estúdio
    `razeira.studio`, Meta e Mixpanel barrados): lead gravado, @ conferido na Meta (190
    seguidores), card de vitrine sem WhatsApp com as duas notas da Essencial, interação
    "Preencheu o formulário da /vitrine-digital-essencial", confirmação certa na tela. **Achado:**
    sem WhatsApp, nada reconhecia o mesmo @ duas vezes. **Corrigido em `pages/api/lead.js`, só
    para a Essencial:** o envio repetido em 24h casa pelo `canal`, e o card que já existe casa
    pelo `instagram` (sem diferenciar maiúscula nem arroba; a comparação exata é no código, porque
    o `_` é curinga no ilike). Testado: o mesmo @ pela janela voltou `repetido: true` sem card novo;
    com o lead apagado e o card com "@Razeira.Studio", o envio novo caiu no mesmo card
    (`novo: false`). **Apagados depois:** os leads `ca71d61f…` e `46f7487a…` e o card `549b22fb…`
    (as interações foram em cascata); conferido que não sobrou nada. tsc 0, build 0.
  - **NÃO testado:** o e-mail e o aviso no celular (as chaves só existem na Vercel; aqui estão
    vazias) e os eventos da Meta e da Mixpanel (o tracking fica mudo fora da produção, de
    propósito). Os dois só se conferem com a página no ar.
  - **O texto do anúncio:** `docs/lotes/lote-23-essencial-h27u.md`: as três versões do h27u com
    começo novo (21, 22, 23 de outubro), o texto, três primeiras linhas e três títulos, o conjunto
    e a régua. **Nada criado na Meta.** O vídeo ainda tem a logo antiga "RR" no rodapé.
- **Falta para a Essencial ir ao ar:** publicar a página (commit e push), os termos e a
  desistência, a cobrança em `lib/propostas.ts` e o 12x sem juros no Mercado Pago, o saldo da conta
  de anúncios, e o Rafael aprovar o texto do lote 23.

## A AGS Outlet refeita à moda da Artwalk (Claude, 18/12/2026): FORA deste repo, no ar

A vitrine da AGS foi refeita do zero sobre o molde v2.3.6 (base da Santa Karmem, painel desligado,
PREVIA ligada) na pasta `~/Desktop/vitrines/ags-outlet-shoes-v2`, e publicada no lugar da de
setembro em https://agsoutletshoes.vercel.app (commit `9a6353c` em `Bigajax/agsoutletshoes`, sem
force push). **Neste repo:** nada, só este arquivo. **No banco:** nada mudado; o card d244adde segue
em negociação com a oferta de R$ 499 de 17/12. **Pendente:** o Rafael mandar a mensagem ao Angelo;
teste num celular de verdade. Detalhe: `3 Clientes/vitrine-ags-outlet-shoes.md` no cofre.

## A amostra da Santa Karmem (Claude, 18/12/2026): FORA deste repo, no ar

**Rodada da lojista (18/12, depois do meio-dia):** ela pediu a logo nas cores dela (não no preto)
e mais cara de Samba, o mais vendido. Feito e no ar (commit `8d8377d` do repo da loja): logo
colorida no cabeçalho e no cartão do link (`?v=3`), bloco do Samba depois das vantagens, com as fotos editoriais do Samba que o Rafael mandou (commit `03a62c1`).
**Pendente:** responder a pergunta dela sobre pagar por Pix e cartão no site (o checkout não está
no ar em loja nenhuma) e mandar o link novo.

Loja online com sacola de demonstração, refeita à moda da Arezzo a pedido do Rafael (fotos e vídeo
editoriais dele), sem painel, em https://santa-karmem.vercel.app
(repo `Bigajax/santa-karmem`, pasta `~/Desktop/vitrines/santa-karmem`). **Neste repo:** nada, só
este arquivo. **No banco:** `prod_lojas` e2adb5e5 em `pronta` com a `previa_url`, card 7b14655e
em `previa`. **Pendente:** a mensagem ao lead (o WhatsApp do card é diferente do da bio), a arte
definitiva dos banners (`banners/prompts.md` da loja) e a base do Índice na conferência um para um
(16 textos de estrutura). Detalhe: `3 Clientes/vitrine-santa-karmem.md` no cofre.

## Leitura dos anúncios (Claude, 18/12/2026): SÓ LEITURA

L22 com R$ 191,62 na vida, 9 formulários, 7 lojas novas (R$ ~27 cada), 97% no R02; ninguém aceitou
os valores ainda. A @black.store.2 (100 mil seguidores) voltou pelo formulário às 8h03 e está na
Geladeira sem mensagem. Sobram R$ 388 no `spend_cap`. Gravado no Performance > Criativos; nada
mudado na Meta nem no CRM. Detalhe: `6 Diário/leitura-anuncios-2026-12-18.md`.

## A oferta de R$ 499 nas amostras (Claude, 17/12/2026): só CRM e cofre, nenhum código

Decisão do Rafael por caixa: R$ 499 no lugar de R$ 999, só para quem já tem amostra pronta e
travou no preço. Varredura de ~75 conversas no WhatsApp Web, primeiro só lendo. **No
banco:** 29 fichas do `crm_leads` corrigidas (3 para Perdido, 4 para Geladeira com data, 17 com
o passo "Oferta R$ 499 (17/12): mensagem A/B/C", 5 passos vencidos ou errados). **Neste repo:**
nada, só este arquivo. **Enviadas** as 17 mensagens às 14h23, registradas como `envio-2026-12-17`.
Prince marcada Ganho (permuta, R$ 899, 14/12, com contrato no Caixa). **Pendente:** não existe item de
cartão de R$ 499 em `lib/propostas.ts` (criar no primeiro "quero no cartão"). O detalhe e os
textos: `6 Diário/oferta-499-amostras-2026-12-17.md` no cofre.

## A revisão da loja online (Claude, 17/12/2026): FORA deste repo, nada no ar

Pedido do Rafael: revisar o molde e o painel da loja online (checkout, sacola, entrega). Tudo em
`~/Desktop/vitrines`; **neste repo só mudou este arquivo.** Nenhuma loja, tag ou `main` foi tocada.
O detalhe, os defeitos e o que falta: `4 Máquina/checkout-da-vitrine.md`, primeira seção.

- **No GitHub, como cópia (branch, sem tag):** `checkout-v2` da plataforma (`de23f16`,
  `2.4.0-checkout`) e do molde (`02fa5d2`). **Responsividade (17/12, fim do dia):** as 16 telas da compra e o painel dos pedidos medidos de 320 a 1920 px e com a letra grande, zero problema; a sacola no celular virou barra de total e botão; capturas em `~/Desktop/vitrines/_revisao-checkout-2026-12-17/responsividade/`. **À tarde:** a loja SÓ DE SITE (`site.pedido: "checkout"`) não leva mais ninguém ao WhatsApp para comprar, testada no navegador; os links de contato ficaram. Estavam só no PC. Agora juntadas com a main (painel
  v2.3.6, Padrão revisto).
- **Decisão do Rafael (17/12, fim do dia): um molde só, com o checkout desligado** (a de 04/11 volta a valer; a de "produtos diferentes" do mesmo dia foi revista por ele). A `checkout-v2` entra na `main` do molde e da plataforma **só depois** do teste com o vendedor de teste do Mercado Pago e da compra real de R$ 1. Até lá, não juntar.
- **No GitHub, esperando o print:** a branch `sacola-erros` do molde (`37bd150`, no worktree `_molde-padrao`, que
  saiu da `padrao-topo-portas`): os 4 erros da sacola da revisão do Codex de 14/12 (plural,
  acessório sem "Tamanho: a confirmar", o Guardar inteiro clicável, o total preso no celular).
  **Espera o Rafael ver o print** antes de ir para a main do molde.
- **Corrigido e testado:** dez defeitos graves do checkout (reembolso em dobro, documento da loja
  gravado nulo, último par preso na troca de pagamento, retirada marcada sozinha, e outros).
- **Conferido:** tsc e build 0; ponta a ponta 70 e 0; SQL no PGlite; a colagem duas vezes num
  Supabase local; compra, troca de pagamento e reembolso no navegador em modo demonstração.
- **NÃO conferido:** Pix e cartão de verdade depois das mudanças (sem as credenciais de teste do
  Mercado Pago na máquina); celular de verdade.
- **Prints para o Rafael aprovar:** `~/Desktop/vitrines/_revisao-checkout-2026-12-17/` (a sacola
  em 390 com o total preso, o Guardar, o finalizar antes e depois do CEP, a ficha na moldura nova).
- **Pendente:** o resto do painel (conferência antes de reembolsar, resultado dentro da ficha,
  manual), o teste com o vendedor de teste e a compra real de R$ 1.
- O `_molde-design` ganhou `node_modules` próprio. O Docker foi aberto e fechado por mim; o
  Supabase local parou. A configuração de teste antiga do molde está no `git stash` dele.
- Para o Codex: mudanças de tela para revisar quando quiser: a sacola no celular
  (`app/escolhas.css`, bloco "A SACOLA NO CELULAR") e o finalizar sem a retirada marcada
  (`components/Finalizar.tsx`). Nenhuma regra de design mudou.

## Leitura dos anúncios (Claude, 17/12/2026): SÓ LEITURA

O L22 parou sozinho em 16/12 no limite da conta (sobra R$ 1,51 no `spend_cap`): R$ 139,48,
5 formulários, 4 lojas novas, nenhuma respondeu ainda. Gravado no Performance > Criativos.
Nada mudado na Meta. A @palmares_outlett (16/12) está em Prévia sem mensagem
registrada. **Recarga de R$ 500 (tarde):** sobram ~R$ 440 no `spend_cap`, o L22 voltou a gastar
sozinho. **No ar** (commit `34fd89f`, Vercel Ready): `conferirArroba` pergunta à Meta antes de
tratar "lindoso.clube" como site. Detalhe: `6 Diário/leitura-anuncios-2026-12-17.md`.

## O onboarding da Prince of Sneakers (Claude, 14/12/2026)

- **No ar desde 14/12** (commits `b70b8dd`, `2499287` e `5bd29c0`, conferido por fetch: a versão nova, o balde vazio): `public/onboarding/prince-of-sneakers.html`,
  o emblema em `public/onboarding/prince/` e o slug no `LOJAS` de `pages/api/material.js`.
  Link: https://rafaelrazeira.com.br/onboarding/prince-of-sneakers
- 12 perguntas. Venda só pelo WhatsApp e todos os pares à venda (o Rafael): a primeira tela
  recebe fotos e prints dos pares (número, preço), planilha e PDF pelo WhatsApp. Motor da MOD,
  envio de imagem do checklist de entrega.
- Testado num Chrome automático com servidor local e a /api/material FALSA (nada foi ao
  balde): 1280, 390 e 360, sem erro, sem página larga, botão no mesmo lugar nas telas comuns.
- **Pendente:** mandar o link para a Prince (o Rafael).

## Pedido de revisão para o Codex (14/12/2026): o design do Padrão do molde

O Rafael pediu ao Codex uma revisão para **melhorar o design do molde**, no desenho Padrão (o
único em uso nas lojas novas desde 12/12). Ainda não há nada para revisar em diff: é leitura de
direção, como a de 12/12 que gerou o Padrão revisto.

- **O molde:** `~/Desktop/vitrines/_molde-oficial`, tag `molde-2026-12-12-v2.3.4-padrao-novaire`
  (commit `3e56bbd`). O desenho mora em `app/desenhos/padrao.css` e nos componentes de
  `components/`; as cores e letras de cada loja vêm por cima (`globals.css` e um CSS da loja).
  **Não mexer:** `cartaz.css` e `galeria.css` têm mudanças soltas de outra sessão.
- **Duas lojas reais no mesmo Padrão, para separar o que é do molde do que é da roupagem:**
  https://novaire-club.vercel.app (pedra clara, serifa, 27 peças) e
  https://midshoes.vercel.app (branco e marinho, Gabarito, 24 tênis, banners provisórios).
  O que se repete nas duas é do molde. Ver em 1440 e 390, home, `/catalogo`, uma peça,
  `/sacola` e um endereço inexistente (404).
- **O que o Rafael não gostou (14/12):** o topo (hero, `components/Campanha.tsx`) e as categorias, "muito
  pequenininho" (`components/padrao/ListaCategorias.tsx`, `padrao.css` 266 a 385). Ele quer revisão
  COMPLETA, página por página. Notei também (Claude): o "Ver a peça" em pílula de largura toda
  sob cada cartão, o vão dos benefícios com 3 itens e os botões de compartilhar da peça.
- **Como responder:** nas "Notas do Codex" deste arquivo, por prioridade, separando
  "do molde" de "da roupagem da loja", com arquivo e linha do molde e valores concretos.
  Diga também o que NÃO mexer. Quem aplica é o Claude, só depois do Rafael escolher, e a
  mudança vale só para loja nova (as lojas no ar são cópias).
- Não há servidor de pé do molde; use as duas lojas no ar.
- **Primeira rodada de prints montada (Claude, 14/12):** os topos A, B e C com as portas A, numa
  cópia da Mid Shoes em `~/Desktop/vitrines/_ensaio-padrao` (rotas `/ensaio/a`, `/b`, `/c`;
  `components/ensaio/Topo.tsx`, `app/ensaio.css`), servidor na porta 3420. Folha para o Rafael
  escolher: https://claude.ai/artifact/Umv5oCFQm2Xnc5mQ7ruPZg. **Nada no molde nem na loja.**
- **O Rafael escolheu o topo A (14/12).** Segunda rodada: as portas A, B e C com o topo A
  (rotas `/ensaio/cat-a`, `/cat-b`, `/cat-c`). Folha: https://claude.ai/artifact/Pp6NimCG4aqrhxetxidJF9.
  Medido: a primeira fileira desce de 1.227/1.098 (hoje) para 1.593/1.264 (A), 1.522/1.192 (B) e
  1.738/1.409 (C).
- **O Rafael escolheu as portas A (14/12). NO GITHUB (o Rafael: "sim!"):** molde `74acbfa` na `main` de
  `Bigajax/molde-vitrine`, tag `molde-2026-12-14-v2.3.6-padrao-topo-portas` (o topo e as portas em `520342f`,
  a troca para o pacote `#v2.3.6` com `bannerLegenda: site.desenho === "padrao"` no `loja.config` em `74acbfa`).
  Pacote `a26f683` na `main` de `Bigajax/vitrine-plataforma`, tag **v2.3.6** (a `main` levou junto a v2.3.5).
  Conferido com o pacote tirado da tag: tsc 0, eslint 0, build 0; a ficha do banner aberta no painel local.
  Não testado: salvar banner com a opção ligada (painel local sem banco). Nenhuma loja no ar muda: cada
  uma segue presa à versão que instalou. **Atenção:** o `_molde-oficial` (branch `desenhos`, ainda em
  `3e56bbd`, com mudanças soltas de outra sessão) ficou atrás da `main`; o `node_modules` dele, que o
  `_molde-padrao` usa por junção, segue na v2.3.4. Vitrine nova do Padrão sai do molde com `npm install` próprio.
  **Pendente:** o resto da revisão do Codex (cartão, catálogo, peça, sacola).

## A amostra da Mid Shoes (Claude, 14/12/2026): no ar em midshoes.vercel.app

Pedido do Rafael: "vamos fazer a vitrine da @midshoescg". Padrão v2.3.4, sem painel nem checkout,
24 tênis, réplica sem promessa de original. **No ar** (repositório `Bigajax/midshoes`, o push
publica), ficha da oficina em `pronta` e o card passado para **Prévia**. Nenhuma mensagem
enviada à loja. Tudo em `3 Clientes/vitrine-midshoes.md`.
- **Só na máquina, sem commit, neste repo:** `catalogo-midshoescg/` e `catalogo-midshoescg.json`
  na raiz (saída do `catalogo-a-mao`).
- Pendente: Performance não ligado, arte definitiva dos banners, logo original.

## O garimpo de atacado e distribuidoras (Claude, 14/12/2026): 23 na Lista do CRM

Pedido do Rafael: "pesquisa de clientes atacadistas e distribuidoras para oferta e ter lead neste
segmento". Segmento NOVO, sem nenhum histórico no CRM. Quatro buscas em 16 cidades (atacado de
roupas, de calçados, distribuidora de cosméticos e de acessórios para celular) e 19 polos (jeans
em Toritama e Cianorte, semijoias em Limeira, calçados em Franca, lingerie em Juruaia...): 2.793
do Maps (157 pedidos à Places), 41 depois da peneira, 37 conferidos pela bio, **23 gravados** (13
quentes, 10 mornos), todos no nicho `atacado e distribuidoras`, com o que vendem nas anotações.
**Nenhuma mensagem enviada.**
- **O achado:** atacado já tem site bem mais que loja. Dos que eram atacado de verdade, 661
  tinham site próprio; na bio, mais 6 tinham loja ou catálogo (Vesti, smartpdv, domínio).
- O nicho novo aparece sozinho na tela, em "Outros negócios".
- **A abertura do atacado, NO AR (commit 5beb034):** o Rafael aprovou a opção 2 de três e pediu
  "loja online" no lugar de "catálogo online". Dois templates no banco ("Atacado: o que eu faço,
  com saída" e "Atacado: depois do sim, a amostra") e no fim do `supabase/crm.sql`; a escada
  escolhe pelo segmento (`ehAtacado`, `TITULO_ATACADO` em `lib/crm/regras.ts`) e o `ModalMensagem`
  esconde os dois de quem não é atacado. Testes 11 de 11, `tsc` 0, build 0, deploy conferido.
  **Não conferido na tela:** em 14/12 o teto de 10 do dia já estava batido e o botão "Enviar
  primeira mensagem" estava desligado; ver no dia seguinte qual texto o modal sugere.
- Para o Codex: copy nova nos dois templates; a regra "loja online" vale também para atacado
  (`2 Regras da casa/loja-online-nao-site.md`).
- Arquivos e scripts: `tmp/garimpo-atacado-2026-12-14*` (fora do git).

## Em aberto com o Rafael (14/12/2026): unificar Hoje, Prospecção e Funil numa área só

Depois de ver as abas no ar, ele perguntou: "faz sentido unificar a página? tem prospecção + vendas
+ funil... parece que todos estão fazendo parte de coisas diferentes". Ainda é conversa: nada
desenhado nem alterado. A sugestão dada foi uma área "Vendas" com o caminho do contato no alto
(Chamar, Aguardar, Responder, Fechar) e o Funil como mapa. **Não mexer sem ele escolher pelo print.**

## A aba "Já chamei" e o Hoje sem a prospecção (Claude, 14/12/2026): NO AR (commit afec7a2)

**Aprovado pelo print ("gostei pode comitar e push"), publicado e conferido logado em produção:**
a aba "Já chamei" abre com os 7 do dia no alto, e o Hoje está sem o grupo, com a linha "Garimpo
para chamar, na Prospecção" no pé da fila. O ajuste dos segmentos (commit d112a4d) também está no
ar. Os itens "Sem commit" e "NÃO conferido: a tela logada" abaixo ficaram para trás.

O Rafael, no primeiro dia de uso da Prospecção: "temos 3 telas, Vendas, Prospecção e Funil, que
estão falando a mesma coisa" e "mandei mensagem para um e agora não sei para onde ele foi". Os
sete que ele chamou tinham ido para Contatado no Funil e não apareciam em mais lugar nenhum (o
Hoje não tem grupo para garimpo em silêncio; outros 37 estavam assim, com o retorno vencido).
Ele pediu três das quatro sugestões. **Sem commit: espera ele ver os prints.**
- Prints: https://claude.ai/artifact/LouL2k3XoJwQNxxpYCw4hu
- **1. Aba "Já chamei" na Prospecção** (`lib/crm/prospeccao.ts`, `components/crm/Prospeccao.tsx`,
  `prospeccao.module.css`): garimpo em Contatado ou Follow-up com a última palavra do Rafael; quem
  foi chamado há pouco no alto, depois "Hora de voltar". "Enviar retorno" abre o `ModalMensagem`;
  "Respondeu" grava a entrada de sempre (`RESUMO_RESPONDEU`).
- **2. O grupo "Prospecção do dia" saiu do Hoje** (`lib/crm/atendimento.ts`,
  `components/crm/CentralAtendimento.tsx`): sem o seletor de segmento; no pé da fila, a linha
  "Garimpo para chamar, na Prospecção", com a conta. `filaDaVez` perdeu o terceiro parâmetro e
  devolve `prospeccaoParaChamar` no lugar de `prospeccao`.
- **3. Garimpo que responde sobe para "Responder agora":** já era assim; ganhou teste.
- `painelHoje` e `leadsDaProspeccao` aceitam uma conexão opcional, só para a conferência.
- **Conferido:** `teste-prospeccao.cjs` 10 de 10; `teste-atendimento.cjs` 25 de 26 (o que falha é o
  de sempre); `tsc` 0; `next build` saída 0; as duas telas em páginas provisórias sem login
  (apagadas), em 1440, 390 e tema escuro, sem erro de página e sem nada cortado.
- **NÃO conferido:** a tela logada, o "Enviar retorno" e o "Respondeu", que gravam em contato de
  verdade.
- **Ficou de fora, a pedido:** a sugestão 4 (encolher a coluna Lista do Funil).

## O garimpo de esporte, moda masculina e street (Claude, 14/12/2026): 64 lojas na Lista do CRM

Pedido do Rafael depois de ver que 9 dos 10 fechamentos vieram de street, tênis e esporte: "faça
uma pesquisa deste segmento para prospecção ativa". Quatro buscas (camisas de time, artigos
esportivos, moda masculina multimarcas, surf shop) em 31 cidades: 3.621 do Maps (231 pedidos à
Places), 158 sem site com celular, 10+ avaliações e @ no Maps, 118 conferidos pela bio, **64
gravados** (28 quentes, 36 mornos): 39 moda masculina, 12 artigos esportivos, 9 streetwear, 2
camisas de futebol, 2 surfwear. **Nenhuma mensagem enviada.**
- **Só na máquina, sem commit:** `lib/crm/prospeccao.ts` ganhou o segmento "Esporte e futebol" em
  Lojas (artigos esportivos e camisas de futebol) e "surfwear" e "skate shop" dentro de
  Streetwear; `scripts/teste-prospeccao.cjs` cobre os dois. Testes 9 de 9 e `tsc` 0; o build não
  rodou de novo. Até publicar, esporte e futebol aparecem na tela em "Outros negócios".
- Arquivos e scripts: `tmp/garimpo-esporte-street-2026-12-14*` (fora do git). 29 dos 118 deram
  erro 110 (conta pessoal ou @ errado) e ficaram de fora sem veredito.

## O garimpo de semijoias (Claude, 14/12/2026): 32 lojas na Lista do CRM

Pedido do Rafael: "faça outro garimpo você mesmo com potenciais clientes". Semijoias, porque foi o
nicho que mais respondeu (4 de 7) e só tinha 7 contatos prontos. 28 cidades fora de Maringá (PR,
interior de SP, SC, GO, MS, MT, MG): 1.097 do Maps, 222 sem site com celular e 10+ avaliações, 71
com o @ no próprio Maps, 52 conferidos pela bio, **32 gravados** (22 quentes, 10 mornos), todos com
WhatsApp, Instagram e gancho. **Nenhuma mensagem enviada.** Sem abertura nem mensagem no dossiê: o
texto sai dos templates.
- Arquivos e os quatro scripts: `tmp/garimpo-semijoias-2026-12-14*` (fora do git). Sobraram 151
  sem @ no Maps e 3 com erro 110, não importados.
- Detalhe e o que a peneira tirou: `1 Processos/achar-o-lead.md`, no cofre.

## A tela da Prospecção (Claude, 14/12/2026): NO AR (commit 8aaadde)

O Rafael disse que no CRM estava difícil entender as categorias e entrar em contato com o
garimpo. Escolheu por print a opção A (tela própria) e a cor 1 (o branco do CRM, sem dobra
preta). Saiu `/crm/prospeccao`, no menu de Vendas depois do Hoje. **No ar desde 14/12, com o
deploy conferido e a tela aberta logada em produção: o menu cabe com a rota nova, e no mesmo dia o
placar já marcava 5 de 10 enviadas, ou seja, o envio pela tela funcionou na mão do Rafael.**
As linhas "NÃO conferido" abaixo valem só para o "Registrar contato" e os três descartes.
- Prints da tela montada, com dados reais: https://claude.ai/artifact/LouL2k3XoJwQNxxpYCw4hu
- As três opções e as três cores: https://claude.ai/artifact/Nv3SGHhwdNcx2jcztyrz67
- **Arquivos novos:** `lib/crm/prospeccao.ts` (as regras, puras), `components/crm/Prospeccao.tsx`,
  `components/crm/prospeccao.module.css`, `app/(pt)/crm/(painel)/prospeccao/page.tsx`,
  `app/(pt)/crm/acoes-prospeccao.ts` (os descartes, com Desfazer), `scripts/teste-prospeccao.cjs`.
- **Arquivos mexidos:** `lib/crm/dados.ts` (`leadsDaProspeccao`, com o gancho do dossiê) e
  `lib/crm/areas.ts` (a rota no menu, ícone "buscar").
- **O que a tela faz:** só entra na vez quem tem WhatsApp ou Instagram (237; os 74 sem canal vão
  para "Falta achar o contato"); segmentos repetidos juntados e separados em Lojas e Outros
  negócios; Streetwear abre por padrão; o quente primeiro; teto de 10 por dia, o mesmo do Hoje.
- **Conferido:** `teste-prospeccao.cjs` 9 de 9; `tsc` 0; `next build` saída 0; a tela numa página
  provisória sem login (apagada), com a função de leitura de verdade e a chave de serviço, em
  1440, 390, tema escuro, a lista sem canal e o modal de mensagem aberto, sem erro de página.
- **NÃO conferido:** a tela logada, o menu com a rota nova (Vendas passou de 5 para 6 telas, e o
  menu já estava no limite de altura), o envio, o "Registrar contato" e os três descartes, que
  gravam em contato de verdade. O lint não rodou: o repo não tem `eslint.config`.
- **Não mudou:** o grupo "Prospecção do dia" do Hoje segue lá, com "roupas femininas" de padrão.
  Tirar de lá é decisão do Rafael depois de usar a tela nova.
- Para o Codex: nenhuma regra de design nova; a tela usa os tokens do CRM de 11/12. Copy nova só
  nos rótulos da tela.

## Folha do lote 21, com o celular na mão (Claude, 14/12/2026): SÓ ROTEIRO

O Rafael mandou o vídeo da Isabelle Segura sobre UGC de tecnologia e disse que quer ele mesmo
gravar nesse formato. Saiu `docs/lotes/lote-21-para-gravar.md`: três começos e sete falas, na
ordem problema, ele mexendo no celular, a tela, o que muda, a chamada. O começo A repete o do
lote 20 para comparar o jeito de gravar. **Só na máquina, sem commit. Nada gravado, montado nem
subido; a conta segue pausada.**
- **Falta:** o Rafael aprovar as falas, escolher a loja que aparece na tela (com o OK do dono) e
  gravar. O lote 20 também segue sem gravação.
- Para o Codex: copy nova só nessa folha (os começos B e C e as falas 1 a 4); nenhuma regra mudou.

## Leitura dos anúncios (Claude, 14/12/2026, 8h10): SÓ LEITURA

Primeiro dia do conjunto `quiz-concluido` (13/12, das 13h34 em diante): a entrega voltou
(R$ 27,60 em dez horas, 14 LPV). Na Mixpanel, 28 visitas dele, 6 começaram o quiz, 1 terminou
(`@lucas_rs4`, ainda não fatura, réplica: geladeira, sem amostra). **Nenhuma das 5 respostas de
faturamento chegou a R$ 5 mil; 4 de 5 vendem réplica.** Sobram R$ 140,73 até o limite da conta.
Nada mudado na Meta nem no código. Gravado no Performance > Criativos (`ler-meta --gravar`).
Detalhe: `6 Diário/leitura-anuncios-2026-12-14.md`.
- **PAUSADO em 14/12, 8h18, a pedido do Rafael ("pode parar tudo"):** o conjunto
  `previa-gratis · L19 · quiz-concluido · br` (120252636458790201), pela Windsor; conferido pela
  API (PAUSED). A conta Eco não tem mais nenhum conjunto ativo; a campanha segue "ativa", vazia.
  Nada apagado. Não religar sem ele decidir a estrutura do negócio.
- **Publica Loja, também pausada (14/12, manhã):** a campanha `[PUBLICALOJA] lançamento · cadastro`
  (23861294814370797, conta 1408440025694038), com os três conjuntos, pela Windsor. Gastou
  R$ 91,44 em 13/12. **Não conferido por fora:** o token do `.env.local` não lê essa conta; só
  há a resposta da Windsor. Conferir pelo gasto de 15/12 ou no Gerenciador.
- **Falta:** o Rafael conferir o saldo; o
  `scripts/mixpanel-funil.mjs` não conhece os eventos do quiz (mostra "0 formulário" mesmo com
  quiz terminado).

## A fila do primeiro dia de vendas (Claude, 13/12/2026, 20h20): SÓ LEITURA E RASCUNHO

Fase 2 do diagnóstico abaixo. Nada enviado, cobrado, lançado nem alterado no código, no banco ou
no CRM. Rascunhos e fila para o Rafael executar na segunda, 14/12:
- Página: https://claude.ai/artifact/U7QmWKax22GKFLRPAVeN5W
- Planilha: `~/Desktop/Estúdio/comercial/diagnostico-2026-12/teste-30-dias-operacional.xlsx` (o
  original segue intacto). Nota: `6 Diário/fila-do-primeiro-dia-2026-12-14.md`.
- **Corrige o diagnóstico:** a Iconic não aceitou os R$ 991 (adiou em 05/11); Xavier's e Fardo
  já pagaram por fora do Caixa; a JK deve R$ 399 e a vitrine dela está travada desde 30/09; o
  pedido de ajuda da Publica Loja já tinha seis mensagens do Rafael sem resposta.
- **Esperam o Rafael:** duas mensagens de 13/12 do botão da amostra, de números sem card; uma
  conversa não lida desde 09/11; um Pix de R$ 199 de 20/10 sem dono no Caixa; e três decisões
  (entrada sempre R$ 199, lote 1 com 10 ou 15, JK).

## O diagnóstico comercial de 30 dias (Claude, 13/12/2026, noite): SÓ LEITURA

O Rafael pediu a decisão do que vender de 14/12 a 12/01. **Nada mudou no código, no banco, na
Meta, no CRM nem no WhatsApp:** foi leitura (banco por SELECT, Windsor, Chrome) e três pesquisas
externas. O que saiu:
- Relatório: https://claude.ai/artifact/JrXggVBZFcvohqGCBT8CKG
- Planilha: `~/Desktop/Estúdio/comercial/diagnostico-2026-12/teste-30-dias.xlsx` (conferida no
  Excel: 860 fórmulas, nenhum erro). Nota no cofre: `6 Diário/diagnostico-comercial-2026-12-13.md`.
- **A proposta, que espera o Rafael:** o site de escritório para os 70 inscritos da raspadinha
  de 17/11 como oferta principal (68 nunca foram chamados), a retomada de 25 vitrines abertas
  como segundo teste, e a loja online parada até o checkout vender numa loja.
- **Achados que pedem ação dele:** 14 conversas com áudio não lido; em 11/12 um lead ouviu
  entrada de 10% no lugar dos R$ 199; 4 cards com prévia enviada ainda em Contatado; o Caixa
  mostra R$ 1.400 de saldos antigos em aberto (Xavier's, JK, Fardo); a Publica Loja gasta perto
  de R$ 75 por dia e a loja de 71 peças pediu ajuda em 12/12.
- **Para a página (não mexi):** nenhuma página nem o Instagram leva à `/arquitetos`, e o topo
  dela mostra "Voltar à raspadinha" para qualquer visitante (`components/arquiteto/TopoArquiteto.tsx`,
  linha 14).
- Para o Codex: não há mudança de design nem de copy no repositório. As mensagens propostas
  estão só no relatório.

## A amostra LIVRE da Artivist (Claude, 13/12/2026): MONTADA na máquina, NÃO publicada

Teste pedido pelo Rafael: uma amostra com a home desenhada do zero, sem partir de nenhum dos quatro
desenhos do molde, para comparar com as amostras do molde. Loja: @artivistinfinitewear (marca própria
de streetwear, 25 mil seguidores). Sem checkout e sem painel. O Rafael viu o rascunho por print e
disse "Sim gostei bastante"; só então a loja foi montada.
- **Fora deste repo:** `~/Desktop/vitrines/artivist`, da tag `molde-2026-12-12-v2.3.4-padrao-novaire`.
  O motor é o do molde; a home é `components/artivist/Home.tsx` + `data/artivist-home.ts` +
  `app/av-marca.css`. 23 peças (as 8 esgotadas em tudo ficaram fora), do Shopify dela.
- **Conferido:** tsc 0; eslint 0 erros; build saída 0; na versão de produção, 11 rotas em seis
  larguras e três tamanhos de letra (198 medidas, nenhuma página larga); `/painel` 404; o caminho
  do pedido no celular sem erro de página.
- **NÃO conferido:** a conferência um para um não foi rodada (a home livre está fora do registro do
  painel, não zeraria por desenho); celular de verdade; nada no ar.
- **Prints da loja montada:** https://claude.ai/artifact/FnBMT6gPNZd9ULaoqC8YAy
- **Falta, e depende do Rafael:** publicar (repositório, Vercel, `DOMINIO`, `previa_url`), e
  confirmar com a marca se frete grátis, prazo e devolução valem no pedido pelo WhatsApp.
- A loja JÁ TEM loja online com checkout (Shopify). A conversa de venda muda.
- Para o Codex, se for revisar: é um TESTE fora da régua do molde de propósito. A nota é
  `3 Clientes/vitrine-artivist.md`; a exceção está escrita no passo 5 do `fazer-uma-vitrine`.
- Neste repo só mudou o banco (a ficha `b5465745…`, sem card no CRM) e este arquivo. A pasta
  `catalogo-artivistinfinitewear/` é a exportação da colheita (ignorada pelo git).
- O dev da loja ficou de pé em `http://127.0.0.1:3391` para o Rafael abrir.

## O plano do lead qualificado (Claude, 13/12/2026, tarde)

O Rafael disse que a Prime Outlet não é qualificada e mandou o funil do Grupo Arcus (nota
`6 Diário/referencia-formulario-arcus-2026-12-13.md`). Decidido por ele: **quiz na entrada** da
/vitrine-digital (canal, faturamento, peças, @, preço, WhatsApp); réplica recebe prévia se
passar; corte em R$ 5 mil por mês e "Cabe". Plano com o quiz clicável, o roteiro e a semana:
https://claude.ai/artifact/QDCgBLBu8VzL3xKoug2F33. Roteiro: `docs/lotes/lote-20-para-gravar.md`.
**O quiz NO AR desde 13/12 (commits c26d5bc e 267722c)**, aprovado pelo Rafael pelos prints:
https://claude.ai/artifact/SMjaeTPmWkjwh3ntLuqoBG

> [!warning] Para a sessão da home nova (`app/(pt)/estudio`, sem commit)
> A remoção do `public/estudio/index.html` estava preparada (staged) e entrou no commit do quiz
> sem querer. A home ficou em 404 por uns 2 minutos, até o 267722c devolver o arquivo ao git. Na
> máquina ele continua apagado (` D`). Quando for publicar a home nova, a remoção vai **no mesmo
> commit** da `app/(pt)/estudio`, de `components/estudio` e do `next.config.ts`. Sem os três
> juntos, a rewrite `/estudio -> /estudio/index.html` dá 404.
- `components/vitrine/quiz-entrada.tsx` (novo): as quatro perguntas e a barra.
- `components/vitrine/sections.tsx` (HeroForm): no pt, os passos antes do @ + WhatsApp; a pergunta
  do preço de 09/12 virou o 4º passo; foco inicial no passo (`data-foco-inicial`).
- `pages/api/lead.js`: qualificado = faturamento 5a10/10a25/25mais E "cabe". Morno ("em_30_dias"
  com faturamento) na geladeira em 30 dias; o resto na geladeira em 60. Resumo do quiz no `vende`;
  nota de menos de 500 seguidores. Sem as respostas (página em cache), vale a regra de 09/12.
- `components/vitrine/lead-flow.ts`, `tracking.ts`, `components/lead.ts`, `pages/api/meta-capi.js`:
  evento novo `QuizConcluido` (Meta, pixel + CAPI, e Mixpanel "Terminou o quiz") para todo quiz
  terminado; "Respondeu o quiz" por resposta; "Lead morno".
- CSS no fim do `vitrine.module.css` (bloco "O QUIZ DA ENTRADA").
- Conferido: tsc 0; build saída 0 (pasta própria, desfeito o que gravou no tsconfig/next-env); a
  rota com rede falsa em 7 casos; o caminho no Chrome em 390 e 1440 com o envio interceptado.
  **Não conferido:** iPhone de verdade, envio real (gravaria no CRM de produção), pixel no navegador.
- **Na Meta (13/12, tarde, com o ok do Rafael):** a Meta não deixa trocar o evento de conjunto
  publicado (erro 3260011). Criado o conjunto `previa-gratis · L19 · quiz-concluido · br`
  (120252636458790201), otimizando o evento `QuizConcluido` do pixel, com o mesmo público,
  R$ 50/dia e os 3 criativos que estavam ativos (PERF, MODA, V2, mesmas UTMs). O conjunto antigo
  (120252571358890201, Contact) ficou PAUSADO, não apagado. Conversão personalizada não foi criada:
  a Windsor não tem essa ação, e o evento direto no conjunto dispensa.
- **Falta:** o Rafael conferir o saldo pré-pago da Eco; ler o L19 novo depois de 3 dias pelo
  qualificado no CRM, não pelo custo do QuizConcluido.

## Leitura dos anúncios (Claude, 13/12/2026, 9h50)

O L19 parou de gastar depois das 10h de 12/12: R$ 21,41 no dia 12 (R$ 5,46 depois das 10h) e
R$ 1,06 no dia 13 até as 9h50, com verba de R$ 50. MODA e PERF quase sem verba. Conjunto ativo e
posicionamento certo; causa não confirmada pela API. Sobram ~R$ 174 até o limite da conta
pré-paga (conferir o saldo no Gerenciador). Nada mudado na Meta. Detalhe:
`6 Diário/leitura-anuncios-2026-12-13.md`. Gravado no Performance > Criativos (`ler-meta --gravar`).

## Vestuário e perfumaria na Meta (Claude, 12/12/2026): LIGADOS

**Atualização, 12/12 às 17h50:** conferidos direto na Meta (token de leitura). O Rafael ligou os
dois pelo Gerenciador às 17h47. MODA ativo e aprovado; PERF em análise. Texto, título, link com a
UTM, as duas mídias e as regras de posicionamento estão como enviados. Conjunto ativo com V2, V3,
MODA e PERF; o V3 não gastou nada no dia (o V2 levou R$ 19,09).
**18h05:** PERF aprovado e ativo. **V3 pausado** pela Windsor, com o ok do Rafael: sem verba e com o
mesmo texto do MODA. Ficam V2 (o único "Cabe") contra MODA e PERF. Na leitura de 14 ou 15/12:
gasto de cada um (se MODA e PERF não receberem verba, o teste não diz nada), "Cabe" por
`utm_content` e o breakdown por posicionamento (feed do Instagram com 1,15% de clique e Stories
com 0,64% em 12/12, amostra pequena).

O Rafael pediu para subir os dois vídeos novos (`moda-v4` e `perfumaria-v4-PR-Grife`, ver a
seção de 12/12 sobre os criativos térmicos, mais abaixo). Criados pela Windsor no conjunto do L19
(120252571358890201), do mesmo jeito do V3, **pausados**:
- `L19-VD-MODA` (120252625211870201), `utm_content=l19-vd-moda`, texto do V1.
- `L19-VD-PERF` (120252625213380201), `utm_content=l19-vd-perf`, o texto do V1 com "do perfume" e
  "a fragrância, o volume".
- Os dois com o título "Seu Instagram já vende. Falta a loja online.", botão Saiba mais, a 4:5 nos
  feeds e a 9:16 em Reels e Stories do Instagram. As 4:5 e as capas foram feitas agora e estão na
  pasta da campanha; os vídeos do link temporário do Supabase foram apagados, as capas ficaram.
- **Falta:** ligar (o conjunto tem R$ 50 por dia e já roda V2 e V3). A Windsor não lista anúncio
  sem entrega: conferir os dois no Gerenciador ou depois do primeiro gasto.

## A amostra da Novaire (Claude, 12/12/2026): NO AR

Fora deste repo: `~/Desktop/vitrines/novaire-club`. É a **primeira loja feita no Padrão revisto**
(tag `molde-2026-12-12-v2.3.4-padrao`). O Rafael pediu Padrão, sem painel, "profissionalismo,
contemporaneidade e estilo". Sem checkout (não foi pedido; assumi pedido no WhatsApp).
- 27 peças do site atual da loja (novaireclub.base44.app), em Vestuário, Calçados, Feminino e
  Acessórios. Pedra clara, marinho, Noto Serif Display nos títulos e Hanken Grotesk no resto.
- Conferido: tsc 0; eslint 0 erros; build saída 0; 9 páginas sem página larga nas seis larguras
  e com a letra grande; `/painel` 404; caminho do pedido no celular sem erro de página.
- **A conferência um para um não zerou: 13 divergências, nenhuma de texto da loja.** 6 campos do
  pacote que dependem de oferta ou destaque, 6 textos de estrutura que a base do Padrão revisto
  não conhece (o exemplo do molde só tem calçado) e a versão do pacote. Pendência do MOLDE.
- Prints: https://claude.ai/artifact/8ppxYmEfhRngDmKW5CkrrD.
- **No ar:** https://novaire-club.vercel.app (repo `Bigajax/novaire-club`, GitHub ligado: o push
  publica). O Rafael disse "sim" mesmo com o um para um sem zerar. Ficha `e09b2648…` com
  `previa_url` e `pronta`; não há card no CRM (`lead_id` vazio). Neste repo só mudou o banco e este arquivo.
- O Padrão revisto mostrou defeitos que só loja real mostra (boné pedindo tamanho, "o seu
  numeração", o "toque e vire" em cima das bolinhas de cor, o azulejo do catálogo cortando a arte).
  Consertados na pasta da loja, **não no molde**. A lista está na nota do cofre.
- Para o Codex, se for revisar: os prints estão no artefato citado na nota
  `3 Clientes/vitrine-novaire-club.md`; os banners são provisórios, montados por script.
- Atenção: as fotos de produto da loja são imagens geradas do site dela, e os preços estão bem
  abaixo do varejo dessas marcas. A vitrine não diz "original" nem "autorizada".
- **Os consertos estão na `main` do molde** (commit `3e56bbd`, tag
  `molde-2026-12-12-v2.3.4-padrao-novaire`, com o "sim" do Rafael); a `_molde-oficial` foi avançada
  para ele, com as mudanças soltas de lá intactas. Loja nova sai desta tag. Acessório sem
  pergunta de tamanho, o artigo certo nas frases de tamanho, o "toque e vire" à esquerda e a
  conferência um para um sem cobrar o que depende de oferta, destaque ou roupa. Conferido: tsc 0,
  build do Padrão e da Galeria 0, ponta a ponta 0 problemas, um para um do molde 0 e 0, e da
  Novaire de 13 para 1.

## O Padrão revisto do molde (Claude, 12/12/2026): NA MAIN DO MOLDE, com tag

Fora deste repo. O Rafael pediu para melhorar o desenho Padrão vendo referências; o Codex
revisou a proposta (nota de 12/12, no fim) e o Rafael mandou fazer. Feito seguindo o veredito
do Codex, num worktree (`~/Desktop/vitrines/_molde-padrao`, branch `padrao-novo`). **Na `main`
do `Bigajax/molde-vitrine` desde 12/12** (o Rafael: "pode comitar e pushar na main"): commit
`bbfc7a9`, tag `molde-2026-12-12-v2.3.4-padrao`. A pasta `_molde-oficial` foi avançada para ele;
as mudanças soltas de `cartaz.css` e `galeria.css` que já estavam lá seguem intactas. **As lojas
no ar não mudam:** são cópias, e só loja nova copiada desta tag nasce no Padrão revisto.
- Entrou: o cartão sem rótulo e sem fio, com os números numa linha (o "Ver a peça" ficou); a foto
  de cena enchendo o quadro e a de fundo liso pousando no cinza; "Qual é o seu número?" abaixo do
  topo; as categorias em lista; só as fileiras que o painel tem; a página da peça com o botão
  depois do número e a mensagem recolhida; a loja no pé no lugar da faixa de garantias; e o
  `scripts/arrumar-fotos.mjs` (apara barra, marca fundo liso, guarda o original).
- Conferido: tsc 0; eslint 0 erros; build exit 0 nos quatro desenhos; oito páginas sem página
  larga nas seis larguras e com a fonte grande; um para um 0 e 0 com a base refeita; ponta a
  ponta 70 passos e 0 problemas.
- Não feito: nada no pacote do painel (controle por foto, foto da fachada, título da faixa do
  número); os benefícios seguem abaixo do topo, porque movê-los deixa errada a ajuda do painel.
- O worktree ficou limpo, sem os dados de teste, e o servidor de conferência foi encerrado.
- Prints de antes e depois: https://claude.ai/artifact/66JwghRzxqZNWY8fNP913q. A proposta:
  https://claude.ai/artifact/ULyjHPSMcLm8hcmkryyThz. No cofre: "O Padrão revisto" em
  `tres-desenhos-do-molde`.
- Falta: ver em celular de verdade e numa loja de roupa; a primeira loja real feita desta tag é
  o teste de verdade. E a frente do painel (pacote `@vitrine/plataforma`), ainda não começada.

## A amostra da Prime Outlet (Claude, 12/12/2026): NO AR

https://prime-outletsp.vercel.app (repo `Bigajax/prime-outletsp`, GitHub ligado à Vercel).
Padrão, sem painel nem checkout, 17 peças. Build exit 0; título, og:url e rotas conferidos no ar.
Neste repo só mudou o banco: o @ do card `b24aca40…` corrigido, a ficha `edcea035…` com
`previa_url` e `pronta`, e o card em `previa`. Falta mandar a prévia ao lead. Nota:
`3 Clientes/vitrine-prime-outlet.md`.

## A marca nova nas abas e nos textos miúdos (Claude, 11/12/2026, tarde): NO AR

**No ar desde 11/12** (commit `c5f28ae`, push na `main`, conferido em produção por curl). Pedido do Rafael com o print das abas: o ícone, os títulos e os
nomes antigos no código. Resultado: https://claude.ai/artifact/6dM8Q96NPpjQdrjFmfc8nG
- `public/assets/favicon.png`, `favicon-48.png` e `apple-touch-icon.png` agora são o "r." rosa
  (do `icone-preto.svg` da pasta da marca). Imagem de compartilhamento nova `og-razeira.png`.
- Títulos: molde `%s · Razeira Studio` (pt e en), o CRM `%s · CRM`, e reescritos /estudio,
  /vitrine-digital (sem "site"), /en/vitrine-digital, /casos, /e-commerce, /landing-page e /en.
- "Rafael Razeira Estúdio" virou "Razeira Studio" em ~33 arquivos (rodapés, letreiros, aria,
  dados estruturados, prompts do CRM). A /amostra ganhou o `LogoRazeira` no topo.
- **De fora de propósito:** `lib/propostas.ts` e as propostas/cartilhas enviadas, termos,
  privacidade, contrato e o e-mail.
- **Rodada 2 (mesmo dia):** o RR verde em imagem (`rr-monograma`/`rr-nome.webp`) saiu do topo e
  do rodapé da /arquitetos, /vitrine/iphone, /turbinar e /loja-online-v2, do bilhete da raspadinha,
  da raspadinha antiga e da projeção do sorteio no CRM: todos com `LogoRazeira` e classes novas
  (`logoNova`, `logoRodape`, `logoTopo`, `marcaBilheteNova`) no CSS de cada um. Build exit 0;
  conferido em 1280 e 390. **Não visto:** a projeção do sorteio (precisa de login) e a raspadinha
  antiga.
tsc exit 0; build exit 0 (o primeiro caiu por falta do `pages-manifest.json` na pasta, sem erro
de código). Títulos lidos no navegador em 17 rotas.

## O CRM no desenho da /vitrine-digital (Claude, 11/12/2026)

**No ar desde 11/12** (commit `8f8b0c8`, push na `main`; o login de produção já serve a logo nova,
conferido por curl). O commit levou só os arquivos do CRM; as outras mudanças da máquina (a home,
o Performance › Criativos, as páginas do site que outra sessão está mexendo) ficaram de fora.

**Só na máquina, sem commit.** O Rafael pediu "o desenho inteiro" da /vitrine-digital no CRM.
Começou pelo Hoje, depois a barra, e por fim "em todas as páginas, até no carregamento".
- **Todas as telas** (`app/(pt)/crm/crm.module.css`, blocos do fim, a partir de "A BARRA PRETA"):
  barra lateral e barra de estado pretas `#0b0b0c`, o "r." com o ponto rosa fechado e a
  razeira.studio por extenso aberto (`components/crm/Trilho.tsx`), e a troca nos TOKENS: chão
  branco, cartão `#f3f3f1`, fio `#e4e4e1`, acento em tinta `#14181a`, Schibsted em tudo
  (`--font-noite` no `layout.tsx`, sem preload), títulos em 400 e -0,04em.
- **Sem algarismo tabular** em todo o painel, com !important: na Schibsted o `tnum` abria
  "R$ 4 , 5 mil". A mono do painel também virou Schibsted. A arte dos posts fica de fora.
- **Na origem:** o "Responder" do Funil (`pipeline.module.css`) e o botão do resumo do Plano
  (`components/plano/resumo.module.css`) saíram do verde para a tinta.
- **Hoje:** dobra preta com título e placar e cartão da vez preto (`atendimento.module.css`,
  `CentralAtendimento.tsx`). As outras telas NÃO têm dobra preta própria, só os tokens.
- **Login:** lado do mapa em `#0b0b0c` e a razeira.studio em arquivo no lugar do nome digitado.
- **Carregamento:** `components/crm/Carregando.tsx` com `simbolo-escuro.svg` no lugar do RR.
- **Defeito do print do Rafael:** o começo do "razeira" vazava ao lado do "r." com o menu
  fechado; agora o nome só aparece com o menu aberto.
- **Rodada do mapa (mesmo dia):** a paleta do Ctrl K saiu do vidro verde (branca, ícone em tinta,
  escolhido em `#f3f3f1`); a ficha do lead aberta como página ganhou o topo em cartão (a sangria
  da janela escapava da coluna); o RR e o nome "Rafael Razeira" saíram do `Trilho.tsx` e o rótulo
  virou "razeira.studio, visão geral". O anel de foco verde fica: é o da /vitrine-digital.
- **Rodada da revisão do Codex (mesmo dia, aprovada pelo Rafael):** campos brancos dentro do
  `.blocoPasso`; os quatro seletores `#e6ede9` (Plano, Suporte, AI Studio) em `#f3f3f1`; ajuda da
  paleta em `#5b6063`; carregamento com o "r." claro no escuro (`Carregando.tsx`); a arte dos posts
  protegida por `data-arte` na raiz do `SlidePost.tsx`; fora o `font-feature-settings !important`.
  Hoje no celular: dobra mais curta, "Visão geral" só no computador, placar fechado com os dois
  números e "Ver placar completo" (medido em 390: dobra até 291px, primeiro contato em 359px; eram
  507 e 578). No computador o `--alto` da fila segue a posição visível (efeito no
  `CentralAtendimento.tsx`; medido em 900px: 443px no topo, 742px rolado, sempre acima da barra).
  **Tema escuro no preto da casa** (`#0b0b0c`, `#141416`, `#232327`, acento grafite `#3a3a40`).
  O erro e o relógio do vídeo no AI Studio saíam `#555d5b` sobre `#14181a`: cor fixa `#a9adaf`.
- **Pendente:** o Funil no escuro. Ele nunca teve regras de tema (nem antes): colunas e cartões
  claros e texto escuro escritos à mão no `pipeline.module.css`. Pede uma passada própria.
- **Decidido:** sem dobra preta fora do Hoje (recomendação do Codex, aceita).
- **Cilada de hoje:** duas sessões rodando build na mesma `.next-build` apagam os arquivos uma da
  outra (ENOENT no `_ssgManifest.js`). Usei uma pasta só minha e desfiz o que o build gravou no
  `tsconfig.json` e no `next-env.d.ts`.
Ficou verde de propósito o que é dado: barra de meta, "bateu", ganho, pontos de etapa, cor de área.
Conferido logado, 1440, as 19 rotas do menu (captura + fundos verdes medidos), o Hoje em 390,
o login numa janela anônima. tsc e build (exit 0). **Não visto:** o carregamento ao vivo (a
captura não pegou; o arquivo é servido), tema escuro, janelas por cima, fichas de detalhe.

## Anúncios (Claude, 11/12/2026)

Leitura do L19 (09/12 à noite a 11/12): R$ 104, 84 LPV, **zero formulário**. Metade das visitas
veio do vídeo in-stream do Facebook: o conjunto tinha nascido com posicionamento automático.
**Mudado na Meta em 11/12** (ok do Rafael) para Instagram feed, Reels e Stories e Facebook feed.
Reler em 14 ou 15/12. Detalhe no cofre: `6 Diário/leitura-anuncios-2026-12-11.md`.

## Estado (Claude, 10/12/2026, à noite)

**No ar:** o commit `3982e19`: a `/loja-online`, o `/portfolio` (pt) e a `/servicos` no desenho da
/vitrine-digital. Conferidos em produção.

**Só na máquina, sem commit:** a home (`/estudio`) como página do Next, no mesmo desenho.
- `components/estudio/EstudioNoite.tsx`, `estudio-noite.module.css`, `app/(pt)/estudio/page.tsx`.
- `next.config.ts` sem o rewrite do `/estudio`, e `public/estudio/index.html` apagado (a pasta
  continua, para a /landing-page, a /black e a /en/landing-page).
- Conferida em 1366, 1920 e 390: links, imagens, sem rolagem lateral, sem erro no console; as três
  páginas estáticas irmãs seguem abrindo. Build: exit 0.
- Espera o Rafael ver (e escolher a manchete entre três) antes de publicar.

**Pendente desta frente:** o /en, a /vitrine/iphone, a /arquitetos e os casos ainda estão no desenho
e na marca antigos; o título padrão do layout ainda diz "Rafael Razeira Estúdio"; a home nova não
conta visita no Pixel nem na Mixpanel (ver a nota `pagina-estudio` no cofre).

## Estado (Claude, 09/12/2026)

**No ar** (`rafaelrazeira.com.br`, commit `2d43c54`): a `/vitrine-digital` preta, com a
pergunta do preço no formulário. A marca no ar ainda é a antiga (Rafael Razeira Estúdio).

**Só na máquina, já commitado e sem push** (commit `29e9e0d`): o começo do rebranding para
`razeira.studio`.
- O @ novo (`@razeira.studio`) nos links da vitrine, da home, da /arquitetos e do molde de post.
- "Razeira Studio" no quem faz e no © da /vitrine-digital.
- O símbolo "r." com o ponto rosa na barra do topo (`public/assets/marca/r-ponto-*.webp`).
- A logo por extenso, em curvas, no rodapé preto (`components/vitrine/LogoRazeira.tsx`).

**Servidor de desenvolvimento:** `http://127.0.0.1:3001` (abrir por `127.0.0.1`, não por
`localhost`). Não subir outro.

**Só na máquina, sem commit** (09/12, à noite): as quatro correções da revisão do Codex.
1. "Agora não" troca o botão para "Guardar meu contato" e a linha de baixo para "Seu contato
   fica guardado. Quando o valor couber, é só voltar aqui e pedir a prévia."
2. Filtro com poucas lojas no celular: cartão de 350px em 390, fila da esquerda, sem máscara.
3. O botão rosa do topo some quando um botão de seção está na tela (o mesmo critério da barra
   do celular, que já fazia isso).
4. Números do rodapé do formulário preto em `#2fc983`.
Conferidas no navegador em 390 e 1366, sem enviar o formulário. As duas sugestões de desenho
(cabeçalho enxuto no celular e o apoio do hero em 16px) **não foram aplicadas**: esperam o Rafael.

**Também só na máquina, sem commit:** a leitura de design do Codex, aprovada pelo Rafael em
09/12 depois de ver os quadros no canvas.
- Lojas e passos: título de uma cor, à esquerda; nas lojas os filtros sobem para a linha do
  título, nos passos o "R$0 por mês" sobe para a direita.
- Estúdio: texto à esquerda, assinatura à direita, fio entre os dois, **sem botão rosa**.
- O vazio entre lojas e depoimento foi de 180px para 120px (88px no celular). Os 72px em
  todas as seções foram medidos e descartados: tiravam 1,6% da altura.

**Anúncios (09/12, à noite):** na Meta, o conjunto `previa-gratis · L19 · lojista-qualificado · br`
foi **ligado em 09/12 à noite**, com R$ 50 por dia e quatro anúncios: os estáticos L19-VD-E1, E2 e
E3 e o vídeo animado `L19-VD-V1` (20,2 s). Só para donos de negócio, sem quem já enviou o
formulário. O conjunto antigo e o h27u estão pausados. Ler em 7 dias, pelo lead que chega à amostra. A direção do
Codex de enquadrar de perto foi aplicada; a de encolher a letra, não (ver o documento do lote).

## Arquivos em uso pelo Claude

- `app/(pt)/vitrine-digital/vitrine.module.css`
- `components/vitrine/sections.tsx` e `components/vitrine/mobbin.tsx`
- `messages/vitrine.pt.tsx` e `messages/vitrine.en.tsx`

## Pendente

- **A marca antiga ainda aparece** na home (`public/estudio`), na /loja-online, na
  /vitrine/iphone, na /arquitetos, no rodapé e no quem faz do /en, no favicon, no letreiro
  "rafaelrazeira.estudio" e nas 38 propostas já enviadas. O push espera isso.
- **Dois desenhos do nome por extenso:** o do Rafael (PNG, usado nos criativos do lote 19) e
  o do rodapé (curvas da Schibsted). Falta ele dizer qual é o oficial.
- **O símbolo "r." do topo é imagem**, não vetor, e o "r" dele é mais geométrico que o do
  nome por extenso.
- **Duas vozes na /vitrine-digital:** o quem faz, o preço e o fechamento falam "o estúdio";
  o hero, os passos e o formulário ainda falam "eu".
- **A resposta do FAQ "Por que R$999 e não R$5 mil?"** ainda diz "não tem agência no meio",
  o contrário do posicionamento novo.
- **O domínio** vai mudar para o da marca nova; ainda é `rafaelrazeira.com.br`.
- **Lote 19 de anúncios:** três estáticos prontos em
  `Desktop/Estúdio/campanhas/L19 pagina preta/`; o vídeo ainda não foi gravado
  (`docs/lotes/lote-19-para-gravar.md`).
- **Lote 19, vídeo V4 (11/12):** o V2 (Samba) e o V3 (Vomero) foram recusados porque
  "parecem anúncio de tênis". O V4 põe a loja inteira e o dono no centro; roteiro aprovado em
  https://claude.ai/artifact/AYucwqHgQ5CL8wHTQd8ikY. Renderizados na pasta do lote, 18 s, em
  9:16 e 4:5: `L19-VD-V4A` (com R$999 e mensalidade R$0) e `L19-VD-V4B` (sem preço). Gerador:
  `video4.mjs`. **Ainda não subiram na Meta.**

## Mudanças soltas que não são desta frente

Estavam no repositório antes de 09/12 e ninguém commitou: os Criativos do Performance
(`app/(pt)/crm/(painel)/performance/criativos/`), `docs/lotes/lote-16-17-subida.md`,
`docs/matriz-anuncios-vitrine.md`, `lib/producao/instagram.ts`, o `lote-18` e as pastas
`outputs/` e `supabase/resetar-teste-raspadinha-2026-11-17.sql`. Não mexer sem o Rafael dizer.

## Notas do Codex

### 09/12/2026: revisão de direção de design da /vitrine-digital

Revisada em `http://127.0.0.1:3001/vitrine-digital`, no Chrome automatizado,
em 1440×1000 e 390×844. Lidos `CLAUDE.md`, este bastão, a régua, as cinco
regras principais do cofre, `git log -3`, o diff e os componentes atuais.
**A direção está boa; recomendo correções pontuais, sem redesenhar a página.**

**1. O que está errado, por prioridade**

- **“Agora não” continua prometendo a loja.** Em
  `components/vitrine/sections.tsx:795`, escolher essa resposta mantém “Quero ver
  a minha loja” e a microcopy da prévia. Porém as linhas 547–549 e
  `messages/vitrine.pt.tsx:120` deixam explícito que esse caminho guarda o contato,
  sem prévia. Trocar o botão para “Guardar meu contato” quando
  `preco === "nao_cabe"` e mostrar, antes dele: “Seu contato fica guardado. Quando
  o valor couber, volte aqui para pedir a prévia.” Ocultar a microcopy da prévia
  nesse estado. Conferido selecionando a opção, sem enviar.
- **O filtro Skate corta a única loja no celular.** Em 390px, a Full Time fica
  maior que a janela, com nome e botão “Abrir” nas bordas esfumadas. A largura
  de 440px vem de `app/(pt)/vitrine-digital/vitrine.module.css:3538`; o trilho
  centralizado e a máscara estão nas linhas 3498–3504. No pt até 720px, usar
  cartão de `calc(100vw - 40px)` (350px em 390), tela com 20px de recuo e
  `width: calc(100% - 40px)`, ajustando a altura pela proporção 8/5. No resultado
  filtrado, remover a máscara e alinhar o trilho ao início. Conservar a lista
  horizontal de trabalhos, sem converter em grade.
- **Dois botões rosa aparecem juntos no desktop.** Confirmado no fechamento:
  o botão fixo do cabeçalho e “Quero ver” ficam na mesma tela.
  `components/vitrine/sections.tsx:295` observa apenas o CTA do hero. Fazer o
  cabeçalho desaparecer também quando o CTA do quem faz, da oferta ou do
  fechamento estiver visível. O botão rosa que sai é o do cabeçalho; manter o
  botão da seção. Aplicar a mesma regra de visibilidade à barra móvel.
- **Os números do rodapé do modal perdem contraste.**
  `app/(pt)/vitrine-digital/vitrine.module.css:863` mantém `#076b42` nos números
  108, 7 e R$0 sobre o rodapé `#0f0f11`, definido na linha 4790. Contraste
  calculado de aproximadamente 2,9:1 em texto de 11px. Acrescentar o override
  `.heroNoite .modalForm .tagStub b { color: #2fc983 }`, com especificidade
  compatível com as regras atuais.

**2. O que eu mudaria no desenho**

- **Enxugar o cabeçalho em 390px.** Ele ocupa cerca de 376×52px e contém só o
  símbolo à esquerda. A remoção de idioma e Instagram é intencional
  (`vitrine.module.css:4540`); o efeito colateral é uma cápsula quase toda vazia.
  Sugestão: até 720px, cápsula de 60×52px, a 12px da esquerda e 8px do topo,
  símbolo de 26px centralizado e área clicável mínima de 44×44px. Preservar
  o cabeçalho completo do desktop e o CTA móvel inferior.
- **Dar corpo ao apoio do hero no celular.** Hoje é 14px, enquanto a manchete
  está em 40px. Em `.heroNoite .heroCopy .lead`, testar 16px/24px até 600px,
  largura máxima de 350px e distância de 24px até o botão. A frase explica o
  produto; precisa de leitura mais confortável. Conservar a manchete e os
  valores de entrada e total logo abaixo do CTA.

**3. O que está bom e não é para mexer**

- Manchete atual, Schibsted em peso 400, verde no preto e loja real da
  SneakerSpot dentro da bandeja: o produto sustenta a abertura.
- Depoimento exato do Luciano ligado à captura da Iconic. Preservar o texto,
  a foto e a relação entre cliente e trabalho.
- Alternância entre preto e branco, cantos grandes e passos com telas
  diferentes. Não substituir por cartões genéricos com ícones.
- Preço em duas partes, R$199 e R$800, com total R$999 explícito. O modal
  apresenta a pergunta do investimento com boa hierarquia e cabe em 390×844.

**Verificação e limites:** sem rolagem horizontal do documento em 360, 390,
768, 1024, 1280 e 1440px; isso não elimina o corte interno da galeria acima.
Abri e fechei o modal com Escape, selecionei “Agora não”, usei o filtro Skate
e abri uma resposta do FAQ. Conferi também o modo de movimento reduzido.
Não testei aparelho físico, teclado virtual, Safari, Android com fonte ampliada,
checkout ou envio/retorno do formulário. Requisições diferentes de GET/HEAD
foram bloqueadas durante a inspeção. Não rodei build nem subi servidor.
As vozes misturadas, o FAQ sobre agência e as dívidas de marca continuam sendo
as pendências já registradas pelo Claude, sem tratá-las como descobertas novas.
Nenhum arquivo de implementação foi alterado.

### 09/12/2026: direção do vídeo animado, esboço 3

Rafael pediu análise do artifact `https://claude.ai/artifact/RQbLAUjAJvgmfQR6jbQVpj`
e anexou a prancha com seis cenas, total de 22,5s. O link ficou na verificação
de segurança do Claude tanto na consulta web quanto no Chrome. A análise se
baseia na imagem anexada; não foi possível avaliar a reprodução, as transições
ou o áudio. O MP4 local de 17,6s é outra versão e não foi tratado como o esboço 3.

Direção recomendada: preservar a compra real da SneakerSpot, o 41 digitado e
a mensagem exata do pedido; dar mais escala aos elementos que provam o fluxo.
Trocar a repetição do celular inteiro por enquadramentos do produto, campo e
mensagem. No WhatsApp, diminuir a área vazia acima do balão. Tirar a cena
isolada da promessa e integrar sua informação à demonstração.

Proposta para testar, sem afirmar que é o ritmo atual: cinco cenas em 18s,
gancho 0–2s; produto 2–6s; número e botão 6–9s; pedido no WhatsApp 9–13s;
fechamento 13–18s. Em 1080×1920, títulos em Schibsted 72px/78px, peso 400,
entreletra -0,04em; legendas em 44px/52px. Verde #2fc983 só no destaque que
importa em cada cena, rosa #e31b62 na ação final. Conferir os enquadramentos
em 390px e manter a zona segura já registrada no lote 19.

São recomendações de direção para o Claude, sem alteração dos criativos.

### 11/12/2026: revisão do CRM preto e branco

**Revisão**

Li AGENTS.md, CLAUDE.md, este bastão, a régua, as cinco regras principais do
cofre, o processo de copy, `git log -3` e os diffs desta frente. Conferi os
arquivos pedidos e as capturas das telas do menu em 1440, Hoje em 390,
menu aberto e fechado, paleta, ficha do lead e `x-escuro.png`. Também olhei
Criativos, Placas, produção/criação do Marketing e Imagem/Editar do AI Studio.
O `login.png` é só um recorte da marca, não uma captura do formulário inteiro.

Limites: revisão de código e imagens, sem entrar no CRM. Não medi estilos
computados, navegação por teclado, rolagem ou respostas das ações na sessão
logada; uma tentativa de inspeção isolada no Chrome expirou. Não vi o
carregamento ao vivo, os demais modais nem outras telas em 390. As capturas
precedem parte dos últimos ajustes de CSS, portanto não comprovam o estado
final de toda a cascata. Sem build, servidor novo ou envio de formulário.

- **A abertura do Hoje demora a entregar o trabalho no celular.** Em
  `hoje-390.png`, a dobra vai aproximadamente de y=22 a y=507 e o primeiro
  contato começa perto de y=578. Em `components/crm/atendimento.module.css:949`,
  `.central .dobra`, e nas regras do placar das linhas 695 e 714, o conjunto
  de cabeçalho empilhado, legenda longa e quatro cartões em duas linhas cria
  essa altura. Vale encolher, preservando as explicações dos números.
- **Campos desaparecem dentro do cartão.** Na `y-lead.png`, Estágio, data e
  Próximo passo têm praticamente o mesmo fundo do bloco. Em
  `app/(pt)/crm/crm.module.css:3418`, os campos usam `--paper-alto`, o mesmo
  token do `.bloco`; a troca da linha 9721 pintou os dois de `#f3f3f1`.
  A borda `#e4e4e1` contra esse cinza tem só 1,15:1. É perda de separação
  entre superfícies, não falta de contraste do texto. Os cartões dentro dos
  cartões da Visão ainda são distinguíveis porque os internos são brancos.
- **Há verde residual sem função de dado.** `app/(pt)/crm/ai-studio.module.css:502`
  (`.segmentos.segmentos`) e `:558` (`.estudio .abas`),
  `app/(pt)/crm/plano.module.css:469` (`.tela .anos`) e
  `app/(pt)/crm/suporte.module.css:94` (`.filtro`) fixam `#e6ede9` nos trilhos
  dos seletores. Isso aparece nas capturas e escapa à troca por tokens.
  É superfície de controle; não são os verdes semânticos preservados.
- **Paleta com ajuda fraca.** `app/(pt)/crm/crm.module.css:9781`,
  `.paletaCampo input::placeholder`, usa `#8a8e90` no branco, 3,31:1.
  Já `#a9adaf` sobre `#141416` dá 8,13:1 e funciona bem no Hoje.
  Branco sobre o botão `#e31b62` dá 4,57:1. Rosa como texto pequeno sobre
  `#0b0b0c` daria 4,31:1: não generalizar a cor do botão para links.
- **O carregamento novo perde a letra no escuro, pelo código.**
  `components/crm/Carregando.tsx:37` sempre usa `simbolo-escuro.svg`, cuja
  letra é `#14181a`. Contra o chão escuro `#0f1a15`, fica perto de 1:1.
  `components/crm/carregando.module.css:27` e `:34` não têm variante de tema
  para imagem e aro. O defeito não foi observado em reprodução ao vivo.
- **Duas ressalvas de evidência.** O erro do vídeo em `_crm_ai-studio.png`
  parece ter parágrafos escuros no palco. Porém `ai-studio.module.css:162`,
  `.falha p`, aponta hoje para `--sobre-ink`, cujo valor base é `#c9cdc6`,
  com 11,09:1 sobre `#14181a`. Precisa conferir a cor computada antes de
  atribuir uma regressão a esta mudança. E o rosa dos contadores em
  `crm.module.css:9645` e `atendimento.module.css:857` é uma exceção antiga
  explicitamente mantida no código, mas ausente da regra atual de rosa só
  na ação principal e na marca. É divergência de documentação, não descoberta
  de um botão extra nem motivo para apagar os sinais de cobrança nesta rodada.

**Preservar:** barra preta, marca em arquivo e nome oculto no menu fechado;
título do Hoje em 400, contato selecionado branco com filete de tinta e
cartão da vez preto com uma ação rosa. A alternância entre abertura, mesa e
ação já organiza a tela. Preservar também as listas úteis de Clientes e
Projetos, as cores de dado, o foco verde e as fontes próprias das artes.
Não há motivo para transformar essas telas em grades decorativas.

**Riscos**

- **O escuro já recebe parte da mudança.** Em `crm.module.css:9477`,
  `html[data-crm-tema="escuro"] .app .main` vence `.app .main` da linha 9720
  em cores e fundo, mesmo vindo antes. Logo, o chão não vira branco por
  causa da ordem. Mas `.app.app` nas linhas 9708 e 9752, os títulos da 9728
  e o bloqueio numérico da 9753 não têm condição de tema: Schibsted, pesos e
  recursos tipográficos também mudam no escuro. A barra de estado conserva
  regras escuras mais fortes da linha 9501. A frase de que o tema ficou
  intacto não descreve essa combinação. Separar explicitamente tokens
  compartilhados e cores de cada tema, sem tentar resolver tudo com mais
  especificidade. Paleta e Hoje já têm essa separação de cores.
- **A proteção dos posts é válida, mas frágil.** Em `crm.module.css:9728`,
  `:not([class*="post_"] *)` exclui os descendentes de um ancestral com esse
  trecho no nome da classe. Funciona para a prancha atual, que usa variáveis
  diretas `--font-*`. Não exclui o próprio ancestral se ele virar um h2;
  a regra numérica da linha 9753 já exclui raiz e descendentes. O substring
  depende do nome gerado pelo CSS Modules e pode alcançar outro módulo.
  Usar um atributo explícito na raiz da arte e proteger raiz e descendentes
  em ambos os grupos de regras. Excluir seletores também não bloqueia
  herança de tokens: conservar as fontes diretas das artes.
- **O `!important` numérico tem justificativa, mas corta mais que `tnum`.**
  `crm.module.css:9754` vence as dezenas de declarações locais de
  `tabular-nums`; só mudar a herança na `.app` não bastaria. Já a linha 9755,
  `font-feature-settings: normal !important`, bloquearia qualquer recurso
  OpenType local futuro. Na busca desta revisão não apareceu ativação de
  `tnum` por essa propriedade, só por `font-variant-numeric`. Manter o
  bloqueio numérico enquanto se limpam as origens; evitar o reset amplo de
  recursos sem necessidade. O bloco final do Hoje, linhas 962 e 963, ficou
  redundante para descendentes com o bloqueio geral.
- **O `--alto` não acompanha a posição visível da fila.** Em
  `atendimento.module.css:946`, `max(380px, 100dvh - 400px)` dá 500px numa
  janela de 900px. A ficha ainda recebe mais 84px pela linha 541. Na captura,
  a mesa começa perto de y=313: o conjunto chega perto de y=897, atrás da
  barra que começa em y=850. Depois que a dobra sai da tela e a fila gruda
  em `top:14px` da linha 134, a reserva de 400px continua, desperdiçando
  altura. É risco sustentado pela fórmula e pela captura, sem teste de
  rolagem ao vivo. A altura deve acompanhar o topo visível da fila, seus
  rodapés e a barra fixa, inclusive quando o cabeçalho quebra de linha.

**Melhorias**

1. **Trazer o primeiro contato para cima em 390.** Na dobra móvel, testar
   padding de 18px, gap de 12px e título de 32px/34px, peso 400. Manter busca
   e Novo contato; retirar o atalho Visão geral desse cabeçalho móvel, pois
   já existe na navegação. Mostrar inicialmente os dois números operacionais,
   com números de 28px e rótulos de 12px. Levar a legenda dos grupos e os
   dois resultados para uma abertura explícita, "Ver placar completo", sem
   apagá-los. Meta de desenho: dobra fechada entre 280 e 320px e primeiro
   contato antes de 400px, a conferir com os dados reais. No desktop,
   recalcular `--alto` pela posição visível: na captura de 900px, cerca de
   440px de lista inicialmente e 740px quando grudada, reservando 84px de
   rodapés e aproximadamente 60px para barra e folga. Ganho: mais atendimento
   na abertura e mais fila disponível depois de rolar.
2. **Recuperar a leitura dos controles.** Em `.blocoPasso`, pintar os campos
   de branco e manter o cartão `#f3f3f1`, com borda de 1px `#d6d6d2` e altura
   mínima de 44px. Não clarear todos os campos globais, pois os do chão
   branco devem continuar cinza. Na paleta, usar placeholder `#5b6063`,
   6,37:1 no branco. Conferir o erro do AI Studio com estilo computado e,
   se houver o escurecimento da captura, fixar o apoio local em `#a9adaf`.
   Ganho: localizar entrada e instrução sem depender do foco ou do hover.
3. **Terminar a neutralização nos seletores.** Nos quatro seletores citados,
   substituir o `#e6ede9` fixo por um token de superfície neutra, `#f3f3f1`
   no claro, preservando o selecionado em tinta. Ganho: Plano, Suporte e
   AI Studio deixam de carregar um resto da casca anterior; os verdes de
   meta, ganho, etapas e área continuam informando.
4. **Tema escuro: recomendo migrar, mantendo a opção.** Usar chão `#0b0b0c`,
   cartões `#141416`, fios `#232327`/`#2e2e33`, texto `#f5f5f3` e apoio
   `#a9adaf`; retirar vidro e superfícies verde-escuras. No carregamento,
   usar `simbolo-claro.svg` nesse tema e clarear o trecho ativo do aro,
   preservando o ponto rosa e o movimento reduzido. Ganho: trocar o tema
   muda a luminosidade sem mudar a identidade do produto. A migração de
   cores é decisão pendente conhecida; o carregamento é um ajuste específico
   da marca recém-trocada, não depende de redesenhar o tema inteiro.
5. **Outras telas: recomendo manter sem dobra preta no topo.** A barra já
   dá unidade; Funil precisa de colunas, Caixa de cobranças e Clientes de
   vínculos visíveis cedo. Conservar cabeçalhos brancos compactos, título
   em 400 e entreletra perto de -0,04em. Os 48px da régua são dos títulos
   de seção da página comercial; não aumentaria automaticamente todos os
   títulos da ferramenta para esse tamanho. Ganho: o Hoje continua sendo
   a abertura do dia e as demais telas conservam espaço para executar.

### 12/12/2026: revisão da proposta para o Padrão do molde

Abri a página de decisão em 1440 px e os três rascunhos em 390 e 1440 px
no Chrome. Conferi a home da Outlet Brasil no ar em 390 px, os prints das
nove referências (Insider parcialmente encoberta), o cofre, o molde oficial
e o código do painel. Home em 390 px com as fontes carregadas: 9.469 px
no ar, 4.152 px no rascunho.

1. **Foto: entra com correção por imagem.** Original guardado, derivada
   para o cartão, prévia e opção de manter o original ou ajustar o corte.
   O corte automático precisa detectar a divisa da barra: linha uniforme
   também pode ser cenário. Na segunda chuteira importada
   (`novo-home.html:134`), o preenchimento corta parte da composição.
   `pagina/index.html:138` diz 80, mas `dados.json` e a folha têm 60,
   com 11 aparos e 16 fundos lisos. Os dois erros precisam ser identificados.
   Dois em 80 servem para piloto reversível, com segunda amostra de roupas
   e cenas antes de virar padrão.
2. **Número: entra para calçados.** Trilho colado à campanha, contagem
   derivada da grade publicada e acesso visível à lista inteira de números.
   As abas precisam respeitar as linhas reais: a Outlet tem chuteira nacional
   e importada. Grade a confirmar não vira contagem de estoque.
3. **Home: entra com até três fileiras.** Aproveitar ordem e destaques
   do painel e mostrar menos fileiras nas lojas pequenas. Reusar `Trilho`
   com setas na altura da foto (16/10); abas só para grupos irmãos.
4. **Categorias: entra uma lista só.** Unir “Por onde começar” e
   “Tem mais na loja”; linha de 56 px no mínimo, título em 16 px, seta
   e quebra natural. Uma coluna em 390 px quando os nomes pedirem.
5. **Cartão: entra B, com “Ver a peça”.** A ação de contorno de 08/10
   veio do Alto Giro. Reusar a numeração clicável de 16/10 para abrir a
   peça pré-selecionada, e as bolinhas de cor reconhecida. Tirar categoria
   e fio repetidos. No rascunho os números são `<i>` dentro do link
   (`novo-home.html:42–54`), e o “+5” do segundo cartão é cortado.
   Dar 44 px aos alvos e reservar espaço para “+N”; em 156 px cabem
   três alvos de 44 px, incluindo “+N”. A página de decisão exagera
   sobre as referências: a Insider exibe botão de sacola no cartão.
6. **Peça: entra sem balão aberto.** Foto ampla com galeria, compra
   presa ao lado no desktop e CTA logo depois da escolha. Preservar uma
   ação visível ao rolar no celular, como na Outlet atual. Em 390 px
   o balão tem 200 px e o CTA começa em y=1.167; tocar no 36 deixa o 38
   estático e o destino é `#` (`novo-peca.html:28–44`). Se houver
   “Ver mensagem”, recolhido abaixo do CTA, usar a mesma mensagem-base
   do link, com escolha e recado reais. Nome e link identificam a peça;
   sem código da peça, conforme Hard Urban de 28/09. Distinguir preço
   anunciado da condição do combo.
7. **Loja no pé: entra quando houver conteúdo.** Uma foto real da
   fachada ou operação, cidade e contato publicados, WhatsApp principal.
   Pode substituir benefícios repetidos (decisão de 08/10, que colocava
   entrega, pagamento e atendimento cedo), mantendo o fato que decide
   a compra junto do CTA. Na Outlet, “até 3x sem juros” é do combo:
   sai da linha geral ou ganha o contexto. Políticas seguem no rodapé.
8. **Células com fio: não entra como padrão.** Só vale ensaio opcional
   para acervo consistente. As fotos de mão da Outlet já pesam em mosaico
   sem respiro. Começar por um teste lado a lado com roupa e calçado.

A identidade mora na campanha e na foto real da loja. Em 1440 px
o banner corta a ponta do tênis e o A/B abre cartões de 692 px, fora
da escala real de 300 px. Corrigir a arte deitada e comparar as opções
com quatro colunas, como na home. No banner do meio, usar uma seleção
real com as peças logo ao lado ou abaixo, como a Artwalk. Da Guadalupe,
aproveitar o indicador de galeria e o esgotado identificado; da On, a
seta clara nas categorias. A Sufgang mantém a roupa inteira e a escala
entre fotos. Roupa pede quadro vertical, tamanhos da categoria e
“peças”. Sem preço, somem valor, condição automática e valor da mensagem.
Com 20 peças, uma ou duas fileiras, sem repetir acervo. Em foto na mão,
preservar enquadramento quando o corte for duvidoso.

Em 390 px: faixa de avisos corta os seguintes (`novo.css:32–33`);
mostrar um por vez. Topo tem links de 24 × 31 px e abas do número de
33 px de altura (`novo.css:37–39, 62–67`). Ampliar a 44 px.
“Meça o pé” e “Escrever um recado” têm 20 px de altura
(`novo.css:148, 162`); ampliar a área de toque. Contorno da grade
`#bcc1c7` sobre branco dá 1,81:1; usar `#858a90` ou o equivalente
nos tokens. “Agora”, 11 px, fica em 4,29:1; remover do resumo.
Manter a foto grande, o logo em arquivo e a hierarquia de preço.

Painel: n° 1 pede controle por foto em Peças. N° 7 reutiliza contato,
cidade, endereço e textos existentes; cidade e endereço aparecem
no Perfil, mas estão ocultos no formulário de Configurações e
precisariam ficar editáveis se a loja for mantê-los ali. Fachada
pede imagem nova em Site; nota do Google só com fonte verificável.
Nºs 2 a 6 reaproveitam grade, catálogo, Banners e Site, com atualização
do mapa do Padrão. O n° 8 só pede configuração se virar opção da loja.

Sem teste em aparelho físico, sessão autenticada do painel ou envio
de WhatsApp. O arquivo alterado nesta revisão foi este bastão.

### 12/12/2026: criativos térmicos de vestuário e perfumaria

Dois MP4 para o Rafael revisar, em
`~/Desktop/Estúdio/campanhas/Vitrine digital - moda e perfumaria/`.
São 22 s em 9:16 (1080 × 1920, 30 fps), com texto na tela e sem áudio.
Assinatura em arquivo da marca atual e CTA “Quero ver a minha loja”,
da /vitrine-digital conferida no ar e no código.

- Vestuário: camisetas Nike do catálogo da Japa Modas no ar, cadastro
  no painel real em ambiente de demonstração, e grade real do painel
  da Xavier’s Sports. Exemplo visual do pedido da Nike Sportswear M90 no M.
- Perfumaria: catálogo e página do Versace Eros Flame 100 ml da
  Picorelli Premium no ar. Abertura com Versace, Carolina Herrera e
  Armani. Preço e estoque mostrados em recortes do painel real em
  demonstração. O volume é o que consta na ficha da fragrância.

O efeito térmico fica atrás da foto e baixa de intensidade para deixar
as telas legíveis. Ambos mostram prévias de mensagem, sem envio de
WhatsApp ou gravação em painel de produção. Conferi quadros das sete
cenas de cada MP4 e a duração por ffprobe. A publicação não foi solicitada.

#### Revisão V2 dos criativos, 12/12/2026

O Rafael apontou a grade antiga da Xavier e a aparência de loja de
tênis no painel de perfumaria. Substituí os trechos por demonstrações
locais do editor atual do molde oficial (`@vitrine/plataforma` 2.3.4).
No de vestuário, upload, cadastro e grade usam a mesma camiseta Nike
Sportswear M90 da Japa Modas. No de perfumaria, preço e contagem mostram
o Versace Eros Flame 100 ml, em unidade única. Os números de estoque
fazem parte da demonstração, sem gravação de produção.

Os dois arquivos com `-v2-` na pasta da campanha são a revisão, ambos
com 22 s, 1080 × 1920 e 660 quadros. Conferi visualmente os trechos
substituídos depois da exportação.

#### Revisão V3 de vestuário, 12/12/2026

O Rafael pediu camisetas melhores depois de ver a abertura da V2.
A V3 usa fotos reais da Pepper Concept, com a Graphic Tee Chicago
Bulls e a oversized da The Saint, uma por plano, com o térmico nas
bordas. O catálogo, o exemplo no editor atual e a prévia do WhatsApp
seguem a Chicago Bulls no G, publicado na vitrine. A Pepper é uma
prévia pública e o editor foi gravado em demonstração local.

Arquivo `Razeira-Studio-moda-v3-9x16.mp4` na pasta da campanha, 22 s,
1080 × 1920 e 660 quadros. Abertura e demais cenas conferidas no MP4.

#### Fundos térmicos em movimento, 12/12/2026

O Rafael pediu fundo em movimento nos dois anúncios e uma melhora
na perfumaria. No vestuário V4, as faixas térmicas ondulam em diagonal
atrás dos looks da Pepper. Na perfumaria V3, o fundo sobe em plumas e
os três frascos têm movimentos próprios, com o Versace à frente.
A entrada no catálogo da Picorelli tem um frasco só, e a ficha isola
a fragrância e o volume. A cor perde força nas cenas de demonstração
e atrás das legendas e do CTA.

Os novos MP4 `Razeira-Studio-moda-v4-9x16.mp4` e
`Razeira-Studio-perfumaria-v3-9x16.mp4` estão na pasta da campanha.
Conferidos quadros das duas montagens com fundo em movimento, 22 s
por vídeo, 1080 × 1920, 30 fps e 660 quadros.

#### Perfumaria V4 com PR Grife, 12/12/2026

O Rafael aprovou o vestuário V4 e pediu outra vitrine e outros
perfumes na capa. Na perfumaria V4, a abertura térmica usa os frascos
oficiais do Le Male Elixir e do Scandal Pour Homme EDT, ambos Jean
Paul Gaultier. A vitrine é a seção Alta perfumaria da PR Grife no ar,
seguida da ficha pública do Le Male com 125 ml selecionado. O editor
real do molde aparece em demonstração local com os volumes de 75 e
125 ml. O WhatsApp é uma prévia, sem pedido enviado.

Arquivo `Razeira-Studio-perfumaria-v4-PR-Grife-9x16.mp4` na pasta da
campanha, conferido em quadros do MP4, 22 s e 1080 × 1920.

### 14/12/2026 | Revisão completa do Padrão em duas lojas

[Topos A, B e C](#topo--três-composições-novas) ·
[Categorias A, B e C](#categorias--três-maneiras-de-dar-peso-à-entrada) ·
[Erros](#o-que-corrigir-antes-de-comparar-desenhos) ·
[Home](#do-molde--da-entrada-ao-rodapé) ·
[Catálogo, peça e pedido](#do-molde--da-busca-até-o-pedido) ·
[Roupagem](#só-da-roupagem-ou-do-acervo) ·
[Painel](#painel--o-que-o-claude-precisa-levar-junto) ·
[O que preservar](#o-que-não-mexer-e-como-decidir-pelos-prints)

**Minha escolha para o primeiro print é topo A + categorias A + “Ver a peça” curto.**
Na Mid eu abriria com um único Samba no pé, em movimento. Logo abaixo,
“Casual” e “Corrida” com fotos de uso bem diferentes. Na Novaire, a textura
do tricô e a aba do boné no mesmo enquadramento, seguidas de quatro entradas
com a peça inteira. A capa conta uma história. As categorias já deixam comprar
por tipo de produto. A primeira prateleira pode voltar a ser simples.

Hoje até o espaço vazio é igual nas duas lojas. Em 1440 a campanha acaba em
**y=740** nas duas. Antes de ver um produto da prateleira, passam benefícios,
marcas, o título das categorias, uma miniatura, outro título e outro botão.
Em 390 o primeiro Samba aparece na campanha, na miniatura de Casual e de novo
no primeiro cartão. Aumentar a mesma miniatura vai ampliar a repetição.

| Medido a partir do alto, em px | Novaire 1440 | Mid 1440 | Novaire 390 | Mid 390 |
|---|---:|---:|---:|---:|
| Cabeçalho com aviso | 158 | 170 | 153 | 153 |
| Altura da campanha | 582 | 570 | 488 | 488 |
| Início da seção de categorias | 983 | 983 | 873 | 873 |
| Início das fotos de categoria | 1099 | 1098 | 1001 | 1001 |
| Lado da foto de categoria | 56 | 56 | 48 | 48 |
| Primeira foto de produto no catálogo, sem filtros | 496 | 508 | 535 | 564 |

**Prioridade de desenho.** 1. Capa, ordem da home e categorias. 2. Cartão,
prateleira e catálogo, porque se repetem na loja inteira. 3. Compra, sacola
e ações de apoio. 4. Acabamento do pé, vazios e 404. Os erros abaixo têm
correção independente da escolha visual. A leitura por seção segue a página.

**Base da revisão.** [Novaire](https://novaire-club.vercel.app/) e
[Mid Shoes](https://midshoes.vercel.app/), Chrome a 1440 × 900 e 390 × 844,
zoom normal. Tag `molde-2026-12-12-v2.3.4-padrao-novaire`, `3e56bbd`.
A seguir, `Home` = `app/(site)/(inicio)/page.tsx`, `Peça` =
`app/(site)/produto/[slug]/page.tsx`. Componentes sem pasta ficam em
`components/`. As folhas ficam em `app/`, com `padrao.css` em `app/desenhos/`.
Medidas propostas sempre em px, computador e depois celular. Em “36/40”,
36 é o corpo e 40 a entrelinha. Pesos são o ponto de partida da família
da loja. Referências vêm das leituras de setembro e dezembro no cofre.

#### O que corrigir antes de comparar desenhos

1. **A sacola perde o pedido no celular.** Com um boné, o botão começa em
   y=891 numa tela de 844. Nas duas lojas o resumo diz “1 peças escolhidas”.
   `ListaEscolhas.tsx:79-80`, `escolhas.css:128-144,155`. Fixar total e ação
   na página e flexionar o singular pela soma das quantidades. Corrigir
   também o rótulo acessível em `Escolhas.tsx:75-79`.
2. **O molde promete preço e tamanho onde eles não existem.** Em
   [Corrida](https://midshoes.vercel.app/catalogo/corrida), “O preço está
   em cada peça” sobre tênis sem valor. Em
   [Acessórios](https://novaire-club.vercel.app/catalogo/acessorios), fala
   em conferir tamanho até para boné. Deixar só a contagem real em
   `app/(site)/catalogo/[categoria]/page.tsx:65-69`. A ficha do boné já
   acerta, a sacola reintroduz “Tamanho: a confirmar”. Aplicar a condição
   de `CompraProduto.tsx:85-89` também na linha, no resumo da mensagem e
   na chamada dos favoritos em `ListaEscolhas.tsx:45,76,79`. Manter a cor.
3. **“Guardar” parece clicável por inteiro.** Só o coração de 44 × 28
   responde. Unir texto e ícone no botão em `CompraProduto.tsx:239-240`,
   `Escolhas.tsx:68-71` e `padrao.css:617-623`. O alvo precisa ter ao
   menos 44 de altura.
4. **As setas de marcas no computador não têm para onde andar.** Em ambas
   medi 1260 de conteúdo em 1260 disponíveis. Ocultar os controles e
   parar o relógio quando tudo cabe. Na Mid há ainda um título invisível
   no 404 e texto sobre os tênis nos banners do meio, detalhados em roupagem.

#### Topo | três composições novas

**Onde mexer.** `Campanha.tsx:39-55,79-158`, `globals.css:2790-3159`,
`acabamento.css:141-180,549-553`. Nesta tag, **não há regra de campanha
em `padrao.css`**. `Home:138-142,263-274` compartilha o componente com
outros desenhos. Criar a composição só na chamada do Padrão e restringir
as regras novas a `[data-desenho="padrao"] .vt-site`.

O 21:9 recebe um teto calculado pela janela e pelo cabeçalho. Os banners
precisam deixar uma área morta para texto absoluto. No celular o 4:5 só
entra se **todos** tiverem a versão vertical. Os pontos brancos têm alvo
24 × 24 no fundo claro e viram botões de 1 × 1 no computador. Duas últimas
palavras ganham realce por posição, mesmo quando a frase não pede.

**Comum às três.** Arte sem espaço reservado para letras. Título sólido,
sem realce automático. Texto em fluxo, altura livre. Um h1 estável, um
destino por chamada, foco visível de 2 px. Acabar com troca automática de
6 s, zoom e pontos. Com mais de uma campanha, gesto horizontal, teclado e
controles visíveis no fundo da loja, nunca sobre a foto. Contador 13/18,
peso 500. Setas de 20 em alvos de 44 × 44, vão 4. Com uma, somem controles
e espaço. Com zero, `HeroFoto` usa a mesma composição e os campos `topo.*`.
Troca manual de até 180 ms, instantânea com movimento reduzido.

**A. Uma foto de margem a margem, legenda embaixo. Minha escolha.**
Piet pela foto limpa, New Balance pela chamada única. É a que melhor
aguenta a troca de texto, funciona com uma campanha só e dá à loja uma
abertura diferente de uma prateleira.

```text
1440
+-------------------------------------------------------------+
|                                                             |
|       TRICO EM PRIMEIRO PLANO        ABA DO BONE             |
|                                                             |
+-------------------------------------------------------------+
  Ralph Lauren, do tricô ao boné    [Ver Ralph Lauren]  < 1/3 >
  Cable knit, Polo Bear e os clássicos da marca, do M ao GG.

390
+------------------------------+
|                              |
|     SAMBA NO PE, UMA CENA    |
|                              |
+------------------------------+
  Samba em cinco versões
  Clássico, metalizado, renda,
  rosa ou Bambi. ...
  [Ver os Samba]        < 1/3 >
```

- **1440.** Foto 1440 × 480, 3:1. Legenda de 1344, margens 48,
  padding vertical 20, texto até 800, vão 32 até as ações. Título
  36/40, peso 500, -0,03em. Apoio 16/22 a 6. Botão de 48, texto 15/600,
  padding lateral 22. Controles a 24 do botão. Altura típica da legenda 108.
- **390.** Foto 390 × 312, 5:4. Legenda de 358 com 16 nas laterais,
  14 acima e 12 abaixo. Título 26/29, peso 500. Apoio 14/20 a 6,
  botão de 46 a 12, texto 14/600. Controles à direita na mesma linha,
  descem se faltar espaço. Com duas linhas de apoio, conjunto de 471.
- **Painel.** Sem campo novo. `foto` e `celular` passam a receber cortes
  2400 × 800 e 1200 × 960. Refazer a arte para esses quadros. A metade
  vazia das montagens atuais viraria um buraco. A cena da mansão da
  Novaire é boa para avaliar a largura, mas abriria com produto reconhecível.

**B. Duas campanhas abertas ao mesmo tempo.** Inspiração na separação de
famílias da Aesop e nas fotos em dupla da Farm. Para duas linhas com
força parecida, como casual e corrida. A pessoa vê a segunda sem aguardar.

```text
1440
+-----------------------------+ +-----------------------------+
|  SAMBA, NO PE               | |  ADIZERO, PISTA             |
|                             | |                             |
+-----------------------------+ +-----------------------------+
 Samba em cinco versões          A corrida chegou
 linha da campanha               linha da campanha
 Ver os Samba ->                 Ver os de corrida ->    < 1-2/3 >

390
+------------------------+  +-----
|                        |  |
|    SAMBA, NO PE        |  | ADI
|                        |  |
+------------------------+  +-----
 Samba em cinco versões
 linha da campanha
 Ver os Samba ->          < 1/3 >
```

- **1440.** Margens 48, vão 16, duas fotos de 664 × 415, 8:5.
  Legenda a 14, título 30/34, peso 500, -0,02em. Apoio 15/21 a 6.
  Link sublinhado 15/600 em 44 a 8. Cada dupla foto e legenda forma
  um link. Sem dois botões cheios. Com três, avançar de 1–2 para 2–3.
- **390.** Início a 16, foto 312 × 351, 8:9, vão 12 e 50 da próxima
  à vista. Rolagem com encaixe por campanha. Título 24/27, peso 500,
  a 12 da foto. Apoio 14/20 a 6, link 14/600 com 44 a 6. Navegação
  em faixa comum, fora da área que desliza. Uma campanha assume a largura
  disponível, foto inteira no centro, sem segunda caixa.
- **Painel.** Sem campo novo. Duas entradas ativas de Banners e ordem
  já bastam. Cortes 1600 × 1000 e 960 × 1080. Perde força se as duas
  fotos forem colagens ou se uma das campanhas for só uma frase genérica.

**C. Uma campanha e as peças exatas da foto.** Aesop pela família ao
lado da cena, Artwalk pela seleção ligada à campanha. Melhor para loja
que consegue manter a associação com o estoque.

```text
1440
+-----------------------------------+  Ralph Lauren, do tricô ao boné
|                                   |  linha da campanha
|          TRICO VESTIDO            |  +----------+ +----------+
|          COM O BONE               |  |  trico   | |   bone   |
|                                   |  +----------+ +----------+
|                                   |   nome/preço   nome/preço
+-----------------------------------+  Ver Ralph Lauren ->    < 1/3 >

390
+------------------------------+
|     TRICO VESTIDO + BONE     |
+------------------------------+
  Ralph Lauren, do tricô ao boné
  linha da campanha
  [foto] tricô      [foto] boné
  Ver Ralph Lauren ->   < 1/3 >
```

- **1440.** Margens 48. Cena 816 × 544, 3:2, vão 40, coluna de 488.
  Título 34/37, peso 500, apoio 16/22 a 8. Duas fotos 208 × 260, 4:5,
  vão 16 e margem superior 20. Nomes 14/18, peso 500, preço 15/600
  só se publicado. Ação da coleção 48 a 16. Se o texto crescer, a
  composição cresce. Cada peça abre a ficha, sem duplicar o botão.
- **390.** Cena 390 × 260, 3:2. Recuo 16, título 24/27, peso 500,
  a 14, apoio 14/20 a 6. Duas entradas de 173 com vão 12 a 14,
  foto 56 × 70 e nome 13/17, peso 500, a 8. Link de coleção 44 a 12.
- **Painel.** Novo `Banner.produto_ids`, seletor opcional de até duas
  peças em Banners, editável pelo dono, com ordem e prévia. Resolver por
  ID ativo. Foto, nome, preço e URL vêm da peça. Uma válida ocupa a linha,
  nenhuma válida deixa cena e legenda. Excluir os IDs da primeira leva
  da prateleira quando houver alternativas, mantendo total e catálogo.
  Não deduzir a peça pela cor da foto ou pela posição no catálogo.

#### Categorias | três maneiras de dar peso à entrada

`padrao/ListaCategorias.tsx:18-50`, `padrao.css:266-385` e `Home:283-284`.
O link já pega a linha toda. O problema é a proporção. Na Mid, duas
fotos de 56 ocupam uma grade preparada para quatro colunas e a metade
direita fica vazia. Em 390, “Escolha por onde começar” e o atalho ocupam
mais altura que a própria linha de Casual e Corrida.

**Comum.** Trazer as categorias para antes de Marcas. Manter o título do
painel, sugerir “Categorias” em `descoberta.portas_titulo`, 20/24 e 18/22,
peso 500. “Ver todas as peças” à direita, 14/600, alvo 44. Usar “Ver todos
os pares” quando só há calçados. Se houver Ofertas ou título longo, deixar
a régua crescer. Espaço acima 32 e 20, abaixo 12 e 8. Nome da categoria
mais forte que o título da seção. Link único, foto e legenda juntas,
contagem de `lib/desenho.ts:46-48`. Nada de tarja, selo ou “Ver” repetido.

**A. Portas fotográficas lado a lado. Minha escolha para duas a quatro
categorias.** Aesop pelas fotos de uso, On pela seta. A diferença entre
um pé na rua e um tênis em treino explica Casual e Corrida antes da leitura.

```text
1440, duas
 Categorias                                     Ver todos os pares
+------------------------------+ +------------------------------+
|  CASUAL, JEANS E TENIS       | |  CORRIDA, TENIS EM PASSADA   |
+------------------------------+ +------------------------------+
 Casual          14 pares    ->   Corrida         10 pares    ->

1440, quatro                                  390, quatro
+--------+ +--------+ +--------+ +--------+   +---------+ +---------+
|  polo  | |  par   | |  top   | |  bone  |   |  polo   | |   par   |
+--------+ +--------+ +--------+ +--------+   +---------+ +---------+
 Vestuário  Calçados  Feminino   Acessórios    Vestuário   Calçados
                                              14 peças -> 4 pares ->
                                              +---------+ +---------+
                                              |   top   | |  bone   |
                                              +---------+ +---------+
                                              Feminino    Acessórios
```

- **1440.** Largura útil 1344, vão 16. Duas portas de 664 × 332, 2:1.
  Três de aproximadamente 437 × 328, 4:3. Quatro de 324 × 324, 1:1.
  Legenda a 12, nome 30/34 nas duplas e 24/28 nas demais, peso 500,
  -0,025em. Contagem 14/20, peso 400. Seta 22 no extremo direito.
- **390.** Duas colunas de 173, vão 12. Fotos 173 × 216, 4:5.
  Nome 20/23, peso 600, a 8. Abaixo, contagem 13/18 e seta 18.
  Entre fileiras 20. Nas quatro portas, cerca de 550 de grade.
  Duas categorias ocupam uma fileira inteira. Com três, a última
  ocupa 358 × 179. Nomes quebram por palavra, sem reticências.
- **Acervo.** Primeiro uma capa específica. Na falta dela, usar outra
  peça da categoria ou outro ângulo antes de repetir a primeira foto
  da fileira. Recorte em fundo liso inteiro com 8% de folga, cena
  enquadrada pelo foco. Se faltar foto utilizável, aplicar B à seção.
  Trocar `sizes="64px"` da linha 39 pelas larguras reais. Aumentar só o
  CSS deixaria o navegador pedir uma miniatura para uma foto de 664.
- **Painel.** A propriedade `c.capa` já é lida, mas a tag documenta que
  não chega do banco na home. Para escolher a foto, expor **Capa da
  categoria** opcional por categoria, com imagem e foco, persistir e
  devolver na leitura. Aproveitar `capa` para a URL e acrescentar
  `capa_foco`. Sem escolher capa, usar o acervo automaticamente.

**B. Índice de nomes grandes com um recorte por linha.** On pela tipografia
com seta, Piet pela economia de informação. Melhor com cinco a nove grupos,
com nomes longos ou sem uma coleção de fotos coerente.

```text
1440                                                  390
 [trama] Vestuário   14 -> | [sola] Calçados   4 ->   [trama] Vestuário   14 ->
 --------------------------+-----------------------   -------------------------
 [alça ] Feminino     5 -> | [aba ] Acessórios 4 ->   [sola ] Calçados     4 ->
                                                      [alça ] Feminino     5 ->
                                                      [aba  ] Acessórios   4 ->
```

- **1440.** Duas colunas de 656, vão 32, linhas de no mínimo 152,
  separadas por fio de 1. Foto 144 × 108, 4:3, sem caixa, nome a 24,
  38/42, peso 500, -0,035em. Conta 15/20, peso 400, seta 28 a 20.
  Se houver só duas, usar uma coluna, foto 216 × 108 e nome 44/48.
- **390.** Coluna de 358, linha mínima 96, foto 76 × 76, vão 14,
  nome 25/28, peso 500. Conta 14/18, seta 20 a 10. A conta desce
  sob nome comprido. Sem imagem, alinhar os nomes à margem. Nove
  grupos pedem cerca de 864 de lista e todos ficam à vista ao rolar.
- **Painel.** Nenhum campo novo. Recorte da foto já cadastrada,
  preferindo um detalhe real quando houver. Com só duas linhas,
  o impacto fotográfico é menor que em A.

**C. Mostrar a variedade dentro da categoria.** Maze pelo produto
solto e New Balance pela navegação por silhueta. Funciona quando os
modelos explicam a compra melhor que uma cena. Cada faixa inteira
abre a categoria. As três peças são uma amostra, sem ações individuais.

```text
1440
 Casual        14 pares ->   [ Samba ] [ Air Force ] [ All Star ]
 ----------------------------------------------------------------
 Corrida       10 pares ->   [Adizero] [ Air Zoom  ] [ NB Elite ]

390
 Casual                    14 pares ->
 [ Samba   ] [ Air Force ] [ All Star ]
 Corrida                   10 pares ->
 [ Adizero ] [ Air Zoom  ] [ NB Elite ]
```

- **1440.** Faixa de 1344. Nome e conta nos primeiros 408, vão 24,
  três fotos de 296 × 222, 4:3, vão 12. Nome 34/38, peso 500, conta
  15/20 a 8, seta 24. Distância entre faixas 24. Uma superfície comum
  do tom da loja para os recortes, sem contorno individual.
- **390.** Nome 23/26, peso 600, conta 13/18, seta 18, tudo acima
  da tira. Vão vertical 10. Três fotos 114 × 114, vãos de 8. Entre
  categorias 24. Duas peças viram duas fotos de 175, uma vira uma
  foto de 358 × 179. Sem cortar uma roupa para preencher o quadrado.
- **Painel.** Sem novo cadastro. Em `Home:284` passar até três produtos
  ativos distintos por categoria, na ordem do dono. Não montar a tira
  com três ângulos da mesma peça. Eu evitaria C em acervo curto, pois
  entregaria quase toda a primeira prateleira duas vezes.

**Regra para o molde.** No primeiro ensaio, A com 2 a 4, B com 5 ou mais
ou acervo insuficiente. C é uma alternativa de direção, não mais uma
seção. Uma categoria só vira acesso direto à primeira prateleira, com
o título da seção e o link do catálogo reunidos na mesma régua. Sem
categorias ativas com produto, ocultar a seção e só os campos das portas.

#### Do molde | da entrada ao rodapé

**1. Aviso e cabeçalho.** `CabecalhoEscolhas.tsx:18-50`,
`escolhas.css:5-21,148-153`, `acabamento.css:495-544`. O cliente lê
pedaços das frases e leva três andares de navegação ao rolar. O aviso
quadruplica as frases no DOM e repete cada uma duas vezes até na lista
acessível. Em 390, coração e sacola medem 38 × 44, contato 36 × 44.

- Em 1440, aviso de 32, texto 13/18, peso 500. Até três frases completas
  em uma linha, separadas por 32. Se não couberem, mostrar uma por vez
  com navegação manual. Abaixo, uma linha de 76 com logo de até 164 × 40,
  categorias a 14/500, busca de 304 × 44 e utilidades de 44. Até quatro
  categorias diretas, excedentes no menu “Categorias”. Com muitos nomes,
  recolher a lista antes de apertar a marca. Só essa linha fica presa.
- Em 390, aviso de 44 com uma frase e setas de 44 nas pontas se houver
  mais de uma. Texto 12/16, permitir duas linhas. Abaixo, 60 com menu,
  logo de até 142 × 32, lupa, favoritos e sacola. Ícones 21 em 44 × 44.
  WhatsApp continua no menu. Lupa abre campo de 358 × 48, fonte 16,
  com foco imediato. Manter as sugestões com foto e teclado que encontrei
  nas duas lojas. No catálogo, busca aberta. Ao rolar, só 60 ficam presos.
  Recalcular `--altura-topo` pela parte realmente fixa.

**2. Topo e atalho pelo número.** Aplicar A, B ou C acima. Com A,
cabeçalho de 108/104, campanha de 588/471 e benefícios de 64/64, a seção
de categorias começa por volta de **760/639** em vez de 983/873. A foto
de categoria começa perto de 848/711. São metas para texto curto,
sem faixa de números. Com apoio maior, deixar crescer em vez de cortar.

`Home:276-284`, `padrao/FaixaNumero.tsx:31-64`,
`padrao/AbasNumero.tsx:37-77`, `padrao.css:115-263`. As duas cópias
retiraram a chamada por razões diferentes. Na Novaire só 4 de 27 são
calçados. Na Mid falta a grade publicada. Na tag, basta uma categoria
de calçado com mais de um número inteiro válido. Manter o atalho colado
à campanha nas lojas só de calçados com grade. Em loja mista, levar
para junto de Calçados, sem empurrar Vestuário. Teclas de 64 × 56 e
52 × 52, vão 8, número 18/600 e contagem 12/400. Manter o acesso a todos
e as abas por linha. Não converter uma faixa de consulta em estoque.
Com meios números, não arredondar nem anunciar como completa a sequência
inteira de `FaixaNumero.tsx:37,54-56`.

**3. Benefícios.** `Beneficios.tsx:18-35,54-72`,
`acabamento.css:216-256,296-350`. Hoje são quatro colunas mesmo com três
itens. O ícone segue a posição, por isso há um cartão de pagamento em
“Pedido” e um presente em “Troca”. E a faixa corre logo depois do aviso.

- Em 1440, distribuir pela quantidade preenchida. Em 1344, três células
  de 448 ou quatro de 336. Altura mínima 64, fios de 1 × 24, sem ícones
  fixos. Destaque 15/600 e complemento 14/400 na mesma linha quando couber.
- Em 390, um fato inteiro por vez, 64 de altura mínima, duas setas de 44
  e gesto manual. Destaque 14/600 e complemento 13/18. Frases acessíveis
  uma única vez. Usar `beneficios.itens`. Na curadoria evitar repetir o
  aviso, sobretudo quando entrega já abre a página.

**4. Categorias.** `Home:279-284`. Inverter apenas Marcas e Categorias
e aplicar a opção escolhida. A entrada de “Acessórios” precisa continuar
visível mesmo sem prateleira própria. Usar as mesmas categorias com peça
ativa no menu, nas portas e nos filtros. Hoje `app/(site)/layout.tsx:35,52`
filtra só por categoria ativa. A grade de categorias já exclui as vazias.

**5. Marcas.** `FaixaMarcas.tsx:20-47,64-75`,
`globals.css:3264-3352`. São 167 de altura para cinco logos. Em 390 só
três ficam visíveis. Tirar o fundo de seção e a linha decorativa sob o
título. Em 1440, uma faixa de 88 com o título à esquerda em 16/600
e cinco logos de altura óptica entre 24 e 32. Símbolos compactos podem
chegar a 36. Em 390, título 15/600, vão 8 e cinco alvos de 70 × 48 em
358, vão 2, marca de até 58 × 28. Se uma assinatura longa ficar ilegível,
usar trilho de itens de 100 com o próximo aparecendo. Só mostrar setas
de 44 se houver conteúdo fora da tela, recalculando ao redimensionar.
Preservar arquivos reais, nome acessível e filtro por marca.

**6. Prateleiras.** `Home:64-98,289-308`, `Prateleira.tsx:47-86,119-136`,
`Trilho.tsx:68-102`, `globals.css:3555-3629`, `escolhas.css:157`.
O fio curto, o título, a linha, a pílula com seta em disco, outro fio e
as setas sobre a peça formam um cabeçalho para cada grupo. No celular
o botão desce sozinho, à direita, e a seta do trilho cobre o segundo par.

- Em 1440, 48 acima, título 30/34, peso 500, link do painel 15/600 sem
  cápsula, setas de 44 junto ao link, apoio a 6 e fotos a 16. Quatro
  fotos de 324 com vãos de 16. Em 390, 32 acima, título 23/26 e link
  14/600 na mesma linha de 44, apoio 14/20 abaixo, fotos a 12. Dois
  cartões de 160, vão 12, sobra de 30 do terceiro ao sangrar até a
  borda. Gesto nativo com encaixe, teclado e link para ver tudo. Parar
  o avanço automático. Sem excedente, sem setas e sem recorte lateral.
- As duas lojas pedem duas e três fileiras. Manter essa curadoria. A tag
  permite **quatro** em `Home:74,98`. O risco maior é outro. Nas linhas
  75-86, tirar ofertas e destaques pode esvaziar uma categoria e passar
  o título dela para a seguinte. Associar cada texto à categoria antes
  de eliminar fileiras vazias. Se o vínculo tiver de sobreviver a uma
  reordenação, guardar `categoria_id` na configuração da fileira pelo
  estúdio. Preservar a ordem escolhida pelo dono para os grupos.
- No fecho, `Home:300-303` sempre passa `feminino`. Evitar construções
  como “casual além destas”. Usar “Mais 2 pares” e “Ver os 14 pares”,
  calculados da categoria e do total real. Manter o cuidado de só dar
  faixa de preço quando todos têm preço.

**7. Cartão da peça.** `CardProduto.tsx:66-146`, `Look.tsx:91-112`,
`NumerosCartao.tsx:19-50`, `acabamento.css:62-107`,
`padrao.css:22-114,653-660`. A moldura do botão mede 322 × 44 e 158 × 42
na prateleira. Na Mid, sem grade e quase sempre sem preço, o nome termina
e a moldura vira o elemento mais forte. Na Novaire a mesma largura vira
um retângulo. O raio é da roupagem, o peso repetido é do molde.

```text
Novaire, grade e preço                Mid, sem grade nem preço
+---------------------+               +---------------------+
| foto            [♡] |               | foto            [♡] |
+---------------------+               +---------------------+
 Cloudtilt                             Adidas Samba Bambi
 [38] [39] +4                          Ver a peça ->
 R$ 699,99
 Ver a peça ->
```

- **Manter “Ver a peça” como ação explícita.** Botão de largura do texto,
  cerca de 104 × 44 e 96 × 44, alinhado à esquerda, texto 14/600 e 13/600,
  seta de 16 a 6, sublinhado de 1 a 4 da letra. Sem perímetro, disco ou
  preenchimento ao passar o mouse. Foco de 2 no conjunto. Nome e ação
  podem compartilhar um link com duas áreas visuais, sem englobar os
  números. A foto com vários ângulos continua virando. Tirar o único
  acesso explícito deixaria essa foto com um comportamento ambíguo.
- Foto até nome 12 e 10, nome 16/21 e 14/18, peso 500. Grade a 8, preço
  16/600 e 15/600 a 8. Ação logo depois. Quando a fileira inteira só
  tem nomes, dispensar a altura mínima de duas linhas e o empurrão de
  `mt-auto`. Alinhar pelo maior nome da fileira, sem inventar espaços
  de preço. Na grade mista, preservar o alinhamento de preços.
- Manter a foto de cena inteira o suficiente para ver bico e calcanhar.
  Em grupos só de tênis fotografados de lado, testar 1:1. Manter 4:5
  para roupa e para a grade mista. Não alternar alturas na mesma linha.
  Coração de 19 em 44, a 6 da borda, fundo claro só se a foto exigir.
  “Toque e vire” à esquerda e cores à direita permanecem separados.

**8. Banners do meio.** `Home:99-121,305-310`, `BannerMeio.tsx:86-126`,
`globals.css:3358-3458`. Hoje repetem a capa em 1348 × 449 e 358 × 358.
Na Novaire, Alo aparece antes de Calçados, longe de Feminino. Um banner
de frete no fim repete o aviso, o benefício e o bloco da loja.

- Tratar a campanha de linha como abertura da prateleira relacionada.
  Em 1440, foto 672 × 336, 2:1, e texto nos 672 restantes com recuo 40,
  título 32/36, peso 500. Em 390, foto 358 × 224, 8:5, seguida de texto
  em fluxo, título 24/27 a 14, apoio 14/20 a 6 e link de 44 a 8. Sem
  texto absoluto. Distância até as peças 16 e 12. Usar arte sem metade
  vazia e prévia dos dois cortes. Na Mid, abrir Corrida com Air Zoom.
- Escolher a fileira pelo estúdio na montagem, usando o slug real.
  Se o dono precisar mudar a posição, novo `banner_linha.categoria_id`
  em Site. Sem vínculo, manter a posição atual. Preservar cupom e frete
  quando forem campanhas publicadas. Se só repetirem informação, não
  habilitar a parte nem no mapa nem no painel. Nenhum campo ligado
  pode simplesmente sumir por CSS.

**9. A loja no pé e o rodapé.** `app/(site)/layout.tsx:56-83`,
`padrao/BlocoLoja.tsx:34-69`, `padrao.css:387-469`,
`Rodape.tsx:51-69,104-164,190-196`, `globals.css:917-1033`.
O bloco escuro traz dados úteis. Depois vêm contato repetido, uma coluna
só para o selo e o espaço de pagamentos mesmo sem bandeiras. Em 390 o
rodapé sozinho ocupa 882 na Novaire e 847 na Mid.

- Manter o bloco escuro. Em 1440, duas colunas 5:7, vão 48, padding
  vertical 48. Em 390, coluna única, padding 28, título 26/29 e fatos
  com mínimo 48. WhatsApp cheio de 48, Instagram e mapa como links de
  44, sem mais duas cápsulas. Sem cidade, endereço, horário ou foto
  confirmada, não criar decoração para ocupar o lugar.
- Se houver foto da operação, mostrar uma cena real, 320 × 240 ou
  358 × 201, junto do nome na home. Nas outras páginas, versão compacta
  sem repetir a foto. Novo campo opcional `garantias.foto_loja`, com
  texto alternativo e foco. Há `loja.foto` no pacote, mas ligar a parte
  `loja` inteira traria outros campos sem uso. Reutilizar se essa parte
  já for exibida por inteiro. Não usar a mansão como fachada.
- No rodapé, substituir a coluna do escudo por link discreto ao relatório
  do Google, sem prometer certificação. Em 1440, duas ou três colunas
  conforme conteúdo, 32 de padding, links 14/22. Em 390, contato direto,
  “Institucional” e “Pagamento” em aberturas de 52 se preenchidas,
  links internos de 44, base legal 13/19. Meta de até 360 fechado.
  `Marca.tsx:43-59` e `Rodape.tsx:194-196` ainda chamam RR, inclusive
  no nome acessível. Na próxima tag, usar a arte oficial de razeira.studio
  com ponto rosa, 112 × 22 no máximo, sem máscara monocromática.

#### Do molde | da busca até o pedido

**10. Catálogo, busca e filtros.** `app/(site)/catalogo/(lista)/page.tsx:32-35`,
`Catalogo.tsx:57-94,116-141,187-232,247-342,352-384,422-448`,
`vitrine.css:38,81`, `globals.css:2153-2173`. No celular da Mid, acima
do primeiro tênis aparecem duas buscas, dois totais e uma mistura de
categorias e marcas. Em [Samba](https://midshoes.vercel.app/catalogo?busca=Samba)
a busca superior está vazia, a segunda diz Samba, a apresentação diz
24 pares e a contagem diz 5 peças. Em
[Ralph Lauren](https://novaire-club.vercel.app/catalogo?marca=Ralph%20Lauren)
a apresentação diz 27 e o resultado tem 14.

- **Uma busca.** Nas rotas de catálogo, deixar um só campo visível ligado
  ao estado da lista e à URL. Em 1440, 360 × 46 na linha do título.
  Em 390, 358 × 48 abaixo dele, corpo 16. A lupa do cabeçalho leva o
  foco a esse campo. Preservar busca por nome e marca, limpar com um toque,
  voltar da ficha no mesmo ponto e abrir links filtrados. Manter a busca
  com sugestões nas outras páginas. A linha `catalogo.linha` fica na
  abertura geral. Em resultado filtrado, mostrar só o contexto e o total
  atual, por exemplo “Samba · 5 pares”.
- **Ordem visual.** Título 36/40 e 26/30, peso 500. Categorias em links
  de 44 com fio inferior de 2 no ativo. Em 1440, marcas à direita, em
  grupo identificado. Em 390, “Marcas” como primeiro acesso de 80 × 44
  à lista de marcas, ao lado das categorias. Trazer o item ativo à vista.
  Em Acessórios a opção selecionada aparece cortada no extremo direito.
  Contagem à esquerda, ordenar e filtrar à direita, altura 48, sem caixa
  em volta da barra. Meta para a primeira foto sem filtros, y até 350
  e 390 respectivamente. Filtros ativos removíveis podem aumentar a altura.
- **Gaveta.** Largura 400 e 358, padding 24 e 16. Alvos mínimos 44,
  vão 8. Hoje a Novaire junta 36 a 44 e depois G, GG, M, P, PP.
  Separar “Numeração” de “Tamanho” pela categoria da peça. Ordenar letras
  PP, P, M, G, GG, sem perder valores especiais. Rodapé de 64 com
  “Ver resultados” e contagem, preservando “Limpar”. O botão Filtrar
  só entra se houver opções úteis.
- **Preço parcial.** Na Mid só 2 dos 24 têm valor no cadastro conferido.
  Mesmo assim, a gaveta apresenta R$ 110 a R$ 125 como intervalo do
  catálogo inteiro. Aplicar a regra de `Prateleira.tsx:50-55` ao conjunto
  relevante antes do filtro de preço. Sem cobertura completa, suprimir
  intervalo e ordenação por preço. Limpar também parâmetros de preço
  incompatíveis na URL. Sem grade publicada, nada de filtro por número.
- **Grade.** Quatro colunas de 324, vãos 16 e linhas a 48. Duas de 173,
  vãos 12 e linhas a 32. Na Mid, “Ver mais 12” leva a 23 de 24 e sobra
  “Ver mais 1”. O editorial ocupa uma vaga e reaproveita uma arte
  quadrada em 173 × 323 ou 173 × 394. `lib/editorial.ts:17-29`,
  `escolhas.css:208-217`. Colocá-lo **entre** as fileiras após a oitava
  peça, fora da contagem. Foto de 264 × 176 ou 120 × 120 com legenda
  ao lado, título 22/25 e 18/21. Só no catálogo geral, sem busca,
  categoria ou filtro ativo. Mostrar 12 produtos por vez, absorver a
  última leva quando restarem até quatro. Testar 24 e 27 com a volta
  à lista. Nunca sugerir Alo Yoga no meio de uma seleção de Ralph Lauren.

**11. Página da peça.** [Cloudtilt](https://novaire-club.vercel.app/produto/cloudtilt)
e [Samba Bambi](https://midshoes.vercel.app/produto/adidas-samba-bambi).
O primeiro tem duas fotos, preço, duas cores e grade. O segundo tem
quatro fotos, cor única, sem preço e com número consultado. Em 390 o
botão no corpo começa em y=1339 e 939, respectivamente. Existe uma barra
fixa antes disso. No Cloudtilt ela ocupa a área do nome na primeira tela.

- **Galeria.** `Peça:111-133`, `GaleriaProduto.tsx:56-108`,
  `padrao.css:474-519`. Em 1440, usar 864 de galeria, vão 48 e coluna
  de 432. Miniaturas de 72, vão 8, sem setas verticais quando todas
  couberem. Foto principal com teto de 680. Na segunda foto do Samba
  o corte do computador come a frente do tênis. Calcular o encaixe
  pela imagem ativa dentro de um palco estável. Se o corte comprometer
  a peça, mostrar inteira. Em 390, calçado de lado em 390 × 390,
  roupa até 390 × 488, miniaturas de 52 a 8. Usar gesto e contador
  discreto com setas de 44 no trilho inferior, liberando a foto.
  Uma foto dispensa trilho. Sem moldura dupla.
- **Escolha.** `Peça:132-184`, `CompraProduto.tsx:85-109,145-210`,
  `padrao.css:520-547`. Nome 34/38 e 26/29, peso 500. Preço 24/600
  e 22/600 a 8. Entre grupos 20 e 16. Hoje a ficha exibe “Cor: branco,
  preto”, bolinhas e um seletor para a mesma coisa. Unir em opções
  com nome e amostra, altura 44, selecionada com contorno de 2 e estado
  anunciado. Uma cor vira texto simples. Só sincronizar foto e cor
  quando houver vínculo explícito. Revalidar o número ao trocar a cor.
  Preservar as teclas de 52 × 48, vão 8, esgotado riscado e “Meça o pé”
  com alvo 44. Sem grade, manter o campo de consulta de 48, fonte 16.
- **Pedido.** `CompraProduto.tsx:74-82,124-134,214-239,259-267`,
  `globals.css:2266-2307`. Ao selecionar 38 aparece “Pedir no 38” mesmo
  faltando a cor. Até completar, indicar a próxima escolha e levar o
  foco ao controle. Depois, “Pedir no WhatsApp” com a escolha ao lado.
  Um botão cheio de 56 e sacola secundária de 48 a 10. Barra móvel de
  72 mais área segura, botão de 48. Observar o botão principal, com
  desconto do cabeçalho fixo, em vez do `div` que inclui recado, sacola
  e compartilhar. Assim o botão reaparece ao descer mesmo com o recado
  aberto. Reservar rolagem no fim e evitar duas ações principais visíveis.
- **Guardar e compartilhar.** `CompraProduto.tsx:62-71,239-255`,
  `padrao.css:591-626`. Trocar a grade de três células de 64 e 71 de
  altura por uma linha sem caixa com “Guardar” e “Compartilhar” de 44,
  ícones 18, texto 14/500 e vão 24. Um toque em Compartilhar oferece
  “Enviar pelo WhatsApp”, “Copiar link” e o compartilhamento do sistema
  quando disponível. Opções de 48, confirmação de cópia e retorno de
  foco ao fechar. A ação de enviar a um amigo fica distinta do pedido.
- **Depois da compra.** `OutrosNoNumero.tsx:37-69`,
  `escolhas.css:228-230`, `Peça:175-210,241-262`. Recolher a segunda
  grade sob “Ver outros pares no meu número”, alvo 48. Ao abrir,
  aumentar 40 para 44. Manter um fato decisivo de entrega ou troca
  perto da compra e os demais em detalhes. Em 1440 usar o espaço
  sob a foto para descrição e detalhes, hoje empurrados para baixo
  pela coluna direita. Em 390, aberturas de 52, sem repetir o nome
  como título da descrição. Relacionados e dúvidas alinhados à
  esquerda em 26/30 e 22/26, sem a caixa em volta da prateleira.

**12. Sacola.** `app/(site)/sacola/page.tsx:6`,
`ListaEscolhas.tsx:30-47,74-80`, `PainelEscolhas.tsx:64-67`,
`escolhas.css:65-95,128-144,154-160`. A gaveta resolve melhor a hierarquia
que a página. Na página, “Continuar escolhendo” aparece antes do resumo.
“Limpar sacola” quebra em duas linhas ao lado do título com uma única peça.

- Em 1440, lista de até 760 e resumo de 360, vão 40. Foto 104 × 130,
  nome 18/22 e preço 18/600. Linha com divisória de 1 e padding 20,
  sem uma caixa por item. Quantidade e remover junto da peça. Resumo
  preso a 20 do cabeçalho. Em 390, foto 80 × 100, texto 16/21,
  controles de 44, vão 12. Mover “Limpar” para o fim, com confirmação.
- Página móvel com subtotal e ação em barra de 80 mais área segura,
  laterais de 16, botão de 50, reserva igual no fim da página.
  “A confirmar” se faltar preço. Ao revisar erro, exibir motivo e
  levar ao item. Não duplicar o botão do resumo. Na gaveta só os
  itens rolam. Retirar `max-height:55dvh` e `overflow:auto` do resumo
  compacto, mantendo total e pedido acima das ações secundárias.
  Elevar os botões de quantidade de 40 para 44 também na gaveta.
  Preservar conferência de valor, variação, disponibilidade e quantidade.
- Vazia, substituir “Suas escolhas”, título, instrução e caixa com outro
  título por “Sua sacola está vazia”, uma explicação e “Explorar peças”.
  Coluna de 520 e 358, alinhada ao conteúdo, título 32/36 e 26/30,
  apoio 15/22, ação de 48 a 20. Sem simular um pedido.

**13. Favoritos.** `app/(site)/favoritos/page.tsx:4`,
`ListaEscolhas.tsx:75-76`, `Escolhas.tsx:26-45,68-71`,
`escolhas.css:65-74,115-127,155`. Uma peça ocupa só o primeiro quarto
da tela grande. O aviso sobre onde ela fica salva vem depois de toda
a lista. Mover “Neste navegador” para junto do título, 14/20.
Uma única peça usa linha de até 640 com foto 144 × 180 ou 104 × 130
e os dados ao lado. Duas ou mais usam o cartão revisto, quatro e duas
colunas, sem aumentar as duas primeiras até meia tela. Na gaveta,
manter as cinco primeiras e o acesso a todas. Com uma, basta remover
pelo coração de 44. Vazio, “Seus favoritos estão vazios”, orientação
de um toque e acesso ao catálogo nas mesmas medidas da sacola.

**14. Página não encontrada.** `app/not-found.tsx:10-15`,
`app/(site)/not-found.tsx:25-87`, `globals.css:2492-2604`.
O mesmo texto afirma que uma peça saiu mesmo em URL digitada errada.
Em 1440 sobra quase toda a direita. No celular há dois campos de busca.
Usar `nao_achou.titulo` para “Não encontramos essa página” e
`nao_achou.linha` para orientar a busca sem afirmar venda.

- Em 1440, coluna de 480 para título 40/44, busca 480 × 50,
  categorias e contato. Vão 48 e quatro produtos em duas colunas à
  direita. Em 390, aviso “404” de 12, título 28/31, busca de 358 × 48,
  links de 44, vitrine 2 × 2 a 24. Manter a busca GET própria da página
  e fazer a lupa do cabeçalho focá-la. Um botão cheio para buscar,
  “Ver tudo” em texto. Título da vitrine sem tarja, 24/28 e 21/25.
  Manter status 404, o convite de mandar print e a prioridade de destaques.

#### Só da roupagem ou do acervo

**Mid Shoes.** Conservar o marinho `#172c5a`, o azul de ação `#1f4c96`,
o fundo `#ebf0f6` e a Gabarito. Na proposta A eu usaria 700 no nome da
campanha e 600 nas categorias. A expressão já vem da foto no pé. Tiraria
o sublinhado de “cinco versões” e a montagem de duas meias fotos na capa.
O mesmo Samba na cadeira aparece também no frete. Reservá-lo para a ficha.
Pedir um enquadramento contínuo no pé para a campanha, outra cena de uso
para Casual e a passada para Corrida. São orientações de foto a produzir.

- `midshoes/app/ms-marca.css:23-42,153-183` e `app/globals.css:1896-1903`
  do molde. No [404 da Mid](https://midshoes.vercel.app/nao-existe-revisao-1440)
  medi **`#172c5a` sobre `#172c5a`** em “Na vitrine agora” a 1440 e
  390. A regra geral de h2 da loja vence a cor da tarja. Tirar o fundo
  ou, se a tarja ficar, usar `#fff` no texto. Na Novaire há contraste.
- No celular, “Nike Air Zoom em quatro cores” começa dentro da área
  fotografada, assim como o título de frete encosta na emenda. A loja
  removeu o véu e aplicou marinho sobre cena. Até o novo bloco, reservar
  fundo liso `#ebf0f6` para **toda** a legenda, com 16 de padding e altura
  livre. Na Novaire, a área lisa da arte atual já acomoda a legenda.
- `midshoes/data/conteudo.config.ts:133,145,159-160,173-186`.
  “Curadoria selecionada e preço justo” ocupa aviso, catálogo e benefício.
  Eu usaria “Entrega para todo o Brasil” no aviso e deixaria a consulta
  de numeração perto da escolha. Se o banner vende Air Zoom, filtrar por
  Air Zoom e conferir os resultados ou manter “Ver os Nike” com chamada
  sobre Nike. O link atual abre a marca toda.

**Novaire.** Conservar a pedra `#eeebe5`, a tinta `#16181d`, a serifa
de peso 400 e o raio de 2. `novaire-club/app/nv-marca.css:18-40,99-109,115-161`.
Aqui “Ver a peça” já é reto. A largura continua dominando. Usar a
serifa a 38/42 e 28/31 no topo A, sem forçar negrito. Para as portas,
polo aberta, tênis de perfil, conjunto em uso e boné de três quartos.
Evitar a mesma polo dobrada da primeira posição do trilho. No terceiro
banner a cena da mansão muda a linguagem, mas não identifica uma peça.
Daria prioridade às campanhas de Ralph Lauren e On Running.

- `novaire-club/data/conteudo.config.ts:162-189`. Aproximar Alo Yoga de
  Feminino. Manter a informação específica dos pedidos até as 12h no
  aviso. A arte de frete com sandália e boné pode sair se só repetir
  isso. Não inventar logo para as duas marcas sem arquivo.
- Em ambas as cópias, `app/(site)/(inicio)/page.tsx:275` explica a
  retirada local da faixa do número. Essa ausência compartilhada não
  descreve a tag. O rodapé de prévia também é intencional nestas amostras.

#### Painel | o que o Claude precisa levar junto

A proposta é para lojas novas. Não alterar as cópias nem os demais desenhos.
Conferi o código instalado de `@vitrine/plataforma` 2.3.4. Mesmo as opções
sem campo novo exigem prévia e instruções coerentes no pacote.

| Mudança | Quem controla e onde aparece |
|---|---|
| Topos A e B | Dono em Banners. Reusar `foto`, `celular`, `alt`, `foco`, `titulo`, `linha`, `botao`, `href`, `ordem` e `ativo`. A composição é escolha do estúdio. |
| Topo C | Mesmo cadastro e novo `produto_ids`, de zero a dois IDs ordenados, com seleção pelo dono. Incluir na validação, gravação, leitura e prévia. |
| Sem banner | `topo.frase`, `topo.linha` e `topo.botao` já existem. As imagens de `Home:266-272` são caminhos fixos. Para troca pelo dono também nesse estado, novos `topo.foto` e `topo.foto_celular` com foco e descrição. Sem esses campos, oferecer a foto editável como um único banner ativo. |
| Categorias | Título existente. A usa fotos de peças ou `capa` e `capa_foco` por categoria, editáveis pelo dono. B e C funcionam sem novos campos. A estrutura e o critério de quantidade ficam com o estúdio. |
| Prateleiras e meio | Textos, artes, cupom e links existentes. Vínculo estável da fileira por `categoria_id` é estrutural. `banner_linha.categoria_id` só se o dono puder escolher a fileira. |
| Loja no pé | Contato e garantias atuais. Foto opcional `garantias.foto_loja`, com foco e descrição, editável pelo dono se habilitada. Sem prova real, fica fora. |
| Restante | Derivar contagens, singular, preço e disponibilidade do cadastro. Rótulos de interface são comuns. Textos comerciais e os seis textos do 404 continuam no registro da loja. |

**Três cuidados para não quebrar o um para um.**

1. **Cortes e controles.** No pacote, `lib/tipos.ts:112-137`,
   `painel/PainelBanners.tsx:329-355,422-510,563-636` e
   `lib/acoes.ts:789-842`. Hoje a tela avisa contra imagens de computador
   abaixo de 1,8:1 e de celular acima de 0,9:1. Os cortes propostos
   disparam avisos antigos. Atualizar ajuda, proporções, prévia e validação
   juntas. No Padrão novo, retirar da edição os controles sem efeito
   `posicao`, `lado`, `letra` e `titulo_na_arte` e conservar os valores
   legados. Não migrar à força banners antigos com título desenhado.
   Tratar a foto móvel **por banner**. Se faltar, usar a horizontal com
   foco e mostrar o corte na prévia. Uma falta não invalida as demais.
   Carregar prioritariamente só a imagem inicial correspondente à largura.
2. **Mapa e permissões.** `data/conteudo.config.ts:40-54,130-208`,
   pacote `lib/catalogo-secoes.ts:121-174,359-375,448-516,558-574` e
   `lib/desenho-do-site.ts:101-102`. O Padrão hoje devolve as ajudas
   sem adaptação. Atualizar a ordem de categorias e marcas, a faixa do
   número quando houver, os formatos dos banners do meio e a posição
   de cada fileira. Benefícios e garantias esperam quatro registros.
   Manter os quatro espaços compatíveis e exibir só os preenchidos,
   ou mudar tipo e validação juntos. Não apagar `descoberta` ao ocultar
   as portas, pois ela também controla ofertas, sacola e favoritos.
3. **Fotos.** Em Site, o padrão do pacote para foto e link é do estúdio.
   Para o dono trocar as artes habilitadas do meio e as novas fotos,
   declarar `quem: "dono"` nesses campos, conferir a gravação em
   `lib/acoes.ts:698` e testar a troca. Campos estruturais seguem
   “Do estúdio” com “Pedir ao estúdio”. Não liberar indiscriminadamente
   todas as fotos e links. Versão da loja e do molde alinhadas com a
   versão que trouxer essas mudanças.

#### O que não mexer e como decidir pelos prints

- **A marca de cada loja.** Preservar logo em arquivo, paleta, família e
  qualidade própria das fotos. Não impor a letra nem a cor do estúdio.
- **A compra pelo número.** Manter seleção antecipada no cartão, três
  alvos no estreito e cinco no largo, “+N”, estoque real, consulta quando
  faltar grade e exceção de acessório. É o atalho que justifica conservar
  esses controles mesmo com cartões mais leves.
- **O que evita retrabalho para o cliente.** Sugestões com foto, volta
  com filtros e posição, favoritos no navegador, sacola por variação,
  recado recolhido, um caminho principal pelo WhatsApp e o 404 útil.
  Preservar também o tratamento distinto de cena e fundo liso, o original
  da imagem e movimento reduzido.
- **Primeira rodada de prints.** Mesma loja, fotos da mesma campanha,
  fonte e largura reais. Variar só o topo A/B/C com portas A constantes.
  Depois fixar o topo escolhido e variar só as portas A/B/C. Ver a dobra
  e a transição até a primeira fileira em 1440 × 900 e 390 × 844. Incluir
  o cartão com e sem preço em escala real. Conferir ainda um nome longo,
  duas, quatro e nove categorias, uma arte móvel ausente e uma sacola
  com um e com vários itens. Fazer a comparação antes de aplicar ao molde.

**Alcance.** Vi as duas homes, os três banners de cada uma, sugestões,
catálogos, filtros abertos, resultados, categorias, “Ver mais”, as duas
fichas citadas, troca de foto, escolha ou consulta de número, sacola e
favoritos vazios e com item, gavetas preenchidas e URL inexistente nas
duas larguras. Também conferi o boné da Novaire na sacola móvel. Capturas
em memória. Não testei aparelho físico, compra ou compartilhamento externo,
formulários, painel logado, múltiplos itens na sacola, fluxo de esgotado
nem faixa do número em execução. As seis propostas são desenhos em ASCII
e medidas para os próximos prints. Sem build, servidor ou mudança no molde.

### 14/12/2026 | Segunda opinião sobre anunciar a /loja-online

Manter a mídia fria pausada por enquanto. A página no ar oferece montagem
por R$ 1.990 e R$ 249,90 por mês após a entrega. A Iconic demonstra a
compra. O depoimento comprova atendimento e agilidade. Na leitura de
11/11, a versão anterior recebeu 3 envios em 15 visitas por R$ 40,91,
um barrado pelo @. O levantamento de 24/11 não atribuiu fechamento ao
L16 ou L18. O diagnóstico de 13/12 e a correção da fila de 14/12 não
confirmam cliente com pagamento em operação.

Eu testaria primeiro a oferta com cinco lojistas que já vendem pelo
Instagram e precisam fechar o pedido sem responder cada mensagem.
Confirmar interesse nos dois valores antes de produzir a amostra. Com
um piloto pago e uma compra real autorizada para demonstração, testar
vídeo da escolha ao pedido pago no painel. Medir conversas qualificadas
e contratos. Opinião para o Rafael decidir. Sem envio nem alteração de mídia.

### 14/12/2026 | Reformulação da /loja-online e criativo para anúncio

Rafael decidiu anunciar e quer preparar primeiro a página e a peça. Esta
é a proposta para aprovar antes de o Claude aplicar. Assumi Instagram,
vídeo vertical com o Rafael e destino na `/loja-online`. O público é quem
já vende pelo Instagram e ainda precisa combinar o pagamento no direct.

**A ideia que eu escolheria.** Acompanhar uma compra dos dois lados do
balcão. O cliente vê “Pagamento aprovado”. No corte, o lojista vê “Pago”
no painel. O anúncio abre a pergunta e a página mostra a resposta até
para quem está com o som desligado. A amostra entra como convite para
ver a própria marca ali.

#### 1. O que corrigir antes de usar as imagens

- **O pedido 1048 muda de peça e de valor.** Em
  `public/assets/demo/loja-online-compra-celular.mp4`, aos 8s aparece
  Samba OG Rosa Renda, aos 12s o 41, aos 24s o Pix de R$ 397,90 e aos
  27,7s o pedido 1048. Em `loja-online-painel.mp4` e
  `loja-online-painel-modelo.mp4`, aos 10s, o 1048 é um NB 9060 Azul
  Bebê, 41, de R$ 663,90 com frete. Também aparece “Pedir no WhatsApp”
  antes da sacola. Regravar uma simulação contínua na Loja Modelo.
  Conferir peça, variação, frete, total, número e baixa no estoque
  nas duas pontas, inclusive nas capas. Manter o rótulo “Demonstração”
  durante toda a sequência. Sem QR utilizável, dados de comprador ou
  comprovante de venda real.
- **Uso da marca.** O cofre, `4 Máquina/pagina-loja-online.md`, linhas
  96 a 100, pede o aceite do Luciano para mídia com a simulação da
  Iconic. Não encontrei confirmação. Escolheria a Loja Modelo também
  no topo da página que recebe o anúncio. Para gravar a primeira versão
  hoje, o roteiro abaixo usa só o Rafael e o recorte neutro do painel.
- **O produto demora a aparecer.** Em 390 × 844 a página abre com um
  anúncio de tênis dentro da moldura. O vídeo começa em y=475 e só
  mostra o Pix perto de 24s. O painel começa em y=4112. Em 1440 × 900
  os vídeos começam em y=707 e y=4304. As fotos de clientes e a frase
  do Luciano mostram o trabalho e o atendimento do estúdio. Separar
  essa prova da demonstração do pagamento.

#### 2. A primeira tela que eu aprovaria para o primeiro teste

`components/loja-online/LojaOnline.tsx`, linhas 231 e 257 a 310.
CSS local em `components/loja-online/noite.module.css`, linhas 62 a 84
e 213 a 222. Não alterar o topo compartilhado da vitrine.

> **Do Instagram**<br>
> **ao pedido pago.**
>
> O Razeira Studio monta a loja online da sua marca. Seu cliente escolhe
> o tamanho, calcula o frete e paga com Pix ou cartão sem esperar você
> responder no direct.
>
> R$ 1.990 para montar a loja.<br>
> R$ 249,90 por mês só depois da entrega.
>
> Veja uma amostra com as suas peças em até 24h, sem custo.
>
> **Mandar o @ da minha loja**

```text
1440 x 900
  r.                                              Vamos conversar

  Do Instagram                    | Demonstração                 |
  ao pedido pago.                 |                              |
                                  |      Pagamento aprovado      |
  O Razeira Studio monta...       |          Pedido 1048         |
                                  |                ↓             |
  R$ 1.990 para montar a loja.    |      No painel da loja       |
  R$ 249,90 por mês...            |      Pedido 1048    Pago     |
                                  |                              |
  Veja uma amostra...             |      Tamanho 41 · 1 par      |
  [ Mandar o @ da minha loja  → ] |      Pronto para enviar      |

390 x 844
  r.               Vamos conversar

  Do Instagram
  ao pedido pago.

  O Razeira Studio monta...
  [ Demonstração                  ]
  [ Pagamento aprovado            ]
  [ Pedido 1048            Pago   ]

  R$ 1.990 para montar a loja.
  R$ 249,90 por mês só depois
  da entrega.

  Veja uma amostra com as suas
  peças em até 24h, sem custo.
  [ Mandar o @ da minha loja  → ]
```

- **1440.** Coluna de 1152 px com 520 de texto, 56 de intervalo
  e 576 de imagem. Início a 128 px do alto. Manchete 72/72 px,
  peso 400, espaçamento de -0,04 em. Apoio 19/27 px, preços 18/25 px
  com valores em 600, amostra 16/23 px. Intervalos de 20, 24, 20 e
  12 px. Botão de 56 px de altura. Demonstração em 576 × 540 px com
  recortes ampliados da interface. Usar o mesmo número como ponto
  fixo na passagem da confirmação para o painel.
- **390.** Margens de 20 px. Começar a 96 px do alto, manchete 46/46 px,
  mesmo peso e espaçamento. Medi as linhas na Schibsted carregada,
  265 e 314 px para 350 disponíveis. Apoio 16/23 px. Entre o texto
  e os preços, recorte de 350 × 164 px em vez do navegador inteiro.
  Mostrar confirmação e situação do pedido em duas linhas legíveis
  de 18/23 px. Preços 16/22 px, amostra 15/21 px, intervalos de 16 px
  e 12 px antes do botão de 350 × 52 px. Alvo de mostrar os dois
  valores e o botão até y=800, sem cortar texto com altura fixa.
- **Imagem em movimento.** Capa já mostra os dois lados. Sequência
  de 8s com escolha do tamanho (0 a 2), CEP e frete (2 a 4), Pix ou
  cartão (4 a 5), pagamento aprovado (5 a 6) e pedido pago (6 a 8).
  Pausa acessível. Sem movimento automático com redução de movimento.
  Em tela estreita, mudar o recorte a cada passo. Evitar reduzir uma
  tela de computador inteira até caber em 350 px.
- **Preservar** o arquivo do símbolo, o preto #0b0b0c, o texto #f5f5f3,
  o verde #2fc983 em “ao pedido pago.”, a grade discreta, os cantos
  de 46/28 px e o rosa #e31b62 na ação principal. Manter o texto
  do botão escolhido pelo Rafael. Ele prepara para o campo do @.

#### 3. A página depois do topo, na ordem de leitura

Linhas de `components/loja-online/LojaOnline.tsx`. Títulos em 48/50 px
e 32/35 px, peso 400, alinhados à esquerda. Respiro vertical de 88/48 px.

1. **“O que chega pra você quando o cliente paga?”** Trazer o painel
   das linhas 550 a 556 e 681 a 692 para cá. Mostrar o detalhe do pedido
   aberto e ampliar a grade de tamanhos. “Você vê a peça, o tamanho e a
   entrega no painel. O estoque baixa com a venda. Vendeu no balcão?
   Você atualiza pelo celular.” Abaixo, uma linha de confiança. “O valor
   entra na conta da sua loja no Mercado Pago. As taxas são as do
   Mercado Pago.” Em 390, recorte em 350 × 260 px com texto mínimo de
   16 px. Em 1440, imagem de 620 px ao lado do texto. Tirar a seção
   “Para quem é” das linhas 657 a 665. A fala de abertura e esta cena
   já mostram para quem serve.
2. **“Como fica uma loja com a sua marca?”** Linhas 614 a 621.
   Manter fotos, nomes e depoimento literal publicado. Legenda junto
   às fotos, “Estas vitrines foram criadas pelo estúdio e recebem
   pedidos pelo WhatsApp. A loja online também recebe o pagamento.”
   Manter a apresentação curta de quem faz logo depois, linha 697.
3. **“Quanto custa a sua loja online?”** Linhas 667 a 675 e 699 a 720.
   Juntar etapas e preço. Abrir com “Em até 24h, o estúdio manda pelo
   WhatsApp uma amostra com peças do seu Instagram, sem custo. Se
   gostar, você decide se quer contratar.” Cartão preto, “R$ 1.990
   para montar. No Pix ou em até 12x no cartão, com juros. Loja pronta
   em até 15 dias úteis.” Cartão claro, “R$ 249,90 por mês só depois
   da entrega. Inclui hospedagem, relatórios e suporte do estúdio.”
   Em 390, empilhar com 12 px entre eles, padding de 22 px e valor
   em 42/44 px. Em 1440, duas colunas com 16 px de intervalo e
   valores em 68/72 px. Mover o botão para **depois dos dois cartões**.
   Hoje ele aparece antes da mensalidade no celular. CSS, linhas
   164 a 174 e 222. Ocultar a ação flutuante durante toda a oferta
   e com o formulário aberto, linhas 563 a 588.
4. **“Antes de pedir a amostra”**. Perguntas das linhas 597 a 607
   e 734 a 753 antes do convite final. Começar por “A amostra já
   recebe pagamentos?” Resposta sugerida, “A amostra serve para ver
   como a loja fica com as suas peças. O pagamento é configurado na
   montagem da loja contratada.” Seguir com conta e taxas, frete e
   retirada, atualização de peças e suporte. Levar para a última
   pergunta o abatimento para cliente atual, hoje na linha 714.
   Assim o visitante novo não confunde R$ 991 com o preço de entrada.
5. **“Quer ver a sua marca aqui?”** Linhas 725 a 733. “Mande o @
   da loja. Em até 24h, você recebe a amostra no WhatsApp, sem custo.”
   Repetir a ação principal. No formulário, linhas 110 a 215, manter
   WhatsApp e @. Título “Peça uma amostra da sua loja online”.
   Trazer os dois preços para antes do envio em 15/21 px. Botão
   “Pedir minha amostra”. Após envio, “Pedido recebido. O estúdio vai
   mandar a amostra no seu WhatsApp em até 24h.” Preservar a ajuda
   para @ recusado e conferir os outros usos de `FormAmostra`.

**Manutenção.** Usar `IMPLANTACAO`, `MENSAL` e `LOJA.prazo`, de
`lib/oferta-performance.ts`, linhas 72 a 89. Na linha 84, propor
“Sacola com várias peças e pagamento por Pix ou cartão”. Verificar
os demais usos do texto compartilhado. Na descrição de
`app/(pt)/loja-online/page.tsx`, linhas 23 a 25, abrir com “Loja online
para quem vende pelo Instagram. Seu cliente escolhe o tamanho, calcula
o frete e paga por Pix ou cartão.” Manter os dois valores dinâmicos.
Nenhum campo novo no painel ou no formulário.

#### 4. Criativo de Instagram | O cliente gostou. Onde ele paga?

**Gravar três aberturas e um corpo só.** Primeiros 5 segundos. Testaria
A primeiro. A pergunta identifica quem já vende e mostra exatamente em
que momento a loja online ajuda. B parte da rotina e C começa pelo painel.

| Versão | Fala do Rafael | Primeiro quadro |
| --- | --- | --- |
| A | “Você vende pelo Instagram. O cliente gostou. Onde ele paga?” | Rafael olha para a câmera, celular na mão. Na última pergunta, vira a tela. |
| B | “Você tá atendendo no balcão. Quem manda o Pix pro cliente do Instagram?” | Rafael dobrando uma camiseta. O celular acende ao lado e ele continua dobrando. |
| C | “Olha o que aparece pra você quando alguém paga na sua loja online.” | Abrir no detalhe “Pedido 1048 · Pago” com “Demonstração” visível. Cortar para o Rafael. |

**Corpo comum.** Gravar a fala corrida, com pausa curta depois de
“pago”. Usar a voz por cima das telas. Tempo estimado de 32s com A.

| Tempo | Fala | Imagem e texto em tela |
| --- | --- | --- |
| 5 a 12s | “Na sua loja online, ele escolhe o tamanho, calcula o frete e paga com Pix ou cartão.” | Rafael aponta para o celular. Entram, uma por vez, as palavras “Tamanho”, “Frete”, “Pix ou cartão”. |
| 12 a 16s | “E aqui no seu painel o pedido já aparece pago.” | Aproximar só o cabeçalho do pedido da Loja Modelo. Segurar o estado “Pago” por 2s. |
| 16 a 24s | “O estúdio monta sua loja por mil novecentos e noventa reais. A mensalidade só começa depois da entrega.” | Voltar ao Rafael. Manter as duas linhas juntas, “R$ 1.990 para montar” e “R$ 249,90 por mês após a entrega”. |
| 24 a 32s | “Quer ver com as suas peças? Toque em Saiba mais e mande o arroba da loja. A amostra chega no WhatsApp em até vinte e quatro horas, sem custo.” | Rafael volta a olhar para a lente. Fechar com “Amostra com as suas peças” e “Em até 24h, sem custo”. Deixar o botão para o Instagram. |

**Como filmar sem depender da Iconic.** Plano do peito para cima, lente
na altura dos olhos, luz de janela de lado, uma arara ou balcão ao fundo.
Sem abrir com logo ou foto de um único tênis. Para o plano do painel,
usar `public/assets/demo/loja-online-painel-modelo.mp4` em torno de 10s.
Recortar o alto da coluna direita, só número e situação. Sobrepor
“Demonstração” em tamanho legível. Omitir produto, preço da peça e
dados pessoais. A primeira versão só mostra o lado do lojista. Quando
houver a simulação coerente, substituir as três palavras em sequência
pelos toques reais e cortar da aprovação para o pedido na mesma posição.

**Edição.** Master vertical de 1080 × 1920 px. Como margem de trabalho,
manter rosto e informação principal entre x=84 e 930 e y=300 e 1540.
Gerar também enquadramento 1080 × 1350 px reposicionando as legendas.
Schibsted 600 em 68/72 px na pergunta e 48/56 px nas legendas, duas
linhas por vez. Preços em 52/60 px sobre #0b0b0c, os dois com o mesmo
contraste. Nos 8s de preço, a própria cartela faz a legenda. Conferir
sem som no celular e na prévia de cada posicionamento. Sem selo de
promoção ou botão desenhado sobre o vídeo.

**Texto do anúncio para colar**

> Seu cliente escolheu a peça pelo Instagram. Ele precisa esperar você
> mandar o Pix?
>
> O Razeira Studio monta a loja online da sua marca. O cliente escolhe
> o tamanho, vê o frete e paga com Pix ou cartão. Você acompanha os
> pedidos pagos pelo celular.
>
> R$ 1.990 para montar a loja e R$ 249,90 por mês só depois da entrega.
>
> Mande o @ da loja e receba no WhatsApp uma amostra com as suas peças
> em até 24h, sem custo.

- **Título** “Do Instagram ao pedido pago.”
- **Descrição** “Veja uma amostra com as suas peças.”
- **Botão da plataforma** “Saiba mais”.
- **Destino** `https://rafaelrazeira.com.br/loja-online`. Identificar
  em `utm_content` as versões `a_pagamento`, `b_balcao` e `c_painel`,
  preservando os demais parâmetros da campanha.

**Como decidir se vale continuar.** Manter página, oferta e corpo do
vídeo iguais ao comparar as entradas. Acompanhar visitas, aberturas do
formulário, recusas do @, envios, conversas com lojista que precisa
receber pela loja e aceita os dois valores, propostas e contratos.
Comparar custo por conversa qualificada e por contrato. Poucos envios
não bastam para escolher o vencedor. Conferir página e origem no CRM.
`components/vitrine/tracking.ts`, linhas 37, 863 e 904 a 920, usa o
nome comum do catálogo. Não separar os anúncios só por `content_name`.

**Alcance.** Conferi a página publicada no Chrome em 1440 × 900 e
390 × 844 emulado, a abertura do formulário e quadros dos vídeos.
As medidas propostas são para a próxima versão. Falta vê-la montada,
cronometrar a fala do Rafael e conferir o corte final no aparelho.
Sem envio, build, servidor, mudança na página ou ativação de anúncio.

### 14/12/2026 | Nova promessa para a /loja-online e o anúncio

Rafael pediu uma promessa mais agressiva. Minha escolha é a A. O gesto
de desligar o celular abre o vídeo e a compra continua na tela do cliente.
É uma forma de mostrar, em segundos, o que o lojista ganha ao contratar
o pagamento online. A proposta substitui a abertura anterior para avaliação.

| Caminho | Manchete da página | Primeira fala do anúncio |
| --- | --- | --- |
| A · Liberdade | Venda até com o celular desligado. | “Se você desligar o celular agora, quem viu seu story consegue comprar e pagar?” |
| B · Venda perdida | Pare de perder vendas na espera do direct. | “Quantas vezes você respondeu ‘tem sim’ e o cliente já tinha comprado em outra loja?” |
| C · Pedido pronto | Troque o “me manda o Pix” pelo pedido pago. | “Seu cliente já escolheu a peça. Por que ele ainda precisa te pedir a chave Pix?” |

**Topo A.** `components/loja-online/LojaOnline.tsx`, linhas 62, 231 e 271 a 276.

> **Venda até com o celular desligado.**
>
> Você posta a coleção nos stories. Seu cliente toca no link da sua loja
> online, escolhe o tamanho e paga com Pix ou cartão. Quando você voltar,
> é só conferir os pedidos pagos e separar as peças.
>
> O Razeira Studio monta sua loja por R$ 1.990. A mensalidade de
> R$ 249,90 só começa depois da entrega.
>
> **Quero ver a minha loja**
>
> Mande o @ da loja. Em até 24h, você recebe no WhatsApp uma amostra
> com as suas peças, sem custo.

Proponho trocar “Mandar o @ da minha loja” pelo benefício em primeira
pessoa em todas as aberturas do formulário. Manter o @ na instrução.
Testar a quebra “Venda até com / o celular / desligado.” e o verde em
“celular desligado.”. Conferir as quebras em 390 e 1440 antes de fechar.

**Roteiro A, cerca de 30s.** Rafael com o celular na mão. Apagar a tela
na palavra “desligar”. Deixar o aparelho sobre o balcão. No corte, ver
a compra no celular do cliente. Ao final, voltar ao Rafael abrindo o painel.

> Se você desligar o celular agora, quem viu seu story consegue comprar e pagar?
>
> Com a sua loja online, consegue. Você posta a coleção, coloca o link
> e pronto. O cliente escolhe o tamanho, vê o frete e paga com Pix ou
> cartão. E quando você pega o celular de novo? Olha aqui. Pedido pago.
>
> Quer ver como fica com as suas peças? Toque em Saiba mais e mande
> o arroba da loja. A amostra chega no seu WhatsApp em até 24 horas,
> sem custo.

Manter “Demonstração” durante a compra simulada. Usar a Loja Modelo
com o mesmo pedido nas duas telas, conforme a revisão acima. Exibir
“R$ 1.990 para montar” e “R$ 249,90 por mês após a entrega” juntos
por 7s enquanto Rafael faz o convite. Sem aviso fictício no WhatsApp.

**Legenda para o anúncio**

> Você postou a coleção. Agora deixa o cliente comprar na hora em que
> ele quer, mesmo com o seu celular desligado.
>
> Pelo link dos stories, ele escolhe a peça e paga na sua loja online.
> Você abre o painel e vê o que já está pago pra separar.
>
> O Razeira Studio monta sua loja por R$ 1.990. Depois da entrega,
> R$ 249,90 por mês.
>
> Toque em Saiba mais e peça uma amostra com as suas peças. Em até
> 24h no WhatsApp, sem custo.

Só proposta de texto e direção de gravação. A nova manchete ainda não
foi conferida na tela. Sem mudança na página ou campanha.

### 14/12/2026 | Manchete da página após comparar com o print

Minha recomendação para Rafael é manter “Aumente suas vendas com a loja
online.” em `components/loja-online/LojaOnline.tsx`, linha 231. No print,
a primeira linha inteira fala do objetivo do lojista e a segunda, em verde,
identifica o produto. Eu havia dado peso demais à liberdade de sair do
celular. Guardaria esse gesto para demonstrar a compra no anúncio.

Na linha 271, testar “Seu cliente viu a peça no story. Pelo link da sua
loja, ele escolhe o tamanho e paga com Pix ou cartão na hora, sem esperar
sua resposta no direct.” Manter perto do botão “Amostra com as suas peças
em até 24h, sem custo.” Abertura do vídeo sugerida, “Você quer vender
mais pelo Instagram. Mas se você desligar o celular agora, seu cliente
consegue pagar?” Opinião sobre o print de computador, sem teste de
conversão ou alteração na página.

### 14/12/2026 | Oferta para o primeiro clique da /loja-online

Proposta para o Rafael. Manter a manchete do print e dar à amostra
uma frase própria, imediatamente acima do botão em
`components/loja-online/LojaOnline.tsx`, linhas 271 a 276.

> **Aumente suas vendas com a loja online.**
>
> Seu cliente viu a peça no story? Pelo link da sua loja, ele escolhe
> o tamanho e paga na hora, sem esperar sua resposta no direct.
>
> **Veja a sua loja antes de pagar um real.**
>
> Mande o @ e receba no WhatsApp, em até 24h, uma amostra com as peças
> do seu Instagram. Sem custo e sem compromisso.
>
> **Quero ver minha loja**

Para o vídeo, Rafael falando com o lojista.

> Me dá 24 horas e o arroba da sua loja. Antes de você me pagar um real,
> eu vou te mostrar como ficaria a sua loja online com as peças que você
> já posta no Instagram.
>
> Imagina o cliente vendo seu story, tocando no link e pagando ali
> mesmo, sem precisar te chamar pra pedir o Pix.
>
> Quer ver isso com a sua marca? Toca em Saiba mais. Eu te mando a
> amostra no WhatsApp. Você olha primeiro e só depois decide se quer
> contratar.

Mostrar a compra como demonstração à parte. O prazo de até 24h vale
para a amostra visual. Deixar os dois preços da contratação juntos
antes do envio. Nenhuma garantia nova de faturamento ou mudança de
condição comercial. Texto proposto, sem alteração na página ou mídia.

### 14/12/2026 | Prioridade comercial da /loja-online, pedido de proposta

**Esta direção substitui o convite público à amostra das notas anteriores.**
Rafael quer manter “Aumente suas vendas com a loja online.” e relata
muitos pedidos motivados só pela gratuidade. Eu havia dado destaque à
amostra para reduzir o receio de contratar. Agora o objetivo é iniciar
conversas com lojistas que já conhecem o investimento.

**Topo sugerido**

> **Aumente suas vendas com a loja online.**
>
> Sua loja pronta em até 15 dias úteis para receber pedidos e pagamentos.
> Seu cliente escolhe a peça, calcula o frete e paga com Pix ou cartão
> sem esperar sua resposta no direct.
>
> **R$ 1.990 para montar a loja**<br>
> **R$ 249,90 por mês** só depois da entrega.
>
> **Solicitar proposta**
>
> Receba pelo WhatsApp o que está incluído, os prazos e as formas de pagamento.

Escolheria “Solicitar proposta” porque o preço já está na página e o
lojista tem um motivo claro para avançar. “Solicitar orçamento” se a
conversa for para cotar algo sob medida. “Quero contratar” se o próximo
passo for de fato iniciar a contratação. Não oferecer as três juntas.

**Anúncio sugerido, Rafael para a câmera**

> Você vende pelo Instagram e quer receber pedidos mesmo quando não
> consegue responder? Eu monto a loja online da sua marca em até 15 dias
> úteis. Seu cliente escolhe a peça e paga por Pix ou cartão. Você vê o
> pedido pago no painel. São R$ 1.990 para montar e R$ 249,90 por mês
> depois da entrega. Toque em Saiba mais e solicite sua proposta.

**Para o Claude após aprovação.** Em `components/loja-online/LojaOnline.tsx`,
manter a linha 231. Usar os valores e prazo dinâmicos antes da ação no
topo e na oferta, inclusive em 390 px. Texto de preços em 18/25 px no
computador e 16/22 px no celular, valores em peso 600. Rever linhas
55 a 62, 78 a 90, 143 a 187, 210, 271 a 275, 586, 607, 668 a 675,
702 a 715 e 729 a 731. Trocar o pedido de amostra na abertura do WhatsApp,
na confirmação, no formulário, nas etapas, nas perguntas e no convite final.
Preservar outros usos do formulário, origem, atribuição e validação do @.

- Formulário “Receba a proposta da sua loja online”. WhatsApp e @.
  Repetir os dois valores antes do envio. Botão “Solicitar proposta”.
- Confirmação “Solicitação recebida. O estúdio vai enviar a proposta
  pelo WhatsApp.” Mensagem de abertura para o caso de falha na gravação
  “Oi, Rafael! Vi os valores da loja online e quero receber a proposta.”
- Conferir também `components/vitrine/lead-flow.ts`, linhas 100 a 104,
  e o modelo “Loja online: chegou pelo anúncio” referido em
  `lib/crm/regras.ts`, linhas 417 a 426. Conferir o conteúdo ativo antes de
  usar. No primeiro atendimento, entregar escopo, prazo, pagamento e
  mensalidade. Perguntar “Quando você quer colocar a loja no ar?”.
  Reservar a amostra para quem já conversou sobre os valores e ainda
  precisa visualizar a loja. Preservar promessas feitas a contatos antigos.

Medir custo por conversa com investimento confirmado e por contrato.
Proposta para aprovação. Não testei o envio nem o atendimento real.
Sem alteração de página, CRM ou mídia.

### 14/12/2026 | Três ideias para testar com “Solicitar proposta”

Manter a manchete aprovada e os dois preços visíveis. Ideias independentes
para o Rafael avaliar, sem trocar tudo no mesmo teste.

1. **Minha primeira escolha, anúncio com preço na abertura.** Rafael em
   câmera. “O que eu entrego por R$ 1.990 pra uma loja que já vende pelo
   Instagram?” Mostrar desde o primeiro quadro também “R$ 249,90 por mês
   após a entrega”. Demonstrar tamanho, frete, pagamento e pedido no
   painel. Fechar com “Sua loja fica pronta em até 15 dias úteis. Toque
   em Saiba mais e solicite a proposta.” Comparar com a versão que fala
   dos preços no fim. Mesmo público, página e corpo do vídeo. Medir o
   custo por conversa com os dois valores aceitos e por contrato.
2. **Lançamento.** Testar no formulário “Quando você quer colocar sua
   loja no ar?” com “Nos próximos 30 dias”, “Daqui a 1 a 3 meses” e
   “Ainda estou pesquisando”. Indica urgência, sem comprovar orçamento.
   Campo novo se for para o formulário. Confirmar gravação e leitura
   no CRM, pois `components/vitrine/lead-flow.ts`, linhas 105 a 108,
   avisa que a rota só aceita chaves conhecidas. Para começar, fazer
   a pergunta na conversa, sem alterar o formulário.
3. **Proposta que dá para encaminhar ao sócio.** Entregar em uma página
   pelo WhatsApp o que está incluído, prazo, valor da montagem, condições
   do cartão, mensalidade, taxas do Mercado Pago à parte e próximo passo.
   Abaixo do botão, “Receba a proposta completa pelo WhatsApp e avalie
   com seu sócio.” Usar essa versão só se a proposta estiver pronta para
   envio. Sem trabalho de personalização visual antes da qualificação.

Sugestões de teste, sem implementação ou disparo.

### 14/12/2026 | Para quem vender e quando usar “e-commerce”

Eu começaria pelo dono de loja de roupas ou calçados que já movimenta
peças pelo Instagram, recebe pedidos toda semana e ainda fecha tamanho,
frete e pagamento conversa por conversa. O momento de compra é quando
a nova coleção traz mais mensagens do que ele consegue atender. Loja
física e anúncio pago são contextos possíveis. Ambos ficam opcionais.

Manter “Aumente suas vendas com a loja online.” como referência e testar
“Aumente suas vendas com seu próprio e-commerce.” no mesmo desenho.
E-commerce pode soar mais comercial. Não há evidência de que a palavra
sozinha selecione compradores com orçamento. O relato de 09/12 sobre
o anúncio h27u é de outra campanha. Evitar extrapolar para esta página.

**Abertura para esse público.** “Você lança uma coleção no Instagram e
passa o resto do dia respondendo ‘tem meu tamanho?’ e ‘quanto fica o
frete?’ No e-commerce da sua marca, o cliente vê o que tem em estoque,
calcula o frete e paga na hora.” Mostrar valores e usar “Solicitar
proposta”. Se testar os nomes, manter preço, público, demonstração e
botão iguais. Julgar por conversas qualificadas e contratos. Sem teste
de mídia ou mudança na página.

### 14/12/2026 | Aplicado localmente na /loja-online a pedido do Rafael

Rafael autorizou aplicar a nova comunicação na landing page. Manchete
“Aumente suas vendas com seu próprio e-commerce.”, foco em marcas de
moda e calçados que já vendem pelo Instagram, botão “Solicitar proposta”
e os dois valores antes da ação. A linha verde foi dimensionada para
manter a manchete em duas linhas sem reduzir “Aumente suas vendas”.

- `components/loja-online/LojaOnline.tsx` e `noite.module.css`. Topo,
  perfis, etapas, preço, perguntas, rodapé e pedido pelo WhatsApp.
  O formulário mantém WhatsApp e @. A v2 continua oferecendo amostra.
  A validação compartilhada usa mensagens de erro neutras.
- `app/(pt)/loja-online/page.tsx`. Título, descrição e dados estruturados.
  Mesma URL e identificação de campanha. Em `lib/oferta-performance.ts`,
  apenas a descrição da sacola. Sem mudanças de valor ou prazo.
- **Atendimento.** O pedido na página agora é de proposta com escopo,
  prazo e condições de pagamento. O registro no CRM continua como
  e-commerce. Não alterei os modelos do CRM nem automatizei o envio.
  Conferir o primeiro contato antes de anunciar. Mantidos os vídeos
  existentes, com a ressalva anterior sobre a simulação da Iconic.

TypeScript sem erros nos arquivos verificados e na v2. Conferi o HTML
renderizado localmente e o CSS no Chrome em memória com a fonte da
página publicada, de 320 a 1440 px, incluindo 390. Conferi o formulário
aberto e a oferta. Sem envio, teste de integração, servidor, build,
publicação ou alteração da campanha.

### 14/12/2026 | Outras dobras da /loja-online aplicadas localmente

Rafael pediu para ver e melhorar o restante da página. Mantive o topo.
Em `components/loja-online/LojaOnline.tsx` e `noite.module.css`, o painel
da Loja Modelo passou para logo depois do topo. Três atalhos mostram
pedido pago, envio e estoque na gravação, com controle de reprodução.
É uma demonstração independente da compra ilustrativa do topo.

Em `LojasFotos.tsx` e `lojas-fotos.module.css`, a landing ganhou seleção
manual entre seis vitrines e identificação dos pedidos pelo WhatsApp.
A home continua com a montagem automática. Aproximei o depoimento das
fotos e mantive as palavras do Luciano. Troquei os quatro cartões por
três etapas e destaquei o prazo. Mantive o bloco do estúdio. Separei
o que cobre cada valor, informei as taxas do Mercado Pago, levei as
perguntas para antes do convite e uni o convite ao rodapé.

Verifiquei no Chrome em memória de 320 a 1440 px, incluindo 390 e 1440.
Sem estouro horizontal nas oito larguras medidas. Em 390, a seção do
painel começa em y=1010, antes y=3734. A oferta passa de y=5012 para
y=3910. TypeScript sem erros nos seis arquivos verificados. Conferi
os três trechos do vídeo e a seleção das seis lojas na prévia local
“Razeira Studio | E-commerce | Novas seções”. Envio desativado.
Sem teste de integração, build, servidor, publicação ou mudanças no CRM.

### 14/12/2026 | Revisão geral e atualização da demonstração do painel

Rafael apontou que o painel estava desatualizado e pediu a revisão toda.
**Substitui a demonstração em vídeo da nota anterior na /loja-online.**
A gravação da Loja Modelo era de 09/11, antes da moldura de 25/11. Usei
o pacote instalado no `_molde-oficial`, `@vitrine/plataforma` 2.3.4.
As capturas mostram o componente PainelGestao, navegação e estilos do
molde, renderizados localmente com loja, pedidos e quantidades de exemplo,
sem consultar contas. A ramificação checkout-v2 tem outra ficha de envio.
A demonstração mostra “Marcar enviado”, sem atribuir a ela o campo
de rastreio de outra versão.

Em `components/loja-online/LojaOnline.tsx` e `noite.module.css`, a galeria
usa `public/assets/demo/gestao-{pedidos,envio,estoque}-{celular,desktop}.webp`.
Seis capturas WebP, com telas distintas para 390 e 1080 px em escala 2.
Trocar as seis juntas quando mudar a interface. A janela de ampliação
permite navegar pelas três telas. O vídeo antigo continua disponível
para a v2, que tem outra oferta.

Revistos topo, vídeo, ação flutuante, galeria, depoimento, prazo, preços,
perguntas, formulário e fechamento. Mantidos os preços de montagem e
mensalidade no topo e antes do envio. Há controle no vídeo do topo,
identificado como compra simulada, atalho para o painel e pergunta sobre
o início da mensalidade. A ação flutuante só entra depois da galeria.
A simulação da Iconic segue separada das capturas do painel. O uso da
marca em mídia paga continua sem confirmação registrada aqui.

Chrome em memória, de 320 a 1440 px, com as três trocas, ampliação,
setas e Escape. Sem erros no TypeScript dos arquivos verificados. Sem
envio de formulário, build, servidor, acesso a painel de cliente,
mudança no molde, CRM, mídia ou publicação.

### 14/12/2026 | Criativos para vender o e-commerce pelo Instagram

Em `Desktop/Estúdio/campanhas/E-commerce 14-12-2026`, abrir `00-abrir.html`.
Três anúncios para lojas de moda e calçados, cada um em Feed 1080 × 1350,
Stories e Reels 1080 × 1920. Vídeos de 14 s sem áudio. Textos e roteiros
em `01-textos.txt`. Há um ZIP com os 12 arquivos ao lado da pasta.

Começar com B, as perguntas no direct, e C, o preço de abertura, para o
mesmo público. Comparar custo por conversa com lojista que aceita os
dois valores e por contrato fechado. Reservar A para quem já anuncia.
Todas as peças pedem proposta e mostram R$ 1.990 de montagem e R$ 249,90
por mês só depois da entrega, conforme `lib/oferta-performance.ts`.
C usa o painel de estoque com dados de exemplo. Sem imagens da Iconic
nas peças. Antes de investir, conferir se a `/loja-online` publicada
já pede proposta em vez de amostra.

Prévia local conferida no Chrome em 390 e 1440 px nos três formatos.
Os três MP4 passaram pela decodificação integral. Conferido o conteúdo
do ZIP. Sem publicação, campanha ativada ou envio de formulário.

### 14/12/2026 | Três Reels com Rafael e sem valores

Rafael pediu vídeos sem preço e referências antes de montar. Esta
seleção substitui as peças com preço para este teste. A landing e os
arquivos anteriores seguem intactos. Abrir `00-assistir.html` em
`Desktop/Estúdio/campanhas/Reels ecommerce 14-12`. Há um ZIP ao lado.

Conferi trechos na Biblioteca da Meta, Brasil, vídeos ativos. Commwork.
(1656852523124467) alterna celular e apresentador. Douglas Almeida
(1454052396078482) abre com moda. VJS (1186406293944585) fala do
atendimento por mensagem. OPS Empresas (25216323834727403) fecha com
uma ação em cerca de 15 s. Links na prévia. Sem dados de conversão.

Os MP4 de 15 a 16 s aproveitam os brutos do lote 16, IMG_3949 e
IMG_3946 nas aberturas, IMG_3969 na compra e IMG_3977 no gesto final.
A demonstração é uma simulação identificada, com produtos de
`public/assets/turbinar`. Sem amostra, preço, marca da Iconic ou
promessa de resultado. A voz pede o @, a tela pede proposta e indica o
prazo. Começar pelo 01, vender mais, e comparar o custo por conversa
qualificada com o 03, sobre o direct. O 02 fala da proposta.

Ouvi as três edições, conferi quadros e decodificação integral, testei
o player em 390 e 1440 px e abri a prévia no Chrome. Sem anúncio no ar.

### 14/12/2026 | Reels v2, corte final e animações

Rafael apontou o corte final e pediu movimento melhor nos três vídeos.
Em `Desktop/Estúdio/campanhas/Reels ecommerce 14-12 v2`, abrir
`00-assistir.html` e usar “Ver o final”. ZIP ao lado. Mantida a v1.

| Antes | Agora |
| --- | --- |
| A gravação terminava no começo do gesto da frase seguinte. | A voz termina em “loja”. A imagem perde foco antes da próxima fala e a proposta fica por mais 1,5 s. |
| O celular sumia de um quadro para o outro. | A saída leva 11 quadros e o foco volta para a mão de Rafael. |
| As telas da compra trocavam de uma vez. | Os botões reagem ao toque. A tela de pagamento desliza, o sinal de confirmação é desenhado e há sons discretos. |

Três vídeos de 16 a 17 s, 1080 × 1920, 30 fps, com gravação original,
sem preço nem amostra grátis. Conferi a decodificação e o áudio dos
três, o fim dos vídeos, os dois atalhos em 390 e 1440 px e o ZIP.
Sem publicação ou alteração na landing.

### 14/12/2026 | Reels v3, efeitos da Hanah e áudio tratado (fechado pelo Claude)

O Codex parou no limite de uso no meio da exportação. Os três MP4 terminaram sozinhos
(a montagem seguiu em segundo plano); a página, as legendas e o ZIP fui eu que fechei.
Em `Desktop/Estúdio/campanhas/Reels ecommerce 14-12 v3`, abrir `00-assistir.html`. ZIP ao lado.
v1 e v2 intactas.

- Mensagens atrás do Rafael e corte para plano fechado nas palavras de força (referência:
  Hanah Franklin); frase montada em etapas (Formato Criativo de Conteúdo).
- Áudio: eco da abertura reduzido e lapela mais clara; as mixagens ficaram em
  `%TEMP%\RR-reels-14dez-v3\*.f32`. Na página, "Compare o áudio" toca o mesmo trecho do 01 na v2 e na v3.
- Conferido pelo Claude: os três decodificam inteiros (16,4 s, 16,9 s e 16,7 s, 1080 × 1920, 30 fps);
  volume de -15,8 a -16,0 LUFS, pico em -1,8 dBFS; folha de quadros dos três sem preço nem amostra;
  a página em 390 e 1440 px, sem rolagem lateral e sem erro, os dois botões de áudio tocando.
  Ainda dá para perceber a troca de microfone entre a abertura e a lapela (o próprio Codex avisou).
- Nenhum anúncio no ar; a landing nova continua só na máquina.

### 14/12/2026 | Reels v4, o celular da opção A (Claude)

O Rafael achou o celular pouco real e escolheu a opção A entre três
(https://claude.ai/artifact/ESaPSwKFS6TYgpqUDxksHG): iPhone com borda de titânio, botões, reflexo e
sombra, virado de leve e entrando girando; a loja continua abaixo do botão (frete e "Você também pode
gostar", com as artes cortadas para não mostrar "Chama no WhatsApp"). Em
`Desktop/Estúdio/campanhas/Reels ecommerce 14-12 v4`, ZIP ao lado; voz, mensagens e legendas iguais à v3.
A montagem do Codex foi recomposta do histórico dele (`%TEMP%\rr-replay`: `replay.cjs` refaz o
store, `opcao-a.cjs` aplica a troca, `pagina-v4.cjs` a página). Conferido: os três decodificam sem erro
(16,4/16,9/16,7 s) e os quadros da compra no 01. Nenhum anúncio no ar.

### 14/12/2026 | Reels v5: notificação do Instagram e a loja da Iconic (Claude)

Escolhas do Rafael (https://claude.ai/artifact/FA1RXkC4QryaTWQmHYcrAW): ícone A (pilha de notificações),
mas com o ícone do Instagram; tela = a loja real da Iconic. Decidido por ele: a Iconic de verdade SÓ até
a escolha do tamanho (a loja fecha pelo WhatsApp; o pagamento e o "Pedido pago" seguem neutros, com o nome
e a foto do tênis dela) e o preço da loja pode aparecer (R$ 370,50 no Pix, NB R$ 636,50: os do site).
Em `Desktop/Estúdio/campanhas/Reels ecommerce 14-12 v5`, ZIP ao lado. Montagem em `%TEMP%\rr-replay\opcao-iconic.cjs`
(páginas capturadas de iconicsneakers.com.br em 14/12, sem a barra fixa do WhatsApp). Conferido: três
vídeos sem erro de decodificação; quadros da notificação e da escolha do 41 olhados. **Pendente:** o ok da
Iconic para aparecer em anúncio do estúdio; e o ícone do Instagram em anúncio pode ser barrado na revisão da Meta.

### 14/12/2026 | A /loja-online nova NO AR (Claude, pedido do Rafael)

Commit `f05693f` na main, publicado e conferido em rafaelrazeira.com.br/loja-online ("Solicitar
proposta", "seu próprio e-commerce", R$ 1.990 e R$ 249,90). Só os arquivos da página entraram;
home nova, `next.config.ts`, criativos e o resto seguem só na máquina. tsc e build com exit 0.
Carregamento (celular, 4G lenta simulada, CPU 4x): a página no ar tinha 1,68 MB e 11 s até o fim
do carregamento; agora 686 KB e 3,5 s. O primeiro conteúdo na tela quase não mudou (3,3 a 3,8 s);
o peso que sobra é o pixel da Meta (~260 KB), mantido de propósito. Mudança minha: a capa do vídeo
de cada largura virou fundo, porque o `poster` baixava mesmo escondido. **Não conferido no iPhone
de verdade**: ver se a capa aparece antes do vídeo tocar.
**Sujou a medição:** 5 visitas headless minhas com `utm_source=teste-carga` em 14/12 à tarde.
Falta para anunciar: saldo na conta Eco, o ok do Luciano para a Iconic nos Reels v5 e o conjunto
`loja-online · L22 · reels · br` (a criar pausado pela Windsor, se o Rafael aprovar).

### 14/12/2026 | L22 criado PAUSADO na Meta (Claude, pedido do Rafael)

Conjunto `loja-online · L22 · reels · br` (120252652851550201) com os três Reels v5 (anúncios
120252652886500201, ...887850201, ...891510201), destino /loja-online com UTM `l22-r01..03`.
Detalhes e motivos em `1 Processos/matriz-anuncios-vitrine.md` (bloco de 14/12). Conferido pela
API: pausado, Contact, só Instagram Reels e Stories, Advantage+, exclusões, aprimoramentos
desligados. Anúncios em revisão (IN_PROCESS) às 14/12. **Não ligar sem saldo e sem o ok do Luciano.**

### 14/12/2026 | LeadQualificado no CRM e a primeira linha do L22 (Claude)

- Anúncios do L22 com a primeira linha "Tem loja de tênis ou roupa e vende pelo Instagram?"
  (conferido pela API: UTMs e aprimoramentos desligados mantidos; os três PAUSED, saíram da revisão).
- Botão "Aceitou os valores" na ficha → evento `LeadQualificado` na Meta + `crm_leads.qualificado_em`
  (coluna aplicada no banco pelo conector, `supabase/lead-qualificado.sql`). Arquivos:
  `lib/meta/qualificado.ts`, `lib/meta-hash.d.ts`, `app/(pt)/crm/acoes.ts` (marcarQualificado),
  `components/crm/Ficha.tsx`, `lib/crm/dados.ts`, `lib/crm/tipos.ts`. tsc e build exit 0.
  Envio real não testado (token só na Vercel). Recusas testadas: garimpo e telefone inválido.
- **No ar** desde 14/12 às 16h13: commit `f5b34b8`, deploy Ready na Vercel. Botão não visto logado.

### 22/12/2026 | Segunda opinião sobre a prospecção

O portfólio registra clientes pagantes no segmento. No registro de 20/12, o anúncio L22
trouxe 9 lojas sem aceite de valores registrado. Não há contagem equivalente aqui para a
prospecção direta. Sugestão para testar, sem mudança aprovada no fluxo ou no preço: entender
se o lojista quer concluir a venda no WhatsApp ou receber o pagamento na loja online e
confirmar os custos com ele antes de produzir outra prévia personalizada.

### 22/12/2026 | Como encontrar lojistas para a loja online

Na pesquisa de 14/12, destaquei Trento Store (catálogo no OneDrive), Aviti e Armazém
Grifes & Outlet (dois vendedores no link da bio). Conferi os links públicos. Antes de
abordar, consultar o histórico no CRM. Volume de pedidos, dificuldade no atendimento
e orçamento seguem sem confirmação. Nenhuma mensagem enviada.
