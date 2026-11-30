/* ============================================================
   LIGAR O PERFORMANCE NUMA VITRINE, DE UMA VEZ (30/11/2026)

     node scripts/ligar-performance.mjs <pasta-da-vitrine> [slug] [--trocar]

   O caminho do CRM era: Criar loja, Gerar a chave, copiar, abrir a Vercel
   da loja, criar PERF_CHAVE, PERF_URL e PERF_ANON à mão, redeployar. Na
   Outlet (30/11) a loja ficou criada e sem chave, e a Desempenho e o
   Suporte apareceram mortos no celular da dona.

   Este script faz tudo da máquina do estúdio:
   1. acha a loja em perf_lojas pelo slug (ou cria, com o nome do
      loja.config.ts da pasta);
   2. gera a chave (o mesmo formato do perf_criar_chave) e grava SÓ o hash;
   3. grava as três PERF_* na Vercel da pasta (Production e Preview),
      pelo Vercel CLI já logado, com a chave entrando pelo stdin;
   4. diz o que falta: o redeploy.

   A chave nunca é impressa. Loja que já tem chave não é tocada sem
   --trocar (trocar derruba a contagem da vitrine até o próximo deploy).
   ============================================================ */
import { readFileSync, existsSync } from "node:fs";
import { resolve, basename } from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";

const args = process.argv.slice(2);
const trocar = args.includes("--trocar");
const [pastaArg, slugArg] = args.filter((a) => !a.startsWith("--"));
if (!pastaArg) {
  console.error("Uso: node scripts/ligar-performance.mjs <pasta-da-vitrine> [slug] [--trocar]");
  process.exit(1);
}
const pasta = existsSync(pastaArg) ? resolve(pastaArg) : resolve(homedir(), "Desktop", "vitrines", pastaArg);
if (!existsSync(resolve(pasta, ".vercel", "project.json"))) {
  console.error(`A pasta ${pasta} não está ligada a um projeto da Vercel (falta .vercel/project.json).`);
  process.exit(1);
}

/* o .env.local do estúdio: o central é o Supabase do CRM */
const env = Object.fromEntries(
  readFileSync(resolve(import.meta.dirname, "..", ".env.local"), "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z0-9_]+=/.test(l))
    .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1).trim().replace(/^"|"$/g, "")]),
);
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = env.SUPABASE_SERVICE_ROLE_KEY;
const DONO = env.CRM_OWNER_ID;
if (!URL_ || !ANON || !SERVICE || !DONO) {
  console.error("Faltam no .env.local do estúdio: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY ou CRM_OWNER_ID.");
  process.exit(1);
}
const h = { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" };

/* o nome da loja, do loja.config.ts, só para criar quando não existe */
function nomeDaPasta() {
  try {
    const t = readFileSync(resolve(pasta, "loja.config.ts"), "utf8");
    return t.match(/nome:\s*["'`]([^"'`]+)["'`]/)?.[1] ?? basename(pasta);
  } catch {
    return basename(pasta);
  }
}

const slug = (slugArg ?? basename(pasta)).toLowerCase();
let r = await fetch(`${URL_}/rest/v1/perf_lojas?select=id,nome,slug,chave_prefixo&owner_id=eq.${DONO}&slug=eq.${encodeURIComponent(slug)}`, { headers: h });
let [loja] = await r.json();
if (!loja) {
  /* o slug do CRM pode não ser o da pasta (a Outlet é outlet-imports na lista, outlet-brasil na pasta) */
  const todas = await (await fetch(`${URL_}/rest/v1/perf_lojas?select=id,nome,slug,chave_prefixo,dominio&owner_id=eq.${DONO}`, { headers: h })).json();
  const nome = nomeDaPasta();
  const parecidas = todas.filter((l) => l.nome.toLowerCase().split(/\s+/)[0] === nome.toLowerCase().split(/\s+/)[0]);
  if (parecidas.length) {
    console.error(`Não achei a loja "${slug}", mas há parecidas no CRM:`);
    for (const l of parecidas) console.error(`  ${l.slug}  (${l.nome}${l.chave_prefixo ? ", já tem chave" : ", sem chave"})`);
    console.error(`Rode de novo com o slug certo: node scripts/ligar-performance.mjs ${pastaArg} <slug>`);
    process.exit(1);
  }
  r = await fetch(`${URL_}/rest/v1/perf_lojas`, {
    method: "POST",
    headers: { ...h, Prefer: "return=representation" },
    body: JSON.stringify({ owner_id: DONO, nome, slug }),
  });
  if (!r.ok) {
    console.error("Não deu para criar a loja:", await r.text());
    process.exit(1);
  }
  [loja] = await r.json();
  console.log(`Loja criada no CRM: ${loja.nome} (${loja.slug}).`);
}
if (loja.chave_prefixo && !trocar) {
  console.error(`${loja.nome} já tem chave (${loja.chave_prefixo}…). Para trocar, rode com --trocar: a atual para de valer na hora.`);
  process.exit(1);
}

/* 2. a chave, no formato do perf_criar_chave; o banco guarda só o sha256 */
const chave = "perf_" + (randomUUID() + randomUUID()).replace(/-/g, "");
r = await fetch(`${URL_}/rest/v1/perf_lojas?id=eq.${loja.id}`, {
  method: "PATCH",
  headers: h,
  body: JSON.stringify({ chave_hash: createHash("sha256").update(chave, "utf8").digest("hex"), chave_prefixo: chave.slice(0, 9) }),
});
if (!r.ok) {
  console.error("Não deu para gravar a chave:", await r.text());
  process.exit(1);
}
console.log(`Chave gerada para ${loja.nome} (${chave.slice(0, 9)}…), guardada só como hash.`);

/* 3. as três na Vercel, pelo stdin (nunca na linha de comando) */
const vercel = (argv, entrada) =>
  spawnSync("npx", ["vercel", ...argv], { cwd: pasta, input: entrada, encoding: "utf8", shell: true });
const valores = { PERF_URL: URL_, PERF_ANON: ANON, PERF_CHAVE: chave };
for (const ambiente of ["production", "preview"]) {
  for (const [nome, valor] of Object.entries(valores)) {
    vercel(["env", "rm", nome, ambiente, "--yes"]);
    const s = vercel(["env", "add", nome, ambiente], valor);
    if (s.status !== 0) {
      console.error(`Falhou gravar ${nome} (${ambiente}) na Vercel:\n${(s.stderr || s.stdout).slice(-600)}`);
      console.error("A chave já foi trocada no banco: rode de novo com --trocar depois de resolver.");
      process.exit(1);
    }
    console.log(`  ${nome} gravada em ${ambiente}`);
  }
}

console.log(`
Pronto no banco e na Vercel. Falta o deploy de produção para a vitrine ler as variáveis:
  cd "${pasta}" && npx vercel --prod
Depois, abra o site da loja num celular e confira o "último evento" andar em /crm/performance.`);
