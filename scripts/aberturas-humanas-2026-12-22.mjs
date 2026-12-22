/* ============================================================
   AS ABERTURAS DA PROSPECÇÃO, COMO GENTE (22/12/2026)

   O Rafael: "eu preciso de mais humanização, mais não ser robótico". O banco
   no mesmo dia: a abertura sugerida ("Loja online: o que eu faço") tinha 21
   envios desde 14/12 e nenhuma resposta registrada; a do atacado, 10 e
   nenhuma. A "achei no Google" teve 6 em 21 (06/11, roupas femininas).

   O que muda: sai o parágrafo que explica o produto e a despedida pronta
   ("Se não for a hora, tranquilo"); entra uma pergunta de verdade sobre como
   a loja vende. Continua dizendo quem é e o que faz, sem fingir ser cliente.
   Sai o {empresa}: no garimpo ele traz o nome inteiro do Maps ("Old Tape -
   Moda Masculina - Camiseta Masculina- Acessorios..."). Sai "a cliente", que
   ia para loja masculina.

   NÃO MUDA: "Loja online: achei no Google", a que mais teve resposta.
   Muda SÓ o `conteudo`: a escada escolhe pelo começo do título
   (lib/crm/regras.ts).

   USO (no repo do estúdio):
     node scripts/aberturas-humanas-2026-12-22.mjs            só mostra
     node scripts/aberturas-humanas-2026-12-22.mjs --gravar   grava e confere
     node scripts/aberturas-humanas-2026-12-22.mjs --voltar   devolve o de antes
   O texto de antes fica em supabase/templates-antes-2026-12-22.json.
   ============================================================ */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = Object.fromEntries(
  fs.readFileSync(".env.local", "utf8").split(/\r?\n/).filter((l) => l.includes("=") && !l.trim().startsWith("#")).map((l) => {
    const i = l.indexOf("=");
    return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
  }),
);
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const ANTES = "supabase/templates-antes-2026-12-22.json";

/* título exato → texto novo */
const NOVOS = {
  "Loja online: o que eu faço, com saída":
    "{Saudacao}, tudo bem? Sou o Rafael, de Maringá, faço loja online.\n\nTava olhando a loja de vocês e fiquei curioso: quem gosta de uma peça compra como hoje, chama no direct ou no WhatsApp mesmo?",
  "Primeiro toque, só a pergunta":
    "Oi, {saudacao}! Vocês já têm site ou vendem tudo pelo Insta e pelo WhatsApp?\n\nSou o Rafael, de Maringá. Faço loja online e tava vendo a loja de vocês.",
  "Loja de celular: direto na prévia":
    "{Saudacao}, tudo bem? Sou o Rafael, de Maringá, faço loja online.\n\nAchei a loja de vocês no Google e fiquei com vontade de montar uma amostra, com os aparelhos, foto e preço. É de graça, só pra vocês verem como fica.\n\nPosso fazer?",
  "Atacado: o que eu faço, com saída":
    "{Saudacao}, tudo bem? Sou o Rafael, de Maringá, faço loja online pra atacado.\n\nTava olhando a loja de vocês e fiquei curioso: o lojista faz o pedido como hoje, vocês vão mandando as fotos no WhatsApp?",
};

/* Todo número com contexto (valor, dia, prazo) do texto de antes e do novo:
   o que sumir ou aparecer é avisado, para ninguém mudar condição sem ver. */
const numeros = (t) => new Set((t.match(/R\$\s?[\d.,]+|\d+\s?(?:dias?|x|h)\b|\d{1,2}\/\d{1,2}/gi) ?? []).map((x) => x.replace(/\s+/g, " ")));

async function principal() {
  const { data: todos, error } = await sb.from("crm_templates").select("id, titulo, conteudo");
  if (error) throw new Error(`Não li os templates: ${error.message}`);

  if (process.argv.includes("--voltar")) {
    const antes = JSON.parse(fs.readFileSync(ANTES, "utf8"));
    for (const t of antes) {
      const { error: e } = await sb.from("crm_templates").update({ conteudo: t.conteudo }).eq("id", t.id);
      if (e) throw new Error(`Não devolvi "${t.titulo}": ${e.message}`);
      console.log("devolvido:", t.titulo);
    }
    return;
  }

  const alvo = [];
  for (const [titulo, novo] of Object.entries(NOVOS)) {
    const t = todos.find((x) => x.titulo === titulo);
    if (!t) throw new Error(`Template não achado pelo título: "${titulo}"`);
    if (/—/.test(novo)) throw new Error(`Travessão no texto novo de "${titulo}"`);
    const a = numeros(t.conteudo), b = numeros(novo);
    const saiu = [...a].filter((x) => !b.has(x)), entrou = [...b].filter((x) => !a.has(x));
    console.log(`\n=== ${titulo}\n--- antes:\n${t.conteudo}\n--- depois:\n${novo}`);
    if (saiu.length || entrou.length) console.log(`!!! números: saiu [${saiu.join(", ")}] entrou [${entrou.join(", ")}]`);
    alvo.push({ ...t, novo });
  }

  if (!process.argv.includes("--gravar")) {
    console.log("\n(só mostrou; com --gravar grava)");
    return;
  }
  if (!fs.existsSync(ANTES)) fs.writeFileSync(ANTES, JSON.stringify(alvo.map(({ id, titulo, conteudo }) => ({ id, titulo, conteudo })), null, 2));
  for (const t of alvo) {
    const { error: e } = await sb.from("crm_templates").update({ conteudo: t.novo }).eq("id", t.id);
    if (e) throw new Error(`Não gravei "${t.titulo}": ${e.message}`);
  }
  const { data: conf } = await sb.from("crm_templates").select("titulo, conteudo").in("id", alvo.map((t) => t.id));
  const certos = (conf ?? []).filter((c) => c.conteudo === NOVOS[c.titulo]).length;
  console.log(`\nGravados e conferidos no banco: ${certos} de ${alvo.length}.`);
}

principal().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
