/* ============================================================
   O TOM DAS VOLTAS (07/12/2026)

   O Rafael, sobre as voltas que eu montei com os templates do CRM: "tá muito
   direto, as pessoas não gostam de fechar assim". E sobre os templates em
   geral: "não valida o momento da história que a pessoa estava falando
   comigo, tem muita frieza". As 13 voltas que saíram em 07/12, aprovadas por
   ele, abriam pela saudação, não pediam decisão e deixavam a porta aberta.
   Estes quatro templates terminavam justamente na pergunta de fechamento
   ("os pedidos caem neste número?", "Deixo a de vocês no ar?", "tiro do ar").

   Muda SÓ o `conteudo`. Título, categoria e ordem ficam: a fila conta as
   voltas pelo começo do título ("Depois do preço:", lib/crm/atendimento.ts).

   SAI DE PROPÓSITO: a conta da Nuvemshop da volta 1 (R$ 79 por mês, R$ 948
   no ano). Nas voltas de 07/12 ela saiu porque lia como argumento de
   vendedor; a conta continua no "É mensal?", para quem perguntar.

   USO (no repo do estúdio):
     node scripts/tom-das-voltas-2026-12-07.mjs            só mostra o antes e o depois
     node scripts/tom-das-voltas-2026-12-07.mjs --gravar   grava no banco e confere
     node scripts/tom-das-voltas-2026-12-07.mjs --voltar   devolve o texto de antes
   O texto de antes fica em supabase/templates-antes-2026-12-07-tom.json.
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
const ANTES = "supabase/templates-antes-2026-12-07-tom.json";

/* título exato → texto novo */
const NOVOS = {
  "Depois do preço: volta 1, a hospedagem":
    "{Saudacao}, {nome}, tudo bem? Passando só pra te contar uma coisa que ficou de fora: a hospedagem da vitrine fica por minha conta, não tem mensalidade depois.\n\nEla continua no ar aqui: {link}\n\nOlha com calma, sem pressa. Se quiser mudar alguma coisa nela, me fala.",
  "Depois do preço: volta 2, o painel":
    "{Saudacao}, {nome}, tudo bem? Separei um vídeo curto do painel que vem com a vitrine: chegou peça nova, você tira a foto, põe o preço e ela já aparece no site, sem depender de mim.\n\nDá uma olhada com calma e me fala se ficou alguma dúvida.",
  "Depois do preço: volta 3, uma loja no ar":
    "{Saudacao}, {nome}, tudo bem? Queria te mostrar uma loja que eu entreguei e já está no ar, a Japa Modas, de Ribeirão Preto:\n\nhttps://www.japamodasurf.com.br\n\nA de vocês ficaria desse jeito. Sei que fim de ano é corrido: se preferir deixar pra depois, tudo certo, é só me falar.",
  "Disse que ia fazer e sumiu: um dado, sem Pix":
    "{Saudacao}, {nome}, tudo bem? Passando pra saber como estão as coisas por aí.\n\nA vitrine da {instagram} continua no ar do jeito que você viu. Quando quiser retomar, me dá um toque que eu te explico o passo a passo com calma.",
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
