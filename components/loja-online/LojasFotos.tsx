"use client";

/* ============================================================
   As lojas no ar como fotos (07/11/2026, ideia do Rafael, no jeito do
   wolfstudio.cc). Medido lá no mesmo dia: logo depois do hero, UM cartão
   arredondado com um vídeo de fundo do Vimeo em loop (também no celular),
   uma montagem de mockups trocando no mesmo lugar. A troca é do tempo, não
   da rolagem (a primeira versão daqui empilhava as fotos ao rolar, e não
   era isso).

   Aqui a montagem é feita com as próprias fotos, não com vídeo: mais
   nítidas, mais leves, e o link acompanha a loja da vez. Como lá: corte
   seco a cada 0,6s. O movimento de câmera (deslizar e girar para o lado)
   saiu no mesmo dia, pedido do Rafael: "sem essa balançada". Foto parada. A segunda versão
   daqui (3,4s, zoom e mistura) foi recusada: "no wolf está mais rápido e é
   outro tipo de animação". Para quando o cartão sai da tela ou a aba fica
   oculta; com "reduzir movimento" fica a primeira foto, parada.

   As fotos saíram do gerador com a captura real anexada (1440x900@2x,
   tirada em 07/11 com o pixel e a medição das lojas barrados); os prompts
   e as capturas estão em ~/Desktop/mockups-lojas/. O texto das telas foi
   conferido: é o do site.

   Honestidade: são VITRINES do estúdio, com o pedido pelo WhatsApp. Nenhuma
   tem o checkout no ar, e o texto não diz que elas vendem pelo site.
   ============================================================ */

import { useEffect, useRef, useState } from "react";
import { LOJAS_LINKS, LOJAS_NOMES } from "@/components/vitrine/sections";
import f from "./lojas-fotos.module.css";

/* a ordem alterna cenário claro e escuro, para a troca se ver */
/* a M&M saiu em 07/11 (pedido do Rafael) */
const LOJAS = ["iconic", "arena", "japa", "sneakerspot", "fardo", "fulltime"];
/* medido no Wolf em 07/11: 8 capturas em 16,6s, cada uma num projeto diferente;
   cada plano fica pouco mais de um segundo, em corte seco */
const TEMPO = 600; /* 1,25s, depois 0,9s; "mais rápido" duas vezes (Rafael, 07/11) */
/* no toque, 1,6s (10/12/2026, decisão minha com o aval do Rafael para "fazer completo"): sem mouse não
   há como segurar a loja da vez, e a 0,6s a legenda embaixo trocava antes de dar para ler o nome */
const TEMPO_TOQUE = 1600;
const dominio = (k: string) => (LOJAS_LINKS[k] ?? "").replace(/^https?:\/\/(www\.)?/, "");


/* A landing usa escolha manual. A home conserva a montagem automática. */
export function LojasFotos({ portfolio = false }: { portfolio?: boolean }) {
  if (portfolio) return <Projetos />;
  return <Montagem />;
}

function Projetos() {
  const [vez, setVez] = useState(0);
  const k = LOJAS[vez];
  return <section id="projetos" className={f.projetos} aria-labelledby="lojas-titulo">
    <div className={f.apresentacao}>
      <h2 id="lojas-titulo">Vitrines que já estão no ar.</h2>
      <p>Estas marcas recebem pedidos pelo WhatsApp. No seu e-commerce, o cliente também paga na loja.</p>
    </div>
    <figure className={f.destaque}>
      <a className={f.foto} href={LOJAS_LINKS[k]} target="_blank" rel="noopener" data-cta={`fotos_${k}`} data-cta-dest="loja">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/assets/lojas-no-ar/${k}-900.webp`}
          srcSet={`/assets/lojas-no-ar/${k}-900.webp 900w, /assets/lojas-no-ar/${k}-1672.webp 1672w`}
          sizes="(max-width: 860px) 100vw, (max-width: 1300px) 58vw, 720px"
          width={1672} height={941} alt={`Abrir a vitrine da ${LOJAS_NOMES[k]}`} loading="lazy" />
      </a>
      <figcaption>
        <span className={f.legendaNome} aria-live="polite" aria-atomic="true"><b>{LOJAS_NOMES[k]}</b><span>{dominio(k)}</span></span>
        <a className={f.abrir} href={LOJAS_LINKS[k]} target="_blank" rel="noopener" data-cta={`fotos_abrir_${k}`} data-cta-dest="loja"
          aria-label={`Abrir a vitrine da ${LOJAS_NOMES[k]}`}>Abrir<svg aria-hidden viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg></a>
      </figcaption>
    </figure>
    <div className={f.miniaturas} role="group" aria-label="Escolher a vitrine em destaque">
      {LOJAS.map((l, i) => <button key={l} type="button" aria-pressed={i === vez} aria-label={`Ver ${LOJAS_NOMES[l]}`} onClick={() => setVez(i)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/assets/lojas-no-ar/${l}-900.webp`} width={900} height={506} alt="" loading="lazy" />
      </button>)}
    </div>
  </section>;
}

function Montagem() {
  const palco = useRef<HTMLDivElement>(null);
  const [vez, setVez] = useState(0);
  const [rodando, setRodando] = useState(false);
  /* 10/12: com a legenda, o mouse em cima da seção (ou o foco num botão dela) segura a loja da vez,
     para dar tempo de ler o nome e tocar em "Abrir" */
  const [parado, setParado] = useState(false);
  const [tempo, setTempo] = useState(TEMPO);
  useEffect(() => { if (matchMedia("(hover: none)").matches) setTempo(TEMPO_TOQUE); }, []);

  /* só roda com o cartão na tela, a aba visível e sem "reduzir movimento" */
  useEffect(() => {
    const el = palco.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let naTela = false;
    const conferir = () => setRodando(naTela && document.visibilityState === "visible");
    const io = new IntersectionObserver(([e]) => { naTela = e.isIntersecting; conferir(); }, { threshold: .25 });
    io.observe(el);
    document.addEventListener("visibilitychange", conferir);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", conferir); };
  }, []);
  useEffect(() => {
    if (!rodando || parado) return;
    const t = setTimeout(() => setVez(v => (v + 1) % LOJAS.length), tempo);
    return () => clearTimeout(t);
  }, [rodando, parado, vez, tempo]);

  const k = LOJAS[vez];
  /* ---------- no desenho da /vitrine-digital (10/12/2026, a "lojas 2" do Rafael) ----------
     A montagem de fotos de novembro fica; ganha a legenda que faltava (o nome e o domínio da loja
     da vez, a barra das seis e o "Abrir"), porque a foto sozinha não dizia de quem era nem que dava
     para abrir. O título numa cor só e o subtítulo de volta, como no quadro aprovado. */
  return <section className={f.lojas} id="projetos" aria-labelledby="lojas-titulo"
    onPointerEnter={e => { if (e.pointerType === "mouse") setParado(true); }} onPointerLeave={() => setParado(false)}
    onFocus={() => setParado(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setParado(false); }}>
    <div className={f.cabeca}>
      <h2 id="lojas-titulo" className={f.titulo}>Veja o que já está no ar.</h2>
      <p className={f.lead}>Vitrines de clientes do estúdio, com produto e preço reais. Toque numa para abrir.</p>
    </div>
    <div className={`${f.moldura} ${rodando ? f.rodando : ""}`} style={{ "--tempo": `${tempo}ms` } as React.CSSProperties}>
      <div ref={palco} className={f.palco}>
        <a href={LOJAS_LINKS[k]} target="_blank" rel="noopener" data-cta={`fotos_${k}`} data-cta-dest="loja"
           aria-label={`Abrir o site da ${LOJAS_NOMES[k]} (${dominio(k)})`}>
          {LOJAS.map((l, i) =>
            // eslint-disable-next-line @next/next/no-img-element
            <img key={l} className={i === vez ? f.ativa : undefined} aria-hidden={i !== vez}
                 src={`/assets/lojas-no-ar/${l}-1672.webp`} srcSet={`/assets/lojas-no-ar/${l}-900.webp 900w, /assets/lojas-no-ar/${l}-1672.webp 1672w`}
                 sizes="(max-width: 860px) 100vw, 92vw" width={1672} height={941}
                 alt={i === vez ? `O site da ${LOJAS_NOMES[l]} aberto num aparelho` : ""} loading={i === 0 ? "eager" : "lazy"} decoding="async" />)}
        </a>
      </div>
      {/* a fileira com os nomes das lojas saiu em 07/11 (pedido do Rafael); a legenda de 10/12 mostra só a da vez */}
      <div className={f.legenda}>
        <p className={f.legendaNome} aria-live="off"><b>{LOJAS_NOMES[k]}</b><span>{dominio(k)}</span></p>
        <div className={f.barras} role="group" aria-label="Escolher a loja">
          {LOJAS.map((l, i) => <button key={l} type="button" className={i === vez ? f.barraAtiva : undefined}
            aria-label={LOJAS_NOMES[l]} aria-pressed={i === vez} onClick={() => setVez(i)}><span /></button>)}
        </div>
        <a className={f.abrir} href={LOJAS_LINKS[k]} target="_blank" rel="noopener" data-cta={`fotos_abrir_${k}`} data-cta-dest="loja"
           aria-label={`Abrir a loja da ${LOJAS_NOMES[k]}`}>Abrir<svg aria-hidden viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M9 7h8v8" /></svg></a>
      </div>
    </div>
  </section>;
}
