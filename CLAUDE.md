# rafael-razeira-estudio

O site do estúdio, o CRM e a oficina de produção de vitrines, num Next.js 15 só.
As regras de trabalho do estúdio estão no `CLAUDE.md` de usuário e no cofre
`~/Desktop/rafaelrazeira.estúdio/`. Aqui fica o que é deste repositório.

## O que é o quê

| Caminho | O que é |
|---|---|
| `app/(pt)/` e `app/(en)/` | o site em dois idiomas; a URL decide (`middleware.ts`) |
| `app/(pt)/estudio/` | a home, página do Next desde 10/12/2026; `/` redireciona para lá |
| `public/estudio/` | o **HTML/CSS/JS estático** que sobrou da home antiga: serve à `/landing-page`, à `/black` e à `/en/landing-page` |
| `public/proposta/` | uma proposta por cliente, com checkout real do Mercado Pago |
| `public/entrega/` | as cartilhas de entrega, por link |
| `app/(pt)/crm/` | o CRM: funil, produção (a oficina), caixa |
| `lib/producao/` | a oficina: do @ do Instagram ao prompt compilado |
| `lib/crm/regras.ts` | funções puras do funil, incluindo a escada do silêncio |
| `lib/propostas.ts` | **a autoridade sobre preço**; o valor nunca vem do browser |
| `scripts/` | a linha de comando da oficina e da prospecção |
| `docs/` | a régua de design (`design-estudio.md`), o 15x3x3, os lotes de anúncio |

## Antes de mexer

- **Preço de proposta** só muda em `lib/propostas.ts`. O HTML só exibe.
- **A oferta** (R$ 999 / entrada R$ 199) está em `lib/oferta.ts` **e** duplicada em
  `public/estudio/js/config.js`. Mudou aqui, muda lá.
- **Páginas por link** (`/proposta`, `/entrega`) levam `noindex` e estão no disallow do
  `app/robots.ts`. Isso impede o Google, **não** torna a página privada: as de entrega
  carregam a senha inicial do painel do cliente.
- **`/landing-page`, `/black` e `/en/landing-page` são irmãs** e dividem o CSS e os módulos de
  `public/estudio`. Mexer numa mexe nas outras. Nunca recolocar um `index.html` em
  `public/estudio`: ele disputaria o endereço da home com a página do Next.
- Os scripts da oficina precisam de `.env.local` e rodam com
  `unset ANTHROPIC_API_KEY` na frente, senão a chave da sessão vaza por cima.

## Conferir

    npx tsc --noEmit
    NEXT_DIST_DIR=.next-build npx next build      # e LER o exit code

O `NEXT_DIST_DIR=.next-build` é obrigatório: o build escreve numa pasta ao lado e não
encosta no dev server. Sem ele, o build cai na `.next` do dev e a tela do dev fica sem CSS e
sem script (24/11/2026: o Rafael abriu o CRM em `localhost:3000` e não conseguiu nem entrar).
Se o dev já estiver quebrado e não der para fechar o terminal dele, sobe-se outro ao lado:
`NEXT_DIST_DIR=.next-dev3001 npx next dev -p 3001`.

## Dois agentes neste repositório (desde 09/12/2026)

O Codex trabalha aqui como **diretor de design e revisor**: lê, opina e não edita nada além
do `EM-ANDAMENTO.md`. As regras dele estão no `AGENTS.md`.

- **Antes de começar**, ler o `EM-ANDAMENTO.md` (inclusive as "Notas do Codex" no fim).
- **Ao terminar**, atualizar o topo dele: o que está no ar, o que está só na máquina, os
  arquivos em uso e o que ficou pendente.
- Mudou uma regra de design ou de copy? Mudar também a seção "O design hoje" do `AGENTS.md`,
  senão o Codex revisa pela régua velha.
