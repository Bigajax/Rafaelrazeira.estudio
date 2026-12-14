"use client";

/* ============================================================
   A /loja-online (07/11/2026): a página que vende a Loja online para
   o lead frio do anúncio. Pedidos do Rafael no mesmo dia: "copy focada
   em aumentar suas vendas com loja online" e, depois da primeira
   versão, "um vídeo real de uma loja atuando, tipo a da vitrine; faz a
   estrutura da vitrine também".

   A estrutura é a da /vitrine-digital: hero centrado com a vitrine real
   da Iconic rolando na moldura sobre a cena da noite, o placar, as lojas
   no ar, o depoimento, como funciona, quem faz, o preço, o convite e as
   perguntas. Os blocos que só mudam de texto são os MESMOS componentes
   da vitrine (mobbin.tsx), com o dicionário trocado aqui embaixo.

   O que segura a página honesta, e por quê:
   • O checkout ainda não está no ar em loja nenhuma (cofre, 4 Máquina/
     checkout-da-vitrine). A Iconic e as outras lojas aparecem como
     VITRINES que o estúdio pôs no ar, com o pedido no WhatsApp; nenhuma é
     mostrada pagando no site. A compra paga fica na Loja de exemplo, com
     o rótulo de demonstração o tempo todo. Decisão do Rafael em 07/11.
   • O preço vem de lib/oferta-performance.ts (DEGRAUS.loja), nunca
     escrito à mão: implantação e mensalidade sempre juntas.
   • O formulário é o mesmo caminho da /vitrine-digital (lead-flow.ts),
     com `pagina: "loja-online"`: a rota confere o @, o card nasce como
     e-commerce e leva a nota do degrau.

   O CSS: os blocos da vitrine vivem cada um no próprio invólucro `.site`
   (VITRINE abaixo), porque o vitrine.module.css tem regras de elemento
   (`.site h2`, `.site p`, `.site a`) que venceriam as classes das seções
   desta página. As seções próprias ficam fora dele, no loja-online.module.css.
   ============================================================ */

import { cloneElement, CSSProperties, FormEvent, Fragment, isValidElement, ReactNode, useEffect, useRef, useState } from "react";
import s from "./loja-online.module.css";
import v from "@/app/(pt)/vitrine-digital/vitrine.module.css";
import { CampoIsca, useGuardaDeFormulario } from "@/components/form-guarda";
import { mascararWhatsapp, whatsappValido } from "@/components/telefone";
import { diagnosticoDoArroba, enviarLeadVitrine, ESPACO_NO_ARROBA, registrarSuspeito, temEspaco, type DiagnosticoArroba } from "@/components/vitrine/lead-flow";
import type { LojaEncontrada } from "@/components/lead";
import { focarSemContar, initTracking } from "@/components/vitrine/tracking";
import { ligarAncoras } from "@/components/vitrine/ancora";
import { IconeWhatsApp, letraALetra, textoDe } from "@/components/vitrine/sections";
import { LojasFotos } from "./LojasFotos";
import { QuemFazCurto, Rodape } from "@/components/vitrine/mobbin";
import q from "./quem-faz.module.css";
import n from "./noite.module.css";
import { GradeHero } from "@/components/vitrine/GradeHero";
import { LangProvider } from "@/components/i18n";
import { pt } from "@/messages/vitrine.pt";
import { linkWhatsApp } from "@/lib/contato";
import { DEGRAUS, MENSALIDADE_ECOMMERCE } from "@/lib/oferta-performance";

const PAGINA = "loja-online";
const ABERTURA = "Oi, Rafael! Quero receber a proposta para o e-commerce da minha marca.";
const LOJA = DEGRAUS.loja;
const real = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
const IMPLANTACAO = real(LOJA.cheio);
const MENSAL = real(MENSALIDADE_ECOMMERCE);
const CTA = "Solicitar proposta";

/* o invólucro dos blocos da vitrine: as mesmas classes da página dela */
const VITRINE = `${v.site} ${v.botoesApple} ${v.tipoTitulo} ${v.estruturaCentro} ${v.semFontesExtras}`;

/* Texto local dos dois blocos compartilhados com a vitrine. */
const MSGS = {
  ...pt,
  rodape: { ...pt.rodape, links: pt.rodape.links.map(l => l.href === "/e-commerce" ? { ...l, href: "/loja-online" } : l) },
  mb: {
    ...pt.mb,
    quem: {
      ...pt.mb.quem,
      estudio: { ...pt.mb.quem.estudio, texto: "O Razeira Studio cria e-commerce para marcas de moda e calçados. Da primeira conversa à entrega, você fala direto com o designer pelo WhatsApp." },
    },
    rodape: {
      ...pt.mb.rodape,
      msg: "Oi, Rafael! Quero conversar sobre o e-commerce da minha marca.",
      noite: { ...pt.mb.rodape.noite, frase: "E-commerce para marcas de moda e calçados." },
    },
  },
};

/* ---------- a medição ---------- */
function Analytics() {
  useEffect(() => {
    initTracking({ page: PAGINA, valor: LOJA.cheio, currency: "BRL", lang: "pt" });
    ligarAncoras();
  }, []);
  return null;
}

/* A v2 continua pedindo amostra. A página principal pede proposta.
   Ambas mantêm o id hero-form e o mesmo fluxo de validação e medição. */
export function FormAmostra({ produto = "loja online", semTitulo = false, proposta = false }: { produto?: string; semTitulo?: boolean; proposta?: boolean }) {
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [linkWa, setLinkWa] = useState("");
  const [loja, setLoja] = useState<LojaEncontrada | null>(null);
  const [telInvalido, setTelInvalido] = useState(false);
  const [instaDiag, setInstaDiag] = useState<DiagnosticoArroba | "vazio" | null>(null);
  const [instaInvalido, setInstaInvalido] = useState("");
  const [recusas, setRecusas] = useState(0);
  const envioSuspeito = useGuardaDeFormulario();

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (enviando) return;
    const f = new FormData(e.currentTarget);
    const whatsapp = String(f.get("whatsapp") || "");
    const instagram = String(f.get("instagram") || "");
    const suspeito = envioSuspeito(e.currentTarget);
    if (suspeito) {
      registrarSuspeito({ nome: "", whatsapp, instagram, motivo: suspeito, lang: "pt", pagina: PAGINA });
      setEnviado(true);
      return;
    }
    if (!whatsappValido(whatsapp)) { setTelInvalido(true); return; }
    /* o @ vazio (12/11/2026): o form tem noValidate, então o `required` do
       campo não segura nada. Sem @ e com `nome: ""`, a rota responde 400
       ("nome ou site/instagram é obrigatório"), o lead-flow cai no fallback,
       abre o WhatsApp e a Meta conta um Contact que não está no banco
       (Itarema, l18-lo-e1, 12/11 às 02h47). */
    if (!instagram.trim().replace(/^@+/, "")) { setInstaDiag("vazio"); return; }
    const diag = diagnosticoDoArroba(instagram);
    if (diag) { setInstaDiag(diag); return; }
    setEnviando(true);
    const abertura = proposta ? ABERTURA : "Oi Rafael! Quero ver a amostra da minha loja online.";
    const r = await enviarLeadVitrine({ nome: "", whatsapp, instagram, plano: PAGINA, ctaPosition: "hero_form", lang: "pt", pagina: PAGINA, abertura });
    setEnviando(false);
    if (r.arrobaInvalido) { setInstaInvalido(instagram); setRecusas(n => n + 1); return; }
    setLinkWa(r.linkWa);
    setLoja(r.loja);
    /* sem gravar, o lead-flow já abriu o WhatsApp com a mensagem pronta */
    if (r.salvo) setEnviado(true);
  }

  if (enviado) return <div id="hero-form" className={`${s.form} ${s.ok}`} role="status">
    <p className={s.okLinha}><span className={s.okIcone} aria-hidden><Check /></span>{proposta ? "Solicitação recebida." : "Pedido recebido."}</p>
    {proposta ? <p>O estúdio vai enviar a proposta do seu e-commerce pelo WhatsApp.</p>
      : <p>Em até 24h eu te mando no WhatsApp a amostra {produto === "loja online" ? "da sua loja online" : `do seu ${produto}`}, montada com as suas peças.</p>}
    {loja && <p className={s.micro}>Encontrei <b>@{loja.arroba}</b> no Instagram{loja.seguidores ? `, com ${loja.seguidores.toLocaleString("pt-BR")} seguidores` : ""}. Se não for a sua loja, me avisa.</p>}
    {linkWa && <a className={`${s.botao} ${s.whats}`} href={linkWa} data-cta="reabrir_whats" data-cta-dest="whatsapp">Me chama no WhatsApp agora</a>}
  </div>;

  const a = instaInvalido.replace(/^@+/, "");
  return <form id="hero-form" className={s.form} onSubmit={enviar} noValidate>
    {/* `semTitulo` (09/11): na v2 o título é o da própria seção */}
    {proposta ? <>
      <p className={s.formTitulo}>Receba a proposta do seu e-commerce</p>
      <p className={s.formSub}>O estúdio envia pelo WhatsApp o que está incluído, os prazos e as formas de pagamento.</p>
    </> : !semTitulo && <><p className={s.formTitulo}>{produto === "loja online" ? "Veja a sua loja online antes de pagar" : `Veja o seu ${produto} antes de pagar`}</p>
    <p className={s.formSub}>Manda o @ da loja. Em até 24h eu te mando uma amostra com as suas peças.</p></>}
    <div className={s.campos}>
      <label className={s.campo}>
        <span>Seu WhatsApp</span>
        <input name="whatsapp" type="tel" autoComplete="tel" placeholder="(44) 99999-0000" required maxLength={16} aria-invalid={telInvalido || undefined}
               onInput={e => { e.currentTarget.value = mascararWhatsapp(e.currentTarget.value); if (telInvalido) setTelInvalido(false); }} />
      </label>
      <label className={s.campo}>
        <span>O @ da loja</span>
        <input name="instagram" type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="@sualoja" required aria-invalid={!!(instaDiag || instaInvalido) || undefined}
               onInput={() => { if (instaDiag) setInstaDiag(null); if (instaInvalido) setInstaInvalido(""); }} />
      </label>
    </div>
    <CampoIsca />
    {telInvalido && <small className={s.erro} role="alert">Confira o WhatsApp com DDD. Exemplo (44) 99999-0000.</small>}
    {(instaDiag || instaInvalido) && <small className={s.erro} role="alert">
      {instaDiag === "vazio" ? "Informe o @ da loja no Instagram."
        : instaDiag === "telefone" ? "Isso é um telefone. Aqui eu preciso do @ da loja no Instagram, o nome logo abaixo da foto do perfil."
        : instaDiag === "email" ? "Isso é um e-mail. Aqui eu preciso do @ da loja no Instagram, o nome logo abaixo da foto do perfil."
        : recusas >= 2 ? <>A Meta não reconhece <b>@{a}</b> como conta profissional. Se preferir, <a href={linkWhatsApp("Oi, Rafael! Não consegui enviar o @ da minha loja. Pode me ajudar?")} target="_blank" rel="noopener" data-cta="arroba_ajuda" data-cta-dest="whatsapp">fale com o estúdio pelo WhatsApp</a>.</>
        : temEspaco(a) ? ESPACO_NO_ARROBA
        : <>Não encontramos <b>@{a}</b> no Instagram. Confira o @ da conta profissional da loja.</>}
    </small>}
    {proposta && <p className={n.valores}><b>{IMPLANTACAO}</b> para montar o e-commerce.<br /><b>{MENSAL} por mês</b> só depois da entrega.</p>}
    <button type="submit" className={`${s.botao} ${s.rosa}`} disabled={enviando}>{enviando ? "Enviando..." : proposta ? CTA : "Mandar o @ da minha loja"}</button>
    {!proposta && <p className={s.micro}>A amostra é por minha conta. Se gostar, a loja sai por <b>{IMPLANTACAO}</b> e, depois da entrega, <b>{MENSAL} por mês</b>.</p>}
  </form>;
}

/* ---------- o formulário num modal, como na vitrine ----------
   Todo link para #hero-form abre o <dialog>. O clique é interceptado na
   captura e só leva preventDefault: o tracking escuta o mesmo clique.
   Abrir não conta como "começou a preencher" (focarSemContar). */
function ModalProposta() {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const abrir = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.('a[href="#hero-form"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      const d = ref.current;
      if (!d || d.open) return;
      d.showModal();
      focarSemContar(d.querySelector("input"));
    };
    document.addEventListener("click", abrir, true);
    return () => document.removeEventListener("click", abrir, true);
  }, []);
  return <dialog ref={ref} className={s.modal} aria-label="Solicitar proposta de e-commerce"
    onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
    <button type="button" className={s.modalFechar} aria-label="Fechar" onClick={() => ref.current?.close()}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
    </button>
    <FormAmostra proposta />
  </dialog>;
}

const Xis = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>;
const Check = ({ size = 18 }: { size?: number }) => <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12.5 10 17.5 19 7" /></svg>;

/* ---------- o hero, na estrutura da vitrine ----------
   O mesmo desenho da /vitrine-digital (classes dela): selo, manchete letra
   a letra, os dois botões, as logos dos clientes e a cena da noite com a
   vitrine REAL da Iconic rolando na moldura. A Iconic aparece como o que
   ela é: uma vitrine do estúdio no ar. Sem o balão de pedido, que aqui
   pareceria uma venda paga que não aconteceu. */
const H1 = <>Aumente suas vendas <em>com seu próprio e-commerce.</em></>;
/* ---------- a faixa do nome, igual à do wolfstudio.cc (07/11) ----------
   Medido lá em 1280: Inter Tight 400, 147px (11,5vw), espaçamento normal, preto
   puro, o ponto colado no fim ("WOLF STUDIO."), andando a 200px por segundo
   (grupo de 15s). Aqui na fonte de títulos da casa, com o mesmo tamanho, peso,
   cor e velocidade: a duração sai da largura medida de uma cópia, para dar os
   mesmos 200px/s em qualquer tela. */
const FAIXA_PX_S = 200;
function FaixaNome() {
  const trilho = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = trilho.current;
    if (!el) return;
    const medir = () => { const copia = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0; if (copia) el.style.animationDuration = `${copia / FAIXA_PX_S}s`; };
    medir();
    addEventListener("resize", medir);
    document.fonts?.ready.then(medir);
    return () => removeEventListener("resize", medir);
  }, []);
  return <div className={q.faixaNome} aria-hidden>
    <div ref={trilho} className={q.faixaTrilho}>
      {[0, 1, 2, 3].map(k => <span key={k}>RAZEIRA STUDIO.</span>)}
    </div>
  </div>;
}

function Hero() {
  /* 07/11, segunda rodada (pedido do Rafael: "seguindo o conceito do Wolf, sem
     alterar cores"; "este CTA está ruim"): a manchete sai do centro e vai para a
     esquerda, grande; o texto e os botões na metade da direita. O botão é a pílula com a seta
     no fim, num círculo branco, a mesma do botão flutuante. Classes em quem-faz.module.css. */
  /* 10/12/2026: o hero no desenho da /vitrine-digital (o "hero 2", escolhido pelo Rafael entre três no
     artefato): a mesma composição, no preto com a grade, em Schibsted Grotesk. Os fios verticais
     deram lugar à grade (classes em noite.module.css). */
  return <section className={`${v.hero} ${q.heroW} ${n.noite}`} id="topo">
    {/* a luz sobre a grade: o canvas mede e escuta o pai, que é esta seção */}
    <GradeHero className={n.heroGrade} />
    {/* a linha de rótulos presa aos fios saiu no mesmo dia (pedido do Rafael: "não gosto dessa parte") */}
    <h1 className={q.heroTitulo}><span className={v.soLeitor}>{textoDe(H1)}</span><span aria-hidden>{letraALetra(H1)}</span></h1>
    <div className={q.heroBase}>
      <p className={`${q.heroLead} ${n.lead}`}>Venda para todo o Brasil, 24 horas por dia. Do story da sua marca, o cliente vai direto à peça, escolhe o tamanho e paga com Pix ou cartão.</p>
      <p className={`${q.heroLead} ${n.valores}`}><b>{IMPLANTACAO}</b> para montar o e-commerce.<br /><b>{MENSAL} por mês</b> só depois da entrega.</p>
      <div className={q.heroAcoes} data-hero-acoes>
        <a className={`${q.heroCta} ${n.cta}`} href="#hero-form" data-cta="hero_abrir" data-cta-dest="form"><span>{CTA}</span><span className={`${q.heroCtaSeta} ${n.ctaSeta}`} aria-hidden><SetaDireita /></span></a>
        {/* o "Ver como funciona" saiu do hero em 10/12: o quadro aprovado tem um botão só, como o
            hero da vitrine; o caminho segue no menu do topo */}
      </div>
    </div>
    {/* a faixa de logos e a seta para a moldura saíram em 07/11 (pedido do Rafael):
        repetiam a prova da moldura, do placar e das lojas no ar */}
    <div className={`${v.cena} ${q.heroCena}`}>
      {/* os morros e a colina saíram em 07/11 (pedido do Rafael): a moldura fica no
          branco, com os fios do hero passando atrás, e o vídeo é a única imagem */}
      <div className={v.moldura} id="vitrine-no-ar">
        {/* ---------- a compra simulada na Iconic (07/11, pedido do Rafael) ----------
            Gravada no site real dela até a peça, o tamanho e o botão; o
            "Comprar agora" e as telas do pagamento foram desenhados por cima,
            só no navegador da gravação, porque o checkout dela ainda não está
            no ar. Por isso o chip diz "Demonstração", e não "No ar". A medição
            da loja ficou bloqueada na gravação. O roteiro e o sim.js estão na
            nota do cofre (4 Máquina/pagina-loja-online). */}
        {/* A barra identifica a simulação o tempo todo. */}
        <div className={`${v.molduraTela} ${q.molduraTelaW} ${n.janela}`}>
          <div className={v.browserBar}>
            <span className={v.dots} aria-hidden><i /><i /><i /></span>
            <span className={v.urlChip}>Iconic Sneakers</span>
            <span className={v.live}><i aria-hidden /> Compra simulada</span>
          </div>
          <div className={v.molduraCover}>
            <VideoNaTela controles className={s.compraDesk} noTopo="(min-width: 721px)" largura={1280} altura={800} capa="/assets/demo/loja-online-compra-capa.webp"
              fontes={[["/assets/demo/loja-online-compra.webm", "video/webm"], ["/assets/demo/loja-online-compra.mp4", "video/mp4"]]}
              rotulo="Demonstração de uma compra na vitrine da Iconic Sneakers: a peça, o tamanho 41, o frete pelo CEP, o Pix e o pagamento aprovado." />
            <VideoNaTela controles className={s.compraCel} noTopo="(max-width: 720px)" largura={800} altura={1000} capa="/assets/demo/loja-online-compra-celular-capa.webp"
              fontes={[["/assets/demo/loja-online-compra-celular.webm", "video/webm"], ["/assets/demo/loja-online-compra-celular.mp4", "video/mp4"]]}
              rotulo="Demonstração de uma compra no celular, na vitrine da Iconic Sneakers: a peça, o tamanho, o frete, o Pix e o pagamento aprovado." />
          </div>
        </div>
      </div>
    </div>
    {/* ---------- a faixa do nome (07/11, pedido do Rafael, com o desenho dele) ----------
        "RAFAEL RAZEIRA . ESTÚDIO" gigante, na tinta e no tipo do RAFAEL do "quem faz",
        correndo de lado logo abaixo da moldura. (Uma faixa gigante já tinha saído no
        mesmo dia, mas aquela era outra, no meio da página; esta foi pedida aqui.)
        Pela armadilha da Japa (5 Armadilhas/windows-reduced-motion): com "reduzir
        movimento" ela anda devagar em vez de parar, e não pausa no toque. */}
    {/* a faixa gigante com "RAFAEL RAZEIRA . ESTÚDIO" saiu em 10/12: é o nome antigo da marca, em
        tinta preta, e o quadro aprovado do hero preto termina na janela. Para voltar, é tirar o false. */}
    {false && <FaixaNome />}
  </section>;
}

/* ---------- o convite final (07/11, pedido do Rafael) ----------
   O da vitrine, com os quadrados girando dos dois lados, mas com as logos das
   marcas (as mesmas da faixa da primeira dobra) no lugar dos ícones. */

/* ---------- o depoimento, simples (07/11, pedido do Rafael) ----------
   O da vitrine repetia a frase (o destaque e a mensagem inteira embaixo) e
   mostrava a Iconic num celular, que o hero desta página já mostra. Aqui fica
   só o trecho, com as palavras EXATAS do Luciano (o "destaque" do dicionário,
   tirado da conversa de 28/10), e quem disse. Fala do estúdio, não de venda. */
const DEPO = pt.mb.depo.itens[0];
/* o trecho trocado em 07/11 (pedido do Rafael: "quero alterar o comentário"),
   da mesma conversa do Luciano (28/10, 23:03, print no WhatsApp). Palavras
   EXATAS dele; só o acento de "tínhamos", que faltava na mensagem. Fala de
   antecipar e de entregar rápido, que é o que a página promete. O dicionário
   da vitrine segue com o trecho da Black Friday, porque a /vitrine-digital usa. */
/* os dois trechos da mensagem (07/11, pedido do Rafael): o "Parabéns" grande,
   o resto bem menor logo abaixo */
const DEPO_GRANDE = "Parabéns pela agilidade e prestatividade!";
const DEPO_FRASE = "Você se antecipou em várias coisas que não tínhamos pedido e principalmente em fazer uma entrega com rapidez.";
function Depoimento() {
  return <Secao className={n.depo} aria-label="O que diz um cliente do estúdio">
    <figure className={`${n.wrap} ${n.depoGrade}`}>
      <blockquote className={`${n.depoFrase} ${s.sobe}`} style={d(0)}>“{DEPO_GRANDE}”</blockquote>
      <figcaption className={`${n.depoLado} ${s.sobe}`} style={d(1)}>
        <p className={n.depoResto}>{DEPO_FRASE}</p>
        <div className={n.depoQuem}>
          <span className={n.depoFoto}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {DEPO.foto && <img src={DEPO.foto} width={52} height={52} alt="" loading="lazy" decoding="async" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {DEPO.k && <img className={n.depoSelo} src={`/assets/lojas/${DEPO.k}-icone.webp`} width={20} height={20} alt="" loading="lazy" decoding="async" />}
          </span>
          <span><b>{DEPO.quem}</b><small>{DEPO.loja}, cliente do estúdio</small></span>
        </div>
      </figcaption>
    </figure>
  </Secao>;
}

/* ---------- a entrada das seções (07/11, pedido do Rafael: "as animações na
   página inteira") ----------
   As seções que vieram da vitrine já entram animadas; estas são as próprias
   desta página, com a mesma entrada: o título letra a letra saindo do
   desfoque, e o resto (marcado com .sobe e a ordem em --d) subindo 14px logo
   atrás, na curva da régua. Dispara uma vez, quando a seção entra na tela.
   Não arma: com "reduzir movimento", e na seção que já está na tela quando a
   página abre (senão ela piscaria: visível, some, entra). Sem JavaScript, tudo
   aparece, porque a classe que esconde só entra depois de montar. */
const d = (n: number) => ({ "--d": n }) as CSSProperties;
function Secao({ className = "", children, ...resto }: React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const [estado, setEstado] = useState<"" | "armado" | "visto">("");
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * .9 && r.bottom > 0) return;
    setEstado("armado");
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setEstado("visto"); io.disconnect(); } }, { rootMargin: "0px 0px -18% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const anim = estado === "armado" ? s.anim : estado === "visto" ? `${s.anim} ${s.visto}` : "";
  return <section ref={ref} className={`${className} ${anim}`} {...resto}>{children}</section>;
}
/* o título letra a letra: a palavra inteira fica junta (não quebra no meio), o
   <em> verde é mantido, e o texto nítido vai para o leitor de tela */
/* ---------- os dois relógios (07/11, pedido do Rafael: os itens 1 e 2) ----------
   Quando os cartões entram na tela, cada um ganha um relógio. O do direct anda
   de 10:12 a 18:31 em 2,8s, e cada mensagem aparece quando ele passa pela hora
   dela; no fim, "8 horas, sem venda". O da loja online anda de 10:12 a 10:14 em
   1s, os quatro passos acendem, e "2 minutos, venda paga" chega bem antes. Os
   dois horários são do exemplo, e o cartão diz isso. Com "reduzir movimento",
   ou sem IntersectionObserver, tudo já nasce no estado final. O texto inteiro
   fica no DOM o tempo todo (só a opacidade muda), para o leitor de tela. */
const hm = (min: number) => `${Math.floor(min / 60)}:${String(Math.floor(min % 60)).padStart(2, "0")}`;
const DIRECT: [string, number][] = [["Tem o 41?", 612], ["Quanto fica o frete?", 832], ["Me passa o Pix?", 1085], ["Já comprei em outra loja", 1111]];
const LOJA_PASSOS: [string, number][] = [["Escolhe o tamanho", 612], ["Vê o frete pelo CEP", 613], ["Paga no Pix ou no cartão", 613], ["O pedido chega pago no painel", 614]];
/* um relógio por cartão, cada um começando quando o PRÓPRIO cartão aparece:
   no celular eles ficam um embaixo do outro, e o verde terminava antes de a
   pessoa rolar até ele (medido em 390, 07/11) */
function useRelogio() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(-1); /* ms desde o começo; -1 = ainda não começou */
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { setT(1e9); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const passo = (agora: number) => { const x = agora - t0; setT(x); if (x < 3400) raf = requestAnimationFrame(passo); };
      raf = requestAnimationFrame(passo);
    }, { threshold: .6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  /* anda com um leve freio no fim */
  const hora = (de: number, ate: number, dur: number, atraso = 350) => {
    if (t < 0) return de;
    const x = Math.min(1, Math.max(0, (t - atraso) / dur));
    return de + (ate - de) * (1 - Math.pow(1 - x, 2));
  };
  return [ref, hora] as const;
}
function DoisCaminhos() {
  const [refD, horaD] = useRelogio();
  const [refL, horaL] = useRelogio();
  const minD = horaD(612, 1111, 2800), minL = horaL(612, 614, 1000);
  const fimD = minD >= 1111, fimL = minL >= 614;
  /* 07/11, terceira rodada ("não estou gostando aqui"): sem os cartões. Duas
     colunas abertas separadas pelo fio do meio, cada uma com o tempo gigante
     como título (8h em vermelho, 2min em verde), o relógio andando ao lado e a
     lista com os horários embaixo */
  return <div className={`${s.metades} ${s.caminhosW}`}>
    <div ref={refD} className={s.sobe} style={d(1)} aria-label="No direct, um exemplo">
      <p className={s.rotuloW}>(No direct)<span className={s.relogio} aria-hidden>{hm(minD)}</span></p>
      <p className={`${s.tempoGrande} ${s.tempoRuim} ${fimD ? s.chegou : s.espera}`}>8h<span>sem venda</span></p>
      <ol className={s.passosC}>
        {DIRECT.map(([txt, h], i) => <li key={txt} className={`${minD >= h ? s.chegou : s.espera} ${i === 3 ? s.apagado : ""}`}><span>{txt}</span><time>{hm(h)}</time></li>)}
      </ol>
      <p className={s.exemplo}>Exemplo de uma conversa comum de compra.</p>
    </div>
    <div ref={refL} className={s.sobe} style={d(2)} aria-label="Na loja online, um exemplo">
      <p className={s.rotuloW}>(Na loja online)<span className={`${s.relogio} ${s.relogioBom}`} aria-hidden>{hm(minL)}</span></p>
      <p className={`${s.tempoGrande} ${s.tempoBom} ${fimL ? s.chegou : s.espera}`}>2min<span>venda paga</span></p>
      <ol className={s.passosC}>
        {LOJA_PASSOS.map(([txt, h], i) => <li key={txt} className={minL >= h + (i === 2 ? .5 : 0) ? s.chegou : s.espera}><Check size={14} /><span>{txt}</span><time>{hm(h)}</time></li>)}
      </ol>
      <p className={s.exemplo}>Exemplo de uma compra no site, sem você responder.</p>
    </div>
  </div>;
}

function Titulo({ className = "", children }: { className?: string; children: ReactNode }) {
  let i = 0;
  const parte = (txt: string) => txt.split(/(\s+)/).map((w, k) => /^\s+$/.test(w) || !w ? w
    : <span key={k} className={s.palavra}>{[...w].map((c, j) => <span key={j} className={s.letra} style={{ "--i": i++ } as CSSProperties}>{c}</span>)}</span>);
  const letras = (n: ReactNode): ReactNode => {
    if (typeof n === "string" || typeof n === "number") return parte(String(n));
    if (Array.isArray(n)) return n.map((x, k) => <Fragment key={k}>{letras(x)}</Fragment>);
    if (isValidElement<{ children?: ReactNode }>(n)) return cloneElement(n, undefined, letras(n.props.children));
    return n;
  };
  return <h2 className={className}><span className={s.soLeitor}>{textoDe(children)}</span><span aria-hidden>{letras(children)}</span></h2>;
}

/* ---------- o topo (07/11, pedido do Rafael: "copie o header do wolfstudio.cc,
   quando rola também") ----------
   A barra de ponta a ponta, transparente e com desfoque: o que passa por baixo
   na rolagem aparece borrado. Um fio fino em volta, os links em caixa alta
   pequena e o convite como texto com a seta, sem botão. A marca segue só o
   monograma (pedido do Rafael no mesmo dia, antes). */
/* para os links que descem na própria página (08/11): o ↗ dizia "outro site" */
/* para o que abre fora da página (o WhatsApp do topo) */
const SetaDiagonal = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M6 18 18 6M9 6h9v9" /></svg>;
const SetaDireita = () => <svg viewBox="0 0 32 24" width="28" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 12h25M21 5l7 7-7 7" /></svg>;
function Topo() {
  /* A conversa no WhatsApp continua disponível para dúvidas antes da proposta. */
  return <header className={n.topo}>
    <a className={n.topoMarca} href="/loja-online" aria-label="Razeira Studio, voltar ao topo"
       onClick={e => { e.preventDefault(); scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/marca/r-ponto-clara.webp" width={133} height={156} alt="" />
    </a>
    <nav className={n.topoNav} aria-label="Seções">
      <a href="#painel">Painel</a>
      <a href="#projetos">Lojas no ar</a>
      <a href="#como-funciona">Como funciona</a>
      <a href="#oferta">Preço</a>
    </nav>
    <a className={n.topoCta} href={linkWhatsApp("Oi, Rafael! Quero conversar sobre o e-commerce da minha marca.")} target="_blank" rel="noopener" data-cta="topo_whatsapp" data-cta-dest="whatsapp" aria-label="Vamos conversar no WhatsApp"><SetaDiagonal />Vamos conversar</a>
  </header>;
}

/* ---------- um vídeo que só baixa perto da tela e só roda nela ----------
   Como o do painel da /vitrine-digital. Escondido por CSS (o do celular no
   desktop e vice-versa) ele nunca entra na tela, então nunca é baixado. Com
   menos movimento, fica a capa. As fontes vão na ordem do menor arquivo.

   `noTopo` (09/11/2026, a revisão de velocidade das páginas de anúncio): o
   vídeo que abre a página. Medido no Lighthouse do celular, a CAPA dele é o
   maior elemento da tela (o LCP), e o vídeo de 1,2 a 1,4 MB começava a baixar
   junto com ela, porque o "perto da tela" já é verdade no primeiro quadro: o
   LCP ia a 3,9 e 4,4 s. Com `noTopo`, a capa é pedida no <head> com prioridade
   alta (só na largura em que esse vídeo aparece, o valor de `noTopo`) e o
   vídeo só começa depois do `load` da página. Nunca tirar: sem isso a capa
   volta a disputar a banda com o vídeo no 4G. */
export function VideoNaTela({ fontes, capa, largura, altura, rotulo, className, noTopo, controles = false }: { fontes: [string, string][]; capa: string; largura: number; altura: number; rotulo: string; className?: string; noTopo?: string; controles?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduzir = matchMedia("(prefers-reduced-motion: reduce)");
    let visivel = false;
    let pausado = false;
    const aoPausar = () => { if (visivel && !el.ended) pausado = true; };
    const aoTocar = () => { pausado = false; };
    const aoReduzir = () => { if (reduzir.matches) el.pause(); };
    el.addEventListener("pause", aoPausar);
    el.addEventListener("play", aoTocar);
    reduzir.addEventListener("change", aoReduzir);
    let espera: ReturnType<typeof setTimeout> | undefined;
    const comecar = () => {
      if (reduzir.matches || el.readyState > 0 || !el.paused) return;
      el.preload = "auto";
    };
    const depoisDoLoad = () => { espera = setTimeout(comecar, 200); };
    const perto = new IntersectionObserver(([x]) => {
      if (!x.isIntersecting) return;
      perto.disconnect();
      if (!noTopo || document.readyState === "complete") comecar();
      else addEventListener("load", depoisDoLoad, { once: true });
    }, { rootMargin: "100% 0px" });
    const io = new IntersectionObserver(([x]) => {
      visivel = x.isIntersecting && x.intersectionRatio >= .2;
      if (!visivel) el.pause();
      else if (!reduzir.matches && !pausado) el.play().catch(() => {});
    }, { threshold: .2 });
    perto.observe(el); io.observe(el);
    return () => {
      perto.disconnect(); io.disconnect();
      removeEventListener("load", depoisDoLoad); clearTimeout(espera);
      el.removeEventListener("pause", aoPausar);
      el.removeEventListener("play", aoTocar);
      reduzir.removeEventListener("change", aoReduzir);
    };
  }, [noTopo]);
  return <>
    {/* o React 19 leva este <link> para o <head> do HTML do servidor */}
    {noTopo && <link rel="preload" as="image" href={capa} media={noTopo} fetchPriority="high" />}
    {/* a capa como FUNDO quando o vídeo só existe numa largura (14/12/2026): o
        `poster` é baixado mesmo com o vídeo em display:none, e o celular vindo do
        anúncio pagava 71 KB pela capa do computador, que nunca vê. Fundo de
        elemento escondido o navegador não baixa. Com "all" (a v2) segue o poster. */}
    <video ref={ref} className={className} controls={controles} muted loop playsInline preload="none"
      {...(noTopo && noTopo !== "all"
        ? { style: { backgroundImage: `url(${capa})`, backgroundSize: "cover", backgroundPosition: "top center" } }
        : { poster: capa })}
      width={largura} height={altura} aria-label={rotulo}>
      {fontes.map(([src, tipo]) => <source key={src} src={src} type={tipo} />)}
    </video>
  </>;
}

/* Capturas da gestão v2.3.4 com dados de exemplo e a navegação própria
   de cada largura. O checkout da campanha é uma simulação separada. */
const TELAS_PAINEL = [
  { id: "pedidos", nome: "Pedidos", texto: "Veja quais pedidos aguardam pagamento e quais já estão prontos para entregar.", alt: "Pedidos em atendimento, aguardando pagamento e a entregar." },
  { id: "envio", nome: "Envio", texto: "Abra o pedido, confira a peça e o tamanho. Depois da postagem, marque o pedido como enviado.", alt: "Detalhes do pedido PD-003, com tamanho 41 e ação Marcar enviado." },
  { id: "estoque", nome: "Estoque", texto: "Vendeu no balcão? Ajuste a quantidade daquele tamanho direto no painel.", alt: "Estoque da peça por numeração com controles de quantidade." },
];

function CapturaPainel({ tela }: { tela: typeof TELAS_PAINEL[number] }) {
  const base = `/assets/demo/gestao-${tela.id}`;
  return <picture>
    <source media="(max-width: 560px)" srcSet={`${base}-celular.webp`} width={780} height={1688} />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`${base}-desktop.webp`} width={2160} height={1668} alt={tela.alt} />
  </picture>;
}

function Painel() {
  const janela = useRef<HTMLDialogElement>(null);
  const [ativo, setAtivo] = useState(0);
  const tela = TELAS_PAINEL[ativo];
  return <Secao id="painel" className={n.secao}>
    <div className={`${n.wrap} ${n.painel}`}>
      <div className={n.introPainel}>
        <Titulo className={n.h2}>O cliente pagou. <span className={n.pergunta}>E agora?</span></Titulo>
        <p className={n.lead}>Do pedido à entrega, você acompanha cada venda pelo celular.</p>
      </div>
      <div className={n.capitulos} role="group" aria-label="Escolher uma tela do painel">
        {TELAS_PAINEL.map((item, i) => <button type="button" key={item.id} aria-controls="demo-painel"
          aria-pressed={ativo === i} onClick={() => setAtivo(i)}>
          <span>{item.nome}<SetaDireita /></span>
          <small>{item.texto}</small>
        </button>)}
      </div>
      <figure id="demo-painel" className={n.moldura} aria-live="polite">
        <p className={n.detalheTela}>{tela.texto}</p>
        <button type="button" className={n.ampliar} aria-haspopup="dialog" aria-label={`Ampliar tela de ${tela.nome}`}
          onClick={() => janela.current?.showModal()}>
          <CapturaPainel tela={tela} />
          <span>Ampliar <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M14 4h6v6M4 14v6h6M4 20l6-6M20 4l-6 6"/></svg></span>
        </button>
        <figcaption>Painel da loja com dados de exemplo</figcaption>
      </figure>
      <dialog ref={janela} className={n.telaGrande} aria-label={`${tela.nome} no painel da loja`}
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div><span aria-live="polite">{tela.nome} · Dados de exemplo</span>
          <button type="button" onClick={() => setAtivo((ativo + TELAS_PAINEL.length - 1) % TELAS_PAINEL.length)} aria-label="Tela anterior"><SetaDireita /></button>
          <button type="button" onClick={() => setAtivo((ativo + 1) % TELAS_PAINEL.length)} aria-label="Próxima tela"><SetaDireita /></button>
          <button type="button" onClick={() => janela.current?.close()} aria-label="Fechar painel ampliado"><Xis /></button>
        </div>
        <CapturaPainel tela={tela} />
      </dialog>
    </div>
  </Secao>;
}

/* A ação flutuante acompanha o meio da página até a oferta. */
function BarraCelular() {
  const [visivel, setVisivel] = useState(false);
  useEffect(() => {
    let agendado = false;
    const medir = () => {
      agendado = false;
      const h = innerHeight;
      const projetos = document.getElementById("projetos")?.getBoundingClientRect();
      const oferta = document.getElementById("oferta")?.getBoundingClientRect();
      /* Não cobrir o vídeo, a ampliação do painel nem as miniaturas. */
      setVisivel(!!projetos && projetos.bottom < h - 96 && !!oferta && oferta.top > h);
    };
    const aoRolar = () => { if (!agendado) { agendado = true; requestAnimationFrame(medir); } };
    addEventListener("scroll", aoRolar, { passive: true });
    addEventListener("resize", aoRolar);
    medir();
    return () => {
      removeEventListener("scroll", aoRolar);
      removeEventListener("resize", aoRolar);
    };
  }, []);
  return <a className={`${s.flutua} ${visivel ? s.flutuaVisivel : ""}`} aria-hidden={!visivel} href="#hero-form" tabIndex={visivel ? 0 : -1} data-cta="barra" data-cta-dest="form">
    <span>{CTA}</span><span className={s.flutuaSeta}><SetaDireita /></span>
  </a>;
}

const PERGUNTAS: [string, string][] = [
  ["O que recebo na proposta?", "O estúdio envia pelo WhatsApp o que está incluído na montagem, o prazo, as formas de pagamento e o valor mensal."],
  ["Quando começo a pagar a mensalidade?", `Só depois da entrega do e-commerce. Os ${MENSAL} por mês incluem a loja no ar, os relatórios de visitas e o suporte do estúdio.`],
  ["Posso atualizar as peças pelo celular?", "Sim. No painel, você altera fotos, preços e quantidades por tamanho. A venda online dá baixa no estoque automaticamente."],
  ["Onde recebo o dinheiro das vendas?", "Na conta do Mercado Pago em nome da sua loja. Você precisa dessa conta para receber por Pix e cartão. As taxas de pagamento são cobradas pelo Mercado Pago."],
  ["Como funcionam o frete e a retirada?", "Com o CEP, o cliente vê prazos e preços do Melhor Envio. Você também pode oferecer entrega na sua região e retirada na loja."],
  ["Posso continuar vendendo pelo WhatsApp?", "Sim. Seu cliente pode pagar no e-commerce ou chamar a loja pelo WhatsApp para conversar antes de comprar."],
  ["Quem emite a nota fiscal e a etiqueta?", "A emissão fica com a sua loja. O pedido pago traz os dados do cliente para emitir a nota e a etiqueta."],
  ["Já tenho uma vitrine do estúdio. Quanto pago?", `O valor da vitrine é descontado da montagem. Você paga ${real(LOJA.valor)} e, depois da entrega, ${MENSAL} por mês.`],
];

export function LojaOnline() {
  return <LangProvider lang="pt" messages={MSGS}><div className={s.page}>
    <Topo />
    <main>
      <div className={`${VITRINE} ${n.sobe}`}><Hero /></div>
      <Painel />
      <LojasFotos portfolio />
      <Depoimento />

      {/* "A mesma venda, dois caminhos" fora da página em 08/11 (pedido do Rafael: "retire isso").
          O DoisCaminhos e o useRelogio ficam no arquivo; para voltar, é tirar o false. */}
      {false && <Secao className={`${s.secao} ${s.secaoFios}`} id="o-problema">
        {/* ---------- a mesma venda, dois caminhos (07/11, opção A do Rafael) ----------
            Trocou a conversa longa e os dois parágrafos: a diferença tem de se ver
            batendo o olho, sem ler. O direct é um exemplo (os horários e as 8 horas
            são do próprio exemplo, de 10:12 a 18:31); a loja online é o que o
            checkout faz. O cartão da loja online leva o fio verde: é o que vence. */}
        <div className={s.wrap}>
          {/* 07/11, segunda rodada (pedido do Rafael: "fundo branco e glassmorphism nos
              cartões"): o branco com os fios, duas manchas de luz (rosa atrás do direct,
              verde atrás da loja online) que o vidro dos cartões desfoca, e o título à
              esquerda como no hero e nas lojas no ar */}
          <Titulo className={`${s.h2} ${s.tituloEsq}`}>A mesma venda, <em>dois caminhos.</em></Titulo>
          <DoisCaminhos />
        </div>
      </Secao>}

      <Secao className={n.blocoNoite} id="como-funciona">
        <div className={`${n.wrap} ${n.processo}`}>
          <div>
            <Titulo className={`${n.h2} ${n.h2Noite}`}>Seu e-commerce no ar em {LOJA.prazo}.</Titulo>
            <p className={n.cabecaNota}>Da primeira conversa ao lançamento, você acompanha o projeto pelo WhatsApp.</p>
          </div>
          <ol className={n.etapas}>
            <li><span>01</span><div><h3>Receba a proposta</h3><p>Envie o @ da sua loja e o WhatsApp. O estúdio detalha o projeto, o prazo e as condições de pagamento.</p></div></li>
            <li><span>02</span><div><h3>O estúdio monta a loja</h3><p>Com a proposta aprovada, o estúdio aplica a identidade da marca e cadastra as peças com fotos, preços e tamanhos.</p></div></li>
            <li><span>03</span><div><h3>Abra a loja para pedidos</h3><p>Com frete e pagamento configurados, divulgue o link da coleção nos stories ou leve o cliente do anúncio direto à peça.</p></div></li>
          </ol>
        </div>
      </Secao>

      <div className={VITRINE}><QuemFazCurto /></div>

      <Secao className={`${n.secao} ${q.ctaZona}`} id="oferta">
        <div className={n.wrap}>
          <Titulo className={n.h2}>Quanto custa <em>o seu e-commerce?</em></Titulo>
          <div className={n.precoCartoes}>
            <div className={n.precoPreto}>
              <h3>Montagem do e-commerce</h3>
              <p className={n.precoValor}>{IMPLANTACAO}</p>
              <p className={n.precoTexto}>Pagamento único no Pix ou em até 12x no cartão, com juros.</p>
              <ul className={n.checks}>
                <li>Design com a identidade da marca e peças cadastradas</li>
                <li>Sacola, Pix, cartão e estoque por tamanho</li>
                <li>Frete por CEP, entrega local ou retirada na loja</li>
              </ul>
            </div>
            <div className={n.precoClaro}>
              <h3>Mensalidade</h3>
              <p className={n.precoValor}>{MENSAL}</p>
              <p className={n.precoTexto}>Por mês, só depois da entrega.</p>
              <ul className={n.checks}>
                <li>Loja no ar para receber pedidos 24 horas por dia</li>
                <li>Relatórios de visitas e peças visualizadas</li>
                <li>Suporte do estúdio</li>
              </ul>
            </div>
          </div>
          <div className={n.acaoProposta}>
            <a className={q.heroCta} href="#hero-form" data-cta="oferta" data-cta-dest="form"><span>{CTA}</span><span className={q.heroCtaSeta} aria-hidden><SetaDireita /></span></a>
            <p>As taxas de Pix e cartão são cobradas pelo Mercado Pago.</p>
          </div>
        </div>
      </Secao>

      <Secao className={n.secaoDuvidas} id="perguntas">
        <div className={`${n.wrap} ${n.duvidas}`}>
          <Titulo className={n.h2}>Antes de contratar</Titulo>
          <div className={n.faq}>
            {PERGUNTAS.map(([p, r]) => <details key={p}><summary>{p}</summary><p>{r}</p></details>)}
          </div>
          <a className={n.chipZap} href={linkWhatsApp("Oi, Rafael! Tenho uma dúvida sobre o e-commerce.")} target="_blank" rel="noopener" data-cta="faq_duvida" data-cta-dest="whatsapp"><IconeWhatsApp size={18} />Tirar dúvida pelo WhatsApp</a>
        </div>
      </Secao>

      <Secao className={`${n.fim} ${q.ctaZona}`} id="fim">
        <div className={`${n.wrap} ${n.fimBloco}`}>
          <Titulo className={`${n.h2} ${n.h2Noite}`}>Sua próxima coleção já tem data?</Titulo>
          <div className={n.fimLado}>
            <p>Receba a proposta pelo WhatsApp e combine com o estúdio quando colocar seu e-commerce no ar.</p>
            <a className={q.heroCta} href="#hero-form" data-cta="final" data-cta-dest="form"><span>{CTA}</span><span className={q.heroCtaSeta} aria-hidden><SetaDireita /></span></a>
          </div>
        </div>
      </Secao>
    </main>
    <div className={`${VITRINE} ${n.rodape}`}><Rodape noite /></div>
    <ModalProposta />
    <BarraCelular />
    <Analytics />
  </div></LangProvider>;
}
