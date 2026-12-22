"use client";

/* Navegação do estúdio no padrão do painel da loja: trilho compacto no
   computador e quatro atalhos com o menu Mais no celular. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconePainel } from "./IconePainel";
import { AREAS, TODAS_AS_ROTAS, areaDoCaminho, rotaAtiva, type Area } from "@/lib/crm/areas";
import { Paleta } from "./Paleta";
import { BotaoTema } from "./TemaELuz";
import type { Contagens } from "@/lib/crm/dados";
import s from "@/app/(pt)/crm/crm.module.css";

/* ============================================================
   AS ÁREAS (30/11/2026)

   Eram os quatro momentos (01/10). Desde 30/11 as rotas moram em
   lib/crm/areas.ts, por área, e o trilho mostra em cima as cinco áreas e
   embaixo só as telas da área aberta: o menu ficou curto, e cada área tem a
   sua tela inicial. A Visão geral (o CEO) amarra todas.
   ============================================================ */
/* Quais números falam alto. A regra já estava escrita neste arquivo ("no
   trilho inteiro, quem fala é quem vai te cobrar") e até 20/08 só Hoje
   cabia nela. Parcela vencida é literalmente cobrança, então Caixa entra na
   mesma escada de três estados. Pipeline e Templates continuam em cinza:
   são inventário, não dívida. */
const COBRAM: readonly string[] = ["fila", "cobrar", "suporte"];

/* O número só aparece quando há algo (30/10). Os zeros de antes, quatro
   pílulas verdes de "em dia", viravam enfeite. Quem cobra e tem pendência
   ganha também um ponto rosa sobre o ícone, que é o que se vê com o menu
   fechado e na barra do celular. */
const pendencia = (conta: keyof Contagens | null, contagens: Contagens) => {
  const n = conta ? contagens[conta] : 0;
  return { n: n || null, cobra: Boolean(n && conta && COBRAM.includes(conta)) };
};

/* no celular, os atalhos da barra de baixo são as primeiras telas da área
   aberta (até quatro); o resto mora no "Mais" */
const ATALHOS_NO_CELULAR = 4;

export function Trilho({ sair, contagens }: { sair: () => void; contagens: Contagens }) {
  const caminho = usePathname() ?? "";
  const [menuAberto, setMenuAberto] = useState(false);
  const botaoMais = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setMenuAberto(false);
  }, [caminho]);
  useEffect(() => {
    if (!menuAberto) return;
    menu.current?.querySelector<HTMLElement>("[aria-current=page], a")?.focus();
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuAberto(false);
        botaoMais.current?.focus();
      }
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [menuAberto]);
  const estaAtiva = (href: string) => rotaAtiva(href, caminho);
  const aberta = areaDoCaminho(caminho);
  /* a área cobra quando alguma tela dela cobra: o ponto rosa aparece no
     seletor mesmo com outra área aberta */
  const areaCobra = (a: Area) => a.rotas.some(({ conta }) => pendencia(conta, contagens).cobra);
  const rotasDaPaleta = TODAS_AS_ROTAS.map(({ href, rotulo, nota, icone, area }) => ({ href, rotulo, nota: `${area.nome} · ${nota}`, icone }));
  const atalhos = aberta.rotas.slice(0, ATALHOS_NO_CELULAR);
  return (
    <>
      <Paleta rotas={rotasDaPaleta} />
      <a href="#crm-principal" className={s.pularConteudo}>
        Pular para o conteúdo
      </a>
      {/* Sem o "Manter aberto" desde 30/10, a pedido do Rafael: o menu já
          abre sozinho com o mouse em cima e com o teclado. */}
      <nav className={s.trilho} aria-label="Seções do estúdio">
        <div className={s.trilhoPainel}>
          <Link href="/crm/visao" className={s.trilhoMarca} aria-label="razeira.studio, visão geral">
            {/* a marca nova (11/12/2026): o "r." com o ponto rosa com o menu
                fechado e a razeira.studio por extenso com ele aberto, os dois em
                arquivo (a logo nunca é texto digitado). Saíram o RR e o nome
                "Rafael Razeira" escrito. CSS: "A BARRA PRETA" no crm.module.css. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/marca/simbolo-claro.svg" alt="" width={946} height={1132} className={s.trilhoLogoNoite} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/marca/razeira-studio-clara.svg" alt="" width={12091} height={1604} className={s.trilhoNomeNoite} />
          </Link>
          <ul className={s.trilhoLista}>
            {/* 30/11: o Rafael, "ficou repetitivo isso". O ícone da área é o da
                tela inicial dela (Vendas = Hoje), e a lista de baixo repetia
                essa tela, com o ponto rosa duas vezes. Agora é uma lista só:
                as cinco áreas, e as outras telas da área aberta logo abaixo
                dela, num bloco. O link da área É a tela inicial. */}
            {AREAS.map((a) => {
              const aberta_ = a.id === aberta.id;
              const [inicial, ...outras] = a.rotas;
              const ativo = estaAtiva(inicial.href);
              const { n, cobra } = pendencia(inicial.conta, contagens);
              const ponto = aberta_ ? cobra : areaCobra(a);
              const linkDaArea = (
                <Link
                  href={a.inicio}
                  className={`${s.trilhoLink} ${ativo ? s.trilhoAtivo : ""}`}
                  aria-current={ativo ? "page" : undefined}
                  aria-label={`${a.nome}${n !== null && aberta_ ? `, ${n}` : ""}`}
                  title={`${a.nome}: ${inicial.rotulo}, ${inicial.nota}`}
                >
                  <IconePainel nome={a.icone} className={s.trilhoIcone} />
                  {ponto ? <i className={s.trilhoPonto} aria-hidden /> : null}
                  <div className={s.trilhoTexto}>
                    <b>
                      {a.nome}

                      {aberta_ && n !== null ? (
                        <i className={`${s.trilhoCont} ${cobra ? s.trilhoCobra : ""}`}>{n}</i>
                      ) : null}
                    </b>
                  </div>
                </Link>
              );
              if (!aberta_) return <li key={a.id}>{linkDaArea}</li>;
              return (
                <li key={a.id} className={s.trilhoGrupo}>
                  {linkDaArea}
                  <ul className={s.trilhoSubLista}>
                    {outras.map(({ href, rotulo, nota, conta, icone }) => {
                      const ativoSub = estaAtiva(href);
                      const p_ = pendencia(conta, contagens);
                      /* A nota ("o quadro", "as mensagens") fica no title, para o
                         mouse (30/10: com ela à vista o menu não cabia). */
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            className={`${s.trilhoLink} ${ativoSub ? s.trilhoAtivo : ""}`}
                            aria-current={ativoSub ? "page" : undefined}
                            aria-label={`${rotulo}${p_.n !== null ? `, ${p_.n}` : ""}`}
                            title={`${rotulo}: ${nota}`}
                          >
                            <IconePainel nome={icone} className={s.trilhoIcone} />
                            {p_.cobra ? <i className={s.trilhoPonto} aria-hidden /> : null}
                            <div className={s.trilhoTexto}>
                              <b>
                                {rotulo}

                                {p_.n !== null ? (
                                  <i className={`${s.trilhoCont} ${p_.cobra ? s.trilhoCobra : ""}`}>{p_.n}</i>
                                ) : null}
                              </b>
                            </div>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            })}
          </ul>

          {/* a paleta de comandos (24/11) NÃO tem botão aqui: o menu já está no
              limite de altura da janela do Rafael (ver "o menu inteiro em
              janela baixa" no CSS). O atalho é Ctrl+K, e a dica mora no campo
              de busca do Hoje. */}
          {/* o tema claro/escuro veio da barra de baixo em 22/12/2026 */}
          <form action={sair} className={s.trilhoPe}>
            <BotaoTema />
            <button type="submit" className={s.trilhoSair}>
              <IconePainel nome="sair" />
              <span>Sair do estúdio</span>
            </button>
          </form>
        </div>
      </nav>
      <nav className={s.barraCelular} aria-label="Navegação do estúdio no celular">
        {atalhos.map(({ href, rotulo, conta, icone }) => (
            <Link key={href} href={href} aria-current={estaAtiva(href) ? "page" : undefined}>
              <IconePainel nome={icone} />
              {pendencia(conta, contagens).cobra ? <i className={s.trilhoPonto} aria-hidden /> : null}
              <span>{rotulo}</span>
            </Link>
          ))}
        <button
          type="button"
          ref={botaoMais}
          aria-expanded={menuAberto}
          aria-controls="crm-menu-celular"
          className={!atalhos.some(({ href }) => estaAtiva(href)) || menuAberto ? s.barraMaisAtivo : ""}
          onClick={() => setMenuAberto((aberto) => !aberto)}
        >
          <IconePainel nome="menu" />
          <span>Mais</span>
        </button>
      </nav>
      {menuAberto ? (
        <div
          ref={menu}
          id="crm-menu-celular"
          role="navigation"
          className={s.menuCelular}
          aria-label="Todas as seções do estúdio"
        >
          <div className={s.menuCelularCab}>
            <b>Seu estúdio</b>
            <button
              type="button"
              onClick={() => {
                setMenuAberto(false);
                botaoMais.current?.focus();
              }}
            >
              Fechar
            </button>
          </div>
          {AREAS.map(({ id, nome, rotas }) => (
            <div key={id} className={s.menuCelularGrupo}>
              <p>{nome}</p>
              {rotas.map(({ href, rotulo, conta, icone }) => {
                const { n, cobra } = pendencia(conta, contagens);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={estaAtiva(href) ? "page" : undefined}
                    onClick={() => setMenuAberto(false)}
                  >
                    <IconePainel nome={icone} />
                    <span>{rotulo}</span>
                    {n !== null ? <b className={`${s.trilhoCont} ${cobra ? s.trilhoCobra : ""}`}>{n}</b> : null}
                  </Link>
                );
              })}
            </div>
          ))}
          <form action={sair}>
            <button type="submit" className={s.menuCelularSair}>
              <IconePainel nome="sair" />
              Sair do estúdio
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
