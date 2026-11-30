/* ============================================================
   A SAUDAÇÃO NA ABERTURA (26/11/2026)

   O Rafael, olhando o "Chegou pelo anúncio" da gisah.shoes: "preciso que
   comece com o bom dia, boa tarde ou boa noite, tudo bem? antes do Rafael
   aqui, é mais acolhedor". Muda só a abertura dos templates em que o Rafael
   se apresenta ("Rafael aqui" / "Aqui é o Rafael"):

     "Fala, {nome}! Rafael aqui..."       → "{Saudacao}, {nome}, tudo bem? Rafael aqui..."
     "Oi, {saudacao}! Aqui é o Rafael..." → "{Saudacao}, tudo bem? Aqui é o Rafael..."

   A hora certa vem do {Saudacao}, que o CRM troca no envio pela hora de
   Maringá (lib/crm/regras.ts, aplicarSaudacao). Nunca escrever "Bom dia" com
   todas as letras: o texto é escrito agora e mandado depois. Sem nome de
   gente (o card do anúncio que tem o @ como nome), o ", {nome}" sai inteiro
   e fica "Boa tarde, tudo bem? Rafael aqui...".

   USO (no repo do estúdio):
     node scripts/saudacao-na-abertura-2026-11-26.mjs            só mostra o antes e o depois
     node scripts/saudacao-na-abertura-2026-11-26.mjs --gravar   grava no banco e confere
     node scripts/saudacao-na-abertura-2026-11-26.mjs --voltar   devolve o texto de antes
   O texto de antes fica em supabase/templates-antes-2026-11-26.json.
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
const ANTES = "supabase/templates-antes-2026-11-26.json";

const ABERTURA_RE = /^(?:Fala|Oi), (\{nome\}|\{saudacao\})! (?=Rafael aqui|Aqui é o Rafael)/;
const nova = (conteudo) =>
  conteudo.replace(ABERTURA_RE, (_, quem) => (quem === "{nome}" ? "{Saudacao}, {nome}, tudo bem? " : "{Saudacao}, tudo bem? "));

const { data: atuais, error } = await sb.from("crm_templates").select("id,titulo,categoria,ordem,conteudo").order("categoria").order("ordem");
if (error) throw error;

if (process.argv.includes("--voltar")) {
  const antes = JSON.parse(fs.readFileSync(ANTES, "utf8"));
  for (const a of antes) {
    const agora = atuais.find((x) => x.id === a.id);
    if (agora && agora.conteudo !== a.conteudo) {
      const r = await sb.from("crm_templates").update({ conteudo: a.conteudo }).eq("id", a.id);
      if (r.error) throw r.error;
      console.log("voltou:", a.titulo);
    }
  }
  process.exit(0);
}

const mudancas = atuais.map((t) => ({ ...t, novo: nova(t.conteudo) })).filter((t) => t.novo !== t.conteudo);
for (const m of mudancas) {
  console.log(`\n=== [${m.categoria} ${m.ordem}] ${m.titulo}`);
  console.log("ANTES:  " + m.conteudo.split("\n")[0] + "\nDEPOIS: " + m.novo.split("\n")[0]);
}
const sobra = atuais.filter((t) => /Rafael aqui|Aqui é o Rafael/.test(t.conteudo) && !mudancas.some((m) => m.id === t.id) && !t.conteudo.startsWith("{Saudacao}"));
if (sobra.length) console.log(`\n! Apresentam o Rafael e NÃO mudam (abertura diferente): ${sobra.map((t) => t.titulo).join(" | ")}`);
console.log(`\n${mudancas.length} templates mudam, ${atuais.length - mudancas.length} ficam como estão.`);

if (!process.argv.includes("--gravar")) { console.log("Nada gravado: rode com --gravar."); process.exit(0); }

if (!fs.existsSync(ANTES)) fs.writeFileSync(ANTES, JSON.stringify(atuais, null, 1));
for (const m of mudancas) {
  const r = await sb.from("crm_templates").update({ conteudo: m.novo }).eq("id", m.id).select("id");
  if (r.error || r.data.length !== 1) throw new Error(`não gravou: ${m.titulo}`);
}
const { data: depois } = await sb.from("crm_templates").select("id,titulo,categoria,ordem,conteudo");
const ok = mudancas.filter((m) => depois.find((x) => x.id === m.id)?.conteudo === m.novo).length;
const intactos = atuais.filter((a) => !mudancas.some((m) => m.id === a.id)).every((a) => depois.find((x) => x.id === a.id)?.conteudo === a.conteudo);
console.log(`\nGravado: ${ok} de ${mudancas.length} conferem no banco. Os outros ${intactos ? "estão intactos" : "MUDARAM, conferir"}. Total: ${depois.length}.`);
