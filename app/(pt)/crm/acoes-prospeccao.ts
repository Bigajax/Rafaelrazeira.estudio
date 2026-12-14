"use server";

/* ============================================================
   OS DESCARTES DA PROSPECÇÃO (14/12/2026)

   Na tela /crm/prospeccao, o contato que não serve sai da vez num clique,
   sem abrir a ficha: "Não é loja" e "Já tem site" passam a Perdido como
   "fora do perfil"; "Número errado" não perde o contato, só tira o WhatsApp
   do cadastro (o número fica guardado nas anotações), e ele segue pelo
   Instagram ou cai em "falta achar o contato".

   Tudo deixa uma linha datada nas anotações e devolve como o contato
   estava, para o Desfazer da mesma tela. Só mexe em garimpo que ainda está
   no funil: ganho e perdido nunca entram, mesmo se o navegador mandar o id.
   ============================================================ */

import { revalidatePath } from "next/cache";
import { clienteServidor, usuarioAtual } from "@/lib/crm/supabase";
import { hojeSP } from "@/lib/crm/regras";
import { ESTAGIOS_ATIVOS } from "@/lib/crm/tipos";

export type MotivoDoDescarte = "nao_e_loja" | "ja_tem_site" | "numero_errado";

export type AntesDoDescarte = {
  id: string;
  estagio: string;
  motivo_perda: string | null;
  whatsapp: string | null;
  notas: string | null;
  proximo_passo: string | null;
  proxima_acao_em: string | null;
};

type Volta<T> = ({ ok: true } & T) | { ok: false; erro: string };

const EH_ID = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const FRASE: Record<MotivoDoDescarte, string> = {
  nao_e_loja: "descartado, não é loja",
  ja_tem_site: "descartado, já tem site",
  numero_errado: "o WhatsApp do cadastro não é da loja",
};

export async function descartarDaProspeccao(id: string, motivo: MotivoDoDescarte): Promise<Volta<{ antes: AntesDoDescarte }>> {
  const usuario = await usuarioAtual();
  if (!usuario) return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
  if (!EH_ID.test(id) || !Object.hasOwn(FRASE, motivo)) return { ok: false, erro: "Pedido inválido. Nada foi alterado." };

  const banco = await clienteServidor();
  const { data: antes, error: erroLeitura } = await banco
    .from("crm_leads")
    .select("id, estagio, motivo_perda, whatsapp, notas, proximo_passo, proxima_acao_em")
    .eq("id", id)
    .eq("owner_id", usuario.id)
    .eq("origem", "prospeccao")
    .not("estagio", "in", "(ganho,perdido)")
    .maybeSingle<AntesDoDescarte>();
  /* leitura que falha não é "não achou" */
  if (erroLeitura) return { ok: false, erro: "Não foi possível ler o contato. Nada foi alterado." };
  if (!antes) return { ok: false, erro: "Este contato não está mais na prospecção." };

  const [ano, mes, dia] = hojeSP().split("-");
  const numero = motivo === "numero_errado" ? (antes.whatsapp ?? "").trim() : "";
  if (motivo === "numero_errado" && !numero) return { ok: false, erro: "Este contato não tem WhatsApp no cadastro." };
  const linha = `Prospecção, ${dia}/${mes}/${ano}: ${FRASE[motivo]}${numero ? ` (${numero})` : ""}.`;
  const notas = antes.notas?.trim() ? `${antes.notas.trim()}\n${linha}` : linha;

  const mudanca =
    motivo === "numero_errado"
      ? { whatsapp: null, notas }
      : { estagio: "perdido", motivo_perda: "fora_do_perfil", proximo_passo: null, proxima_acao_em: null, notas };
  const { error } = await banco.from("crm_leads").update(mudanca).eq("id", id).eq("owner_id", usuario.id);
  if (error) return { ok: false, erro: "Não foi possível salvar. Nada foi alterado." };

  revalidatePath("/crm", "layout");
  return { ok: true, antes };
}

export async function desfazerDescarte(antes: AntesDoDescarte): Promise<Volta<object>> {
  const usuario = await usuarioAtual();
  if (!usuario) return { ok: false, erro: "Sua sessão expirou. Entre novamente." };
  /* o "antes" volta do navegador: só devolve a uma etapa viva do funil */
  if (!antes || !EH_ID.test(antes.id) || !(ESTAGIOS_ATIVOS as readonly string[]).includes(antes.estagio)) return { ok: false, erro: "Pedido inválido. Nada foi alterado." };

  const banco = await clienteServidor();
  const { error } = await banco
    .from("crm_leads")
    .update({
      estagio: antes.estagio,
      motivo_perda: null,
      whatsapp: antes.whatsapp,
      notas: antes.notas,
      proximo_passo: antes.proximo_passo,
      proxima_acao_em: antes.proxima_acao_em,
    })
    .eq("id", antes.id)
    .eq("owner_id", usuario.id)
    .eq("origem", "prospeccao");
  if (error) return { ok: false, erro: "Não foi possível desfazer. Confira o contato no Funil." };

  revalidatePath("/crm", "layout");
  return { ok: true };
}
