"use server";

/* ============================================================
   OS COMPROMISSOS DA AGENDA (30/11/2026)

   O que o Rafael anota à mão na agenda (reunião, gravação, palestra). O
   resto da agenda vem das áreas e não se edita aqui. A validação mora AQUI,
   não no modal (5 Armadilhas/trava-so-na-tela-nao-e-trava): título de 1 a
   120 caracteres, dia válido, hora opcional, notas até 600.

   Cada ação faz `revalidatePath`, e quem chama NÃO faz `router.refresh()`
   depois: a tela seria montada duas vezes (30/11, o CRM pesado).
   ============================================================ */

import { revalidatePath } from "next/cache";
import { clienteServidor, usuarioAtual } from "@/lib/crm/supabase";
import { tabelaAusente } from "@/lib/sistema/consultas";

type Resultado = { ok: true } | { ok: false; erro: string };
export type DadosDoCompromisso = { titulo: string; dia: string; hora?: string | null; notas?: string | null };

const UUID = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const SEM_TABELA = "A agenda ainda não tem onde guardar compromissos: rode o bloco de 30/11 do supabase/crm.sql no Supabase.";

function limpar(d: DadosDoCompromisso): { ok: true; linha: { titulo: string; dia: string; hora: string | null; notas: string | null } } | { ok: false; erro: string } {
  const titulo = String(d.titulo ?? "").replace(/\s+/g, " ").trim();
  if (!titulo) return { ok: false, erro: "Escreva o que é o compromisso." };
  if (titulo.length > 120) return { ok: false, erro: "O título passa de 120 letras: encurte." };
  const dia = String(d.dia ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || Number.isNaN(Date.parse(`${dia}T12:00:00Z`))) return { ok: false, erro: "Escolha um dia válido." };
  const hora = d.hora ? String(d.hora) : null;
  if (hora && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) return { ok: false, erro: "A hora vai no formato 14:30." };
  const notas = d.notas ? String(d.notas).trim() : null;
  if (notas && notas.length > 600) return { ok: false, erro: "As notas passam de 600 letras: encurte." };
  return { ok: true, linha: { titulo, dia, hora, notas: notas || null } };
}

export async function criarCompromisso(dados: DadosDoCompromisso): Promise<Resultado> {
  const usuario = await usuarioAtual();
  if (!usuario) return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
  const v = limpar(dados);
  if (!v.ok) return v;
  const banco = await clienteServidor();
  const { error } = await banco.from("crm_compromissos").insert({ ...v.linha, owner_id: usuario.id });
  if (error) return { ok: false, erro: tabelaAusente(error) ? SEM_TABELA : "Não foi possível anotar. Tente de novo." };
  revalidatePath("/crm", "layout");
  return { ok: true };
}

export async function editarCompromisso(id: string, dados: DadosDoCompromisso): Promise<Resultado> {
  const usuario = await usuarioAtual();
  if (!usuario) return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
  if (!UUID.test(id)) return { ok: false, erro: "Compromisso inválido." };
  const v = limpar(dados);
  if (!v.ok) return v;
  const banco = await clienteServidor();
  const { data, error } = await banco.from("crm_compromissos").update(v.linha).eq("id", id).eq("owner_id", usuario.id).select("id");
  if (error) return { ok: false, erro: tabelaAusente(error) ? SEM_TABELA : "Não foi possível salvar. Tente de novo." };
  if (!data?.length) return { ok: false, erro: "Esse compromisso não existe mais." };
  revalidatePath("/crm", "layout");
  return { ok: true };
}

export async function apagarCompromisso(id: string): Promise<Resultado> {
  const usuario = await usuarioAtual();
  if (!usuario) return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
  if (!UUID.test(id)) return { ok: false, erro: "Compromisso inválido." };
  const banco = await clienteServidor();
  const { error } = await banco.from("crm_compromissos").delete().eq("id", id).eq("owner_id", usuario.id);
  if (error) return { ok: false, erro: tabelaAusente(error) ? SEM_TABELA : "Não foi possível apagar. Tente de novo." };
  revalidatePath("/crm", "layout");
  return { ok: true };
}
