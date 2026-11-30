"use client";

/* ============================================================
   A AGENDA DO CEO, NA TELA (30/11/2026)

   A semana de segunda a domingo: no computador, sete colunas; no celular,
   uma lista por dia, só com os dias que têm alguma coisa (e o hoje sempre).
   Em cima, o que ficou para trás e ainda pede ação. A cor de cada item é a
   da área de onde ele veio; o compromisso anotado à mão abre o modal para
   editar, o resto leva à tela de origem.

   `compacta` é a versão da Visão geral: a mesma semana, sem as setas e sem
   a faixa de atrasados (a Visão geral já tem as "Próximas ações").
   ============================================================ */

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { apagarCompromisso, criarCompromisso, editarCompromisso } from "@/app/(pt)/crm/acoes-agenda";
import { AREAS } from "@/lib/crm/areas";
import { NOME_DO_TIPO, type AgendaDaSemana, type Compromisso, type ItemDaAgenda } from "@/lib/crm/agenda-tipos";
import { somarDias } from "@/lib/crm/regras";
import s from "@/app/(pt)/crm/crm.module.css";
import a from "./agenda.module.css";

const NOME_DA_AREA = Object.fromEntries(AREAS.map((x) => [x.id, x.nome])) as Record<string, string>;
const ATRASADOS_VISIVEIS = 8;

const diaDaSemana = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "short", timeZone: "UTC" }).replace(".", "");
const diaEMes = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" }).replace(".", "");

function Item({ item, aoEditar }: { item: ItemDaAgenda; aoEditar: (c: Compromisso) => void }) {
  const corpo = (
    <>
      <small>
        {item.hora ? <b>{item.hora}</b> : null}
        {NOME_DO_TIPO[item.tipo]}
        {item.tipo !== "compromisso" ? ` · ${NOME_DA_AREA[item.area]}` : ""}
      </small>
      <span className={a.titulo}>{item.titulo}</span>
      {item.detalhe ? <span className={a.detalhe}>{item.detalhe}</span> : null}
    </>
  );
  if (item.compromisso) {
    const c = item.compromisso;
    return (
      <button type="button" className={a.item} data-area={item.area} onClick={() => aoEditar(c)}>
        {corpo}
      </button>
    );
  }
  return item.href ? (
    <Link href={item.href} className={a.item} data-area={item.area}>
      {corpo}
    </Link>
  ) : (
    <div className={a.item} data-area={item.area}>
      {corpo}
    </div>
  );
}

export function Agenda({ agenda, compacta = false }: { agenda: AgendaDaSemana; compacta?: boolean }) {
  const [modal, setModal] = useState<{ compromisso: Compromisso | null; dia: string } | null>(null);
  const { hoje, segunda, dias, atrasados, retornosVencidos, compromissosNoBanco } = agenda;
  const domingo = somarDias(segunda, 6);
  const nestaSemana = segunda <= hoje && hoje <= domingo;
  const vazia = dias.every((d) => !d.itens.length) && !atrasados.length;

  return (
    <section className={a.agenda} aria-labelledby="agenda-titulo">
      <header className={a.cabeca}>
        <div>
          <h2 id="agenda-titulo">{compacta ? "A sua semana" : nestaSemana ? "Esta semana" : `Semana de ${diaEMes(segunda)}`}</h2>
          <p>
            {diaEMes(segunda)} a {diaEMes(domingo)}
          </p>
        </div>
        <div className={a.acoes}>
          {compacta ? (
            <Link href="/crm/agenda" className={s.btn}>
              Abrir a agenda
            </Link>
          ) : (
            <>
              <Link href={`/crm/agenda?semana=${somarDias(segunda, -7)}`} className={s.btn} aria-label="Semana anterior">
                ←
              </Link>
              {!nestaSemana ? (
                <Link href="/crm/agenda" className={s.btn}>
                  Esta semana
                </Link>
              ) : null}
              <Link href={`/crm/agenda?semana=${somarDias(segunda, 7)}`} className={s.btn} aria-label="Próxima semana">
                →
              </Link>
            </>
          )}
          <button
            type="button"
            className={s.btnAcao}
            disabled={!compromissosNoBanco}
            title={compromissosNoBanco ? undefined : "Falta criar a tabela dos compromissos"}
            onClick={() => setModal({ compromisso: null, dia: nestaSemana ? hoje : segunda })}
          >
            Anotar compromisso
          </button>
        </div>
      </header>

      {!compromissosNoBanco ? (
        <p className={a.aviso} role="status">
          Os compromissos que você anota ainda não têm onde ficar: rode o bloco de 30/11 do <code>supabase/crm.sql</code> no
          Supabase. O resto da agenda já funciona.
        </p>
      ) : null}

      {!compacta && atrasados.length ? (
        <div className={a.atrasados}>
          <p>
            <b>{atrasados.length}</b> {atrasados.length === 1 ? "ficou para trás" : "ficaram para trás"}
          </p>
          <ul>
            {atrasados.slice(0, ATRASADOS_VISIVEIS).map((i) => (
              <li key={i.chave}>
                <span className={a.quando}>{diaEMes(i.dia)}</span>
                <Item item={i} aoEditar={(c) => setModal({ compromisso: c, dia: c.dia })} />
              </li>
            ))}
          </ul>
          {atrasados.length > ATRASADOS_VISIVEIS ? (
            <p className={a.mais}>
              E mais {atrasados.length - ATRASADOS_VISIVEIS}: as cobranças estão no <Link href="/crm/caixa">Caixa</Link>, os
              prazos em <Link href="/crm/projetos">Projetos</Link>.
            </p>
          ) : null}
        </div>
      ) : null}

      {!compacta && retornosVencidos ? (
        <p className={a.mais}>
          {retornosVencidos} {retornosVencidos === 1 ? "retorno tem" : "retornos têm"} a data de voltar vencida: quem
          cuida deles é a fila do <Link href="/crm">Hoje</Link>.
        </p>
      ) : null}

      {vazia ? <p className={a.vazio}>Nada marcado nesta semana.</p> : null}

      <ol className={a.semana}>
        {dias.map(({ dia, itens }) => (
          <li key={dia} className={a.dia} data-hoje={dia === hoje || undefined} data-vazio={!itens.length || undefined} data-passado={dia < hoje || undefined}>
            <div className={a.diaCab}>
              <b>{diaDaSemana(dia)}</b>
              <span>{dia === hoje ? "hoje" : diaEMes(dia)}</span>
            </div>
            <div className={a.itens}>
              {itens.map((i) => (
                <Item key={i.chave} item={i} aoEditar={(c) => setModal({ compromisso: c, dia: c.dia })} />
              ))}
            </div>
          </li>
        ))}
      </ol>

      {modal ? <ModalCompromisso inicial={modal.compromisso} dia={modal.dia} aoFechar={() => setModal(null)} /> : null}
    </section>
  );
}

function ModalCompromisso({ inicial, dia, aoFechar }: { inicial: Compromisso | null; dia: string; aoFechar: () => void }) {
  const [titulo, setTitulo] = useState(inicial?.titulo ?? "");
  const [data, setData] = useState(inicial?.dia ?? dia);
  const [hora, setHora] = useState(inicial?.hora ?? "");
  const [notas, setNotas] = useState(inicial?.notas ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [salvando, comecar] = useTransition();

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && aoFechar();
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aoFechar]);

  const salvar = (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    comecar(async () => {
      const dados = { titulo, dia: data, hora: hora || null, notas: notas || null };
      const r = inicial ? await editarCompromisso(inicial.id, dados) : await criarCompromisso(dados);
      /* sem router.refresh(): a ação já faz revalidatePath */
      if (r.ok) aoFechar();
      else setErro(r.erro);
    });
  };
  const apagar = () => {
    if (!inicial) return;
    /* dois cliques: o primeiro só pergunta */
    if (!confirmando) return setConfirmando(true);
    setErro(null);
    comecar(async () => {
      const r = await apagarCompromisso(inicial.id);
      if (r.ok) aoFechar();
      else setErro(r.erro);
    });
  };

  return (
    <div className={s.fundo} onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div className={s.modal} role="dialog" aria-modal="true" aria-labelledby="compromisso-titulo">
        <p className={s.modalRot}>Agenda</p>
        <h2 id="compromisso-titulo">{inicial ? "Editar compromisso" : "Anotar compromisso"}</h2>
        <form onSubmit={salvar}>
          <label className={s.campo}>
            <span className={s.campoRot}>O que é</span>
            <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} required autoFocus placeholder="Reunião com a Iconic, gravação do Reels" />
          </label>
          <div className={a.linha}>
            <label className={s.campo}>
              <span className={s.campoRot}>Dia</span>
              <input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
            </label>
            <label className={s.campo}>
              <span className={s.campoRot}>Hora (se tiver)</span>
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
            </label>
          </div>
          <label className={s.campo}>
            <span className={s.campoRot}>Notas</span>
            <textarea value={notas} onChange={(e) => setNotas(e.target.value)} maxLength={600} rows={3} />
          </label>
          {erro ? (
            <p role="alert" className={s.erro}>
              {erro}
            </p>
          ) : null}
          <div className={s.modalPe}>
            {inicial ? (
              <button type="button" className={`${s.btn} ${a.apagar}`} onClick={apagar} disabled={salvando}>
                {confirmando ? "Apagar mesmo?" : "Apagar"}
              </button>
            ) : null}
            <button type="button" className={s.btn} onClick={aoFechar}>
              Cancelar
            </button>
            <button type="submit" className={s.btnAcao} disabled={salvando}>
              {salvando ? "Salvando…" : inicial ? "Salvar" : "Anotar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
