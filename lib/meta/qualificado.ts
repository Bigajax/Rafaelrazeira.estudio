/* ============================================================
   O LEAD QUALIFICADO NA META (14/12/2026)

   O funil do site termina no formulário, e quem manda formulário não é quem
   compra: em 13/12, 5 de 5 respostas de faturamento estavam abaixo de R$ 5
   mil. A Meta só aprende o que a gente conta para ela. Este evento conta
   quem, entre os cliques, era dono de loja de verdade: o lojista que ouviu
   os valores e disse que cabem. O Rafael marca na ficha ("Aceitou os
   valores") e o CRM manda daqui, do servidor.

   Para que serve, em ordem:
   • a Meta passa a ver, por anúncio, quem trouxe lojista e quem trouxe
     curioso (o mesmo código da visita do pixel vai como external_id);
   • o grupo vira semente de público parecido quando passar de 100;
   • com volume, dá para otimizar um conjunto por ele.

   • action_source "chat": o aceite acontece na conversa do WhatsApp, como a
     venda de /api/venda-fechada. Dizer "website" seria mentira.
   • event_id `qualificado-<id do lead>`: um lead, um evento, mesmo que o
     botão seja apertado duas vezes.
   • A Meta só usa evento de até 7 dias: o aceite é marcado no dia em que
     acontece, então a hora do envio é a hora do evento.
   • Só lead que veio de anúncio ou do site. Lead do garimpo não deu os dados
     para isso (LGPD), e a função recusa.
   ============================================================ */
import { sha256, normNome, normPhone } from "@/lib/meta-hash";

const PIXEL_ID = "2445872572575348";
const GRAPH_URL = `https://graph.facebook.com/v21.0/${PIXEL_ID}/events`;

export type EnvioQualificado =
  | { ok: true; amarradoAVisita: boolean; teste: boolean }
  | { ok: false; erro: string };

/* O código da visita do lead mais recente com este telefone, ou "". A
   mesma busca de pages/api/venda-fechada.js: a tabela `leads` guarda o
   WhatsApp como a pessoa digitou, então busca pelos 4 últimos dígitos e
   confere o número inteiro aqui. Falha devolve "" e o evento segue casado
   só pelo telefone. */
async function refDoLead(ph: string): Promise<string> {
  const url = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) return "";
  const local = ph.replace(/^55/, "");
  try {
    const r = await fetch(
      `${url}/rest/v1/leads?select=whatsapp,ref&whatsapp=like.*${local.slice(-4)}&ref=not.is.null&order=created_at.desc&limit=50`,
      { headers: { apikey: chave, Authorization: `Bearer ${chave}` }, signal: AbortSignal.timeout(6000) },
    );
    if (!r.ok) return "";
    const linhas: { whatsapp: string | null; ref: string | null }[] = await r.json();
    const achado = linhas.find((l) => {
      const d = String(l.whatsapp || "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
      return d === local && String(l.ref || "").trim();
    });
    return achado ? String(achado.ref).trim() : "";
  } catch {
    return "";
  }
}

export async function avisarQualificado(lead: {
  id: string;
  nome: string | null;
  whatsapp: string | null;
  origem: string;
  tipo_projeto: string | null;
  campanha: string | null;
  anuncio: string | null;
}): Promise<EnvioQualificado> {
  if (lead.origem === "prospeccao") {
    return { ok: false, erro: "Lead do garimpo não vai para a Meta: ele não deixou os dados num formulário." };
  }
  const ph = normPhone(lead.whatsapp);
  if (ph.length < 12 || ph.length > 13) {
    return { ok: false, erro: "Sem um WhatsApp válido na ficha, a Meta não acha a pessoa. Preencha o número e tente de novo." };
  }
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!token) return { ok: false, erro: "Falta o token da Meta no servidor (META_CAPI_ACCESS_TOKEN)." };

  const user_data: Record<string, string[]> = { ph: [sha256(ph)] };
  const fn = normNome(lead.nome);
  if (fn) user_data.fn = [sha256(fn)];
  const ref = await refDoLead(ph);
  /* toLowerCase como no navegador: os dois lados aplicam a mesma regra,
     senão os hashes divergem em silêncio */
  if (ref) user_data.external_id = [sha256(ref.toLowerCase())];

  const codigoTeste = process.env.META_TEST_EVENT_CODE;
  const payload: Record<string, unknown> = {
    data: [{
      event_name: "LeadQualificado",
      event_time: Math.floor(Date.now() / 1000),
      event_id: `qualificado-${lead.id}`,
      action_source: "chat",
      user_data,
      custom_data: {
        content_name: lead.tipo_projeto || "vitrine",
        ...(lead.campanha ? { campanha: lead.campanha } : {}),
        ...(lead.anuncio ? { anuncio: lead.anuncio } : {}),
      },
    }],
  };
  if (codigoTeste) payload.test_event_code = codigoTeste;

  try {
    const r = await fetch(`${GRAPH_URL}?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) {
      const corpo = await r.json().catch(() => ({}));
      console.error("meta_qualificado_recusado", JSON.stringify(corpo).slice(0, 500));
      return { ok: false, erro: "A Meta recusou o evento. Nada foi marcado; tente de novo daqui a pouco." };
    }
    return { ok: true, amarradoAVisita: Boolean(ref), teste: Boolean(codigoTeste) };
  } catch {
    return { ok: false, erro: "Não consegui falar com a Meta. Nada foi marcado; tente de novo." };
  }
}
