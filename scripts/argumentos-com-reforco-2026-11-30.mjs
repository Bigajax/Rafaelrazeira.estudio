/* ============================================================
   OS ARGUMENTOS COM REFORÇO (30/11/2026)

   O Rafael, olhando a conversa da Prince of Sneakers: "a gente não está
   conseguindo manter um ritmo específico de conversa por os argumentos talvez
   serem muito diretos e sem reforço". Depois do preço havia UMA volta, sem
   argumento ("Deixo mais uns dias ou posso tirar?"). Agora são três (a fila
   em lib/crm/atendimento.ts, VOLTAS_DO_PRECO), cada uma com um argumento em
   quatro tempos: afirmação, o que muda no dia dele, a conta ou a prova, e a
   pergunta de sim ou não. A nota é `1 Processos/argumentos-com-reforco.md`.

   O que muda:
   - "Depois do preço: uma volta, com a saída" vira a volta 1 (a hospedagem
     por minha conta, com a conta da Nuvemshop); o título muda MAS o começo
     "Depois do preço:" fica, e é por ele que a fila reconhece a volta;
   - entram a volta 2 (o painel, com o vídeo) e a volta 3 (uma loja entregue
     no ar, e a saída);
   - o preço (#10) ganha o pedido pronto; o "É mensal?" ganha a conta.
   NENHUM valor da condição muda. Os números novos são da Nuvemshop, conferidos
   em 30/11/2026 em nuvemshop.com.br/planos-e-precos: plano Essencial, R$ 69
   por mês no mensal (R$ 59 no anual). Em um ano, 12 x 69 = R$ 828.

   USO (no repo do estúdio):
     node scripts/argumentos-com-reforco-2026-11-30.mjs            só mostra
     node scripts/argumentos-com-reforco-2026-11-30.mjs --gravar   grava e confere
     node scripts/argumentos-com-reforco-2026-11-30.mjs --voltar   devolve o de antes
   O texto de antes fica em supabase/templates-antes-2026-11-30.json.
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
const ANTES = "supabase/templates-antes-2026-11-30.json";

/* os títulos têm de bater com VOLTAS_DO_PRECO em lib/crm/atendimento.ts */
const V1 = "Depois do preço: volta 1, a hospedagem";
const V2 = "Depois do preço: volta 2, o painel";
const V3 = "Depois do preço: volta 3, uma loja no ar";

/* título atual → { titulo novo?, texto novo } */
const MUDAM = {
  "Depois do preço: uma volta, com a saída": {
    titulo: V1,
    conteudo:
      "Oi, {nome}! Uma coisa que eu não te contei: a hospedagem da vitrine fica por minha conta.\n\nNa Nuvemshop, o plano pago mais barato é R$ 69 por mês, R$ 828 no ano. Aqui é uma vez só, sem mensalidade.\n\n{link}\n\nDeixo a de vocês no ar?",
  },
  "Prévia, mensagem 2: o preço (só depois que responder)": {
    conteudo:
      "Pra ela virar o site da loja, no número de vocês, começa com R$ 199 no Pix. Os outros R$ 800 só na entrega. R$ 999 no total, sem mensalidade.\n\nO cliente escolhe a peça e o tamanho, e o pedido chega pronto no WhatsApp de vocês. E vem um painel no celular pra trocarem peça e preço sozinhos.\n\nTe mando o Pix dos R$ 199?",
  },
  "É mensal? (só se a pessoa perguntar)": {
    conteudo:
      "Não é mensal: paga uma vez e acabou. A hospedagem fica por minha conta.\n\nPra comparar: na Nuvemshop, o plano pago mais barato é R$ 69 por mês. Em um ano são R$ 828.\n\nO único custo à parte é o domínio, o endereço .com.br: R$ 40 por ano no registro.br, no seu nome.",
  },
};

/* os novos, na categoria `previa`, logo depois dos que existem */
const NOVOS = [
  {
    titulo: V2,
    ordem: 26,
    conteudo:
      "{nome}, olha como funciona o painel que vem com a vitrine:\n\nChegou modelo novo, você tira a foto, põe o preço e ele já está no site. Sem depender de mim.\n\nFica fácil pra vocês?",
  },
  {
    titulo: V3,
    ordem: 27,
    conteudo:
      "Oi, {nome}! Essa é a da Japa Modas, de Ribeirão Preto, que eu entreguei e já está no ar:\n\nhttps://www.japamodasurf.com.br\n\nA de vocês fica do mesmo jeito. Se não for a hora, me fala sem cerimônia que eu tiro do ar. Se for, os pedidos caem neste número?",
  },
];

const VARIAVEIS = new Set(["nome", "saudacao", "empresa", "instagram", "link", "topo", "saldo", "nicho", "cidade", "pecas", "destaques"]);
const DO_CADASTRO = new Set(["nome", "saudacao", "empresa", "instagram"]);
const variaveisDe = (t) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
const numeros = (s) => new Set([...s.matchAll(/R\$ ?[\d.,]*\d|\d{1,2}\/\d{1,2}|\d+x|\d+%|\d+ dias/g)].map((m) => m[0]));

const { data: atuais, error } = await sb.from("crm_templates").select("id,owner_id,titulo,canal,categoria,ordem,conteudo").order("categoria").order("ordem");
if (error) throw error;

if (process.argv.includes("--voltar")) {
  const antes = JSON.parse(fs.readFileSync(ANTES, "utf8"));
  for (const a of antes) {
    const agora = atuais.find((x) => x.id === a.id);
    if (agora && (agora.conteudo !== a.conteudo || agora.titulo !== a.titulo)) {
      const r = await sb.from("crm_templates").update({ conteudo: a.conteudo, titulo: a.titulo }).eq("id", a.id);
      if (r.error) throw r.error;
      console.log("voltou:", a.titulo);
    }
  }
  for (const n of NOVOS) {
    const r = await sb.from("crm_templates").delete().eq("titulo", n.titulo).select("id");
    if (r.error) throw r.error;
    if (r.data.length) console.log("saiu:", n.titulo);
  }
  process.exit(0);
}

let problemas = 0;
const confere = (rotulo, texto, antigo) => {
  const fora = variaveisDe(texto).filter((v) => !VARIAVEIS.has(v) || (!DO_CADASTRO.has(v) && !variaveisDe(antigo ?? "").includes(v)));
  if (fora.length) { console.log(`✗ "${rotulo}": variável que o CRM pode não preencher: ${fora.join(", ")}`); problemas++; }
  if (texto.includes("—")) { console.log(`✗ "${rotulo}": travessão`); problemas++; }
  if (/gratuit/i.test(texto)) { console.log(`✗ "${rotulo}": "gratuito" (é "por minha conta")`); problemas++; }
};

const mudancas = [];
for (const [titulo, m] of Object.entries(MUDAM)) {
  const linhas = atuais.filter((t) => t.titulo === titulo);
  if (linhas.length !== 1) {
    if (m.titulo && atuais.some((t) => t.titulo === m.titulo && t.conteudo === m.conteudo)) continue; // já gravado
    console.log(`✗ "${titulo}": ${linhas.length} linhas com esse título`); problemas++; continue;
  }
  const t = linhas[0];
  /* {link} na volta 1 vale: o texto antigo já tinha */
  confere(titulo, m.conteudo, t.conteudo);
  const sumiram = [...numeros(t.conteudo)].filter((n) => !numeros(m.conteudo).has(n));
  const entraram = [...numeros(m.conteudo)].filter((n) => !numeros(t.conteudo).has(n));
  if (sumiram.length || entraram.length) console.log(`! "${titulo}": número que saiu [${sumiram.join(", ")}], que entrou [${entraram.join(", ")}]`);
  /* a condição da casa não pode sair: R$ 199, 800, 999, 40 */
  if (sumiram.length) { console.log(`✗ "${titulo}": um valor da condição sumiu`); problemas++; }
  mudancas.push({ ...t, novoTitulo: m.titulo ?? t.titulo, novo: m.conteudo });
}
const dono = atuais[0]?.owner_id;
const inserir = [];
for (const n of NOVOS) {
  if (atuais.some((t) => t.titulo === n.titulo)) { console.log(`= "${n.titulo}" já existe, fica como está`); continue; }
  if (atuais.some((t) => t.categoria === "previa" && t.ordem === n.ordem)) { console.log(`✗ "${n.titulo}": a ordem ${n.ordem} da prévia já está ocupada`); problemas++; }
  confere(n.titulo, n.conteudo, "");
  inserir.push(n);
}
if (problemas) { console.log(`\n${problemas} problema(s). Nada gravado.`); process.exit(1); }

for (const m of mudancas) {
  console.log(`\n=== [${m.categoria} ${m.ordem}] ${m.titulo}${m.novoTitulo !== m.titulo ? `  →  ${m.novoTitulo}` : ""}`);
  console.log("ANTES:\n" + m.conteudo + "\n\nDEPOIS:\n" + m.novo);
}
for (const n of inserir) console.log(`\n=== NOVO [previa ${n.ordem}] ${n.titulo}\n${n.conteudo}`);
console.log(`\n${mudancas.length} mudam, ${inserir.length} entram.`);

if (!process.argv.includes("--gravar")) { console.log("Nada gravado: rode com --gravar."); process.exit(0); }

if (!fs.existsSync(ANTES)) fs.writeFileSync(ANTES, JSON.stringify(atuais, null, 1));
for (const m of mudancas) {
  const r = await sb.from("crm_templates").update({ conteudo: m.novo, titulo: m.novoTitulo }).eq("id", m.id).select("id");
  if (r.error || r.data.length !== 1) throw new Error(`não gravou: ${m.titulo}`);
}
for (const n of inserir) {
  const r = await sb.from("crm_templates").insert({ owner_id: dono, titulo: n.titulo, canal: "whatsapp", categoria: "previa", conteudo: n.conteudo, ordem: n.ordem }).select("id");
  if (r.error || r.data.length !== 1) throw new Error(`não inseriu: ${n.titulo} ${r.error?.message ?? ""}`);
}

/* a conferência: ler de volta */
const { data: depois } = await sb.from("crm_templates").select("id,titulo,categoria,ordem,conteudo");
const okMuda = mudancas.filter((m) => { const d = depois.find((x) => x.id === m.id); return d?.conteudo === m.novo && d?.titulo === m.novoTitulo; }).length;
const okNovo = inserir.filter((n) => depois.some((x) => x.titulo === n.titulo && x.conteudo === n.conteudo)).length;
const intactos = atuais.filter((a) => !mudancas.some((m) => m.id === a.id)).every((a) => {
  const d = depois.find((x) => x.id === a.id);
  return d && d.conteudo === a.conteudo && d.titulo === a.titulo && d.ordem === a.ordem && d.categoria === a.categoria;
});
console.log(`\nGravado: ${okMuda} de ${mudancas.length} mudanças e ${okNovo} de ${inserir.length} novos conferem. Os outros ${intactos ? "estão intactos" : "MUDARAM, conferir"}. Total: ${depois.length}.`);
