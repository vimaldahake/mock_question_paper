// ExamGOAL automation (CHSL 2023-2024): air.html ko headless Chrome me chalata hai (jaise haath se chalate ho)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), E = process.env;
const T0 = Date.now(), BUDGET = (parseFloat(E.TIME_BUDGET_MIN) || 290) * 60000;
const dry = /^(1|true|yes)$/i.test(E.DRY_RUN || ""), only = (E.ONLY || "").split(/[\s,]+/).filter(Boolean), max = parseInt(E.MAX_PDFS || "0", 10);
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const output = (k, v) => { if (E.GITHUB_OUTPUT) fs.appendFileSync(E.GITHUB_OUTPUT, `${k}=${v}\n`); };
if (!E.GH_TOKEN || !/^[\w.-]+\/[\w.-]+$/.test(E.GH_REPO || "")) { console.error("GH_TOKEN / GH_REPO nahi mila"); process.exit(1); }
const common = { aiBase: E.AI_BASE, aiKeys: E.AI_KEYS, aiModels: E.AI_MODELS, aiPar: E.AI_PAR, ghToken: E.GH_TOKEN, ghRepo: E.GH_REPO, ghBranch: E.GH_BRANCH };

/* pdfUrl se PDF lao (ya file se) */
async function getPdf(t) {
  if (!t.pdfUrl) return fs.readFileSync(path.join(HERE, t.file));
  let last = "";
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(t.pdfUrl);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.subarray(0, 5).toString() !== "%PDF-") throw new Error("ye PDF file nahi hai");
      return buf;
    } catch (e) { last = e.message; await new Promise((ok) => setTimeout(ok, 5000 * (i + 1))); }
  }
  throw new Error("PDF download nahi hui: " + last);
}

/* Hindi -> English. Node se bulate hain taaki browser ki CORS rok na lage */
async function translate(q, url) {
  const res = await fetch(E.TR_URL || url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" }, body: new URLSearchParams({ q }), signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error("translate HTTP " + res.status);
  return await res.json();
}
/* answers.json (marzi se): jinka jawab key me nahi ("Scan"), yahan likha ho to AI ki jagah ye lagega — {"2024-07-11-S2": {"9": "C", "74": "B"}} */
function answersFor(id) {
  const f = path.join(HERE, "answers.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""))[id] || {} : {};
}

const browser = await chromium.launch();
async function openPage(cat) {
  const ctx = await browser.newContext(), page = await ctx.newPage();
  page.on("console", (m) => { if (m.text().startsWith("AIR ")) log("  " + m.text().slice(4)); });
  page.on("pageerror", (e) => log("  page error:", e.message.slice(0, 200)));
  await page.exposeFunction("trHook", translate);
  if (E.GH_API) await page.addInitScript((u) => { window.GH_API = u; }, E.GH_API);
  await page.goto(pathToFileURL(path.join(HERE, "air.html")).href);
  const values = { ...common, catName: cat.categoryName, catImage: cat.categoryImage || cat.defaultImage, jsonDir: cat.folder, imgDir: cat.imageFolder };
  await page.evaluate((v) => {
    for (const [k, x] of Object.entries(v)) if (x) document.getElementById(k).value = x;
    document.getElementById("newIndex").checked = true;          // folder me index.json na ho tabhi naya banta hai
  }, values);
  return { ctx, page };
}

/* pdf_list.json: [{categoryName, categoryImage, folder, imageFolder, pdfs:[{name, pdfUrl}]}]  */
const slug = (s) => s.replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
/* id (cache aur "only" ke liye) naam se */
const idOf = (name) => { const m = /^SSC CHSL (\d\d)\/(\d\d)\/(\d{4}) Shift -(\d)/.exec(name); return m ? `${m[3]}-${m[2]}-${m[1]}-S${m[4]}` : slug(name); };
function readList() {
  let list = JSON.parse(fs.readFileSync(path.join(HERE, "pdf_list.json"), "utf8").replace(/^\uFEFF/, ""));
  if (list.length && !list[0].pdfs) list = [{ categoryName: "SSC CHSL 2024", pdfs: list }];
  return list.map((c, i) => {
    const name = String(c.categoryName || "").trim(), exam = (/(?:^|\s)(CHSL|CGL|CPO|MTS|GD|JE)(?=\s|$)/i.exec(name) || [])[1];
    if (!name) throw new Error(`pdf_list.json: ${i + 1} number category me categoryName nahi hai`);
    const folder = c.folder || (exam && "mock/" + exam.toLowerCase()), imageFolder = c.imageFolder || (exam && exam.toUpperCase());
    if (!folder || !imageFolder) throw new Error(`pdf_list.json: "${name}" me folder aur imageFolder likho`);
    const defaultImage = name === "SSC CHSL 2025" ? "https://vimaldahake.github.io/demohscproject1/hsclogo/twentyfive.png" : "";
    for (const t of c.pdfs || []) if (!t.name || !(t.pdfUrl || t.file)) throw new Error(`pdf_list.json: "${name}" ke kisi paper me name ya pdfUrl nahi hai`);
    return { ...c, categoryName: name, folder, imageFolder, defaultImage, pdfs: (c.pdfs || []).map((t) => ({ ...t, id: idOf(t.name) })) };
  });
}

const cats = readList();
let ok = 0, bad = 0, used = 0, halt = false;
for (const cat of cats) {
  if (halt || (max && used >= max)) break;
  const want = cat.pdfs.filter((t) => !only.length || only.includes(t.id) || only.includes(slug(cat.categoryName)));
  if (only.length && !want.length) continue;
  let { ctx, page } = await openPage(cat), done;
  try {
    done = new Set(await page.evaluate(() => window.AIR.done()));
    if (cat.categoryImage && !dry && await page.evaluate((u) => window.AIR.image(u), cat.categoryImage)) log("category image update:", cat.categoryName);
  } catch (e) { bad++; log(`❌ ${cat.categoryName}: ${e.message}`); await ctx.close(); continue; }
  const pending = want.filter((t) => !done.has(t.name));
  log(`== ${cat.categoryName} (${cat.folder}): total ${cat.pdfs.length}, baaki ${pending.length}`);
  let i = 0;
  for (const t of pending) {
    if (max && used >= max) break;
    if (Date.now() - T0 > BUDGET) { log("⏱ time poora — agla run turant"); if (!dry) output("next", "continue"); halt = true; break; }
    log("▶", t.id, t.name); used++;
    if (i++) { await ctx.close(); ({ ctx, page } = await openPage(cat)); }          // har paper naye page me (memory saaf)
    let r;
    try {
      const pdf = (await getPdf(t)).toString("base64");
      r = await page.evaluate((a) => window.AIR.paper(a), { pdf, name: t.name, id: t.id, dry, deadline: T0 + BUDGET, answers: answersFor(t.id) });
    } catch (e) { r = { ok: false, error: e.message }; }
    if (r.ok) {
      ok++; const out = path.join(HERE, "out"); fs.mkdirSync(out, { recursive: true });
      fs.writeFileSync(path.join(out, t.id + ".json"), r.json); fs.writeFileSync(path.join(out, t.id + "_report.txt"), r.report);
    } else if (r.stop === "keys") {
      log("⏸", r.error);
      /* AI kuch der ke liye atka (limit / model band) — chhoti neend ke baad naya run, par sirf tab jab is run me kuch paper ho chuke (warna loop ban jata) */
      if (ok > 0 && !dry && Date.now() - T0 < BUDGET - 600000) { log("10 min ruk kar agla run chalega"); await new Promise((f) => setTimeout(f, 600000)); output("next", "continue"); }
      else log("kal 7 baje (ya workflow haath se) wahin se chalega");
      halt = true; break;
    }
    else if (r.stop === "time") { log("⏱ time poora — agla run turant"); if (!dry) output("next", "continue"); halt = true; break; }
    else { bad++; log("  ❌", r.error); }
  }
  await ctx.close();
}
log(`ho gaya: ${ok} safal, ${bad} fail`);
await browser.close();
if (bad && !ok) process.exit(1);
