/* ============================================================
   A AGENDA DO CEO (30/11/2026)

   O Rafael: "uma agenda, mas isto é para mim". A semana dele junta o que
   as áreas JÁ marcam com data, sem cadastrar nada de novo:
   - Vendas: o retorno marcado de cada lead ativo (`proxima_acao_em`);
   - Financeiro: a parcela a cobrar (a régua `cobravel`, `cobrar_em` antes
     de `vence_em`) e a despesa a pagar (`fin_ocorrencias` com saldo);
   - Entregas: o prazo da entrega ainda não entregue (`crm_entregas.prazo`);
   - Marketing: o post com data (`mkt_pecas.posta_em`).
   E os compromissos que ele anota (`crm_compromissos`, supabase/crm.sql,
   bloco de 30/11). Sem essa tabela, a agenda mostra só o do CRM.

   Uma consulta por fonte, todas juntas (o banco mora em us-west-2: em fila
   seriam seis idas).
   ============================================================ */
import { cache } from "react";
import { conferir, tabelaAusente } from "@/lib/sistema/consultas";
import { pagamentosPorParcela } from "@/lib/caixa/recebimentos";
import { saldoDaOcorrencia, type Ocorrencia } from "@/lib/financeiro/ocorrencias";
import type { Despesa } from "@/lib/sistema/indicadores";
import { clienteServidor } from "./supabase";
import { recebimentosDoCaixa } from "./dados";
import { centavos, cobravel, dinheiroExato } from "./financeiro";
import { hojeSP, inicioDaSemana, somarDias } from "./regras";
import { ESTAGIOS_ATIVOS } from "./tipos";
import type { AgendaDaSemana, Compromisso, ItemDaAgenda, TipoNaAgenda } from "./agenda-tipos";

export { NOME_DO_TIPO } from "./agenda-tipos";
export type { AgendaDaSemana, Compromisso, ItemDaAgenda, TipoNaAgenda } from "./agenda-tipos";

/* A semana pedida pela URL (?semana=AAAA-MM-DD), sempre puxada para a
   segunda-feira; data inválida volta para a semana de hoje. */
export function segundaDaSemana(pedida: string | undefined, hoje = hojeSP()) {
  const valida = pedida && /^\d{4}-\d{2}-\d{2}$/.test(pedida) && !Number.isNaN(Date.parse(pedida)) ? pedida : hoje;
  return inicioDaSemana(valida);
}

const nomeDoLead = (l: { nome: string; empresa: string | null } | null | undefined) => (l ? l.empresa || l.nome : "Cliente");
const hora = (h: string | null) => (h ? h.slice(0, 5) : null);

export const agendaDaSemana = cache(async (segunda: string): Promise<AgendaDaSemana> => {
  const supabase = await clienteServidor();
  const hoje = hojeSP();
  const domingo = somarDias(segunda, 6);
  const dias = Array.from({ length: 7 }, (_, i) => somarDias(segunda, i));
  /* o atrasado só aparece na semana de hoje: olhar a semana que vem não é
     hora de ver o que venceu */
  const comAtrasado = segunda <= hoje && hoje <= domingo;
  /* Sem data de início na semana de hoje, para trazer o atrasado. Era
     "0000-01-01", e o ano zero não existe no Postgres: a consulta caía e
     levava a Visão geral junto (30/11/2026, o primeiro print do Rafael).
     O piso das consultas agora é 1900-01-01, uma data que o Postgres aceita.
     Nunca usar ano 0000 como "sem limite". */
  const desde = comAtrasado ? null : segunda;

  const [retornos, parcelas, recebimentos, entregas, ocorrencias, posts, compromissos] = await Promise.all([
    conferir(
      supabase
        .from("crm_leads")
        .select("id, nome, empresa, proxima_acao_em, proximo_passo")
        .in("estagio", [...ESTAGIOS_ATIVOS])
        .gte("proxima_acao_em", desde ?? "1900-01-01")
        .lte("proxima_acao_em", domingo)
        .order("proxima_acao_em")
        .returns<{ id: string; nome: string; empresa: string | null; proxima_acao_em: string; proximo_passo: string | null }[]>(),
    ),
    conferir(
      supabase
        .from("crm_parcelas")
        .select("id, lead_id, rotulo, valor, vence_em, cobrar_em, cancelada_em, crm_contratos(status), crm_leads(nome, empresa)")
        .is("cancelada_em", null)
        .returns<{
          id: string;
          lead_id: string;
          rotulo: string;
          valor: number;
          vence_em: string;
          cobrar_em: string | null;
          cancelada_em: string | null;
          crm_contratos: { status: string } | null;
          crm_leads: { nome: string; empresa: string | null } | null;
        }[]>(),
    ),
    recebimentosDoCaixa(),
    conferir(
      supabase
        .from("crm_entregas")
        .select("lead_id, contrato_id, prazo, crm_leads(nome, empresa), crm_contratos(status)")
        .is("entregue_em", null)
        .gte("prazo", desde ?? "1900-01-01")
        .lte("prazo", domingo)
        .returns<{
          lead_id: string;
          contrato_id: string;
          prazo: string;
          crm_leads: { nome: string; empresa: string | null } | null;
          crm_contratos: { status: string } | null;
        }[]>(),
    ),
    /* as despesas a pagar: o módulo pode não estar instalado */
    (async () => {
      const { data, error } = await supabase
        .from("fin_ocorrencias")
        .select("id, custo_id, descricao, vence_em, valor, moeda")
        .gte("vence_em", comAtrasado ? somarDias(hoje, -60) : segunda)
        .lte("vence_em", domingo)
        .returns<Ocorrencia[]>();
      if (error) {
        if (tabelaAusente(error)) return [];
        throw new Error("Não foi possível carregar as despesas da agenda.");
      }
      if (!data.length) return [];
      const { data: pagas, error: e2 } = await supabase
        .from("fin_despesas")
        .select("ocorrencia_id, valor, valor_original")
        .in("ocorrencia_id", data.map((o) => o.id))
        .returns<Despesa[]>();
      if (e2) throw new Error("Não foi possível carregar as despesas da agenda.");
      return data.filter((o) => saldoDaOcorrencia(o, pagas ?? []) > 0);
    })(),
    conferir(
      supabase
        .from("mkt_pecas")
        .select("id, gancho, tipo, status, posta_em")
        .gte("posta_em", segunda)
        .lte("posta_em", domingo)
        .returns<{ id: string; gancho: string; tipo: string; status: string; posta_em: string }[]>(),
    ),
    (async () => {
      const { data, error } = await supabase
        .from("crm_compromissos")
        .select("id, titulo, dia, hora, notas")
        .gte("dia", segunda)
        .lte("dia", domingo)
        .returns<Compromisso[]>();
      if (error) {
        if (tabelaAusente(error)) return null;
        throw new Error("Não foi possível carregar os compromissos.");
      }
      return data;
    })(),
  ]);

  const pagamentos = pagamentosPorParcela(recebimentos);
  const itens: ItemDaAgenda[] = [
    ...(compromissos ?? []).map((c) => ({
      chave: `c:${c.id}`,
      dia: c.dia,
      hora: hora(c.hora),
      tipo: "compromisso" as const,
      area: "ceo" as const,
      titulo: c.titulo,
      detalhe: c.notas,
      href: null,
      compromisso: { ...c, hora: hora(c.hora) },
    })),
    ...(retornos.data ?? []).map((l) => ({
      chave: `l:${l.id}`,
      dia: l.proxima_acao_em,
      hora: null,
      tipo: "retorno" as const,
      area: "vendas" as const,
      titulo: l.empresa || l.nome,
      detalhe: l.proximo_passo,
      href: `/crm/lead/${l.id}`,
    })),
    ...(parcelas.data ?? []).flatMap((p) => {
      const quando = p.cobrar_em || p.vence_em;
      const recebido = pagamentos.get(p.id) ?? 0;
      if ((desde && quando < desde) || quando > domingo) return [];
      /* a régua do Caixa, olhando para o dia da parcela */
      if (!cobravel({ ...p, valor: Number(p.valor), recebido, contrato_status: p.crm_contratos?.status ?? null }, quando)) return [];
      return [{
        chave: `p:${p.id}`,
        dia: quando,
        hora: null,
        tipo: "cobranca" as const,
        area: "financeiro" as const,
        titulo: nomeDoLead(p.crm_leads),
        detalhe: `${p.rotulo} · ${dinheiroExato(centavos(Number(p.valor) - recebido))}`,
        href: `/crm/lead/${p.lead_id}`,
      }];
    }),
    ...(entregas.data ?? [])
      .filter((e) => e.crm_contratos?.status !== "cancelado")
      .map((e) => ({
        chave: `e:${e.contrato_id}`,
        dia: e.prazo,
        hora: null,
        tipo: "entrega" as const,
        area: "entregas" as const,
        titulo: nomeDoLead(e.crm_leads),
        detalhe: "Prazo da entrega",
        href: `/crm/projetos/${e.lead_id}?contrato=${e.contrato_id}`,
      })),
    ...ocorrencias.map((o) => ({
      chave: `d:${o.id}`,
      dia: o.vence_em,
      hora: null,
      tipo: "despesa" as const,
      area: "financeiro" as const,
      titulo: o.descricao,
      detalhe: o.moeda === "USD" ? `US$ ${Number(o.valor).toFixed(2)}` : dinheiroExato(Number(o.valor)),
      href: `/crm/financeiro?mes=${o.vence_em.slice(0, 7)}`,
    })),
    ...(posts.data ?? []).map((p) => ({
      chave: `m:${p.id}`,
      dia: p.posta_em,
      hora: null,
      tipo: "post" as const,
      area: "marketing" as const,
      titulo: p.gancho || "Post sem gancho",
      detalhe: p.status === "postada" ? "Postado" : "Para postar",
      href: `/crm/marketing/${p.id}`,
    })),
  ];

  /* compromisso com hora primeiro, pela hora; depois o resto pela ordem dos
     tipos (o que é com gente antes do que é com papel) */
  const ORDEM: TipoNaAgenda[] = ["compromisso", "entrega", "cobranca", "retorno", "despesa", "post"];
  const ordenar = (a: ItemDaAgenda, b: ItemDaAgenda) =>
    (a.hora ?? "99") .localeCompare(b.hora ?? "99") || ORDEM.indexOf(a.tipo) - ORDEM.indexOf(b.tipo) || a.titulo.localeCompare(b.titulo, "pt-BR");

  /* O atrasado é o que ficou para trás e ainda pede ação: retorno,
     cobrança, entrega e despesa de antes de hoje. Ele mora só na faixa de
     cima, não no dia dele. Compromisso e post passados ficam no dia: são
     registro do que aconteceu, não pendência. */
  /* O RETORNO VENCIDO NÃO ENTRA NA FAIXA (30/11/2026): a primeira leitura
     deu 455 deles, e uma faixa dizendo "455 ficaram para trás" é ruído (o
     trilho já passou por isso em 10/11, com 574 de 574). Quem cuida deles é
     a fila do Hoje, com a régua própria; aqui eles viram só um número. */
  const vencido = (i: ItemDaAgenda) => comAtrasado && i.dia < hoje && i.tipo !== "compromisso" && i.tipo !== "post";
  const atrasado = (i: ItemDaAgenda) => vencido(i) && i.tipo !== "retorno";
  return {
    hoje,
    segunda,
    dias: dias.map((dia) => ({ dia, itens: itens.filter((i) => i.dia === dia && !vencido(i)).sort(ordenar) })),
    atrasados: itens.filter(atrasado).sort((a, b) => a.dia.localeCompare(b.dia) || ordenar(a, b)),
    retornosVencidos: itens.filter((i) => vencido(i) && i.tipo === "retorno").length,
    compromissosNoBanco: compromissos !== null,
  };
});

