"use client";

/* ============================================================
   A /servicos NO DESENHO DA /vitrine-digital (10/12/2026)
   O Rafael pediu a página no desenho novo e só com os dois serviços que o
   estúdio vende agora: a vitrine digital e a loja online ("duas opções neste
   momento"). Saíram os oito serviços com as plantas, o navegador de
   necessidades, o comparativo de complexidade e o processo em sete passos
   (components/servicos/sections.tsx fica no arquivo, sem uso).

   A página tem um trabalho: fazer a pessoa escolher entre as duas e seguir
   para a página da escolhida. Por isso: os dois painéis, a tabela lado a
   lado, a ponte de uma para a outra e as dúvidas da escolha.

   Nenhum valor é digitado: a vitrine vem de lib/oferta.ts e a loja online de
   lib/oferta-performance.ts (DEGRAUS.loja). O painel da loja online leva o
   chip "Demonstração": o pagamento na loja não está no ar em loja nenhuma.
   A pílula, o hero e o convite final usam as classes do portfólio
   (portfolio-noite.module.css): é o mesmo desenho.
   ============================================================ */
import Link from "next/link";
import v from "@/app/(pt)/vitrine-digital/vitrine.module.css";
import { LangProvider } from "@/components/i18n";
import p from "@/components/portfolio/portfolio-noite.module.css";
import { GradeHero } from "@/components/vitrine/GradeHero";
import { QuemFazCurto, Rodape } from "@/components/vitrine/mobbin";
import { IconeWhatsApp } from "@/components/vitrine/sections";
import { linkWhatsApp } from "@/lib/contato";
import { OFERTA } from "@/lib/oferta";
import { DEGRAUS, MENSALIDADE_ECOMMERCE } from "@/lib/oferta-performance";
import { pt } from "@/messages/vitrine.pt";
import s from "./servicos-noite.module.css";

const VITRINE = `${v.site} ${v.botoesApple} ${v.tipoTitulo} ${v.estruturaCentro} ${v.semFontesExtras}`;
const MSGS = { ...pt, rodape: { ...pt.rodape, links: pt.rodape.links.map(l => l.href === "/e-commerce" ? { label: "LOJA ONLINE", href: "/loja-online" } : l) } };

/* o preço no formato da casa ("R$999"), com centavos só quando existem */
const R = (n: number) => `R$${n.toLocaleString("pt-BR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const VIT = OFERTA.pt.vitrine;
const LOJA = DEGRAUS.loja;
const MENSAL = R(MENSALIDADE_ECOMMERCE);
/* o prazo da vitrine é o dos termos e do preço da /vitrine-digital */
const PRAZO_VITRINE = "até 7 dias úteis";

const Seta = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M7 17 17 7M9 7h8v8" /></svg>;
const SetaDireita = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>;

/* lado a lado: o que muda de uma para a outra. Cada célula repete o que a
   página do serviço já afirma. */
const LINHAS: [string, string, string][] = [
  ["O pagamento", "Você combina na conversa, como já faz hoje.", "Pix ou cartão na própria loja. O dinheiro cai na conta da loja no Mercado Pago."],
  ["O frete", "Você combina na conversa.", "Calculado pelo CEP, para todo o Brasil. Também dá para entregar na sua região ou retirar na loja."],
  ["O estoque", "Você atualiza no painel, pelo celular.", "Baixa sozinho a cada venda."],
  ["O preço", `${R(VIT.total)}: ${R(VIT.entrada)} para começar e ${R(VIT.saldo)} na entrega, só depois de você aprovar.`, `${R(LOJA.cheio)}, no Pix à vista ou no cartão em até 12x.`],
  ["Por mês", `${R(0)}. Sem mensalidade.`, `${MENSAL}, só depois da entrega.`],
  ["O prazo", `No ar em ${PRAZO_VITRINE}.`, `Pronta em ${LOJA.prazo}.`],
  ["Antes de pagar", "A prévia com as suas peças em até 24h, sem custo.", "A amostra com as suas peças em até 24h, sem custo."],
];

const PERGUNTAS: [string, string][] = [
  ["Qual das duas é para a minha loja?", "Se você fecha a venda conversando e quer parar de mandar foto e preço um por um, é a vitrine digital. Se quer que o cliente pague sozinho, com o frete calculado e o estoque baixando a cada venda, é a loja online."],
  ["Posso começar pela vitrine e mudar depois?", `Pode. O que você pagou na vitrine abate do valor: a loja online sai por ${R(LOJA.valor)}, e a mensalidade de ${MENSAL} só começa depois da entrega.`],
  ["Tem mensalidade?", `Na vitrine digital, não: são ${R(VIT.total)} uma vez só. Na loja online são ${MENSAL} por mês, só depois da entrega: para a loja ficar sempre no ar, com os relatórios e o suporte do estúdio.`],
  ["Eu consigo atualizar sozinho?", "Consegue, nas duas. A loja vem com um painel que abre no celular: você troca preço e foto, marca esgotado e cadastra peça nova na hora."],
  ["Preciso pagar para ver como fica?", "Não. Você manda o @ da loja e, em até 24h, recebe a sua loja montada com as suas peças, sem custo. Só paga se gostar."],
  ["Isso é um site?", "É a loja online da sua marca. Abre no celular por um link, com as peças, a foto, o preço e os tamanhos."],
];

export function ServicosNoite() {
  return <LangProvider lang="pt" messages={MSGS}><div className={p.page}>
    <header className={p.topo}>
      <Link className={p.topoMarca} href="/" aria-label="Razeira Studio, página inicial">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/marca/r-ponto-clara.webp" width={133} height={156} alt="" />
      </Link>
      <nav className={p.topoNav} aria-label="Páginas">
        <Link href="/vitrine-digital">Vitrine digital</Link>
        <Link href="/loja-online">Loja online</Link>
        <Link href="/portfolio">Portfólio</Link>
      </nav>
      <a className={p.topoCta} href={linkWhatsApp("Oi Rafael! Vi os serviços do estúdio e quero conversar.")} target="_blank" rel="noopener" data-cta="servicos_header" data-cta-dest="whatsapp"><Seta />Vamos conversar</a>
    </header>

    <main>
      <section className={`${p.hero} ${s.hero}`} id="topo">
        <GradeHero className={p.heroGrade} />
        <div className={p.wrap}>
          <h1>O cliente pede no WhatsApp ou paga na loja. <em>Você escolhe.</em></h1>
          <p>O Razeira Studio faz dois tipos de loja para quem vende pelo Instagram: a vitrine digital e a loja online. Nas duas, você vê a sua pronta antes de pagar.</p>
        </div>
      </section>

      <section className={s.secao} aria-label="Os dois serviços">
        <div className={`${p.wrap} ${s.dois}`}>
          <article className={s.painel}>
            <div className={s.janela}>
              <span className={s.barra} aria-hidden><i /><i /><i /><span>japamodasurf.com.br</span></span>
              <picture>
                <source type="image/avif" srcSet="/assets/fones/japa-desk.avif" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/fones/japa-desk.webp" width={1024} height={640} alt="A vitrine digital da Japa Modas aberta no navegador" loading="eager" decoding="async" />
              </picture>
            </div>
            <h2>Vitrine digital</h2>
            <p className={s.promessa}>O cliente vê a peça, o tamanho e o preço, e o pedido chega pronto no seu WhatsApp.</p>
            <ol className={s.passos}>
              <li>O cliente abre a loja e escolhe a peça e o tamanho.</li>
              <li>O pedido chega pronto no seu WhatsApp.</li>
              <li>Você combina o pagamento e a entrega na conversa.</li>
            </ol>
            <p className={s.valor}><b>{R(VIT.total)}</b><span>{R(VIT.entrada)} para começar. Sem mensalidade.</span></p>
            <Link className={s.ir} href="/vitrine-digital" data-cta="servicos_vitrine" data-cta-dest="vitrine">Ver a vitrine digital<SetaDireita /></Link>
          </article>

          <article className={`${s.painel} ${s.painelNoite}`}>
            <div className={s.janela}>
              {/* o chip NÃO pode sair: o pagamento na loja não está no ar em loja nenhuma (regra da /loja-online) */}
              <span className={s.barra}><i aria-hidden /><i aria-hidden /><i aria-hidden /><span>Demonstração</span></span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/demo/loja-online-painel-capa.webp" width={960} height={600} alt="Demonstração do painel da loja online, com a lista de pedidos pagos" loading="eager" decoding="async" />
            </div>
            <h2>Loja online</h2>
            <p className={s.promessa}>O cliente escolhe o tamanho, vê o frete e paga no Pix ou no cartão, sem esperar você responder.</p>
            <ol className={s.passos}>
              <li>O cliente abre a loja e escolhe a peça e o tamanho.</li>
              <li>Vê o frete pelo CEP e paga no Pix ou no cartão.</li>
              <li>O pedido chega pago no seu painel.</li>
            </ol>
            <p className={s.valor}><b>{R(LOJA.cheio)}</b><span>E {MENSAL} por mês, só depois da entrega.</span></p>
            <Link className={s.ir} href="/loja-online" data-cta="servicos_loja_online" data-cta-dest="loja-online">Ver a loja online<SetaDireita /></Link>
          </article>
        </div>
      </section>

      <section className={s.secao} aria-labelledby="lado-a-lado">
        <div className={p.wrap}>
          <h2 id="lado-a-lado" className={s.h2}>As duas, lado a lado.</h2>
          <table className={s.tabela}>
            <thead><tr><td /><th scope="col">Vitrine digital</th><th scope="col">Loja online</th></tr></thead>
            <tbody>
              {LINHAS.map(([rotulo, a, b]) => <tr key={rotulo}>
                <th scope="row">{rotulo}</th>
                <td data-servico="Vitrine digital">{a}</td>
                <td data-servico="Loja online">{b}</td>
              </tr>)}
            </tbody>
          </table>
          <p className={s.ponte}><b>Dá para começar pela vitrine.</b> Quando quiser receber na loja, o que você pagou nela abate do valor: a loja online sai por {R(LOJA.valor)}.</p>
        </div>
      </section>

      <div className={VITRINE}><QuemFazCurto /></div>

      <section className={s.secao} id="perguntas" aria-labelledby="duvidas">
        <div className={p.wrap}>
          <div className={s.cabeca}>
            <h2 id="duvidas" className={s.h2}>Perguntas antes de escolher</h2>
            <a className={s.chipZap} href={linkWhatsApp("Oi Rafael! Estou em dúvida entre a vitrine digital e a loja online.")} target="_blank" rel="noopener" data-cta="servicos_duvida" data-cta-dest="whatsapp"><IconeWhatsApp size={18} />Chamar no WhatsApp</a>
          </div>
          <div className={s.faq}>
            {PERGUNTAS.map(([q, r]) => <details key={q}><summary>{q}</summary><p>{r}</p></details>)}
          </div>
        </div>
      </section>

      <section className={`${p.fim} ${s.fim}`} id="contato">
        <div className={p.fimBloco}>
          <h2>Veja a sua loja pronta <em>antes de decidir.</em></h2>
          <div>
            <p>Mande o @ da sua loja. O estúdio monta a prévia com as suas peças em até 24h, sem custo.</p>
            <div className={p.fimAcoes}>
              <Link className={p.rosa} href="/vitrine-digital" data-cta="servicos_final" data-cta-dest="vitrine">Quero ver a minha loja</Link>
              <Link className={p.fimLink} href="/portfolio" data-cta="servicos_portfolio" data-cta-dest="portfolio">Ver as lojas no ar</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
    <div className={VITRINE}><Rodape noite /></div>
  </div></LangProvider>;
}
