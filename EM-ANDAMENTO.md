# Em andamento

O bastão entre os agentes. Leia antes de começar; atualize ao terminar. As regras de uso
estão no `AGENTS.md`.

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
