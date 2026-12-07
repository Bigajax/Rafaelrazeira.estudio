/* ============================================================
   A GELADEIRA DOS PARADOS (07/12/2026)

   Quem recebeu a minha última mensagem e está sem toque há 30 dias vai para
   a Geladeira, com retorno em 60 dias. A regra e o porquê estão em
   lib/crm/geladeira.ts; todo dia o cron da Vercel faz o mesmo sozinho.

   USO:
     npx tsx scripts/geladeira-dos-parados.ts                 (ensaio: só conta)
     npx tsx scripts/geladeira-dos-parados.ts --gravar
     npx tsx scripts/geladeira-dos-parados.ts --voltar 2026-12-07            (ensaio)
     npx tsx scripts/geladeira-dos-parados.ts --voltar 2026-12-07 --gravar
   O `--voltar` devolve à etapa de antes quem foi para a Geladeira por esta
   regra desde a data e continua lá com o passo dela.
   ============================================================ */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { mandarParadosParaGeladeira, tirarDaGeladeira } from "../lib/crm/geladeira";

for (const linha of fs.readFileSync(path.resolve(process.cwd(), ".env.local"), "utf8").split(/\r?\n/)) {
  const i = linha.indexOf("=");
  if (i < 1 || linha.trim().startsWith("#")) continue;
  const chave = linha.slice(0, i).trim();
  if (!process.env[chave]) process.env[chave] = linha.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}

async function principal() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !chave) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY no .env.local.");
  const banco = createClient(url, chave, { auth: { persistSession: false } });
  const gravar = process.argv.includes("--gravar");
  const iVoltar = process.argv.indexOf("--voltar");

  if (iVoltar > 0) {
    const desde = process.argv[iVoltar + 1];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(desde ?? "")) throw new Error("--voltar pede a data, no formato 2026-12-07");
    const r = await tirarDaGeladeira(banco, { desde: `${desde}T00:00:00-03:00`, gravar });
    console.log(`${gravar ? "Devolvidos" : "Voltariam"}: ${r.total}`);
    for (const v of r.voltas.slice(0, 20)) console.log(`  ${v.nome} → ${v.anterior}`);
    if (!gravar) console.log("\n(ensaio; com --gravar devolve)");
    return;
  }

  const r = await mandarParadosParaGeladeira(banco, { gravar });
  console.log(`Hoje ${r.hoje}: ${r.total} vão para a Geladeira`, r.porEtapa);
  for (const l of r.leads.slice(0, 12)) console.log(`  ${l.nome} (${l.estagio}, último toque ${l.ultimo_toque_em?.slice(0, 10) ?? "nenhum"})`);
  console.log(gravar ? `\nMovidos: ${r.movidos}` : "\n(ensaio; com --gravar move)");
}

principal().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
