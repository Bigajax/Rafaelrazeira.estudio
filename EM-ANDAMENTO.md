# Em andamento

O bastão entre os agentes. Leia antes de começar; atualize ao terminar. As regras de uso
estão no `AGENTS.md`.

## A marca nova nas abas e nos textos miúdos (Claude, 11/12/2026, tarde)

**Só na máquina, sem commit.** Pedido do Rafael com o print das abas: o ícone, os títulos e os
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
