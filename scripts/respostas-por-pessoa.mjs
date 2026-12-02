/* ============================================================
   AS RESPOSTAS DE CADA PESSOA (02/12/2026)

   Para as páginas que várias pessoas respondem pelo mesmo link (a primeira:
   as alterações da prévia do NEAM, /onboarding/neam-acim). Cada pessoa grava
   o próprio arquivo em material/<loja>/pessoas/<id>.json pela ação "pessoa"
   da /api/material; este script junta todos.

     node scripts/respostas-por-pessoa.mjs neam-acim-alteracoes

   Imprime uma resposta por pessoa, da mais antiga para a mais nova, e grava
   RESPOSTAS.md e respostas-por-pessoa.json na pasta _material da vitrine
   (ou em --destino <pasta>). Quem só abriu e não escreveu nada fica de fora.
   ============================================================ */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const loja = process.argv[2];
if (!loja || loja.startsWith("--")) {
  console.error("Uso: node scripts/respostas-por-pessoa.mjs <loja> [--destino <pasta>]");
  process.exit(1);
}

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split(/\r?\n/)
    .filter((l) => l.includes("=") && !l.startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
    }),
);
const URL_ = (env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
const CHAVE = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL_ || !CHAVE) {
  console.error("Faltam SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY no .env.local");
  process.exit(1);
}
const cab = { apikey: CHAVE, Authorization: `Bearer ${CHAVE}` };

/* a pasta da vitrine: "neam-acim-alteracoes" mora em vitrines/neam-acim */
function destinoPadrao() {
  const desk = join(homedir(), "Desktop");
  const nomes = [loja, loja.split("-").slice(0, 2).join("-")];
  for (const n of nomes) for (const p of [join(desk, n), join(desk, "vitrines", n)]) if (existsSync(p)) return join(p, "_material");
  return join(desk, `material-${loja}`);
}
const iDest = process.argv.indexOf("--destino");
const destino = iDest > -1 ? process.argv[iDest + 1] : destinoPadrao();

const lista = await fetch(`${URL_}/storage/v1/object/list/material`, {
  method: "POST",
  headers: { ...cab, "Content-Type": "application/json" },
  body: JSON.stringify({ prefix: `${loja}/pessoas/`, limit: 1000 }),
});
if (!lista.ok) {
  console.error(`Não consegui listar (${lista.status}): ${await lista.text()}`);
  process.exit(1);
}
const arquivos = (await lista.json()).filter((a) => a.name?.endsWith(".json"));

const pessoas = [];
for (const a of arquivos) {
  const r = await fetch(`${URL_}/storage/v1/object/material/${loja}/pessoas/${a.name}?v=${Date.now()}`, { headers: cab, cache: "no-store" });
  if (!r.ok) continue;
  const j = await r.json().catch(() => null);
  if (!j) continue;
  const resp = j.respostas || {};
  const escreveu = Object.entries(resp).some(([, v]) => (Array.isArray(v) ? v.length : String(v || "").trim()));
  if (escreveu) pessoas.push(j);
}
pessoas.sort((x, y) => String(x.atualizado).localeCompare(String(y.atualizado)));

const data = (iso) => (iso ? new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "");
const rotulos = { alteracoes: "Alterações ou sugestões", referenciasPrevia: "Sites de referência", nome: "Nome" };

let md = `# As respostas de ${loja}\n\n${pessoas.length} pessoa(s), lidas em ${data(new Date().toISOString())}.\n`;
for (const p of pessoas) {
  const r = p.respostas || {};
  const nome = String(r.nome || "").trim() || "(sem nome)";
  const situacao = p.enviado ? `enviou em ${data(p.enviado.em)}` : `ainda não apertou Enviar (escreveu até ${data(p.atualizado)})`;
  md += `\n## ${nome}\n\n_${situacao}_\n`;
  for (const [k, v] of Object.entries(r)) {
    if (k === "nome") continue;
    const texto = Array.isArray(v) ? v.join(", ") : String(v || "").trim();
    md += `\n**${rotulos[k] || k}:** ${texto || "(vazio)"}\n`;
  }
}

console.log(md);
mkdirSync(destino, { recursive: true });
writeFileSync(join(destino, "RESPOSTAS.md"), md);
writeFileSync(join(destino, "respostas-por-pessoa.json"), JSON.stringify(pessoas, null, 2));
console.log(`\nGravado em ${destino}`);
