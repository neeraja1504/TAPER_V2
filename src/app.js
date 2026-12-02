/* TAPER app: wires the UI to the parser, pipeline, compiler, viewer and storage. */
import { parseProject, findMainTex, decodeText, plainText, stripComments } from "./latex.js";
import { assembleTex, buildProjectFiles, buildTermIndex, termsInEnglish, englishOnlyTex, xetexCompat } from "./assemble.js";
import { LANGS, langLabel } from "./langs.js";
import { LEVELS, TERM_MODES, levelKey, levelName, clampLevel, defaultPlan, normalizePlan, currentWeek, planLevel } from "./levels.js";
import { PROVIDERS, callLLM, listModels } from "./providers.js";
import { runPipeline, newTranslation, estimate } from "./pipeline.js";
import * as P from "./prompts.js";
import { compileProject, fetchFonts, detectLocal, helperBase, summarizeLog, COMPILE_DEFAULTS } from "./compile.js";
import { readSource, arxivId } from "./archive.js";
import { pagePrompt, cleanPage, balanced, plainPage, takeFigures, assembleLatex, pageSetup } from "./pdfsource.js";
import { db, local, sha256, deletePaper, deleteTranslation, storageEstimate } from "./store.js";
import { PdfView, pdfFirstPageText, openPdf } from "./viewer.js";
import { TOPICS, TAB_TOPIC, topicsFor } from "./help.js";
import { SAMPLE, sampleTranslation, samplePdfUrl } from "./sample.js";

const $ = id => document.getElementById(id);
function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "html") el.innerHTML = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}
const fmtN = n => n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
const slug = s => (s || "paper").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "paper";
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const today = () => new Date().toISOString().slice(0, 10);

function toast(msg, ms = 2600) {
  const t = $("toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, ms);
}
function saveFile(filename, data, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime || "application/octet-stream" });
  const a = h("a", { href: URL.createObjectURL(blob), download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function likert(el, name, low, high) {
  el.replaceChildren();
  for (let i = 1; i <= 5; i++) el.append(h("label", {}, h("input", { type: "radio", name, value: i }), h("span", {}, i === 1 ? `1 · ${low}` : i === 5 ? `5 · ${high}` : String(i))));
}
const picked = name => { const r = document.querySelector(`input[name="${name}"]:checked`); return r ? r.value : null; };

/* ======================= settings, keys, profiles ======================= */
const DEFAULT_SETTINGS = {
  translator: { provider: "anthropic", model: "claude-opus-5-5" },
  verifier: { provider: "anthropic", model: "claude-opus-5-5" },
  effort: "medium", maxRetries: 2, batchChars: 4500, concurrency: 2, customBase: "",
  rememberKeys: false, verify: true, colorTerms: true, keepPaperFont: true, ...COMPILE_DEFAULTS
};
let settings = { ...DEFAULT_SETTINGS, ...local.get("settings", {}) };
const saveSettings = () => local.set("settings", settings);
const sessionKeys = { get() { try { return JSON.parse(sessionStorage.getItem("taper2:keys") || "{}"); } catch { return {}; } }, set(v) { try { sessionStorage.setItem("taper2:keys", JSON.stringify(v)); } catch { /* blocked */ } } };
let keys = settings.rememberKeys ? local.get("keys", {}) : sessionKeys.get();
function saveKeys() {
  if (settings.rememberKeys) { local.set("keys", keys); sessionKeys.set({}); }
  else { sessionKeys.set(keys); local.del("keys"); }
}
const cfgFor = role => ({ ...settings[role], apiKey: keys[settings[role].provider] || "", baseUrl: settings.customBase || PROVIDERS.custom.baseUrl, effort: settings.effort });
function configProblem(needVerifier = true) {
  for (const role of needVerifier ? ["translator", "verifier"] : ["translator"]) {
    const c = cfgFor(role);
    if (!c.model) return `Choose a ${role} model in Settings.`;
    if (c.provider !== "custom" && !c.apiKey) return `Add your ${PROVIDERS[c.provider].label} API key in Settings (used by the ${role}).`;
  }
  return null;
}

function newProfile(name = "Reader 1") {
  return { id: "u" + Date.now().toString(36), name, lang: "vi", field: "", englishLevel: 3, startDate: today(), weeks: 12, papersPerWeek: 1, notes: "", level: null, started: false, plan: defaultPlan(12), planSource: "default", checkins: [] };
}
let profiles = local.get("profiles", []);
if (!profiles.length) { profiles = [newProfile()]; local.set("profiles", profiles); }
let activeId = local.get("activeProfile", profiles[0].id);
const profile = () => profiles.find(p => p.id === activeId) || profiles[0];
const saveProfiles = () => { local.set("profiles", profiles); local.set("activeProfile", activeId); };

/* ======================= study log ======================= */
let log = local.get("log", []);
const COLS = ["time", "profile", "week", "type", "paper", "lang", "level", "nativePct", "view", "detail"];
function logEvent(type, detail = {}, extra = {}) {
  const p = profile();
  log.push({ time: new Date().toISOString(), profile: p.name, week: currentWeek(p), type,
    paper: extra.paper ?? (rd.paperId ? rd.paperId.slice(0, 10) : ""), lang: extra.lang ?? rd.lang ?? "",
    level: extra.level ?? (rd.level ? levelKey(rd.level) : ""), nativePct: extra.nativePct ?? rd.nativePct ?? "", view: extra.view ?? rd.view ?? "", detail });
  local.set("log", log);
  $("logCount").textContent = log.length;
  if (state.tab === "data") renderData();
}

/* ======================= tabs, help ======================= */
const state = { tab: "reader", running: null, opening: false, followLang: false };
const TABS = ["reader", "plan", "settings", "data", "help"];
function showTab(tab, { push = true } = {}) {
  if (!TABS.includes(tab)) tab = "reader";
  if (state.tab === "reader" && tab !== "reader") closeReading();
  state.tab = tab;
  document.body.dataset.tab = tab;
  closePopovers();
  document.querySelectorAll("nav.tabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab || (tab === "data" && b.dataset.tab === "settings")));
  TABS.forEach(t => { $("view-" + t).hidden = t !== tab; });
  if (push && location.hash !== "#" + tab) history.replaceState(null, "", "#" + tab);
  closePop();
  if (tab === "data") renderData();
  if (tab === "plan") { for (const id of ["pfStatus", "pfLevelStatus", "planStatus"]) $(id).replaceChildren(); renderPlanTab(); }
  if (tab === "settings") renderSettings();
  if (tab === "help") renderHelpPage();
  if (tab === "reader") enterReader();
}
document.querySelectorAll("nav.tabs button").forEach(b => b.onclick = () => showTab(b.dataset.tab));
document.addEventListener("click", e => {
  const g = e.target.closest("[data-goto]"); if (g) { e.preventDefault(); showTab(g.dataset.goto); }
  const hb = e.target.closest("[data-help]"); if (hb) openHelp(hb.dataset.help);
});
addEventListener("hashchange", () => { const t = location.hash.slice(1); if (TABS.includes(t)) { $("helpDrawer").hidden = true; showTab(t, { push: false }); } });

/* Help is shown in the reader's own language where a translation exists (the reader-facing topics), with one
   button to switch to English and back. */
const helpInEnglish = () => !!local.get("helpEnglish", false);
const helpTopics = () => helpInEnglish() ? Promise.resolve(TOPICS) : topicsFor(profile().lang);
function helpLangLabel() { return helpInEnglish() ? `Show help in ${LANGS[profile().lang].self}` : "Show help in English"; }
async function renderHelpPage() {
  const topics = await helpTopics();
  $("helpToc").replaceChildren(...topics.map(t => h("button", { "data-topic": t.id, lang: t.lang ? LANGS[t.lang].tag : "en", onclick: () => { document.getElementById("help-" + t.id).scrollIntoView({ behavior: "smooth" }); markToc(t.id); } }, t.title)));
  $("helpContent").replaceChildren(...topics.map(t => h("article", { id: "help-" + t.id, lang: t.lang ? LANGS[t.lang].tag : "en" }, h("h3", {}, t.title), h("div", { html: t.html }))));
  $("helpLang").textContent = $("helpLangDrawer").textContent = helpLangLabel();
}
async function toggleHelpLang() {
  local.set("helpEnglish", !helpInEnglish());
  logEvent("help-language", { english: helpInEnglish() });
  await renderHelpPage();
  if (!$("helpDrawer").hidden) openHelp($("helpDrawer").dataset.topic, false);
}
$("helpLang").onclick = $("helpLangDrawer").onclick = toggleHelpLang;
const markToc = id => document.querySelectorAll("#helpToc button").forEach(b => b.setAttribute("aria-current", b.dataset.topic === id));
async function openHelp(id, log_ = true) {
  const topics = await helpTopics();
  const t = topics.find(x => x.id === id) || topics[0];
  $("helpDrawerTitle").textContent = t.title;
  $("helpDrawerBody").innerHTML = t.html;
  $("helpDrawerBody").lang = t.lang ? LANGS[t.lang].tag : "en";
  $("helpLangDrawer").textContent = helpLangLabel();
  $("helpDrawer").hidden = false;
  $("helpDrawer").dataset.topic = t.id;
  $("helpClose").focus();
  if (log_) logEvent("help", { topic: t.id, lang: t.lang || "en" });
}
$("headerHelp").onclick = () => openHelp(TAB_TOPIC[state.tab] || "start");
$("helpClose").onclick = () => { $("helpDrawer").hidden = true; };
$("helpMore").onclick = () => { const id = $("helpDrawer").dataset.topic; $("helpDrawer").hidden = true; showTab("help"); setTimeout(() => { document.getElementById("help-" + id)?.scrollIntoView(); markToc(id); }, 50); };
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  const open = document.querySelector("details.popover[open]");
  if (open) { closePopovers(); open.querySelector("summary").focus(); return; }
  $("helpDrawer").hidden = true; closePop();
});

/* Popovers (<details class="popover">): kept inside the window, closed by Esc or a click elsewhere. */
function placePopover(d) {
  const body = d.querySelector(".pop-body"); if (!body) return;
  body.style.left = "0px"; body.style.maxHeight = "";
  const r = body.getBoundingClientRect(), pad = 8;
  let shift = 0;
  if (r.right > innerWidth - pad) shift = innerWidth - pad - r.right;
  if (r.left + shift < pad) shift = pad - r.left;
  body.style.left = shift + "px";
  body.style.maxHeight = Math.max(120, innerHeight - r.top - pad) + "px";
}
function closePopovers(except) { document.querySelectorAll("details.popover[open]").forEach(d => { if (d !== except) d.open = false; }); }
document.querySelectorAll("details.popover").forEach(d => d.addEventListener("toggle", () => { if (d.open) { closePopovers(d); placePopover(d); } }));
document.addEventListener("click", e => { closePopovers(e.target.closest("details.popover")); });
addEventListener("resize", () => document.querySelectorAll("details.popover[open]").forEach(placePopover));

/* ======================= header ======================= */
/* The level papers open at: the reader's own choice if they made one in My plan, else the plan's level for this week. */
const readingLevel = p => p.level ? clampLevel(p.level) : planLevel(p);
const shortLevel = l => l.share > 0 ? `${l.share}% English` : l.termMode === "english" ? "terms in English" : l.termMode === "gloss" ? "terms in both languages" : "fully translated";
function renderHeader() {
  const sel = $("profileSel"); sel.replaceChildren();
  profiles.forEach(p => sel.add(new Option(p.name, p.id)));
  sel.add(new Option("New reader…", "__new"));
  sel.value = profile().id;
  const p = profile(), w = currentWeek(p), l = readingLevel(p);
  $("weekBadge").textContent = p.level ? `My level: ${shortLevel(l)}` : `Week ${w} of ${p.weeks}: ${shortLevel(l)}`;
  $("weekBadge").title = `Reading level: ${levelName(l)} (${p.level ? "chosen by you" : `week ${w} of your plan`}). Click to change it in My plan.`;
}
$("profileSel").onchange = e => {
  if (e.target.value === "__new") { addProfile(); return; }
  activeId = e.target.value; saveProfiles(); renderHeader(); logEvent("profile", { switchedTo: profile().name });
  state.followLang = true;
  if (state.tab === "plan") showTab("plan");
  if (state.tab === "reader") enterReader();
};
function addProfile() {
  const name = prompt("Name or participant ID for the new reader:", `Reader ${profiles.length + 1}`);
  if (!name) { renderHeader(); return; }
  const p = newProfile(name.trim()); p.lang = profile().lang;
  profiles.push(p); activeId = p.id; saveProfiles(); renderHeader();
  state.followLang = true;
  showTab("plan");
}

/* ======================= zip handling ======================= */
async function readZip(data) {
  if (typeof JSZip === "undefined") throw new Error("The zip library did not load. Check your internet connection and reload.");
  const zip = await JSZip.loadAsync(data);
  const files = {};
  const entries = Object.values(zip.files).filter(f => !f.dir && !/(^|\/)(__MACOSX|\.DS_Store|\._)/.test(f.name));
  for (const f of entries) files[f.name] = await f.async("uint8array");
  const paths = Object.keys(files);
  if (paths.length) {
    const first = paths[0].split("/")[0] + "/";
    if (paths.every(p => p.startsWith(first) && p.includes("/"))) {
      const out = {}; for (const [p, v] of Object.entries(files)) out[p.slice(first.length)] = v; return out;
    }
  }
  return files;
}
async function zipFiles(files) {
  const z = new JSZip();
  for (const [p, v] of Object.entries(files)) z.file(p, v);
  return z.generateAsync({ type: "blob", compression: "DEFLATE" });
}

/* ======================= the bundled sample paper ======================= */
/* Adds the pre-translated sample paper to the stored papers (once per sample version). */
async function ensureSample(force = false) {
  const seedKey = `${SAMPLE.version}#${SAMPLE.rev}`;
  if (!force && local.get("sampleSeeded", null) === seedKey) return local.get("samplePaperId", null);
  try {
    const r = await fetch(SAMPLE.zip);
    if (!r.ok) return null;
    const bytes = new Uint8Array(await r.arrayBuffer());
    const id = (await sha256(bytes)).slice(0, 16);
    const doc = parseProject(await readZip(bytes));
    const paper = (await db.get("papers", id)) || { id, title: doc.title, main: doc.main, doc, zip: new Blob([bytes], { type: "application/zip" }), originalPdf: null, createdAt: new Date().toISOString() };
    paper.sample = true;
    if (!paper.originalPdf) {
      const o = await fetch(SAMPLE.pdfs + "original.pdf");
      if (o.ok) paper.originalPdf = new Blob([await o.arrayBuffer()], { type: "application/pdf" });
    }
    await db.put("papers", paper);
    const defs = (await (await fetch(SAMPLE.translations + "terms.json")).json()).terms;
    for (const lang of SAMPLE.langs) {
      const have = await db.get("translations", `${id}|${lang}`);
      if (have && !have.bundled) continue; // never replace a translation the reader made; do refresh the bundled one
      const t = await fetch(`${SAMPLE.translations}${lang}.json`);
      if (t.ok) await db.put("translations", sampleTranslation(doc, id, await t.json(), defs));
    }
    local.set("sampleSeeded", seedKey); local.set("samplePaperId", id);
    return id;
  } catch (e) { console.warn("[TAPER] could not add the sample paper:", e); return null; }
}

/* ======================= read: one page to upload, pick a language, translate if needed, and read ======================= */
const cur = { paperId: null, lang: null };                       // what the Read page shows, or offers to translate
const pend = { files: null, hash: null, doc: null, mains: [], pdf: null };  // the paper waiting to be translated: its parsed source, or (pdf) a PDF that still has to be read
const rd = { paperId: null, lang: null, paper: null, tr: null, doc: null, files: null, level: null, view: "split", nativePct: null, pdf: null, seq: 0, idx: null, readStart: null };
let viewTr, viewOrig;
function viewers() {
  if (!viewTr) {
    viewTr = new PdfView($("pdfTr"), { onTerm: (id, btn) => showTerm(id, btn) });
    viewOrig = new PdfView($("pdfOrig"));
  }
}
function fillLangSelect(sel, value) {
  sel.replaceChildren(...Object.keys(LANGS).map(k => new Option(langLabel(k), k)));
  sel.value = value && LANGS[value] ? value : "vi";
}
function findMains(files) {
  const texMap = {};
  for (const [path, v] of Object.entries(files)) if (/\.tex$/i.test(path)) texMap[path] = decodeText(v);
  const mains = Object.entries(texMap).filter(([, t]) => { const c = stripComments(t); return /\\documentclass/.test(c) && /\\begin\s*\{document\}/.test(c); }).map(([path]) => path);
  return { texMap, mains };
}
function showOnly(which) { // "empty" | "panel" | "papers"
  $("rdEmpty").hidden = which !== "empty"; $("trPanel").hidden = which !== "panel"; $("panes").hidden = which !== "papers"; $("rdTools").hidden = which !== "papers";
}
function clearRd() { closeReading(); rd.seq++; Object.assign(rd, { paperId: null, lang: null, paper: null, tr: null, doc: null, files: null, pdf: null }); }
function setBusy(on) { for (const id of ["paperSel", "rdLangSel", "zipInput"]) $(id).disabled = on; $("uploadBtn").classList.toggle("disabled", on); }

/* The Paper menu (shown once there is more than one) and the Language menu. */
async function fillPaperControls() {
  const [papers, trs] = await Promise.all([db.all("papers"), db.all("translations")]);
  papers.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  const short = t => t.length > 64 ? t.slice(0, 61) + "…" : t;
  $("paperSel").replaceChildren(...papers.map(p => new Option(short(p.title) + (p.sample ? " (sample)" : ""), p.id)));
  if (cur.paperId) $("paperSel").value = cur.paperId;
  $("paperField").hidden = papers.length < 2;
  const done = new Set(trs.filter(t => t.paperId === cur.paperId && t.status === "complete").map(t => t.lang));
  $("rdLangSel").replaceChildren(...Object.keys(LANGS).map(k => new Option(langLabel(k) + (done.has(k) ? "" : " (not translated yet)"), k)));
  $("rdLangSel").value = cur.lang || profile().lang;
}
/* The language to open a paper in: the one asked for if it is translated, else the reader's own, else any that exists. */
async function pickLang(paperId, want) {
  const done = (await db.all("translations")).filter(t => t.paperId === paperId && t.status === "complete").map(t => t.lang);
  for (const l of [want, profile().lang]) if (done.includes(l)) return l;
  return done[0] || want || profile().lang;
}

/* Opens the Read page on something: the last paper, else an uploaded paper, else the sample (re-added if it was deleted). */
async function openDefault() {
  await ensureSample();
  let papers = await db.all("papers");
  if (!papers.length) { await ensureSample(true); papers = await db.all("papers"); }
  if (!papers.length) {
    await fillPaperControls(); showOnly("empty");
    $("rdEmpty").firstElementChild.textContent = "Upload a paper's LaTeX source (.zip) to begin.";
    return;
  }
  const last = local.get("lastOpen", null);
  const paper = papers.find(p => p.id === last?.paperId) || papers.find(p => !p.sample) || papers[0];
  await showPaper(paper.id, await pickLang(paper.id, paper.id === last?.paperId ? last.lang : profile().lang));
}
async function enterReader() {
  if (state.opening) return;
  if (!cur.paperId) { state.opening = true; try { await openDefault(); } finally { state.opening = false; } return; }
  if (state.followLang && !state.running) {
    state.followLang = false;
    const l = await pickLang(cur.paperId, profile().lang);
    if (l !== cur.lang) { await showPaper(cur.paperId, l); return; }
  }
  if (rd.paperId) {
    const lv = readingLevel(profile());
    if (levelKey(lv) !== levelKey(rd.level)) { closeReading(); rd.level = lv; showTranslated(); } else startReading();
  } else updatePanel();
}

/* Shows a paper in a language: the reader if that translation exists, otherwise the offer to translate it. */
async function showPaper(paperId, lang) {
  const paper = await db.get("papers", paperId);
  if (!paper) { toast("That paper is no longer stored in this browser."); cur.paperId = null; local.del("lastOpen"); await openDefault(); return; }
  cur.paperId = paperId; cur.lang = LANGS[lang] ? lang : profile().lang;
  local.set("lastOpen", { paperId, lang: cur.lang });
  await fillPaperControls();
  const tr = await db.get("translations", `${paperId}|${cur.lang}`);
  if (tr && tr.status === "complete") { await openReader(paper, tr); return; }
  clearRd();
  if (!paper.doc) Object.assign(pend, { files: null, hash: paperId, doc: null, mains: [], pdf: paper });   // a PDF that has not been read yet
  else if (pend.hash !== paperId || !pend.doc) {
    const files = await readZip(paper.zip);
    Object.assign(pend, { files, hash: paperId, doc: paper.doc, mains: findMains(files).mains, pdf: null });
  }
  showOnly("panel");
  renderPanel();
}
$("paperSel").onchange = async e => { const id = e.target.value; showPaper(id, await pickLang(id, cur.lang)); };
$("rdLangSel").onchange = e => { if (!cur.paperId) return; logEvent("language", { to: e.target.value }); showPaper(cur.paperId, e.target.value); };

/* ---- uploading ---- */
/* A reader can upload the paper's PDF (TAPER then fetches its LaTeX source from arXiv), or the source itself
   as .zip, .tar.gz / .tgz / .tar, .gz or .tex. Translation always works from the source, so that equations,
   figures and references are kept exactly. */
async function handleFile(file) {
  if (state.running) { toast("Wait for the current translation to finish, or stop it first."); return; }
  const st = $("zipStatus");
  const say = (cls, ...kids) => { st.className = "status " + cls; st.replaceChildren(...kids); };
  say("", `Reading ${file.name}…`);
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let sourceBytes = bytes, originalPdf = null, from = file.name, arxiv = null;
    let src = await readSource(bytes, readZip);
    if (src.kind === "pdf") {
      originalPdf = new Blob([bytes], { type: "application/pdf" });
      const got = await sourceForPdf(file.name, bytes, say);   // the paper's own LaTeX, when arXiv has it
      arxiv = got.id;
      src = got.bytes ? await readSource(got.bytes, readZip) : { files: null };
      if (src.files) { sourceBytes = got.bytes; from = `arXiv:${got.id}`; }
    }
    if (!src.files) {
      if (!originalPdf) throw new Error("That download holds only a PDF, not LaTeX source. Upload the PDF itself and TAPER will read it.");
      await addPdfPaper(file.name, bytes, originalPdf, arxiv);   // no source anywhere: the model will read the PDF
      say("");
      return;
    }
    const files = src.files, paths = Object.keys(files);
    const { texMap, mains } = findMains(files);
    if (!Object.keys(texMap).length) throw new Error("No .tex file was found in that upload.");
    const id = (await sha256(sourceBytes)).slice(0, 16);
    let paper = await db.get("papers", id);   // the same paper again is recognised, so nothing is translated twice
    const doc = paper ? paper.doc : parseProject(files, findMainTex(texMap));
    if (!paper) {
      const zip = src.kind === "zip" ? new Blob([sourceBytes], { type: "application/zip" }) : await zipFiles(files);
      paper = { id, title: doc.title, main: doc.main, doc, zip, originalPdf, source: from, createdAt: new Date().toISOString() };
      await db.put("papers", paper);
    } else if (originalPdf && !paper.originalPdf) { paper.originalPdf = originalPdf; await db.put("papers", paper); }
    Object.assign(pend, { files, hash: id, doc, mains, pdf: null });
    say("");
    logEvent("paper-loaded", { file: file.name, kind: originalPdf ? "pdf+arxiv" : src.kind, files: paths.length, sentences: doc.stats.sentences }, { paper: id.slice(0, 10) });
    await showPaper(id, await pickLang(id, cur.lang || profile().lang));
  } catch (e) { say("bad", e.message); }
}
/* Looks for the LaTeX source that belongs to an uploaded PDF: reads its arXiv number, then downloads the source
   through the local helper (arXiv does not let web pages fetch it directly). → { id, bytes }, either may be null. */
async function sourceForPdf(name, bytes, say) {
  let text = "";
  try { text = await pdfFirstPageText(bytes); } catch { /* unreadable first page: fall back to the file name */ }
  const id = arxivId(name, text);
  if (!id) return { id: null, bytes: null };
  say("", h("span", { class: "spin" }), `This is arXiv:${id}. Looking for its LaTeX source…`);
  const base = helperBase(settings);
  const urls = [base && !base.startsWith("file:") ? `${base}/api/arxiv?id=${encodeURIComponent(id)}` : null, `https://arxiv.org/e-print/${id}`].filter(Boolean);
  for (const url of urls) {
    try { const r = await fetch(url); if (r.ok) return { id, bytes: new Uint8Array(await r.arrayBuffer()) }; } catch { /* blocked or offline: try the next way */ }
  }
  return { id, bytes: null };
}
/* Stores a PDF that has no LaTeX source. It is read by the model when the reader presses Translate. */
async function addPdfPaper(fileName, bytes, blob, arxiv) {
  const id = (await sha256(bytes)).slice(0, 16);
  let paper = await db.get("papers", id);
  if (!paper) {
    const pdf = await openPdf(bytes);
    let title = await pdf.title(); const pages = pdf.numPages; pdf.destroy();
    if (title.length < 4 || /^(microsoft word|untitled|paper|main)\b/i.test(title) || /\.(tex|dvi|docx?|pdf)$/i.test(title)) title = fileName.replace(/\.pdf$/i, "");
    paper = { id, title, main: null, doc: null, zip: null, pdf: blob, originalPdf: blob, pages, arxiv, source: fileName, createdAt: new Date().toISOString() };
    await db.put("papers", paper);
  }
  logEvent("paper-loaded", { file: fileName, kind: "pdf", pages: paper.pages }, { paper: id.slice(0, 10) });
  await showPaper(id, await pickLang(id, cur.lang || profile().lang));
}
/* A picture of one region of a rendered page, as JPEG bytes. box = [left, top, right, bottom] as fractions. */
function cropJpeg(canvas, [x0, y0, x1, y1]) {
  const pad = 0.012, W = canvas.width, H = canvas.height;
  const sx = Math.max(0, Math.floor((x0 - pad) * W)), sy = Math.max(0, Math.floor((y0 - pad) * H));
  const sw = Math.min(W - sx, Math.ceil((x1 - x0 + 2 * pad) * W)), sh = Math.min(H - sy, Math.ceil((y1 - y0 + 2 * pad) * H));
  const c = document.createElement("canvas"); c.width = sw; c.height = sh;
  c.getContext("2d").drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
  return new Promise((res, rej) => c.toBlob(async b => b ? res(new Uint8Array(await b.arrayBuffer())) : rej(new Error("Could not cut a figure out of the page.")), "image/jpeg", 0.9));
}
/* Has the model read a PDF page by page and rebuilds a LaTeX project from it (see pdfsource.js). Each page is
   saved as soon as it is read, so stopping and resuming never reads a page twice. */
async function readPdfPaper(paper, cfg, { signal, onProgress }) {
  const pdf = await openPdf(new Uint8Array(await (paper.pdf || paper.originalPdf).arrayBuffer()));
  try {
    const total = pdf.numPages, usage = { input: 0, output: 0 };
    paper.pdfPages = paper.pdfPages || {}; paper.pdfFigs = paper.pdfFigs || {};
    let done = Object.keys(paper.pdfPages).length;
    onProgress(done, total);
    if (paper.pdfSetup === undefined) {   // copy the original's paper size, margins, columns, font size and typeface
      const layouts = [];
      for (let n = 1; n <= Math.min(total, 8); n++) { try { layouts.push(await pdf.layout(n)); } catch { /* skip an unreadable page */ } }
      paper.pdfSetup = pageSetup(layouts);
    }
    const twoColumn = !!paper.pdfSetup?.twoColumn;
    const todo = [];
    for (let n = 1; n <= total; n++) if (!paper.pdfPages[n]) todo.push(n);
    const worker = async () => {
      while (todo.length) {
        if (signal.aborted) throw new DOMException("Aborted", "AbortError");
        const n = todo.shift();
        const { canvas, text } = await pdf.page(n);
        const image = { mime: "image/jpeg", data: canvas.toDataURL("image/jpeg", 0.85).split(",")[1] };
        let page = null;
        for (let attempt = 0; attempt < 2 && !page; attempt++) {
          const r = await callLLM(cfg, { ...pagePrompt(n, total, text), images: [image] }, { signal });
          usage.input += r.usage.input; usage.output += r.usage.output;
          const c = cleanPage(r.text);
          if (balanced(c.tex) && (c.tex || c.refs.length || c.title || text.trim().length < 40)) page = c;
        }
        // twice the answer was not valid LaTeX: keep the page's plain text rather than lose the page
        if (!page) page = { tex: plainPage(text), cont: false, title: "", author: "", refs: [], plain: true };
        const { tex, figs } = takeFigures(page.tex, n, twoColumn);
        for (const f of figs) paper.pdfFigs[f.file] = await cropJpeg(canvas, f.box);
        paper.pdfPages[n] = { ...page, tex };
        await db.put("papers", paper);
        onProgress(++done, total);
      }
    };
    await Promise.all(Array.from({ length: Math.max(1, Math.min(3, +settings.concurrency || 2)) }, worker));
    const pages = Array.from({ length: total }, (_, i) => paper.pdfPages[i + 1]);
    const files = { "main.tex": new TextEncoder().encode(assembleLatex(pages, paper.title, paper.pdfSetup)), ...paper.pdfFigs };
    const doc = parseProject(files, "main.tex");
    if (!doc.stats.sentences) throw new Error("No text could be read from this PDF.");
    Object.assign(paper, { zip: await zipFiles(files), doc, main: doc.main, title: doc.title || paper.title, fromPdf: true, plainPages: pages.filter(p => p.plain).length });
    delete paper.pdfPages; delete paper.pdfFigs; delete paper.pdf;
    await db.put("papers", paper);
    Object.assign(pend, { files, hash: paper.id, doc, mains: [], pdf: null });
    logEvent("pdf-read", { pages: total, tokens: usage, plainPages: paper.plainPages }, { paper: paper.id.slice(0, 10) });
    await fillPaperControls();
  } finally { pdf.destroy(); }
}
$("zipInput").onchange = e => { const f = e.target.files[0]; e.target.value = ""; if (f) handleFile(f); };
{
  const zone = $("view-reader");
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes("Files");
  zone.addEventListener("dragover", e => { if (hasFiles(e)) { e.preventDefault(); zone.classList.add("drag-over"); } });
  zone.addEventListener("dragleave", e => { if (!zone.contains(e.relatedTarget)) zone.classList.remove("drag-over"); });
  zone.addEventListener("drop", e => { if (!hasFiles(e)) return; e.preventDefault(); zone.classList.remove("drag-over"); const f = e.dataTransfer.files[0]; if (f) handleFile(f); });
}

/* ---- the offer to translate ---- */
function renderPanel() {
  const d = pend.doc, name = LANGS[cur.lang].name;
  if (!d) {   // a PDF with no LaTeX source: the model reads it first
    const p = pend.pdf, read = Object.keys(p.pdfPages || {}).length;
    $("trTitle").textContent = p.title;
    $("trLead").textContent = `This paper is a PDF with no LaTeX source, so the translator model reads it first: one call per page to copy the text, equations and tables, with figures cut out of the pages. Then TAPER translates it into ${name}. The original stays beside the translation so you can check it.`;
    const facts = [["File", `PDF, ${p.pages} page${p.pages === 1 ? "" : "s"}${read ? ` (${read} already read)` : ""}`]];
    if (p.arxiv) facts.push(["Better", [`This is arXiv:${p.arxiv}. Its LaTeX source keeps equations and figures exact: `, h("a", { href: `https://arxiv.org/e-print/${p.arxiv}`, target: "_blank", rel: "noopener" }, "download it from arXiv"), " and upload that file instead."]]);
    $("paperFacts").replaceChildren(...facts.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]));
    $("mainRow").hidden = true; $("paperWarn").replaceChildren();
    if (!state.running) $("progressCard").hidden = true;
    updatePanel();
    return;
  }
  $("trTitle").textContent = d.title;
  $("trLead").textContent = `This paper is not in ${name} yet. TAPER translates it once. After that, opening it and changing your reading level are free.`;
  const facts = [["Text", `${d.stats.sentences} sentences, ${d.stats.words} words`], ["Files", `${d.stats.texFiles} .tex, ${d.stats.figures} figures`],
    ["References", d.bib.hasBbl ? "compiled .bbl included" : d.bib.usesBib ? (d.bib.usesBiblatex ? "BibLaTeX (.bib), needs biber" : "BibTeX (.bib)") : "none"]];
  $("paperFacts").replaceChildren(...facts.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]));
  $("mainRow").hidden = pend.mains.length < 2;
  if (pend.mains.length > 1) { $("mainSel").replaceChildren(...pend.mains.map(x => new Option(x, x))); $("mainSel").value = d.main; }
  const warn = [];
  if (!d.stats.sentences) warn.push("No prose was found to translate.");
  if (Object.keys(pend.files).some(x => /\.eps$/i.test(x))) warn.push("EPS figures can't be compiled in the browser. Use the local helper, or convert them to PDF.");
  if (d.bib.needBiber) warn.push("BibLaTeX without a .bbl needs biber; the in-browser compiler may fail. The local helper (latexmk) handles it.");
  if (d.stats.sentences > 1500) warn.push(`This is a long document (${d.stats.sentences} sentences): translation will take many calls.`);
  $("paperWarn").replaceChildren(...warn.map(w => h("li", {}, w)));
  if (!state.running) $("progressCard").hidden = true;
  updatePanel();
}
$("mainSel").onchange = e => { try { pend.doc = parseProject(pend.files, e.target.value); renderPanel(); } catch (err) { toast(err.message, 5000); } };

async function updatePanel() {
  if ($("trPanel").hidden || (!pend.doc && !pend.pdf)) return;
  const verify = settings.verify !== false, tr = cfgFor("translator"), vr = cfgFor("verifier"), lang = cur.lang, name = LANGS[lang].name;
  $("modelSummary").replaceChildren("Translator: ", h("strong", {}, `${PROVIDERS[tr.provider].label} · ${tr.model || "no model chosen"}`),
    ...(verify ? [" · Verifier: ", h("strong", {}, `${PROVIDERS[vr.provider].label} · ${vr.model || "no model chosen"}`)] : [" · not checked by a verifier"]));
  if (pend.doc) {
    const e = estimate(pend.doc, { batchChars: settings.batchChars, verify });
    $("estimate").textContent = `About ${e.calls} model calls, roughly ${fmtN(e.translator.input + e.translator.output + (verify ? e.verifier.input + e.verifier.output : 0))} tokens.`;
  } else $("estimate").textContent = `About ${pend.pdf.pages} model calls to read the PDF, then the translation. The translator model must be one that can read images.`;
  const problem = configProblem(verify);
  const existing = await db.get("translations", `${pend.hash}|${lang}`);
  const pagesRead = pend.doc ? 0 : Object.keys(pend.pdf.pdfPages || {}).length;
  const partial = (existing && existing.status !== "complete") || pagesRead > 0;
  $("startBtn").textContent = partial ? `Resume translating into ${name}` : `Translate into ${name}`;
  $("startBtn").disabled = (pend.doc && !pend.doc.stats.sentences) || !!state.running || !!problem;
  const note = $("dupNote"); note.className = "status"; note.replaceChildren();
  if (problem) { note.className = "status bad"; note.append(problem + " ", h("button", { class: "link", "data-goto": "settings" }, "Open Settings")); }
  else if (pagesRead) note.append(`${pagesRead} of ${pend.pdf.pages} pages are already read.`);
  else if (partial) note.append(`${Object.keys(existing.sents || {}).length} of ${pend.doc.stats.sentences} sentences are already done.`);
}

$("startBtn").onclick = async () => {
  const lang = cur.lang, verify = settings.verify !== false;
  const problem = configProblem(verify);
  if (problem) { toast(problem, 4000); return; }
  const paperId = pend.hash;
  const paper = await db.get("papers", paperId);
  if (!paper) { toast("That paper is no longer stored in this browser."); return; }
  const translator = cfgFor("translator"), verifier = verify ? cfgFor("verifier") : cfgFor("translator");
  const ac = new AbortController();
  state.running = { ac, paperId, lang };
  setBusy(true);
  $("cancelBtn").hidden = false; $("startBtn").disabled = true; $("progressCard").hidden = false; $("progLog").textContent = ""; $("progText").className = "status";
  $("stageRead").hidden = !!paper.doc;
  document.querySelectorAll("#stageList li").forEach(li => li.className = "");
  const addLog = m => { $("progLog").textContent += `[${new Date().toLocaleTimeString()}] ${m}\n`; };
  const order = ["read", "glossary", "glossary-check", "translate", "verify", "done"];
  let lastStage = "", finished = false;
  const show = (stage, done, total, message, extra = "") => {
    const i = order.indexOf(stage);
    document.querySelectorAll("#stageList li").forEach(li => { const j = order.indexOf(li.dataset.stage); li.className = j < i ? "done" : j === i ? (stage === "done" ? "done" : "active") : ""; });
    $("progBar").style.width = (total ? 100 * done / total : 0) + "%";
    $("progText").textContent = `${message}${total > 1 ? ` (${done}/${total})` : ""}${extra}`;
    if (message !== lastStage) { addLog(message); lastStage = message; }
  };
  try {
    if (!paper.doc) {   // a PDF with no LaTeX source: the model reads it first
      addLog(`Reading the PDF: ${paper.title}`);
      await readPdfPaper(paper, translator, { signal: ac.signal, onProgress: (done, total) => show("read", done, total, "Reading the PDF") });
      addLog(`Read ${paper.pages} pages: ${paper.doc.stats.sentences} sentences${paper.plainPages ? `; ${paper.plainPages} page(s) kept as plain text` : ""}.`);
      const su = paper.pdfSetup;
      if (su) addLog(`Page setup copied: ${(su.paperW / 72).toFixed(2)} × ${(su.paperH / 72).toFixed(2)} in, ${su.twoColumn ? "two columns" : "one column"}, ${su.fontPt}pt, ${su.family === "default" ? "the default LaTeX typeface" : su.family === "times" ? "Times" : "Palatino"}.`);
    } else if (pend.doc && paper.doc.main !== pend.doc.main) { Object.assign(paper, { doc: pend.doc, main: pend.doc.main, title: pend.doc.title }); await db.put("papers", paper); }
    const doc = pend.doc;
    let tr = await db.get("translations", `${paperId}|${lang}`);
    if (!tr || tr.status === "complete") tr = newTranslation(doc, paperId, lang, translator, verify ? verifier : { provider: "-", model: "none" });
    addLog(`Starting: ${doc.title} → ${LANGS[lang].name}`);
    logEvent("translate-start", { translator: translator.model, verifier: verify ? verifier.model : null, sentences: doc.stats.sentences }, { paper: paperId.slice(0, 10), lang });
    await runPipeline({
      doc, tr, translator, verifier,
      settings: { maxRetries: +settings.maxRetries, batchChars: +settings.batchChars, concurrency: +settings.concurrency, verify },
      signal: ac.signal,
      onSave: t => db.put("translations", t),
      onProgress: pr => show(pr.stage, pr.done, pr.total, pr.message, ` · ${fmtN(tr.usage.input)} in / ${fmtN(tr.usage.output)} out tokens so far`)
    });
    const r = tr.report;
    addLog(`Finished: ${r.terms} terms, ${r.ok + r.fixed} sentences verified, ${r.flagged} flagged, ${r.fallback} left in English.`);
    logEvent("translate-done", { usage: tr.usage, report: { terms: r.terms, ok: r.ok, fixed: r.fixed, flagged: r.flagged, fallback: r.fallback } }, { paper: paperId.slice(0, 10), lang });
    finished = true;
  } catch (e) {
    const msg = e.name === "AbortError" ? "Stopped. Your progress is saved; press Resume translating to continue." : `Stopped: ${e.message}. Progress so far is saved; press Resume translating to continue.`;
    addLog(msg); $("progText").textContent = msg; $("progText").className = e.name === "AbortError" ? "status" : "status bad";
    logEvent("translate-stopped", { error: e.message }, { paper: paperId.slice(0, 10), lang });
  } finally {
    state.running = null; setBusy(false); $("cancelBtn").hidden = true;
  }
  if (finished && cur.paperId === paperId && cur.lang === lang) { toast("Translation finished. Opening the paper…"); await showPaper(paperId, lang); }
  else if (cur.paperId === paperId && !$("trPanel").hidden) { const keep = !$("progressCard").hidden; await showPaper(paperId, cur.lang); $("progressCard").hidden = !keep; }
  else updatePanel();
};
$("cancelBtn").onclick = () => state.running?.ac.abort();

/* ---- reading ---- */
async function openReader(paper, tr) {
  closeReading();
  Object.assign(rd, { paperId: paper.id, lang: tr.lang, paper, tr, doc: paper.doc, files: null, pdf: null, idx: buildTermIndex(tr.glossary), origTried: false });
  rd.level = readingLevel(profile());
  showOnly("papers");
  setView(local.get("view", "split"), false);
  logEvent("open", { title: paper.title });
  await showTranslated();
  showOriginal();
}
function startReading() { if (rd.pdf && !rd.readStart) rd.readStart = { t: Date.now(), level: levelKey(rd.level) }; }
function closeReading() {
  if (rd.readStart) {
    const seconds = Math.round((Date.now() - rd.readStart.t) / 1000);
    if (seconds >= 5) logEvent("read", { seconds }, { level: rd.readStart.level });
    rd.readStart = null;
  }
}
addEventListener("pagehide", closeReading);
document.addEventListener("visibilitychange", () => { if (document.hidden) closeReading(); else if (state.tab === "reader") startReading(); });

async function getFiles() { if (!rd.files) rd.files = await readZip(rd.paper.zip); return rd.files; }

const renderId = () => `${rd.paperId}|${rd.lang}|${levelKey(rd.level)}|${settings.colorTerms ? 1 : 0}${settings.keepPaperFont !== false ? 1 : 0}|${rd.tr.updatedAt || rd.tr.createdAt}`;
function paneMessage(el, html, busy) { el.replaceChildren(h("div", { class: busy ? "pdf-busy" : "pdf-empty", html: (busy ? '<span class="spin"></span>' : "") + html })); }

async function showTranslated() {
  viewers();
  const seq = ++rd.seq;
  const id = renderId();
  const status = () => {}; // progress is shown inside the paper's own panel
  rd.pdf = null;
  const cached = await db.get("renders", id);
  if (seq !== rd.seq) return;
  if (cached?.pdf) {
    rd.nativePct = cached.nativePct;
    rd.pdf = new Uint8Array(await cached.pdf.arrayBuffer());
    try { await viewTr.load(rd.pdf); } catch (e) { paneMessage($("pdfTr"), "The PDF viewer could not load: " + e.message); }
    afterRender(`${levelName(rd.level)} · ${rd.nativePct}% in ${LANGS[rd.lang].name} · stored in this browser (no credits)`);
    return;
  }
  viewTr.clear(); paneMessage($("pdfTr"), "Building this level…", true);
  if (rd.tr.bundled && SAMPLE.hasPdf(rd.level) && settings.colorTerms !== false && settings.keepPaperFont !== false) {
    try {
      const r = await fetch(samplePdfUrl(rd.lang, levelKey(rd.level)));
      if (r.ok) {
        const pdf = new Uint8Array(await r.arrayBuffer());
        const { nativePct } = assembleTex(rd.doc, rd.tr, rd.level);
        await db.put("renders", { id, paperId: rd.paperId, lang: rd.lang, levelKey: levelKey(rd.level), pdf: new Blob([pdf], { type: "application/pdf" }), nativePct, via: "included", createdAt: new Date().toISOString() });
        if (seq !== rd.seq) return;
        rd.nativePct = nativePct; rd.pdf = pdf;
        await viewTr.load(pdf);
        afterRender(`${levelName(rd.level)} · ${nativePct}% in ${LANGS[rd.lang].name} · included with TAPER (no credits)`);
        return;
      }
    } catch { /* fall through to compiling */ }
  }
  try {
    const files = await getFiles();
    const { tex, nativePct } = assembleTex(rd.doc, rd.tr, rd.level, { colorTerms: settings.colorTerms, keepPaperFont: settings.keepPaperFont });
    const fonts = await fetchFonts(rd.lang, m => { status(m); paneMessage($("pdfTr"), m, true); }, tex);
    const proj = buildProjectFiles(rd.doc, files, tex, rd.lang, fonts);
    const res = await compileProject({ files: proj, main: rd.doc.main, engine: "xelatex", bib: rd.doc.bib, settings, onStatus: m => { status(m); if (seq === rd.seq) paneMessage($("pdfTr"), m, true); } });
    await db.put("renders", { id, paperId: rd.paperId, lang: rd.lang, levelKey: levelKey(rd.level), pdf: new Blob([res.pdf], { type: "application/pdf" }), nativePct, via: res.via, createdAt: new Date().toISOString() });
    pruneRenders();
    if (seq !== rd.seq) return;
    rd.nativePct = nativePct; rd.pdf = res.pdf;
    await viewTr.load(res.pdf);
    afterRender(`${levelName(rd.level)} · ${nativePct}% in ${LANGS[rd.lang].name} · compiled ${res.via}`);
    logEvent("compiled", { via: res.via });
  } catch (e) {
    if (seq !== rd.seq) return;
    status("Compile failed.");
    const box = h("div", { class: "pdf-error" },
      h("strong", {}, "This level could not be compiled."),
      h("p", { class: "hint" }, e.message),
      e.log ? h("pre", {}, summarizeLog(e.log)) : null,
      h("div", { class: "row" },
        h("button", { class: "btn primary", onclick: () => showTranslated() }, "Try again"),
        h("button", { class: "btn", onclick: downloadZip }, "Download the LaTeX source (.zip)"),
        e.log ? h("button", { class: "btn", onclick: () => saveFile(`taper-compile-log-${stamp()}.txt`, e.log, "text/plain") }, "Save the full error log") : null,
        h("button", { class: "btn", onclick: () => openHelp("compile") }, "Help with compiling")));
    $("pdfTr").replaceChildren(box);
    logEvent("compile-failed", { error: e.message.slice(0, 200) });
  }
}
function afterRender(msg) {
  closeReading(); if (state.tab === "reader") startReading();
}
async function pruneRenders() {
  const stamp_ = rd.tr.updatedAt || rd.tr.createdAt;
  const keysNow = await db.keys("renders");
  for (const k of keysNow) if (k.startsWith(`${rd.paperId}|${rd.lang}|`) && !k.endsWith("|" + stamp_)) await db.del("renders", k);
}

async function showOriginal() {
  viewers();
  $("origActions").hidden = true; $("pdfOrig").hidden = false;
  if (rd.paper.originalPdf) {
    try { await viewOrig.load(new Uint8Array(await rd.paper.originalPdf.arrayBuffer())); } catch (e) { paneMessage($("pdfOrig"), "Could not show the original PDF: " + e.message); }
  } else if (!rd.origTried) {
    rd.origTried = true; compileOriginal(); // free: no model calls
  } else { viewOrig.clear(); $("pdfOrig").hidden = true; $("origActions").hidden = false; }
}
$("compileOrig").onclick = () => compileOriginal();
async function compileOriginal() {
  $("origActions").hidden = true; $("pdfOrig").hidden = false;
  paneMessage($("pdfOrig"), "Compiling the original…", true);
  try {
    const files = await getFiles();
    const onStatus = m => paneMessage($("pdfOrig"), m, true);
    let res;
    try {
      res = await compileProject({ files, main: rd.doc.main, engine: rd.doc.engine, bib: rd.doc.bib, settings, onStatus });
    } catch (first) {
      if (rd.doc.engine !== "pdflatex") throw first;
      // No pdfLaTeX (e.g. only Tectonic): compile the unchanged English text with the XeLaTeX fixes.
      onStatus("Trying again with XeLaTeX…");
      const t = englishOnlyTex(rd.doc), i = t.search(/\\begin\s*\{document\}/);
      res = await compileProject({ files: { ...files, [rd.doc.main]: xetexCompat(t.slice(0, i)) + t.slice(i) }, main: rd.doc.main, engine: "xelatex", bib: rd.doc.bib, settings, onStatus });
    }
    rd.paper.originalPdf = new Blob([res.pdf], { type: "application/pdf" });
    await db.put("papers", rd.paper);
    showOriginal();
  } catch (e) {
    $("pdfOrig").replaceChildren(h("div", { class: "pdf-error" }, h("strong", {}, "The original could not be compiled."), h("p", { class: "hint" }, e.message + " You can upload the original PDF instead (e.g. from arXiv)."), e.log ? h("pre", {}, summarizeLog(e.log)) : null));
    $("origActions").hidden = false;
  }
}
$("origUpload").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  rd.paper.originalPdf = f; await db.put("papers", rd.paper); showOriginal();
};

/* layout: both papers, or one of them filling the window (the button at the top of each paper) */
function setView(v, log_ = true) {
  rd.view = v; local.set("view", v);
  const panes = $("panes");
  panes.classList.toggle("only-tr", v === "tr"); panes.classList.toggle("only-orig", v === "orig"); panes.classList.toggle("split", v === "split");
  $("maxTr").textContent = v === "tr" ? "Show both papers" : "Show only the translation";
  $("maxOrig").textContent = v === "orig" ? "Show both papers" : "Show only the English original";
  if (log_) logEvent("view", { view: v });
}
$("maxTr").onclick = () => setView(rd.view === "tr" ? "split" : "tr");
$("maxOrig").onclick = () => setView(rd.view === "orig" ? "split" : "orig");
/* Pages always start at the width of their panel; − after + comes back to that width. */
$("zoomIn").onclick = () => { viewTr?.zoomBy(1.15); viewOrig?.zoomBy(1.15); };
$("zoomOut").onclick = () => { viewTr?.zoomBy(1 / 1.15); viewOrig?.zoomBy(1 / 1.15); };
$("dlMenu").addEventListener("click", e => { if (e.target.closest(".menu-body button")) $("dlMenu").open = false; });

/* downloads */
$("dlPdf").onclick = () => {
  if (!rd.pdf) { toast("The PDF for this level is not ready yet."); return; }
  saveFile(`${slug(rd.paper.title)}-${rd.lang}-${levelKey(rd.level)}.pdf`, new Blob([rd.pdf], { type: "application/pdf" }));
  logEvent("download", { what: "pdf" });
};
async function downloadZip() {
  try {
    const { tex } = assembleTex(rd.doc, rd.tr, rd.level, { colorTerms: settings.colorTerms, keepPaperFont: settings.keepPaperFont });
    const fonts = await fetchFonts(rd.lang, m => toast(m), tex);
    const proj = buildProjectFiles(rd.doc, await getFiles(), tex, rd.lang, fonts);
    saveFile(`${slug(rd.paper.title)}-${rd.lang}-${levelKey(rd.level)}-latex.zip`, await zipFiles(proj));
    logEvent("download", { what: "latex" });
  } catch (e) { toast("Could not build the .zip: " + e.message, 5000); }
}
$("dlZip").onclick = downloadZip;

/* term popup */
function closePop() { $("termPop").hidden = true; }
function showTerm(id, anchor) {
  const t = rd.idx.list.find(x => x.id === id);
  if (!t) return;
  const uses = rd.doc.sents.filter(s => termsInEnglish(s.en, rd.idx).some(x => x.id === id)).length;
  const pop = $("termPop");
  pop.replaceChildren(
    h("span", { class: "label" }, "Technical term"),
    h("span", { class: "en", lang: "en" }, t.en),
    h("span", { class: "na", lang: LANGS[rd.lang].tag }, t.native),
    t.defNative ? h("span", { class: "def-native", lang: LANGS[rd.lang].tag }, t.defNative) : null,
    t.def ? h("span", { class: "def", lang: "en" }, t.defNative ? "In English: " + t.def : t.def) : null,
    h("span", { class: "status" }, `Appears in ${uses} sentence${uses === 1 ? "" : "s"} of this paper`));
  pop.hidden = false;
  const r = anchor.getBoundingClientRect(), pr = pop.getBoundingClientRect();
  pop.style.left = Math.max(16, Math.min(innerWidth - pr.width - 16, r.left)) + "px";
  pop.style.top = (r.bottom + 8 + pr.height > innerHeight ? r.top - pr.height - 8 : r.bottom + 8) + "px";
  logEvent("lookup", { term: t.en });
}
document.addEventListener("click", e => { if (!$("termPop").hidden && !e.target.closest("#termPop, .pdf-term")) closePop(); });
$("pdfTr").addEventListener("scroll", closePop, { passive: true });

/* ======================= plan ======================= */
let planDraft = null;
const COMFORT = ["", "very hard", "hard", "manageable", "easy", "very easy"];
/* What the plan was fitted to. When these answers change, the plan is fitted again. */
const planBasis = p => JSON.stringify([p.lang, p.field || "", p.weeks, p.englishLevel || 3, p.notes || ""]);
const showComfort = () => { const v = +$("pfEnglish").value; $("pfEnglishVal").textContent = `${v} of 5, ${COMFORT[v]}`; };

function renderPlanTab() {
  const p = profile();
  fillLangSelect($("pfLang"), p.lang);
  $("pfName").value = p.name; $("pfField").value = p.field || ""; $("pfWeeks").value = p.weeks; $("pfNotes").value = p.notes || "";
  $("pfEnglish").value = p.englishLevel || 3; showComfort();
  const more = p.notes ? "yes" : "no";
  document.querySelector(`input[name="pfMore"][value="${more}"]`).checked = true;
  $("pfNotesField").hidden = more !== "yes";
  $("pfDelete").disabled = profiles.length < 2;
  planDraft = normalizePlan(p.plan, p.weeks);
  renderLevelCard(); renderPlanTable();
}
$("pfEnglish").oninput = showComfort;
document.querySelectorAll('input[name="pfMore"]').forEach(r => r.onchange = () => { $("pfNotesField").hidden = picked("pfMore") !== "yes"; if (picked("pfMore") === "yes") $("pfNotes").focus(); });

/* Reading level: follow the plan, or pick one. Applies at once; nothing here uses credits. */
function renderLevelCard() {
  const p = profile(), w = currentWeek(p), pl = planLevel(p, w), sel = $("pfLevel");
  sel.replaceChildren(
    h("option", { value: "plan" }, `Follow my plan (week ${w} of ${p.weeks}: ${levelName(pl)})`),
    h("optgroup", { label: "Or always use one level, most native to most English" }, ...LEVELS.map((l, i) => h("option", { value: "p" + i }, l.name))),
    h("option", { value: "custom" }, "Custom level…"));
  const l = readingLevel(p), preset = LEVELS.findIndex(x => x.termMode === l.termMode && x.share === l.share);
  sel.value = !p.level ? "plan" : preset >= 0 && !p.levelCustom ? "p" + preset : "custom";
  $("pfCustom").hidden = sel.value !== "custom";
  $("pfTermMode").value = l.termMode; $("pfShare").value = l.share; $("pfShareVal").textContent = l.share + "%";
}
function applyLevel(level, custom, source) {
  const p = profile();
  p.level = level; p.levelCustom = !!custom; saveProfiles(); renderHeader(); renderLevelCard();
  const l = readingLevel(p);
  logEvent("level", { from: source, level: levelName(l) }, { level: levelKey(l) });
  $("pfLevelStatus").className = "status ok";
  $("pfLevelStatus").replaceChildren(`Papers now open at: ${levelName(l)}. `, h("button", { class: "link", "data-goto": "reader" }, "Back to reading"));
}
$("pfLevel").onchange = e => {
  const v = e.target.value;
  if (v === "plan") applyLevel(null, false, "my plan");
  else if (v === "custom") applyLevel(readingLevel(profile()), true, "custom");
  else applyLevel({ termMode: LEVELS[+v.slice(1)].termMode, share: LEVELS[+v.slice(1)].share }, false, "preset");
};
$("pfShare").oninput = e => { $("pfShareVal").textContent = e.target.value + "%"; };
$("pfShare").onchange = $("pfTermMode").onchange = () => applyLevel(clampLevel({ termMode: $("pfTermMode").value, share: +$("pfShare").value }), true, "custom");

function renderPlanTable() {
  const p = profile(), now = currentWeek(p);
  $("planNow").textContent = `You are in week ${now} of ${p.weeks} (started ${p.startDate}). Each week sets how much of a paper is in English. Edit any week if you like.`;
  $("planBody").replaceChildren(...planDraft.map((row, i) => h("tr", { class: row.week === now ? "now" : "" },
    h("td", {}, String(row.week), row.week === now ? " (now)" : ""),
    h("td", {}, h("select", { "aria-label": `Week ${row.week} technical terms`, onchange: e => { planDraft[i].termMode = e.target.value; } }, ...Object.entries(TERM_MODES).map(([k, v]) => { const o = new Option(v, k); o.selected = k === row.termMode; return o; }))),
    h("td", {}, h("input", { type: "number", min: 0, max: 100, step: 5, value: row.share, "aria-label": `Week ${row.week} English sentences percent`, onchange: e => { planDraft[i].share = clampLevel({ termMode: "english", share: +e.target.value }).share; e.target.value = planDraft[i].share; } }), " %"),
    h("td", {}, h("input", { type: "text", value: row.focus || "", "aria-label": `Week ${row.week} focus`, onchange: e => { planDraft[i].focus = e.target.value; } })))));
}
$("pfWeeks").onchange = () => { const w = Math.max(1, Math.min(52, +$("pfWeeks").value || 12)); planDraft = normalizePlan(planDraft, w); renderPlanTable(); };

/* Save my plan: stores the answers, starts the plan the first time, and (when a model is set up) has the model
   fit the weekly plan to the answers, including "anything else the plan should consider". */
$("profileForm").addEventListener("submit", async e => {
  e.preventDefault();
  const p = profile(), st = $("pfStatus"), langBefore = p.lang, weeksBefore = p.weeks;
  const weeks = Math.max(1, Math.min(52, +$("pfWeeks").value || 12));
  Object.assign(p, { name: $("pfName").value.trim() || p.name, lang: $("pfLang").value, field: $("pfField").value.trim(), weeks,
    englishLevel: +$("pfEnglish").value || 3, notes: picked("pfMore") === "yes" ? $("pfNotes").value.trim() : "" });
  if (!p.started) { p.startDate = today(); p.started = true; }   // the plan starts when it is first asked for
  if (p.planSource !== "edited" && weeks !== weeksBefore) p.plan = defaultPlan(weeks);
  p.plan = normalizePlan(p.plan, weeks);
  if (p.lang !== langBefore) state.followLang = true;
  saveProfiles(); renderHeader(); renderPlanTab();
  logEvent("profile-saved", { lang: p.lang, field: p.field, englishLevel: p.englishLevel, weeks: p.weeks, startDate: p.startDate, notes: !!p.notes });
  const done = (cls, ...kids) => { st.className = "status " + cls; st.replaceChildren(...kids, " ", h("button", { class: "link", "data-goto": "reader" }, "Back to reading")); };
  const basis = planBasis(p);
  if (p.planSource === "edited") { done("ok", "Saved. Your hand-edited weeks were kept."); return; }
  if (basis === p.planBasis) { done("ok", "Saved."); return; }
  if (configProblem(false)) { done("ok", "Saved, using the standard plan. Add a model in Settings and TAPER will fit the plan to your answers."); return; }
  st.className = "status"; st.replaceChildren(h("span", { class: "spin" }), "Saved. Fitting the plan to your answers…");
  try {
    const week = currentWeek(p), langName = LANGS[p.lang].name, adjust = week > 1 && p.planSource === "ai";
    const r = await callLLM(cfgFor("translator"), adjust ? P.adjustPlanPrompt(p, langName, week, p.notes, []) : P.planPrompt(p, langName));
    const fitted = normalizePlan(r.json.plan, p.weeks, !adjust);
    p.plan = adjust ? [...p.plan.filter(x => x.week < week), ...fitted.filter(x => x.week >= week)] : fitted;
    p.planSource = "ai"; p.planBasis = basis; saveProfiles(); renderHeader(); renderPlanTab();
    logEvent("plan-ai-draft", { applied: true, adjust, tokens: r.usage, plan: p.plan.map(x => `${x.termMode}-${x.share}`).join(" ") });
    done("ok", `Plan fitted to your answers. ${r.json.rationale || ""}`.trim());
  } catch (err) { done("bad", `Saved, but the plan could not be fitted (${err.message}). The plan is unchanged.`); }
});

$("planSave").onclick = () => {
  const p = profile();
  p.plan = normalizePlan(planDraft, p.weeks); p.planSource = "edited"; saveProfiles(); renderHeader(); renderLevelCard();
  $("planStatus").className = "status ok"; $("planStatus").textContent = "Weeks saved.";
  logEvent("plan-saved", { plan: p.plan.map(r => `${r.termMode}-${r.share}`).join(" ") });
};
$("planReset").onclick = () => {
  const p = profile();
  p.plan = defaultPlan(p.weeks); p.planSource = "default"; delete p.planBasis; saveProfiles(); renderHeader(); renderPlanTab();
  $("planStatus").className = "status ok"; $("planStatus").textContent = "Standard plan restored.";
  logEvent("plan-reset", {});
};
$("planRestart").onclick = () => {
  const p = profile();
  if (!confirm("Start again from week 1 today?")) return;
  p.startDate = today(); p.started = true; saveProfiles(); renderHeader(); renderPlanTab();
  $("planStatus").className = "status ok"; $("planStatus").textContent = "Week 1 starts today.";
  logEvent("plan-restart", {});
};
$("pfDelete").onclick = () => {
  if (profiles.length < 2) return;
  if (!confirm(`Delete the reader "${profile().name}"? Their plan is removed; stored papers and the study log are kept.`)) return;
  profiles = profiles.filter(p => p.id !== activeId); activeId = profiles[0].id; saveProfiles(); renderHeader(); renderPlanTab();
};

/* ======================= settings ======================= */
function renderSettings() {
  $("setVerify").checked = settings.verify !== false;
  renderStored();
  const list = $("keyList"); list.replaceChildren();
  for (const [id, pv] of Object.entries(PROVIDERS)) {
    const inp = h("input", { type: "password", id: "key-" + id, placeholder: pv.keyHint, autocomplete: "off", value: keys[id] || "", "aria-label": `${pv.label} API key`,
      onchange: e => { const v = e.target.value.trim(); if (v) keys[id] = v; else delete keys[id]; saveKeys(); flash(`${pv.label} key ${v ? "saved" : "removed"}.`); updatePanel(); } });
    const show = h("button", { class: "btn small", type: "button", onclick: () => { inp.type = inp.type === "password" ? "text" : "password"; show.textContent = inp.type === "password" ? "Show key" : "Hide key"; } }, "Show key");
    list.append(h("div", { class: "key-row" }, h("span", { class: "name" }, pv.label, pv.keyUrl ? [" ", h("a", { href: pv.keyUrl, target: "_blank", rel: "noopener", class: "hint" }, "get a key")] : null), inp, show));
  }
  $("customBase").value = settings.customBase || "";
  $("rememberKeys").checked = !!settings.rememberKeys;
  for (const [role, pre] of [["translator", "tr"], ["verifier", "vr"]]) {
    const ps = $(pre + "Provider");
    ps.replaceChildren(...Object.entries(PROVIDERS).map(([k, v]) => new Option(v.label, k)));
    ps.value = settings[role].provider;
    $(pre + "Model").value = settings[role].model || "";
    fillModelList(pre, PROVIDERS[settings[role].provider].models);
  }
  $("effort").value = settings.effort; $("setRetries").value = settings.maxRetries; $("setBatch").value = settings.batchChars; $("setConc").value = settings.concurrency;
  $("setCompileMode").value = settings.compileMode; $("setLocalUrl").value = settings.localUrl || ""; $("setBundle").value = settings.busytexBundle; $("setRemote").value = settings.remoteEndpoint || "";
  $("setColor").checked = settings.colorTerms !== false; $("setKeepFont").checked = settings.keepPaperFont !== false;
}
const flash = m => { $("setStatus").className = "status ok"; $("setStatus").textContent = m; clearTimeout(flash.t); flash.t = setTimeout(() => { $("setStatus").textContent = ""; }, 3000); };
const fillModelList = (pre, models) => $(pre + "Models").replaceChildren(...models.map(m => h("option", { value: m })));
for (const [role, pre] of [["translator", "tr"], ["verifier", "vr"]]) {
  $(pre + "Provider").onchange = e => {
    const pv = PROVIDERS[e.target.value];
    settings[role] = { provider: e.target.value, model: pv.defaultModel || "" };
    $(pre + "Model").value = settings[role].model; fillModelList(pre, pv.models); saveSettings(); flash(`${role[0].toUpperCase() + role.slice(1)}: ${pv.label}. ${pv.defaultModel ? "" : "Press Load the model list to pick a model."}`); updatePanel();
  };
  $(pre + "Model").onchange = e => { settings[role].model = e.target.value.trim(); saveSettings(); flash("Model saved."); updatePanel(); };
  $(pre + "List").onclick = async () => {
    const st = $(pre + "Status"); st.className = "status"; st.textContent = "Loading…";
    try { const ms = await listModels(cfgFor(role)); fillModelList(pre, ms); st.className = "status ok"; st.textContent = `${ms.length} models. Click the model box to choose.`; $(pre + "Model").focus(); }
    catch (e) { st.className = "status bad"; st.textContent = e.message; }
  };
  $(pre + "Test").onclick = async () => {
    const st = $(pre + "Status"); st.className = "status"; st.textContent = "Testing…";
    const t0 = performance.now();
    try {
      const r = await callLLM(cfgFor(role), { system: "You are a test endpoint. Reply with JSON only.", prompt: 'Return exactly {"ok": true}', maxTokens: 2000 }, { retries: 0 });
      st.className = r.json?.ok ? "status ok" : "status bad"; st.textContent = r.json?.ok ? `Works (${((performance.now() - t0) / 1000).toFixed(1)} s).` : "Answered, but not with the expected JSON.";
    } catch (e) { st.className = "status bad"; st.textContent = e.message; }
  };
}
$("customBase").onchange = e => { settings.customBase = e.target.value.trim(); saveSettings(); flash("Saved."); };
$("rememberKeys").onchange = e => { settings.rememberKeys = e.target.checked; saveSettings(); saveKeys(); flash(e.target.checked ? "Keys will be remembered on this device." : "Keys will be forgotten when this tab closes."); };
$("clearKeys").onclick = () => { keys = {}; saveKeys(); renderSettings(); flash("All keys forgotten."); updatePanel(); };
const numSetting = (id, key, min, max) => { $(id).onchange = e => { settings[key] = Math.max(min, Math.min(max, +e.target.value || DEFAULT_SETTINGS[key])); e.target.value = settings[key]; saveSettings(); flash("Saved."); }; };
numSetting("setRetries", "maxRetries", 0, 5); numSetting("setBatch", "batchChars", 1000, 20000); numSetting("setConc", "concurrency", 1, 6);
$("effort").onchange = e => { settings.effort = e.target.value; saveSettings(); flash("Saved."); };
$("setCompileMode").onchange = e => { settings.compileMode = e.target.value; saveSettings(); flash("Saved."); };
$("setLocalUrl").onchange = e => { settings.localUrl = e.target.value.trim(); saveSettings(); flash("Saved."); };
$("setBundle").onchange = e => { settings.busytexBundle = e.target.value; saveSettings(); flash("Saved. Reload the page for this to take effect."); };
$("setRemote").onchange = e => { settings.remoteEndpoint = e.target.value.trim(); saveSettings(); flash("Saved."); };
$("setColor").onchange = e => { settings.colorTerms = e.target.checked; saveSettings(); flash("Saved. New levels use this setting."); };
$("setKeepFont").onchange = e => { settings.keepPaperFont = e.target.checked; saveSettings(); flash("Saved."); };
$("checkCompile").onclick = async () => {
  const out = $("compileInfo"); out.className = "status"; out.textContent = "Checking…";
  const info = await detectLocal(settings);
  let browser = "not checked";
  try { const r = await fetch(new URL((settings.busytexPath || "vendor/busytex") + "/busytex.wasm", location.href), { method: "HEAD" }); browser = r.ok ? "available" : "not installed on this site"; } catch { browser = "not reachable"; }
  out.textContent = `Local helper: ${info ? (info.engines.length ? "running with " + info.engines.join(", ") : "running, but no LaTeX found") : "not running"} · In-browser engine: ${browser}.`;
  out.className = info?.engines?.length || browser === "available" ? "status ok" : "status bad";
};
$("setVerify").onchange = e => { settings.verify = e.target.checked; saveSettings(); flash(e.target.checked ? "New translations will be checked by the verifier." : "New translations will not be checked."); updatePanel(); };

/* Papers stored in this browser (this replaces the old Library page). */
async function renderStored() {
  const [papers, trs] = await Promise.all([db.all("papers"), db.all("translations")]);
  papers.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  $("libList").replaceChildren(...papers.map(p => {
    const langs = trs.filter(t => t.paperId === p.id && t.status === "complete").map(t => LANGS[t.lang]?.name || t.lang).sort();
    return h("div", { class: "stored-row" },
      h("div", { class: "stored-main" }, h("strong", {}, p.title), p.sample ? h("span", { class: "pill ok" }, "sample") : null,
        h("span", { class: "meta" }, langs.length ? `Translated into ${langs.join(", ")}` : "Not translated yet")),
      h("button", { class: "btn small danger", onclick: async () => {
        if (state.running?.paperId === p.id) { toast("This paper is being translated. Stop the translation first."); return; }
        if (!confirm(`Delete "${p.title}" and all its translations from this browser? This cannot be undone.`)) return;
        await deletePaper(p.id);
        if (cur.paperId === p.id) { clearRd(); cur.paperId = null; local.del("lastOpen"); }
        if (pend.hash === p.id) pend.hash = null;
        renderStored();
      } }, "Delete"));
  }));
  if (!papers.length) $("libList").append(h("p", { class: "empty" }, "No papers are stored. The sample paper comes back when you open Read."));
  const est = await storageEstimate();
  $("storageInfo").textContent = est ? `Using ${fmtN(est.used / 1024 / 1024 | 0)} MB of browser storage.` : "";
}
$("libExport").onclick = async () => {
  const [papers, trs, quizzes] = await Promise.all([db.all("papers"), db.all("translations"), db.all("quizzes")]);
  if (!papers.length) { toast("There are no stored papers to back up."); return; }
  toast("Preparing the export…");
  const z = new JSZip();
  z.file("library.json", JSON.stringify({ app: "taper", version: 2, exported: new Date().toISOString(), papers: papers.map(({ zip, originalPdf, pdf, pdfPages, pdfFigs, ...m }) => m), translations: trs, quizzes }, null, 1));
  for (const p of papers) {
    if (p.zip) z.file(`papers/${p.id}.zip`, p.zip);   // a PDF that has not been read yet has no source to save
    if (p.originalPdf) z.file(`originals/${p.id}.pdf`, p.originalPdf);
  }
  saveFile(`taper-library-${stamp()}.zip`, await z.generateAsync({ type: "blob" }));
  logEvent("library-export", { papers: papers.length, translations: trs.length });
};
$("libImport").onchange = async e => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  try {
    const z = await JSZip.loadAsync(f);
    const meta = JSON.parse(await z.file("library.json").async("string"));
    if (meta.app !== "taper") throw new Error("This is not a TAPER library export.");
    let np = 0, nt = 0;
    for (const p of meta.papers) {
      const zf = z.file(`papers/${p.id}.zip`); if (!zf) continue;
      if (await db.get("papers", p.id)) continue;
      const of = z.file(`originals/${p.id}.pdf`);
      await db.put("papers", { ...p, zip: new Blob([await zf.async("uint8array")], { type: "application/zip" }), originalPdf: of ? new Blob([await of.async("uint8array")], { type: "application/pdf" }) : null });
      np++;
    }
    for (const t of meta.translations) {
      const cur = await db.get("translations", t.id);
      if (cur && cur.status === "complete" && t.status !== "complete") continue;
      if (cur && Date.parse(cur.updatedAt) >= Date.parse(t.updatedAt)) continue;
      await db.put("translations", t); nt++;
    }
    for (const q of meta.quizzes || []) if (!(await db.get("quizzes", q.id))) await db.put("quizzes", q);
    toast(`Imported ${np} paper${np === 1 ? "" : "s"} and ${nt} translation${nt === 1 ? "" : "s"}.`);
    renderStored();
  } catch (err) { toast("Import failed: " + err.message, 5000); }
};

/* ======================= study data ======================= */
function renderData() {
  const body = $("logBody"); body.replaceChildren();
  log.slice().reverse().slice(0, 400).forEach(r => body.append(h("tr", {},
    h("td", {}, new Date(r.time).toLocaleString()), h("td", {}, r.profile), h("td", {}, String(r.week)), h("td", {}, r.type), h("td", {}, r.paper || ""), h("td", {}, r.lang || ""),
    h("td", {}, r.level || ""), h("td", {}, r.nativePct === "" || r.nativePct == null ? "" : r.nativePct + "%"), h("td", { class: "detail" }, JSON.stringify(r.detail)))));
  const by = t => log.filter(r => r.type === t);
  const secs = by("read").reduce((s, r) => s + (r.detail.seconds || 0), 0);
  const quiz = by("quiz"); const acc = quiz.length ? Math.round(100 * quiz.reduce((s, r) => s + r.detail.correct / r.detail.total, 0) / quiz.length) + "%" : "—";
  const stats = [[log.length, "events"], [new Set(log.map(r => r.profile)).size, "readers"], [by("translate-done").length, "translations"], [Math.round(secs / 60), "minutes reading"], [by("lookup").length, "term lookups"], [by("checkin").length, "check-ins"], [acc, "quiz accuracy"]];
  $("stats").replaceChildren(...stats.map(([b, s]) => h("div", { class: "stat" }, h("b", {}, String(b)), h("span", {}, s))));
}
function toCsv() {
  const esc = v => { const s = typeof v === "object" && v !== null ? JSON.stringify(v) : String(v ?? ""); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [COLS.join(",")].concat(log.map(r => COLS.map(c => esc(r[c])).join(","))).join("\n");
}
$("exportCsv").onclick = () => { closeReading(); saveFile(`taper-log-${stamp()}.csv`, toCsv(), "text/csv"); };
$("exportJson").onclick = () => { closeReading(); saveFile(`taper-log-${stamp()}.json`, JSON.stringify({ exported: new Date().toISOString(), profiles: profiles.map(({ id, name, lang, field, englishLevel, startDate, weeks, plan, checkins }) => ({ id, name, lang, field, englishLevel, startDate, weeks, plan, checkins })), rows: log }, null, 2), "application/json"); };
$("clearLog").onclick = () => { $("clearConfirm").hidden = false; };
$("clearNo").onclick = () => { $("clearConfirm").hidden = true; };
$("clearYes").onclick = () => { log = []; local.set("log", log); $("logCount").textContent = 0; $("clearConfirm").hidden = true; if (state.tab === "data") renderData(); toast("Log cleared"); };

/* ======================= start ======================= */
/* One-time tidy-up for readers saved by earlier versions: the week can no longer be set by hand, and a plan
   that was already saved keeps its start date. */
if (!local.get("planV3", false)) {
  for (const p of profiles) {
    delete p.weekOverride; delete p.papersPerWeek;
    if (p.started === undefined) p.started = log.some(r => r.profile === p.name && /^(profile-saved|plan-)/.test(r.type));
    if (!p.planSource) p.planSource = JSON.stringify(normalizePlan(p.plan, p.weeks)) === JSON.stringify(defaultPlan(p.weeks)) ? "default" : "edited";
  }
  saveProfiles(); local.set("planV3", true);
}
$("logCount").textContent = log.length;
renderHeader();
renderHelpPage();
const startTab = location.hash.slice(1);
const firstVisit = !local.get("visited", false);
local.set("visited", true);
showTab(TABS.includes(startTab) ? startTab : "reader");
if (state.tab !== "reader") ensureSample();
if (firstVisit) toast("This is the sample paper, already translated. Upload your own paper at the top; set your language and reading level in My plan.", 8000);
if (location.protocol === "file:") toast("Open TAPER through python run.py or the GitHub Pages address: browsers block parts of it on file:// pages.", 8000);
