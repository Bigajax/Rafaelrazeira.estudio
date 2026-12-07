/* O cron diário da Geladeira automática (07/12/2026). A Vercel chama às 9h
   UTC (6h em Maringá), com `Authorization: Bearer ${CRON_SECRET}`. Sem o
   segredo certo, 401: a rota mexe em leads com a chave de serviço e não
   pode ficar aberta. A regra e o porquê moram em lib/crm/geladeira.ts. */
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { mandarParadosParaGeladeira } from "@/lib/crm/geladeira";

export const dynamic = "force-dynamic";

export async function GET(pedido: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || pedido.headers.get("authorization") !== `Bearer ${segredo}`)
    return NextResponse.json({ ok: false, erro: "não autorizado" }, { status: 401 });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) return NextResponse.json({ ok: false, erro: "falta a chave do banco" }, { status: 500 });

  try {
    const banco = createClient(url, chave, { auth: { persistSession: false } });
    const r = await mandarParadosParaGeladeira(banco, { gravar: true });
    return NextResponse.json({ ok: true, hoje: r.hoje, movidos: r.movidos, porEtapa: r.porEtapa });
  } catch (e) {
    /* Falha é 500 com a causa, nunca um "0 movidos" que parece dia calmo. */
    return NextResponse.json({ ok: false, erro: e instanceof Error ? e.message : String(e) }, { status: 500 });
  }
}
