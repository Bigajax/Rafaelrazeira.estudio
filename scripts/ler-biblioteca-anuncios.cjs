/* ============================================================
   LER A BIBLIOTECA DE ANÚNCIOS (22/12/2026)

   Lê a Biblioteca de Anúncios da Meta (pública, Brasil, só ativos) para uma
   lista de buscas e guarda o que cada anunciante tem no ar. SEM LOGIN, num
   Chrome à parte: a conta do Rafael é a que roda os anúncios do estúdio e não
   pode ser a que faz leitura em lote. Se a Meta pedir verificação ou login, o
   script PARA; nunca contornar.

   Só lê. Não toca no CRM.
   USO: node scripts/ler-biblioteca-anuncios.cjs entrada.json saida.json [rolagens]
        entrada: [{ "chave": "id ou termo", "busca": "texto" }]
   Retoma de onde parou: o que já está na saída não é lido de novo.
   Falha nunca vira "não anuncia": fica com `erro` e é relida na próxima.
   ============================================================ */
const fs = require("fs");
const puppeteer = require("puppeteer-core");
const [entrada, saida, rolagens = "0"] = process.argv.slice(2);
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/* acha todo objeto que tenha ad_archive_id, onde quer que ele more no JSON */
function anuncios(no, achados) {
  if (!no || typeof no !== "object") return achados;
  if (no.ad_archive_id && no.snapshot) {
    const s = no.snapshot;
    achados.set(no.ad_archive_id, {
      id: no.ad_archive_id,
      pagina_id: no.page_id,
      pagina: s.page_name,
      perfil: s.page_profile_uri,
      categoria: s.page_categories,
      curtidas: s.page_like_count,
      cta: s.cta_type,
      links: [...new Set([s.link_url, s.caption, ...(s.cards ?? []).map((c) => c.link_url)].filter(Boolean))],
      texto: (s.body?.text ?? s.cards?.[0]?.body ?? "").slice(0, 400),
      inicio: no.start_date ? new Date(no.start_date * 1000).toISOString().slice(0, 10) : null,
      copias: no.collation_count ?? 1,
    });
    return achados;
  }
  for (const v of Object.values(no)) anuncios(v, achados);
  return achados;
}
const total = (texto) => {
  const m = /"search_results_connection":\{"count":(\d+)/.exec(texto);
  return m ? Number(m[1]) : null;
};

(async () => {
  const lista = JSON.parse(fs.readFileSync(entrada, "utf8"));
  const feito = fs.existsSync(saida) ? JSON.parse(fs.readFileSync(saida, "utf8")) : {};
  const nav = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  /* Três abas, com pausa em cada uma: a base inteira sai em poucos minutos sem
     martelar o site. Espera pelo JSON da página, nunca por waitForFunction: na
     aba de trás ele não anda e tudo vira "tempo esgotado" (22/12/2026). */
  const fila = lista.filter(({ chave }) => !feito[chave] || feito[chave].erro);
  let parar = null;
  let falhasSeguidas = 0;
  let n = 0;
  async function aba() {
    const p = await nav.newPage();
    await p.setRequestInterception(true);
    p.on("request", (r) => (["image", "media", "font"].includes(r.resourceType()) ? r.abort() : r.continue()));
    let doRolar = new Map();
    p.on("response", async (r) => {
      if (!r.url().includes("/api/graphql")) return;
      const destino = doRolar;
      try {
        for (const l of (await r.text()).split("\n")) if (l.includes("ad_archive_id")) anuncios(JSON.parse(l), destino);
      } catch { /* resposta que não é JSON */ }
    });
    while (fila.length && !parar) {
      const { chave, busca } = fila.shift();
      doRolar = new Map();
      try {
        await p.goto(`https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=BR&media_type=all&search_type=keyword_unordered&q=${encodeURIComponent(busca)}`, { waitUntil: "domcontentloaded", timeout: 30000 });
        let scripts = [];
        for (let t = 0; t < 24 && !scripts.length; t++) {
          await dormir(500);
          scripts = await p.$$eval('script[type="application/json"]', (ss) => ss.map((s) => s.textContent).filter((x) => x.includes('"search_results_connection"')));
        }
        if (!scripts.length) throw new Error("página sem a lista de anúncios");
        if (scripts.some((x) => x.includes('"xfb_ad_library_is_captcha_required":true'))) { parar = "A Meta pediu verificação. Parei."; break; }
        const achados = new Map();
        for (const x of scripts) anuncios(JSON.parse(x), achados);
        for (let k = 0; k < Number(rolagens); k++) { await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await dormir(3000); }
        for (const [k, v] of doRolar) achados.set(k, v);
        feito[chave] = { busca, total: total(scripts.join("")), anuncios: [...achados.values()] };
        falhasSeguidas = 0;
      } catch (e) {
        feito[chave] = { busca, erro: String(e.message).slice(0, 160) };
        if (++falhasSeguidas >= 6) parar = "Seis falhas seguidas. Parei.";
      }
      fs.writeFileSync(saida, JSON.stringify(feito));
      console.log(`${++n} ${busca}: ${feito[chave].erro ?? `${feito[chave].total} total, ${feito[chave].anuncios.length} lidos`}`);
      await dormir(1500 + Math.random() * 1500);
    }
  }
  await Promise.all([aba(), aba(), aba()]);
  if (parar) console.log(parar);
  await nav.close();
})();
