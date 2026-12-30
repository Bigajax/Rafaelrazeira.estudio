"use client";

/* ============================================================
   A CONVERSA DA ENTRADA (30/12/2026)

   A janela da /vitrine-digital (só no pt) em forma de conversa: onde vende,
   se o preço cabe, o @ e o WhatsApp, uma coisa por vez, com as respostas
   ficando na tela. Escolha do Rafael entre duas versões desenhadas.

   O caso: o quiz de 13/12 tinha quatro perguntas antes do contato. Até 30/12,
   12 pessoas abriram, 2 deixaram o contato e nenhuma passou no corte de
   R$ 5 mil. As duas que largaram na pergunta do faturamento tinham loja
   física, que é o perfil de quem comprou (o h27u). Saíram o faturamento e a
   pergunta de réplica; o faturamento agora se pergunta no WhatsApp.

   Qualificado é quem responde "Cabe". A decisão de verdade é da rota
   (pages/api/lead.js): aqui a tela só sabe o bastante para não prometer
   prévia a quem não vai receber. As chaves `canal_venda` e `investimento`
   são o contrato com a rota e com o "Terminou o quiz" (lead-flow.ts), que é
   o evento que a campanha otimiza: mudar uma chave aqui é mudar nos três.
   ============================================================ */

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { OFERTA } from "@/lib/oferta";
import { mascararWhatsapp } from "@/components/telefone";
import { CampoIsca } from "@/components/form-guarda";
import { focarSemContar } from "@/components/vitrine/tracking";
import s from "@/app/(pt)/vitrine-digital/vitrine.module.css";

const v = OFERTA.pt.vitrine;
const R = OFERTA.pt.preco;

export type RespostasQuiz = { canal_venda?: string; investimento?: string };
type Chave = keyof RespostasQuiz;

export const PERGUNTAS: { chave: Chave; opcoes: [string, string][] }[] = [
  { chave: "canal_venda", opcoes: [["fisica", "Loja física"], ["fisica_instagram", "Loja física e Instagram"], ["instagram_whatsapp", "Só Instagram e WhatsApp"], ["marketplace", "Marketplace"]] },
  { chave: "investimento", opcoes: [["cabe", "Cabe"], ["em_30_dias", "Daqui a 30 dias"], ["nao_cabe", "Agora não"]] },
];
export const PASSO_ARROBA = PERGUNTAS.length;
export const PASSO_WHATSAPP = PASSO_ARROBA + 1;

/* o que a tela promete; a rota decide de novo */
export function situacaoDoQuiz(r: RespostasQuiz): "qualificado" | "morno" | "frio" {
  return r.investimento === "cabe" ? "qualificado" : r.investimento === "em_30_dias" ? "morno" : "frio";
}

export const limparArroba = (t: string) => t.replace(/^\s*(?:https?:\/\/)?(?:www\.)?instagram\.com\//i, "").replace(/[@\s]/g, "").replace(/[/?].*$/, "");

const FIM = {
  qualificado: "Pedido recebido. O estúdio olha a sua loja e te manda a prévia no WhatsApp em até 24h.",
  morno: "Contato guardado. Daqui a 30 dias o estúdio te chama no WhatsApp para montar a sua prévia.",
  frio: "Contato guardado. Quando o valor couber, é só voltar aqui e pedir a sua prévia.",
};

/* ---------- os três pontinhos (30/12/2026, pedido do Rafael) ----------
   Entre a resposta e a fala seguinte, e enquanto o pedido grava de verdade.
   Curto de propósito: cada passo a mais de espera é gente saindo. O campo do
   @ e do WhatsApp NÃO espera por eles: no iPhone o teclado só abre (e só
   continua aberto) se o foco vier junto com o toque. */
const DIGITANDO_MS = 650;
const Pontinhos = (foco: { "data-foco-inicial"?: boolean; tabIndex?: number }) => <p className={`${s.fala} ${s.pontinhos}`} role="img" aria-label="Digitando" {...foco}><i /><i /><i /></p>;

const rotulo = (r: RespostasQuiz, i: number) => PERGUNTAS[i].opcoes.find(([k]) => k === r[PERGUNTAS[i].chave])?.[1] ?? "";

type Props = {
  passo: number;
  respostas: RespostasQuiz;
  arroba: string;
  whatsapp: string;
  mudarArroba: (t: string) => void;
  mudarWhatsapp: (t: string) => void;
  escolher: (chave: Chave, valor: string) => void;
  irPara: (passo: number) => void;
  /* o envio do @ (só avança) e o do WhatsApp (grava) */
  aoMandar: (e: FormEvent<HTMLFormElement>) => void;
  enviando: boolean;
  /* a mensagem de erro do campo da vez, já montada por quem chama */
  erro?: ReactNode;
  /* no lugar do campo, quando a gravação falhou e o WhatsApp abriu */
  pendente?: ReactNode;
  /* gravado: como terminou, e o que vem embaixo da última fala */
  fim?: "qualificado" | "morno" | "frio";
  children?: ReactNode;
  /* a fala do preço de outra página (null = a de R$999) */
  preco?: ReactNode;
};

export function Conversa({ passo, respostas, arroba, whatsapp, mudarArroba, mudarWhatsapp, escolher, irPara, aoMandar, enviando, erro, pendente, fim, children, preco }: Props) {
  const raiz = useRef<HTMLFormElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const montou = useRef(false);
  const cabe = respostas.investimento === "cabe";
  /* até que passo a fala do estúdio já apareceu; voltar para corrigir não espera.
     Começa em -1: a primeira pergunta também chega depois dos pontinhos, e o
     relógio dela só anda com a janela aberta (a conversa monta com ela fechada). */
  const [falou, setFalou] = useState(-1);
  const [aberta, setAberta] = useState(false);
  const digitando = !fim && passo > falou;
  useEffect(() => {
    if (!aberta) return;
    if (passo <= falou) { if (passo < falou) setFalou(passo); return; }
    const t = setTimeout(() => setFalou(passo), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : DIGITANDO_MS);
    return () => clearTimeout(t);
  }, [passo, falou, aberta]);

  /* a fala nova fica à vista e recebe o foco. Na montagem não: a janela ainda
     está fechada, e quem abre é que põe o foco (ModalDoFormulario). */
  useEffect(() => {
    const caixa = log.current;
    if (!caixa) return;
    const fala = caixa.querySelector<HTMLElement>("[data-foco-inicial]");
    /* o fim traz as perguntas embaixo: a fala dele fica no alto, não some */
    if (fim && fala) caixa.scrollTop = fala.offsetTop - caixa.offsetTop - 14;
    else caixa.scrollTop = caixa.scrollHeight;
    if (!montou.current) { montou.current = true; return; }
    const campo = fim ? null : raiz.current?.querySelector<HTMLInputElement>("input[data-campo]");
    /* a fala que chega depois dos pontinhos não mexe em quem já está digitando */
    if (campo && campo === document.activeElement) return;
    focarSemContar(campo ?? fala);
    if (campo?.value) campo.setSelectionRange(campo.value.length, campo.value.length);
  }, [passo, fim, digitando, enviando]);
  /* a lista encolhe quando o teclado abre ou quando o erro cresce o pé, e a
     pergunta da vez sumia atrás do campo (visto em 390, 375 e 360, 30/12/2026) */
  useEffect(() => {
    const caixa = log.current;
    if (!caixa || fim) return;
    const ro = new ResizeObserver(() => { if (caixa.offsetHeight) setAberta(true); caixa.scrollTop = caixa.scrollHeight; });
    ro.observe(caixa);
    return () => ro.disconnect();
  }, [fim]);

  const vez = (p: number) => (passo === p && !fim ? { "data-foco-inicial": true, tabIndex: -1 } : {});
  const minha = (p: number, texto: string) => fim
    ? <p className={`${s.fala} ${s.falaMinha}`}>{texto}</p>
    : <button type="button" className={`${s.fala} ${s.falaMinha}`} disabled={enviando} onClick={() => irPara(p)} aria-label={`${texto}. Tocar para corrigir`}>{texto}</button>;

  return <form id="hero-form" ref={raiz} className={s.conversa} onSubmit={aoMandar} noValidate>
    <div className={s.conversaTopo}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/marca/simbolo-claro.svg" alt="" width={28} height={34} />
      <p><b>Razeira Studio</b><span>Lojas online</span></p>
    </div>
    <div className={s.conversaLog} ref={log} role="log" aria-label="Conversa com o Razeira Studio">
      {/* os pontinhos da abertura levam o foco: sem isso ele cairia no campo-isca */}
      {digitando && passo === 0 ? <Pontinhos {...vez(0)} /> : <p className={s.fala} {...vez(0)}>Onde a sua loja vende hoje?</p>}
      {passo > 0 && <>
        {minha(0, rotulo(respostas, 0))}
        {digitando && passo === 1 ? <Pontinhos /> : <><p className={`${s.fala} ${s.falaPreco}`} {...vez(1)}>{preco ?? <><strong>{R(v.total)}</strong>A sua loja online. {R(v.entrada)} para começar e {R(v.saldo)} só depois de você aprovar. Sem mensalidade.</>}</p>
        <p className={s.fala}>Cabe agora?</p></>}
      </>}
      {passo > 1 && <>
        {minha(1, rotulo(respostas, 1))}
        {digitando && passo === PASSO_ARROBA ? <Pontinhos /> : <p className={s.fala} {...vez(PASSO_ARROBA)}>{cabe ? "Qual é o @ da loja? A prévia sai com as peças do seu Instagram." : "Sem problema. Qual é o @ da loja?"}</p>}
      </>}
      {passo > PASSO_ARROBA && <>
        {minha(PASSO_ARROBA, `@${arroba}`)}
        {digitando && passo === PASSO_WHATSAPP ? <Pontinhos /> : <p className={s.fala} {...vez(PASSO_WHATSAPP)}>{cabe ? "E o WhatsApp? A prévia chega por ele em até 24h." : "E o WhatsApp, para o estúdio te chamar?"}</p>}
      </>}
      {enviando && !fim && <>
        <p className={`${s.fala} ${s.falaMinha}`}>{whatsapp}</p>
        <Pontinhos />
      </>}
      {fim && <>
        {minha(PASSO_WHATSAPP, whatsapp)}
        <p className={s.fala} role="status" data-foco-inicial tabIndex={-1}>{FIM[fim]}</p>
        {children}
      </>}
    </div>
    {!fim && <div className={s.conversaPe}>
      {pendente ?? (passo < PERGUNTAS.length
        ? <div className={`${s.conversaOpcoes}${digitando ? ` ${s.conversaEspera}` : ""}`}>
            {PERGUNTAS[passo].opcoes.map(([k, texto]) => <button key={k} type="button" onClick={() => escolher(PERGUNTAS[passo].chave, k)}>{texto}</button>)}
          </div>
        : <>
            <div className={s.conversaCampo}>
              {passo === PASSO_ARROBA
                ? <><i aria-hidden>@</i><input key="arroba" data-campo name="instagram" aria-label="@ da loja no Instagram" placeholder="sualoja" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="next"
                    value={arroba} onChange={e => mudarArroba(limparArroba(e.target.value))} /></>
                : <><input type="hidden" name="instagram" value={arroba} readOnly />
                    <input key="whatsapp" data-campo name="whatsapp" type="tel" autoComplete="tel" aria-label="WhatsApp com DDD" placeholder="(44) 99999-0000" maxLength={16} enterKeyHint="send"
                    value={whatsapp} onChange={e => mudarWhatsapp(mascararWhatsapp(e.target.value))} /></>}
              <button disabled={enviando}>{enviando ? "Mandando" : "Mandar"}</button>
            </div>
            {erro && <div className={s.conversaErro}>{erro}</div>}
            {passo === PASSO_WHATSAPP && cabe && <p className={s.conversaNota}>A prévia é sem custo. Você só paga se gostar.</p>}
          </>)}
      <CampoIsca />
    </div>}
  </form>;
}
