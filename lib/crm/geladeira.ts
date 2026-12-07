/* ============================================================
   A GELADEIRA AUTOMÁTICA (07/12/2026)

   Decisão do Rafael: o Funil tinha 494 "atrasados" em 763 cards, e o número
   deixou de dizer alguma coisa. Quem recebeu a minha última mensagem e não
   teve toque nenhum em 30 dias (`vaiParaGeladeira`, lib/crm/regras.ts) vai
   para a Geladeira com retorno em 60 dias: na data ele volta ao Hoje, não
   some. Na conversa dele: "vai que o lead se perde, mas já está perdido".

   Roda de dois jeitos, os dois com o cliente de serviço:
   - `scripts/geladeira-dos-parados.ts` (ensaio, `--gravar`, `--voltar`);
   - a rota `/api/crm/geladeira`, chamada todo dia pelo cron da Vercel.

   O histórico da etapa sai sozinho pelo trigger `crm_guardar_etapa`
   (supabase/sistema-integrado.sql): sem sessão, ele grava a origem
   `integracao` com a etapa anterior. O que marca que FOI ESTA regra é o
   texto do próximo passo, e é por ele que o `--voltar` acha quem desfazer.
   ============================================================ */
import type { SupabaseClient } from "@supabase/supabase-js";
import { lerTodos } from "@/lib/sistema/consultas";
import { DIAS_PARA_GELADEIRA, hojeSP, somarDias, vaiParaGeladeira } from "./regras";
import type { Estagio } from "./tipos";

export const PASSO_DA_GELADEIRA = `Voltar com novidade: foi para a Geladeira sem resposta há ${DIAS_PARA_GELADEIRA} dias`;
export const DIAS_NA_GELADEIRA = 60;

type Parado = {
  id: string;
  nome: string;
  estagio: Estagio;
  proxima_acao_em: string | null;
  ultimo_toque_em: string | null;
  created_at: string;
  saidas_seguidas: number;
};

export async function mandarParadosParaGeladeira(banco: SupabaseClient, { gravar }: { gravar: boolean }) {
  const hoje = hojeSP();
  const leads = await lerTodos<Parado>(
    banco,
    "crm_leads_painel",
    "id,nome,estagio,proxima_acao_em,ultimo_toque_em,created_at,saidas_seguidas",
    undefined,
    { estagio: ["lista", "contatado", "follow_up", "previa"] },
  );
  const vao = leads.filter((l) => vaiParaGeladeira(l, hoje));
  const porEtapa: Record<string, number> = {};
  for (const l of vao) porEtapa[l.estagio] = (porEtapa[l.estagio] ?? 0) + 1;
  if (!gravar || !vao.length) return { hoje, total: vao.length, porEtapa, movidos: 0, leads: vao };

  const retorno = somarDias(hoje, DIAS_NA_GELADEIRA);
  let movidos = 0;
  /* Em lotes de 100: um `in` com 265 ids passa do tamanho de URL que o
     PostgREST aceita com folga. A condição repete o estágio para não mexer
     num lead que alguém moveu entre a leitura e a gravação. */
  for (let i = 0; i < vao.length; i += 100) {
    const lote = vao.slice(i, i + 100);
    const { data, error } = await banco
      .from("crm_leads")
      .update({ estagio: "geladeira", proximo_passo: PASSO_DA_GELADEIRA, proxima_acao_em: retorno })
      .in("id", lote.map((l) => l.id))
      .in("estagio", ["lista", "contatado", "follow_up", "previa"])
      .select("id");
    if (error) throw new Error(`A Geladeira parou no lote ${i / 100 + 1}: ${error.message}`);
    movidos += data?.length ?? 0;
  }
  return { hoje, total: vao.length, porEtapa, movidos, leads: vao };
}

/* Desfaz: devolve cada lead à etapa anterior, pelo evento que o trigger
   gravou, desde que ele continue na Geladeira com o passo desta regra (quem
   já foi mexido à mão fica como está). */
export async function tirarDaGeladeira(banco: SupabaseClient, { desde, gravar }: { desde: string; gravar: boolean }) {
  const naGeladeira = await lerTodos<{ id: string; nome: string }>(banco, "crm_leads", "id,nome", undefined, {
    estagio: "geladeira",
    proximo_passo: PASSO_DA_GELADEIRA,
  });
  const voltas: { id: string; nome: string; anterior: string }[] = [];
  for (let i = 0; i < naGeladeira.length; i += 100) {
    const ids = naGeladeira.slice(i, i + 100).map((l) => l.id);
    const { data, error } = await banco
      .from("crm_eventos_etapa")
      .select("lead_id, anterior, ocorrido_em")
      .in("lead_id", ids)
      .eq("etapa", "geladeira")
      .gte("ocorrido_em", desde)
      .order("ocorrido_em", { ascending: false });
    if (error) throw new Error(`Não li o histórico das etapas: ${error.message}`);
    const visto = new Set<string>();
    for (const e of data ?? []) {
      if (visto.has(e.lead_id) || !e.anterior) continue;
      visto.add(e.lead_id);
      voltas.push({ id: e.lead_id, nome: naGeladeira.find((l) => l.id === e.lead_id)?.nome ?? "", anterior: e.anterior });
    }
  }
  if (!gravar) return { total: voltas.length, voltas };
  for (const v of voltas) {
    const { error } = await banco
      .from("crm_leads")
      .update({ estagio: v.anterior, proximo_passo: null, proxima_acao_em: null })
      .eq("id", v.id)
      .eq("proximo_passo", PASSO_DA_GELADEIRA);
    if (error) throw new Error(`Não devolvi ${v.nome}: ${error.message}`);
  }
  return { total: voltas.length, voltas };
}
