"use client";

/* ============================================================
   O QUIZ DA ENTRADA (13/12/2026)

   As perguntas que vêm ANTES do @ e do WhatsApp no modal da /vitrine-digital
   (só no pt). O caso: o L19 gastou ~R$ 165 de 09 a 13/12 e trouxe dois
   lojistas; a única resposta "Cabe" foi a Prime Outlet, perfil pessoal com
   51 seguidores e três semanas de loja. "Cabe" sozinho não custa nada para
   responder, e cada lead fraco que vira Contact ensina a Meta a trazer outro
   igual (6 Diário/leitura-anuncios-2026-12-13.md).

   A estrutura veio do Grupo Arcus (6 Diário/referencia-formulario-arcus-
   2026-12-13.md): uma pergunta por tela, as fáceis primeiro, o contato por
   último. Decidido pelo Rafael em 13/12: qualificado é quem fatura R$ 5 mil
   ou mais por mês E responde "Cabe"; réplica recebe a prévia se passar
   nisso. A decisão de verdade é da rota (pages/api/lead.js): aqui a tela só
   sabe o bastante para não prometer prévia a quem não vai receber.

   Os valores das chaves (`canal_venda`, `faturamento`, `pecas`,
   `investimento`) são o contrato com a rota. Mudar uma chave aqui sem mudar
   lá faz o lead qualificado cair na geladeira.
   ============================================================ */

import type { ReactNode } from "react";
import { OFERTA } from "@/lib/oferta";
import s from "@/app/(pt)/vitrine-digital/vitrine.module.css";

const v = OFERTA.pt.vitrine;
const R = OFERTA.pt.preco;

export type RespostasQuiz = { canal_venda?: string; faturamento?: string; pecas?: string; investimento?: string };
type Chave = keyof RespostasQuiz;

export const FATURAMENTO_QUALIFICA = new Set(["5a10", "10a25", "25mais"]);

export const PERGUNTAS: { chave: Chave; titulo: ReactNode; opcoes: [string, string][] }[] = [
  {
    chave: "canal_venda",
    titulo: "Onde a sua loja vende hoje?",
    opcoes: [["fisica", "Loja física"], ["fisica_instagram", "Loja física e Instagram"], ["instagram_whatsapp", "Só Instagram e WhatsApp"], ["marketplace", "Marketplace"]],
  },
  {
    chave: "faturamento",
    titulo: "Quanto a loja fatura por mês, em média?",
    opcoes: [["ainda_nao", "Ainda não faturo"], ["ate5", "Até R$5 mil"], ["5a10", "De R$5 a 10 mil"], ["10a25", "De R$10 a 25 mil"], ["25mais", "Mais de R$25 mil"]],
  },
  {
    chave: "pecas",
    titulo: "As peças são originais ou réplicas?",
    opcoes: [["originais", "Originais ou marca própria"], ["replicas", "Réplicas"], ["as_duas", "Tenho das duas"]],
  },
  {
    chave: "investimento",
    titulo: <>A loja online é <b>{R(v.total)}</b>, com <b>{R(v.entrada)}</b> para começar. Sem mensalidade.<span>Cabe agora?</span></>,
    opcoes: [["cabe", "Cabe"], ["em_30_dias", "Daqui a 30 dias"], ["nao_cabe", "Agora não"]],
  },
];

/* o que a tela promete no último passo; a rota decide de novo */
export function situacaoDoQuiz(r: RespostasQuiz): "qualificado" | "morno" | "frio" {
  const fatura = FATURAMENTO_QUALIFICA.has(r.faturamento || "");
  if (fatura && r.investimento === "cabe") return "qualificado";
  if (fatura && r.investimento === "em_30_dias") return "morno";
  return "frio";
}

/* a barra do quiz: um trecho por passo, o WhatsApp é o último */
export function BarraQuiz({ passo, total }: { passo: number; total: number }) {
  return <div className={s.quizBarra} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={passo + 1} aria-label={`Passo ${passo + 1} de ${total}`}>
    {Array.from({ length: total }, (_, i) => <i key={i} className={i <= passo ? s.quizCheio : ""} />)}
  </div>;
}

export function PassoQuiz({ passo, respostas, escolher, voltar, tituloPreco }: { passo: number; respostas: RespostasQuiz; escolher: (chave: Chave, valor: string) => void; voltar: () => void; tituloPreco?: ReactNode }) {
  const p = PERGUNTAS[passo];
  /* a pergunta do preço da página (19/12/2026): a /vitrine-essencial pergunta
     pelos R$499 dela; sem `tituloPreco`, vale a de cima, com a de R$999 */
  const titulo = p.chave === "investimento" && tituloPreco ? tituloPreco : p.titulo;
  /* `data-foco-inicial`: o modal põe o foco aqui ao abrir (sem campo no
     passo, ele caía no X com o anel rosa, que parecia erro) */
  return <div className={s.quizPasso} key={passo} tabIndex={-1} data-foco-inicial>
    <BarraQuiz passo={passo} total={PERGUNTAS.length + 1} />
    <p id={`quiz-${p.chave}`} className={s.quizPergunta}>{titulo}</p>
    <div className={s.quizOpcoes} role="radiogroup" aria-labelledby={`quiz-${p.chave}`}>
      {p.opcoes.map(([k, rotulo]) =>
        <button key={k} type="button" role="radio" aria-checked={respostas[p.chave] === k} className={s.quizOpcao} onClick={() => escolher(p.chave, k)}>
          {rotulo}
          {respostas[p.chave] === k && <svg aria-hidden viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5 10 17.5 19 7" /></svg>}
        </button>)}
    </div>
    {passo > 0 && <button type="button" className={s.quizVoltar} onClick={voltar}>Voltar</button>}
  </div>;
}
