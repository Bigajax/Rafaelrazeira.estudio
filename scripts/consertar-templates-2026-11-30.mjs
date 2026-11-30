/* ============================================================
   O CONSERTO DOS TEMPLATES (30/11/2026)

   O Rafael rodou o supabase/crm.sql INTEIRO no SQL Editor para criar a
   tabela dos compromissos (bastava o bloco do fim). O arquivo é o registro
   de tudo desde agosto, e as sementes e migrações antigas rodaram de novo:
   - nos templates DELE: a ordem de 25 voltou a números antigos (a escada
     escolhe também pela posição), o "Chegou pelo anúncio, mas o @ não abriu"
     voltou a um texto e um título antigos, e entraram 6 duplicados;
   - os 2 outros usuários do Supabase ganharam 40 templates cada (sementes
     "para todo usuário que ainda não tem linha") e uma meta cada.
   O resto do banco foi conferido e está como estava (leads, contratos,
   parcelas, recebimentos; as regras de estágio e de motivo são as atuais).

   O conserto: os templates do Rafael voltam ao retrato tirado hoje cedo
   (supabase/templates-antes-2026-11-30.json), com as mudanças de 30/11 por
   cima (scripts/argumentos-com-reforco-2026-11-30.mjs); sai o que entrou
   hoje e não é dele de propósito.

   USO: node scripts/consertar-templates-2026-11-30.mjs            só mostra
        node scripts/consertar-templates-2026-11-30.mjs --gravar   conserta
   ============================================================ */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.trim().startsWith("#")).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
  }),
);
const sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const DONO = env.CRM_OWNER_ID;
if (!DONO) throw new Error("Falta o CRM_OWNER_ID no .env.local");
const gravar = process.argv.includes("--gravar");

const antes = JSON.parse(fs.readFileSync("supabase/templates-antes-2026-11-30.json", "utf8"));
const idsAntes = new Set(antes.map((a) => a.id));

/* as mudanças de 30/11 que têm de ficar (o mesmo texto do script delas) */
const src = fs.readFileSync("scripts/argumentos-com-reforco-2026-11-30.mjs", "utf8");
const lerTexto = (re) => JSON.parse('"' + src.match(re)[1] + '"');
const MUDANCAS = {
  "Depois do preço: uma volta, com a saída": { titulo: "Depois do preço: volta 1, a hospedagem", conteudo: lerTexto(/titulo: V1,\s*conteudo:\s*"((?:[^"\\]|\\.)*)"/) },
  "Prévia, mensagem 2: o preço (só depois que responder)": { conteudo: lerTexto(/"Prévia, mensagem 2[^"]*": \{\s*conteudo:\s*"((?:[^"\\]|\\.)*)"/) },
  "É mensal? (só se a pessoa perguntar)": { conteudo: lerTexto(/"É mensal\?[^"]*": \{\s*conteudo:\s*"((?:[^"\\]|\\.)*)"/) },
};
const NOVAS_DE_30_11 = [
  { titulo: "Depois do preço: volta 2, o painel", ordem: 26, conteudo: lerTexto(/titulo: V2,\s*ordem: 26,\s*conteudo:\s*"((?:[^"\\]|\\.)*)"/) },
  { titulo: "Depois do preço: volta 3, uma loja no ar", ordem: 27, conteudo: lerTexto(/titulo: V3,\s*ordem: 27,\s*conteudo:\s*"((?:[^"\\]|\\.)*)"/) },
];

const { data: agora, error } = await sb.from("crm_templates").select("id, owner_id, titulo, canal, categoria, conteudo, ordem");
if (error) throw error;

/* 1. os 43 do retrato, como deveriam estar agora */
const restaurar = [];
for (const a of antes) {
  const m = MUDANCAS[a.titulo];
  const certo = { titulo: m?.titulo ?? a.titulo, conteudo: m?.conteudo ?? a.conteudo, ordem: a.ordem, categoria: a.categoria };
  const b = agora.find((x) => x.id === a.id);
  if (!b) { console.log("✗ sumiu do banco:", a.titulo); continue; }
  const dif = Object.keys(certo).filter((k) => b[k] !== certo[k]);
  if (dif.length) restaurar.push({ id: a.id, certo, dif, titulo: a.titulo });
}

/* 2. as linhas que entraram hoje: do Rafael, fica só uma de cada volta nova
   (a de ordem 26/27); dos outros usuários, saem todas */
const novas = agora.filter((t) => !idsAntes.has(t.id));
/* reconhecidas pelo título e pelo texto: a ordem delas também foi trocada
   (26 e 27 viraram 9), e volta para o lugar */
const manter = new Set();
const reordenar = [];
for (const n of NOVAS_DE_30_11) {
  const candidatas = novas.filter((t) => t.owner_id === DONO && t.titulo === n.titulo && t.conteudo === n.conteudo);
  if (candidatas.length !== 1) { console.log(`✗ ${candidatas.length} candidatas para ${n.titulo}: nada gravado`); process.exit(1); }
  manter.add(candidatas[0].id);
  if (candidatas[0].ordem !== n.ordem) reordenar.push({ id: candidatas[0].id, ordem: n.ordem, titulo: n.titulo });
}
const apagar = novas.filter((t) => !manter.has(t.id));

/* 3. as metas dos outros usuários FICAM: a crm_metas não tem data de
   criação, então não dá para provar que nasceram hoje (os templates dá: não
   estavam no retrato de hoje cedo). São uma linha cada, e o Rafael não as vê. */

console.log(`Templates do Rafael a restaurar: ${restaurar.length}`);
for (const r of restaurar) console.log(`  ${r.titulo}  (${r.dif.join(", ")})`);
console.log(`\nLinhas de template a apagar: ${apagar.length} (do Rafael: ${apagar.filter((t) => t.owner_id === DONO).length}, dos outros usuários: ${apagar.filter((t) => t.owner_id !== DONO).length})`);
for (const t of apagar.filter((t) => t.owner_id === DONO)) console.log(`  do Rafael, duplicado: ${t.titulo} (ordem ${t.ordem})`);
console.log(`Ficam as voltas 2 e 3 de hoje: ${manter.size} de 2${reordenar.length ? `, ${reordenar.length} voltando para a ordem 26/27` : ""}`);

if (!gravar) { console.log("\nNada gravado: rode com --gravar."); process.exit(0); }

for (const r of restaurar) {
  const { error: e } = await sb.from("crm_templates").update(r.certo).eq("id", r.id);
  if (e) throw new Error(`não restaurou ${r.titulo}: ${e.message}`);
}
for (const r of reordenar) {
  const { error: e } = await sb.from("crm_templates").update({ ordem: r.ordem }).eq("id", r.id);
  if (e) throw new Error(`não reordenou ${r.titulo}: ${e.message}`);
}
for (let i = 0; i < apagar.length; i += 100) {
  const { error: e } = await sb.from("crm_templates").delete().in("id", apagar.slice(i, i + 100).map((t) => t.id));
  if (e) throw new Error(`não apagou: ${e.message}`);
}

/* a conferência */
const { data: depois } = await sb.from("crm_templates").select("id, owner_id, titulo, conteudo, ordem, categoria");
const doRafael = depois.filter((t) => t.owner_id === DONO);
const voltasNoLugar = NOVAS_DE_30_11.every((n) => doRafael.filter((t) => t.titulo === n.titulo && t.ordem === n.ordem && t.conteudo === n.conteudo).length === 1);
const certos = voltasNoLugar && antes.every((a) => {
  const m = MUDANCAS[a.titulo];
  const b = depois.find((x) => x.id === a.id);
  return b && b.titulo === (m?.titulo ?? a.titulo) && b.conteudo === (m?.conteudo ?? a.conteudo) && b.ordem === a.ordem && b.categoria === a.categoria;
});
console.log(`\nDepois: ${depois.length} templates no banco, ${doRafael.length} do Rafael (esperado ${antes.length + NOVAS_DE_30_11.length}), dos outros: ${depois.length - doRafael.length} (esperado 0). Os ${antes.length} do retrato ${certos ? "conferem" : "NÃO conferem"}.`);
