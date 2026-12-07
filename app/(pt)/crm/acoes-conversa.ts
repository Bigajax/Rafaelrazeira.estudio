"use server";

/* O "Escrever com a conversa" (07/12/2026): lê os últimos toques do lead e
   pede à IA a próxima mensagem no tom da casa (lib/crm/tom.ts). Nada é
   gravado aqui: o que fica na linha do tempo é o toque de saída, quando o
   Rafael de fato manda pelo modal. */
import { escreverComConversa } from "@/lib/crm/pesquisa";
import { clienteServidor, usuarioAtual } from "@/lib/crm/supabase";
import type { Interacao, Lead } from "@/lib/crm/tipos";

export async function escreverComAConversa(
  leadId: string,
): Promise<{ ok: true; mensagem: string } | { ok: false; erro: string }> {
  const usuario = await usuarioAtual();
  if (!usuario) return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
  if (!/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(leadId)) return { ok: false, erro: "Contato inválido." };

  const banco = await clienteServidor();
  const { data: lead, error: erroLead } = await banco
    .from("crm_leads")
    .select("*")
    .eq("id", leadId)
    .eq("owner_id", usuario.id)
    .maybeSingle<Lead>();
  /* Leitura que falha não é "não achou": cada um tem a sua frase. */
  if (erroLead) return { ok: false, erro: "Não consegui ler o contato no banco. Tente de novo." };
  if (!lead) return { ok: false, erro: "Contato não encontrado." };

  const { data: interacoes, error } = await banco
    .from("crm_interacoes")
    .select("direcao, canal, resumo, created_at")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: false })
    .limit(14)
    .returns<Pick<Interacao, "direcao" | "canal" | "resumo" | "created_at">[]>();
  if (error) return { ok: false, erro: "Não consegui ler a conversa no banco. Tente de novo." };

  try {
    const r = await escreverComConversa(lead, interacoes ?? []);
    return { ok: true, mensagem: r.mensagem };
  } catch (e) {
    const causa = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      erro: /credit|402|saldo|insufficient/i.test(causa)
        ? "A IA não respondeu: o crédito do OpenRouter acabou. Os modelos de mensagem continuam abaixo."
        : `A IA não respondeu (${causa}). Os modelos de mensagem continuam abaixo.`,
    };
  }
}
