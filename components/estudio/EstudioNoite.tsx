"use client";

/* ============================================================
   A HOME (/estudio) NO DESENHO DA /vitrine-digital (10/12/2026)
   Até aqui a home era um site estático em public/estudio (HTML montado por
   js/main.js), com a marca antiga, quatro serviços e um briefing em dois
   passos. O Rafael pediu a home no desenho novo, depois da /loja-online, do
   /portfolio e da /servicos. Agora ela é uma página do Next, com as mesmas
   peças das outras: a pílula, o hero preto, as fotos das lojas, o estúdio e
   o rodapé preto.

   O trabalho da home é um: dizer o que o estúdio faz, provar com as lojas no
   ar e levar a pessoa à página do serviço. Por isso ela não tem formulário:
   o da prévia mora na /vitrine-digital e na /loja-online. O briefing antigo
   não recebeu nenhum contato da home de setembro a dezembro de 2026
   (conferido no banco em 10/12).

   Com o medidor da vitrine desde 21/12/2026 (page "home"), quando ele passou a
   contar uma visita por página. Só visita e clique: os botões de WhatsApp
   daqui não mandam Lead (FORA_DO_LEAD, em components/vitrine/tracking.ts).

   public/estudio continua existindo: a /landing-page, a /black e a
   /en/landing-page usam o CSS e os módulos de lá. Só o index.html saiu.
   ============================================================ */
import Link from "next/link";
import { useEffect } from "react";
import v from "@/app/(pt)/vitrine-digital/vitrine.module.css";
import { LangProvider } from "@/components/i18n";
import { LojasFotos } from "@/components/loja-online/LojasFotos";
import p from "@/components/portfolio/portfolio-noite.module.css";
import { GradeHero } from "@/components/vitrine/GradeHero";
import { QuemFazCurto, Rodape } from "@/components/vitrine/mobbin";
import { IconeWhatsApp, LOJAS_DA_FAIXA, LOJAS_NOMES } from "@/components/vitrine/sections";
import { casos } from "@/data/casos";
import { projetos } from "@/data/portfolio";
import { initTracking } from "@/components/vitrine/tracking";
import { linkWhatsApp } from "@/lib/contato";
import { OFERTA } from "@/lib/oferta";
import { DEGRAUS, MENSALIDADE_ECOMMERCE } from "@/lib/oferta-performance";
import { pt } from "@/messages/vitrine.pt";
import s from "./estudio-noite.module.css";

const VITRINE = `${v.site} ${v.botoesApple} ${v.tipoTitulo} ${v.estruturaCentro} ${v.semFontesExtras}`;
const MSGS = { ...pt, rodape: { ...pt.rodape, links: pt.rodape.links.map(l => l.href === "/e-commerce" ? { label: "LOJA ONLINE", href: "/loja-online" } : l) } };
const R = OFERTA.pt.preco;

/* as logos do hero: só clientes que fecharam e têm a loja no ar (a mesma régua do /portfolio) */
const CLIENTES = new Set(["iconic", "japa", "arena", "sneakerspot", "fulltime", "fardo", "xaviers"]);
const LOGOS = LOJAS_DA_FAIXA.filter(([k]) => CLIENTES.has(k));

/* o depoimento da /vitrine-digital: o destaque é trecho EXATO da mensagem do Luciano */
const DEPO = pt.mb.depo.itens[0];

const SERVICOS = [
  { nome: "Vitrine digital", linha: "O pedido chega pronto no seu WhatsApp.", preco: R(OFERTA.pt.vitrine.total), nota: "sem mensalidade", href: "/vitrine-digital", cta: "home_vitrine" },
  { nome: "Loja online", linha: "O cliente paga no Pix ou no cartão, na própria loja.", preco: R(DEGRAUS.loja.cheio), nota: `e R${MENSALIDADE_ECOMMERCE.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} por mês`, href: "/loja-online", cta: "home_loja_online" },
];

const Seta = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg>;
const SetaDireita = () => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

export function EstudioNoite() {
  useEffect(() => { initTracking({ page: "home", valor: OFERTA.pt.vitrine.total, currency: "BRL", lang: "pt" }); }, []);
  const palavras = (DEPO.destaque ?? "").split(" ");
  const verdeDesde = DEPO.destaqueFim && DEPO.destaque?.endsWith(DEPO.destaqueFim) ? palavras.length - DEPO.destaqueFim.split(" ").length : palavras.length;
  return <LangProvider lang="pt" messages={MSGS}><div className={`${p.page} ${s.page}`}>
    <header className={p.topo}>
      <a className={p.topoMarca} href="#topo" aria-label="Razeira Studio, voltar ao topo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/marca/r-ponto-clara.webp" width={133} height={156} alt="" />
      </a>
      <nav className={p.topoNav} aria-label="Páginas">
        <Link href="/vitrine-digital">Vitrine digital</Link>
        <Link href="/loja-online">Loja online</Link>
        <Link href="/portfolio">Portfólio</Link>
        <Link href="/servicos">Serviços</Link>
      </nav>
      <a className={p.topoCta} href={linkWhatsApp("Oi Rafael! Vim pelo site do estúdio e quero conversar.")} target="_blank" rel="noopener" data-cta="home_header" data-cta-dest="whatsapp"><Seta />Vamos conversar</a>
    </header>

    <main>
      <section className={`${p.hero} ${s.hero}`} id="topo">
        <GradeHero className={p.heroGrade} />
        <div className={p.wrap}>
          <h1>Lojas online para quem vende <em>pelo Instagram.</em></h1>
          <p>O Razeira Studio desenha, monta e publica a loja da sua marca. Você manda o @ e vê a sua pronta em até 24h, sem custo.</p>
          <div className={s.heroAcoes}>
            <Link className={p.rosa} href="/vitrine-digital" data-cta="home_hero" data-cta-dest="vitrine">Quero ver a minha loja</Link>
            <a className={p.fimLink} href="#projetos" data-cta="home_hero_lojas" data-cta-dest="projetos">Ver as lojas no ar</a>
          </div>
          <div className={s.logos}>
            <p>Clientes do estúdio</p>
            <ul>
              {LOGOS.map(([k, w]) => <li key={k}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/assets/lojas/${k}-branca.webp`} width={w} height={56} alt={LOJAS_NOMES[k]} loading="lazy" decoding="async" />
              </li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* as fotos da /loja-online, presas à coluna de 1152px desta página */}
      <div className={s.fotos}><LojasFotos /></div>

      <section className={s.secao} aria-labelledby="o-que-faz">
        <div className={p.wrap}>
          <div className={s.cabeca}>
            <h2 id="o-que-faz" className={s.h2}>Escolha como a sua loja vende.</h2>
            <Link className={s.chip} href="/servicos" data-cta="home_comparar" data-cta-dest="servicos">Comparar as duas<Seta /></Link>
          </div>
          <ul className={s.servicos}>
            {SERVICOS.map(x => <li key={x.nome}>
              <Link href={x.href} data-cta={x.cta} data-cta-dest={x.href.slice(1)}>
                <span className={s.servNome}>{x.nome}</span>
                <span className={s.servLinha}>{x.linha}</span>
                <span className={s.servPreco}><b>{x.preco}</b><small>{x.nota}</small></span>
                <span className={s.servSeta}><SetaDireita /></span>
              </Link>
            </li>)}
          </ul>
        </div>
      </section>

      <section className={s.depo} aria-label="O que diz um cliente do estúdio">
        <figure className={`${p.wrap} ${s.depoGrade}`}>
          <blockquote>“{palavras.slice(0, verdeDesde).join(" ")} {verdeDesde < palavras.length && <em>{palavras.slice(verdeDesde).join(" ")}”</em>}</blockquote>
          <figcaption>
            <span className={s.depoFoto}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {DEPO.foto && <img src={DEPO.foto} width={52} height={52} alt="" loading="lazy" decoding="async" />}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {DEPO.k && <img className={s.depoSelo} src={`/assets/lojas/${DEPO.k}-icone.webp`} width={20} height={20} alt="" loading="lazy" decoding="async" />}
            </span>
            <span><b>{DEPO.quem}</b><small>{DEPO.loja}, cliente do estúdio</small></span>
          </figcaption>
        </figure>
      </section>

      <div className={VITRINE}><QuemFazCurto /></div>

      <section className={s.casos} aria-label="Casos">
        <p className={`${p.wrap} ${p.tambem}`}>
          <span>Lojas contadas por dentro</span>
          {casos.map(c => <Link key={c.slug} href={`/casos/${c.slug}`} data-cta="home_caso" data-cta-dest={c.slug}>{projetos.find(x => x.slug === c.slug)?.nome ?? c.slug}<Seta /></Link>)}
          <Link href="/casos" data-cta="home_casos" data-cta-dest="casos">Todos os casos<Seta /></Link>
        </p>
      </section>

      <section className={p.fim} id="contato">
        <div className={p.fimBloco}>
          <h2>Sua loja pode ser <em>a próxima.</em></h2>
          <div>
            <p>Mande o @ da sua loja. O estúdio monta a prévia em até 24h, sem custo.</p>
            <div className={p.fimAcoes}>
              <Link className={p.rosa} href="/vitrine-digital" data-cta="home_final" data-cta-dest="vitrine">Quero ver a minha loja</Link>
              <a className={`${p.fimLink} ${s.zap}`} href={linkWhatsApp("Oi Rafael! Vim pelo site do estúdio e quero conversar.")} target="_blank" rel="noopener" data-cta="home_final_whats" data-cta-dest="whatsapp"><IconeWhatsApp size={18} />Chamar no WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </main>
    <div className={VITRINE}><Rodape noite /></div>
  </div></LangProvider>;
}
