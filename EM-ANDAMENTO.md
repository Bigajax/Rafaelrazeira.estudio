# Em andamento

O bastão entre os agentes. Leia antes de começar; atualize ao terminar. As regras de uso
estão no `AGENTS.md`.

## Estado (Claude, 10/12/2026, à noite)

**No ar:** o commit `f3e2725` (as três correções da medição da /vitrine-digital).

**Só na máquina, sem commit:** a `/loja-online` inteira no desenho da /vitrine-digital.
- Hero preto, lojas com legenda e depoimento só com a frase: escolhas do Rafael no canvas.
- Do "para quem é" ao rodapé: decisão do Claude, com o aval dele ("faz completo com sua decisão").
- Os metadados dizem "Razeira Studio".
- A letra Schibsted também no `/portfolio`, no `/en/portfolio` e na `/servicos`; ali, só a letra mudou.
- Conferido no navegador em 1366 e 390: os botões abrem o formulário, a pílula some no convite
  final, sem rolagem lateral e sem erro no console. Build com `.next-build`: exit 0.
- Fica para depois: "sem sair do site" no `DEGRAUS.loja.inclui` (`lib/oferta-performance.ts`).

**Arquivos em uso:** `components/loja-online/LojaOnline.tsx`, `LojasFotos.tsx`,
`noite.module.css`, `lojas-fotos.module.css`, `app/(pt)/loja-online/page.tsx`,
`components/portfolio/PortfolioPage.tsx`, `app/(pt)/servicos/page.tsx`.

**Próximo:** o `/portfolio` (só clientes que pagaram) e a `/servicos` (só vitrine digital e loja
online), no mesmo desenho.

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
