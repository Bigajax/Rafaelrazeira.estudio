/* As regras da tela /crm/prospeccao (lib/crm/prospeccao.ts), sem banco.
   Rodar: node scripts/teste-prospeccao.cjs */
const fs = require("node:fs"), path = require("node:path"), assert = require("node:assert/strict"), ts = require("typescript");
function carregar(arquivo) {
  const cache = new Map();
  function ler(nome, pai = path.join(process.cwd(), "entrada.js")) {
    if (!nome.startsWith("@/") && !nome.startsWith(".")) return require(nome);
    const base = nome.startsWith("@/") ? path.resolve(nome.slice(2)) : path.resolve(path.dirname(pai), nome);
    const alvo = [base, base + ".ts", base + ".tsx"].find((p) => fs.existsSync(p));
    if (!alvo) throw Error("Módulo ausente: " + nome);
    if (cache.has(alvo)) return cache.get(alvo).exports;
    const modulo = { exports: {} }; cache.set(alvo, modulo);
    new Function("require", "module", "exports", ts.transpileModule(fs.readFileSync(alvo, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText)((n) => ler(n, alvo), modulo, modulo.exports);
    return modulo.exports;
  }
  return ler("@/" + arquivo);
}
const { prospeccaoDaVez, segmentoDe, canaisDe, telefoneLegivel, notaDoMaps, estudoDe, quandoChamei } = carregar("lib/crm/prospeccao.ts");
const hoje = "2026-12-14";
let n = 0;
const lead = (extra = {}) => ({ id: `id-${String(++n).padStart(3, "0")}`, nome: `Loja ${n}`, origem: "prospeccao", estagio: "lista", nicho: "streetwear", cidade: "Maringá", whatsapp: "44999990000", instagram: "loja", toques: 0, toques_entrada: 0, saidas_seguidas: 0, created_at: "2026-11-11T12:00:00Z", ultimo_toque_em: null, proxima_acao_em: null, dossie: null, notas: null, ...extra });
const testes = [], testar = (nome, executar) => testes.push({ nome, executar });

testar("Nomes repetidos do mesmo nicho caem num segmento só", () => {
  assert.equal(segmentoDe({ nicho: "Estúdio de tatuagem " }).id, "tatuagem");
  assert.equal(segmentoDe({ nicho: "tatuagem" }).id, "tatuagem");
  assert.equal(segmentoDe({ nicho: "streetwear eua" }).id, "streetwear");
  assert.equal(segmentoDe({ nicho: "moda e vestuário" }).id, "roupas femininas");
  assert.equal(segmentoDe({ nicho: "surfwear" }).id, "streetwear");
  assert.deepEqual(segmentoDe({ nicho: "Camisas de futebol" }), { id: "artigos esportivos", nome: "Esporte e futebol", bloco: "lojas" });
});
testar("Loja e outro negócio ficam em blocos diferentes; nicho novo vai para Outros com o próprio nome", () => {
  assert.equal(segmentoDe({ nicho: "semijoias" }).bloco, "lojas");
  assert.equal(segmentoDe({ nicho: "clínica odontológica" }).bloco, "outros");
  assert.deepEqual(segmentoDe({ nicho: "floricultura" }), { id: "floricultura", nome: "Floricultura", bloco: "outros" });
  assert.equal(segmentoDe({ nicho: null }).nome, "Sem segmento");
});
testar("Quem não tem WhatsApp nem Instagram não entra na vez nem na conta do segmento", () => {
  const com = lead(), semNada = lead({ whatsapp: null, instagram: null }), soArroba = lead({ whatsapp: null });
  const r = prospeccaoDaVez([com, semNada, soArroba], hoje);
  assert.deepEqual(r.fila.map((l) => l.id), [com.id, soArroba.id]);
  assert.deepEqual(r.semCanal.map((l) => l.id), [semNada.id]);
  assert.equal(r.contataveis, 2);
  assert.equal(r.segmentos.find((s) => s.id === "streetwear").quantos, 2);
});
testar("Telefone curto demais não conta como canal", () => {
  const r = prospeccaoDaVez([lead({ whatsapp: "9999", instagram: "" })], hoje);
  assert.equal(r.contataveis, 0);
  assert.equal(r.semCanal.length, 1);
});
testar("O quente abre a fila, o frio fecha, e o WhatsApp desempata", () => {
  const frio = lead({ dossie: { status: "ok", veredito: "frio" } });
  const semEstudoSoArroba = lead({ whatsapp: null });
  const semEstudo = lead();
  const morno = lead({ dossie: { status: "ok", veredito: "morno" } });
  const quente = lead({ dossie: { status: "ok", veredito: "quente" } });
  const r = prospeccaoDaVez([frio, semEstudoSoArroba, semEstudo, morno, quente], hoje);
  assert.deepEqual(r.fila.map((l) => l.id), [quente.id, morno.id, semEstudo.id, semEstudoSoArroba.id, frio.id]);
  assert.equal(estudoDe(semEstudo), "sem estudo");
});
testar("Streetwear abre por padrão; o segmento escolhido vale se existir", () => {
  const dados = [lead(), lead({ nicho: "pet shop" }), lead({ nicho: "pet shop" })];
  assert.equal(prospeccaoDaVez(dados, hoje).segmento, "streetwear");
  assert.equal(prospeccaoDaVez(dados, hoje, "pet shop").segmento, "pet shop");
  assert.equal(prospeccaoDaVez(dados, hoje, "nicho que sumiu").segmento, "streetwear");
  assert.equal(prospeccaoDaVez([lead({ nicho: "pet shop" })], hoje).segmento, "pet shop");
  assert.equal(prospeccaoDaVez([], hoje).segmento, null);
});
testar("Quem já recebeu mensagem, está adiado, na geladeira ou veio de anúncio fica de fora", () => {
  const dados = [
    lead({ toques: 1, estagio: "contatado", saidas_seguidas: 1 }),
    lead({ proxima_acao_em: "2026-12-20" }),
    lead({ estagio: "geladeira" }),
    lead({ estagio: "perdido" }),
    lead({ origem: "trafego_pago" }),
  ];
  const r = prospeccaoDaVez(dados, hoje);
  assert.equal(r.contataveis, 0);
  assert.equal(r.fila.length, 0);
});
testar("O contador do dia conta a primeira saída de hoje, e só ela", () => {
  const enviadosHoje = Array.from({ length: 3 }, () => lead({ toques: 1, estagio: "contatado", saidas_seguidas: 1, ultimo_toque_em: "2026-12-14T15:00:00Z" }));
  const deOntem = lead({ toques: 1, estagio: "contatado", saidas_seguidas: 1, ultimo_toque_em: "2026-12-13T15:00:00Z" });
  const segundaMensagem = lead({ toques: 2, estagio: "follow_up", saidas_seguidas: 2, ultimo_toque_em: "2026-12-14T15:00:00Z" });
  const r = prospeccaoDaVez([...enviadosHoje, deOntem, segundaMensagem, lead()], hoje);
  assert.equal(r.feitosHoje, 3);
  const cheio = prospeccaoDaVez(Array.from({ length: 12 }, () => lead({ toques: 1, estagio: "contatado", ultimo_toque_em: "2026-12-14T15:00:00Z" })), hoje);
  /* sem teto desde 22/12/2026: passou de 10, conta certo e nada trava */
  assert.ok(cheio.feitosHoje > 10);
  assert.equal("restam" in cheio, false);
});
testar("A linha do canal, o telefone e a nota do Maps saem legíveis", () => {
  assert.equal(canaisDe({ whatsapp: "42998608088", instagram: "@audaz" }), "WhatsApp e Instagram");
  assert.equal(canaisDe({ whatsapp: null, instagram: "audaz" }), "Instagram");
  assert.equal(canaisDe({ whatsapp: null, instagram: null }), "");
  assert.equal(telefoneLegivel("42998608088"), "(42) 99860-8088");
  assert.equal(telefoneLegivel("5542998608088"), "(42) 99860-8088");
  assert.equal(telefoneLegivel("4432221111"), "(44) 3222-1111");
  assert.equal(telefoneLegivel(null), null);
  assert.equal(notaDoMaps("Do Google Maps · nota 4.6 (23 avaliações) · Av. São João"), "nota 4,6 no Maps, 23 avaliações");
  assert.equal(notaDoMaps("Do Google Maps · nota 5 (1 avaliações)"), "nota 5 no Maps, 1 avaliação");
  assert.equal(notaDoMaps("sem nada"), null);
});
testar("Já chamei: quem recebeu a primeira mensagem e ficou em silêncio, com a hora de voltar separada do prazo", () => {
  const hojeEnviado = lead({ estagio: "contatado", toques: 1, saidas_seguidas: 1, ultimo_toque_em: "2026-12-14T12:00:00Z", proxima_acao_em: "2026-12-17" });
  const vencido = lead({ estagio: "contatado", toques: 1, saidas_seguidas: 1, ultimo_toque_em: "2026-11-11T12:00:00Z", proxima_acao_em: "2026-11-14" });
  const maisVelho = lead({ estagio: "follow_up", toques: 2, saidas_seguidas: 2, ultimo_toque_em: "2026-11-05T12:00:00Z", proxima_acao_em: "2026-11-08" });
  const semData = lead({ estagio: "contatado", toques: 1, saidas_seguidas: 1, ultimo_toque_em: "2026-12-13T12:00:00Z", proxima_acao_em: null });
  const respondeu = lead({ estagio: "contatado", toques: 2, toques_entrada: 1, saidas_seguidas: 0, ultimo_toque_em: "2026-12-14T13:00:00Z" });
  const emConversa = lead({ estagio: "conversa", toques: 3, toques_entrada: 1, saidas_seguidas: 1 });
  const deAnuncio = lead({ origem: "trafego_pago", estagio: "contatado", toques: 1, saidas_seguidas: 1 });
  const nunca = lead();
  const r = prospeccaoDaVez([hojeEnviado, vencido, maisVelho, semData, respondeu, emConversa, deAnuncio, nunca], hoje);
  assert.deepEqual(r.paraVoltar.map((l) => l.id), [semData.id, maisVelho.id, vencido.id]);
  assert.deepEqual(r.noPrazo.map((l) => l.id), [hojeEnviado.id]);
  assert.deepEqual(r.fila.map((l) => l.id), [nunca.id]);
  assert.equal(quandoChamei(hojeEnviado, hoje), "hoje");
  assert.equal(quandoChamei(semData, hoje), "ontem");
  assert.equal(quandoChamei(vencido, hoje), "há 33 dias");
});
testar("Quem anuncia abre a tela, do que tem mais sinais ao que tem menos, e segue contado no segmento dele", () => {
  const mapa = (anuncios, sinais) => ({ status: "ok", mapa: { conferido_em: hoje, anuncios, para_conversa: 0, desde: null, biblioteca: "", sinais } });
  const fraco = lead({ dossie: mapa(9, ["a"]) }), forte = lead({ nicho: "moda masculina", dossie: mapa(1, ["a", "b", "c"]) });
  const naoAchei = lead({ dossie: mapa(0, ["a"]) }), semCanal = lead({ whatsapp: null, instagram: null, dossie: mapa(3, ["a"]) }), comum = lead();
  const r = prospeccaoDaVez([fraco, forte, naoAchei, semCanal, comum], hoje);
  assert.equal(r.segmento, "anunciam agora");
  assert.deepEqual(r.fila.map((l) => l.id), [forte.id, fraco.id]);
  assert.equal(r.segmentos[0].quantos, 2);
  assert.equal(r.segmentos.find((s) => s.id === "streetwear").quantos, 3);
  assert.equal(r.contataveis, 4);
  assert.equal(prospeccaoDaVez([fraco, comum], hoje, "streetwear").segmento, "streetwear");
  assert.equal(prospeccaoDaVez([comum], hoje).segmento, "streetwear");
});
const { degrauDoSilencio } = carregar("lib/crm/regras.ts");
testar("Atacado e distribuidora recebem a abertura de atacado; loja de celular e as outras seguem como antes", () => {
  const frio = { toques: 0, toques_entrada: 0, saidas_seguidas: 0, origem: "prospeccao", notas: null, tipo_projeto: "vitrine" };
  assert.equal(degrauDoSilencio({ ...frio, nicho: "atacado e distribuidoras" }).titulo, "Atacado:");
  assert.equal(degrauDoSilencio({ ...frio, nicho: "Distribuidora de acessórios para celular" }).titulo, "Atacado:");
  assert.equal(degrauDoSilencio({ ...frio, nicho: "loja de celulares" }).titulo, "Loja de celular:");
  assert.equal(degrauDoSilencio({ ...frio, nicho: "streetwear" }).titulo, "Loja online: o que eu faço");
  assert.equal(degrauDoSilencio({ ...frio, nicho: "atacado e distribuidoras", toques: 1, saidas_seguidas: 1 }).categoria, "follow_up");
});

let falhas = 0;
for (const t of testes) {
  try { t.executar(); console.log("ok   " + t.nome); }
  catch (e) { falhas++; console.log("FALHOU " + t.nome + "\n     " + String(e.message).split("\n")[0]); }
}
console.log(`\n${testes.length - falhas} de ${testes.length} passaram`);
process.exit(falhas ? 1 : 0);
