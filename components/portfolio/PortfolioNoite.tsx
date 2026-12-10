"use client";

/* ============================================================
   O /portfolio NO DESENHO DA /vitrine-digital (10/12/2026), só no pt
   O Rafael pediu o portfólio no desenho novo e só com projetos de clientes
   que pagaram e estão publicados: qualidade, não quantidade. Saíram a grade
   de 109 capas, a tira rosa e a sala grafite. Entram: o hero preto com a
   grade, seis lojas com a foto grande (a primeira e a quarta de ponta a
   ponta, as outras em pares), os outros clientes só pelo nome, o convite
   final e o rodapé preto da vitrine. O /en/portfolio segue no PortfolioPage.
   A lista vem de data/portfolio-clientes.ts; o número da manchete é contado.
   ============================================================ */
import Link from "next/link";
import v from "@/app/(pt)/vitrine-digital/vitrine.module.css";
import { LangProvider } from "@/components/i18n";
import { GradeHero } from "@/components/vitrine/GradeHero";
import { Rodape } from "@/components/vitrine/mobbin";
import { destaques, tambem } from "@/data/portfolio-clientes";
import { linkWhatsApp } from "@/lib/contato";
import { pt } from "@/messages/vitrine.pt";
import s from "./portfolio-noite.module.css";

const VITRINE = `${v.site} ${v.botoesApple} ${v.tipoTitulo} ${v.estruturaCentro} ${v.semFontesExtras}`;
/* o rodapé aponta para a /loja-online, como na própria /loja-online (o /e-commerce redireciona para lá) */
const MSGS = { ...pt, rodape: { ...pt.rodape, links: pt.rodape.links.map(l => l.href === "/e-commerce" ? { label: "LOJA ONLINE", href: "/loja-online" } : l) } };
const EXTENSO = ["Zero", "Uma", "Duas", "Três", "Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove", "Dez", "Onze", "Doze"];
const dominio = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
const Seta = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg>;

export function PortfolioNoite() {
  const n = destaques.length;
  return <LangProvider lang="pt" messages={MSGS}><div className={s.page}>
    <header className={s.topo}>
      <Link className={s.topoMarca} href="/" aria-label="Razeira Studio, página inicial">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/marca/r-ponto-clara.webp" width={133} height={156} alt="" />
      </Link>
      <nav className={s.topoNav} aria-label="Páginas">
        <Link href="/vitrine-digital">Vitrine digital</Link>
        <Link href="/loja-online">Loja online</Link>
        <Link href="/servicos">Serviços</Link>
      </nav>
      <a className={s.topoCta} href={linkWhatsApp("Oi Rafael! Vi o portfólio do estúdio e quero conversar.")} target="_blank" rel="noopener" data-cta="portfolio_header" data-cta-dest="whatsapp"><Seta />Vamos conversar</a>
    </header>

    <main>
      <section className={s.hero} id="topo">
        <GradeHero className={s.heroGrade} />
        <div className={s.wrap}>
          <h1>{EXTENSO[n] ?? n} lojas no ar. <em>Abra qualquer uma.</em></h1>
          <p>São lojas de clientes do Razeira Studio, publicadas no endereço de cada marca, com os produtos e os preços de verdade.</p>
        </div>
      </section>

      <section className={s.secao} aria-label="Projetos">
        <ul className={`${s.wrap} ${s.projetos}`}>
          {destaques.map((p, i) => <li key={p.k} className={i % 3 === 0 ? s.largo : undefined}>
            <a href={p.url} target="_blank" rel="noopener" data-cta="portfolio_projeto" data-cta-dest={p.k}>
              <span className={s.foto}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/assets/lojas-no-ar/${p.k}-1672.webp`} srcSet={`/assets/lojas-no-ar/${p.k}-900.webp 900w, /assets/lojas-no-ar/${p.k}-1672.webp 1672w`}
                     sizes={i % 3 === 0 ? "(max-width: 860px) 100vw, 1152px" : "(max-width: 860px) 100vw, 568px"} width={1672} height={941}
                     alt={`A loja da ${p.nome} aberta num aparelho`} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
              </span>
              <span className={s.ficha}>
                <span><b>{p.nome}</b><span>{p.ramo}</span></span>
                <span className={s.abrir}>{dominio(p.url)}<Seta /></span>
              </span>
            </a>
          </li>)}
        </ul>
        <p className={`${s.wrap} ${s.tambem}`}>
          <span>Também são clientes do estúdio</span>
          {tambem.map(t => <a key={t.nome} href={t.url} target="_blank" rel="noopener" data-cta="portfolio_projeto" data-cta-dest={t.nome}>{t.nome}<Seta /></a>)}
        </p>
      </section>

      <section className={s.fim} id="contato">
        <div className={s.fimBloco}>
          <h2>A próxima pode ser <em>a sua.</em></h2>
          <div>
            <p>Mande o @ da sua loja. O estúdio monta a prévia em até 24h, sem custo.</p>
            <div className={s.fimAcoes}>
              <Link className={s.rosa} href="/vitrine-digital" data-cta="portfolio_final" data-cta-dest="vitrine">Quero ver a minha loja</Link>
              <Link className={s.fimLink} href="/loja-online" data-cta="portfolio_loja_online" data-cta-dest="loja-online">Conhecer a loja online</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
    <div className={VITRINE}><Rodape noite /></div>
  </div></LangProvider>;
}
