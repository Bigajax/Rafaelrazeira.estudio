"use client";

/* ============================================================
   O CARD DO FUNIL, COMPACTO (07/12/2026)

   O Rafael: "cabem poucos cards na tela" e "hoje você tem que clicar, entrar
   no card da pessoa, ver o que ela falou e mandar o WhatsApp". O card perdeu
   o que repetia em todos (a etiqueta "Vitrine digital", o círculo com "@",
   o valor estimado antes da proposta) e ganhou o que decide: a última fala,
   de quem foi e quando, e o botão "Responder", que abre a mensagem ali mesmo.
   ============================================================ */
import Link from "next/link";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { esperaPorMim } from "@/lib/crm/atendimento";
import { dataCurta, dinheiro, limparFala, quandoFoi, sinalDaFicha, urgencia } from "@/lib/crm/regras";
import {
  ESTAGIOS,
  NOME_ESTAGIO,
  NOME_TIPO,
  type Estagio,
  type LeadPainel,
} from "@/lib/crm/tipos";
import { IconePipeline } from "./IconePipeline";
import p from "./pipeline.module.css";

/* O valor só aparece onde há um número combinado (Rafael, 07/12): antes da
   proposta, o R$ 999 de todo card somava "R$ 83,8 mil" numa Lista que
   nunca respondeu. */
export const ETAPAS_COM_VALOR: readonly Estagio[] = ["proposta", "negociacao", "ganho"];

type Props = {
  lead: LeadPainel;
  hoje: string;
  assentando: boolean;
  desabilitado?: boolean;
  aoTrocarEstagio: (lead: LeadPainel, estagio: Estagio) => void;
  aoResponder?: (lead: LeadPainel) => void;
};
export function CardLead({
  lead,
  hoje,
  assentando,
  desabilitado = false,
  aoTrocarEstagio,
  aoResponder,
}: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: lead.id,
    data: { estagio: lead.estagio },
    disabled: desabilitado,
  });
  const espera = esperaPorMim(lead, hoje);
  return (
    <article
      ref={setNodeRef}
      data-lead={lead.id}
      data-etapa={lead.estagio}
      data-urgencia={urgencia(lead, hoje)}
      data-espera={espera || undefined}
      className={`${p.card} ${isDragging ? p.cardArrastando : ""} ${assentando ? p.cardAssentado : ""}`}
      style={{ transform: CSS.Translate.toString(transform), transition }}
    >
      <button
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        type="button"
        className={p.arrastador}
        disabled={desabilitado}
        aria-label={`Arrastar ${lead.nome}`}
      >
        <svg width="14" height="18" viewBox="0 0 14 18" fill="currentColor" aria-hidden="true">
          {[5, 10, 15].flatMap((y) =>
            [4, 10].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.25" />),
          )}
        </svg>
      </button>
      <Link href={`/crm/lead/${lead.id}`} className={p.cardLink} aria-label={`Abrir ficha de ${lead.nome}`}>
        <Conteudo lead={lead} hoje={hoje} />
      </Link>
      <div className={p.cardRodape}>
        <Status lead={lead} hoje={hoje} />
        <div className={p.cardAcoes}>
          {aoResponder && lead.estagio !== "perdido" && (
            <button
              type="button"
              className={p.responder}
              data-destaque={espera || undefined}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => aoResponder(lead)}
              disabled={desabilitado}
            >
              Responder
            </button>
          )}
          <label
            className={p.mover}
            onPointerDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <span className={p.srOnly}>Mover {lead.nome} para</span>
            <select
              value=""
              disabled={desabilitado}
              onChange={(e) => aoTrocarEstagio(lead, e.target.value as Estagio)}
            >
              <option value="" disabled>
                Mover…
              </option>
              {ESTAGIOS.map((e) => (
                <option key={e} value={e} disabled={e === lead.estagio}>
                  {NOME_ESTAGIO[e]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </article>
  );
}

function Conteudo({ lead, hoje }: { lead: LeadPainel; hoje: string }) {
  const encerrado = lead.estagio === "ganho" || lead.estagio === "perdido";
  const valor = lead.estagio === "ganho" ? lead.valor_fechado : lead.ticket_estimado;
  const empresa =
    lead.empresa?.trim().toLocaleLowerCase("pt-BR") !== lead.nome.trim().toLocaleLowerCase("pt-BR")
      ? lead.empresa
      : null;
  const contexto = [empresa, lead.nicho, lead.cidade].filter(Boolean).join(" · ");
  /* A etiqueta só quando é exceção: "Vitrine digital" estava em quase todos
     os cards e não separava nada. */
  const tipo = lead.tipo_projeto && lead.tipo_projeto !== "vitrine" ? NOME_TIPO[lead.tipo_projeto] : null;
  const quente = lead.dossie?.status === "ok" && lead.dossie.veredito === "quente";
  return (
    <>
      <div className={p.cardCabeca}>
        <h3 className={p.cardNome}>{lead.nome}</h3>
        {(tipo || quente) && (
          <span className={p.cardSelos}>
            {tipo && <span className={p.tipoProjeto}>{tipo}</span>}
            {quente && (
              <span className={p.potencial} title="Potencial alto na pesquisa do perfil">
                Potencial alto
              </span>
            )}
          </span>
        )}
      </div>
      {contexto && (
        <p className={p.cardContexto} title={contexto}>
          {contexto}
        </p>
      )}
      {valor != null && ETAPAS_COM_VALOR.includes(lead.estagio) ? (
        <div className={p.cardValor}>
          <span>{lead.estagio === "ganho" ? "Valor fechado" : "Valor"}</span>
          <strong>{dinheiro(valor) || "R$ 0"}</strong>
        </div>
      ) : null}
      <Fala lead={lead} hoje={hoje} />
      {!encerrado ? (
        <div className={p.proximaAcao} data-vazia={!lead.proximo_passo || undefined}>
          <p title={lead.proximo_passo || undefined}>{lead.proximo_passo || "Definir o próximo passo"}</p>
          <span>
            <IconePipeline nome="relogio" />
            {lead.proxima_acao_em ? dataCurta(lead.proxima_acao_em).slice(0, 5) : "Sem data"}
          </span>
        </div>
      ) : (
        <p className={p.encerrado}>{sinalDaFicha(lead, hoje).texto}</p>
      )}
    </>
  );
}

/* A linha da conversa: o que a pessoa disse por último (em verde, porque é
   a vez do Rafael) ou há quanto tempo ele falou sem resposta. */
function Fala({ lead, hoje }: { lead: LeadPainel; hoje: string }) {
  if (!lead.ultima_direcao || !lead.ultima_em) return null;
  const quando = quandoFoi(lead.ultima_em, hoje);
  if (lead.ultima_direcao === "saida")
    return (
      <p className={p.fala} data-de="voce">
        Você falou por último, {quando}
      </p>
    );
  const texto = limparFala(lead.ultima_fala);
  /* O formulário do site entra como "entrada", mas não é resposta a nada:
     em verde, "Respondeu há 73 dias: Preencheu o formulário" dizia que era a
     vez do Rafael num lead que nunca falou com ele. */
  if (/^Preencheu o formulário/i.test(texto))
    return (
      <p className={p.fala} data-de="voce">
        Chegou pelo formulário, {quando}
      </p>
    );
  /* "Respondeu (marcado à mão)" não tem o que citar. */
  if (/^Respondeu\b/i.test(texto))
    return (
      <p className={p.fala} data-de="lead">
        <b>Respondeu {quando}</b>
      </p>
    );
  return (
    <p className={p.fala} data-de="lead" title={texto}>
      <b>Respondeu {quando}:</b> {texto ? `"${texto}"` : ""}
    </p>
  );
}

function Status({ lead, hoje }: { lead: LeadPainel; hoje: string }) {
  const sinal = sinalDaFicha(lead, hoje);
  return (
    <span className={p.status} data-tom={sinal.tom}>
      <i aria-hidden="true" />
      {sinal.texto}
    </span>
  );
}
export function CardVoando({ lead, hoje, falta }: { lead: LeadPainel; hoje: string; falta: string }) {
  return (
    <div data-etapa={lead.estagio} className={`${p.card} ${p.cardVoo}`} aria-hidden="true">
      <Conteudo lead={lead} hoje={hoje} />
      {falta && <p className={p.vooFalta}>{falta}</p>}
    </div>
  );
}
