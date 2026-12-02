/* Papers that arrive as a PDF with no LaTeX source.
 *
 * TAPER translates LaTeX, because that is the only way to put equations, tables and references back exactly.
 * For a PDF, the translator model first reads each page (as an image, with the page's text layer as a spelling
 * aid) and writes it out as LaTeX. Figures are not redrawn: the model says where each one is on the page and
 * TAPER crops it from the page picture. The pages are then joined into one small LaTeX project, which goes
 * through the same pipeline as any uploaded source.
 *
 * This file has no DOM or network code, so it can be unit-tested; app.js renders pages and calls the model.
 */

export const FIG_DIR = "taper-figs/";

export function pagePrompt(n, total, textLayer = "") {
  return {
    raw: true, maxTokens: 12000,
    system: "You convert pages of research papers into LaTeX, exactly and completely. You never summarise, skip, translate or correct the text.",
    prompt: `The image is page ${n} of ${total} of a research paper. Write this page as LaTeX body text: no preamble, no \\begin{document}.

Rules:
1. Copy all body text word for word, in reading order (with two columns: the whole left column, then the right).
2. Headings become \\section{...}, \\subsection{...} or \\subsubsection{...}, without their printed numbers. The abstract goes in \\begin{abstract}...\\end{abstract}.
3. On page 1 only, start with the paper's \\title{...} and \\author{...} (authors separated by \\and; affiliations after \\\\).
4. Maths: inline as $...$; displayed equations in \\begin{equation}...\\end{equation} or \\begin{align}...\\end{align}, keeping a printed equation number with \\tag{...}. Use only amsmath and amssymb commands.
5. Keep citations and cross-references exactly as printed, as plain text: [12], (Smith et al., 2020), Figure 3, Eq. (2).
6. Figures (plots, diagrams, photographs): do not describe or redraw them. Where one appears, write one line
   \\taperfigure{x0}{y0}{x1}{y1}{its caption}
   where the four numbers are the left, top, right and bottom edges of the graphic itself (without the caption), as fractions of the page width and height from 0 to 1.
7. Tables: \\begin{table}[htbp]\\centering\\caption{the caption exactly as printed, with its label, e.g. Table 2: ...}\\begin{tabular}{...} ... \\end{tabular}\\end{table}, with \\toprule, \\midrule and \\bottomrule. Copy every row and column; never shorten a table.
8. Footnotes: \\footnote{...} at their mark. Lists: itemize or enumerate. Code and pseudocode: verbatim.
9. Reference list: do not write the heading. Write each entry on its own line as \\tapref{the entry exactly as printed, including its label}.
10. Leave out running headers and footers, page numbers, line numbers, watermarks and anything printed sideways in the margin.
11. If the page starts in the middle of a paragraph that began on the previous page, make the first line exactly %%CONT
12. Escape the characters % & # _ $ { } ~ ^ \\ when they are ordinary text.

Return only the LaTeX: no explanations and no code fences.${textLayer.trim() ? `

Text layer of this page, to help with spelling (its order may be wrong; the image decides layout and maths):
"""
${textLayer.trim().slice(0, 9000)}
"""` : ""}`
  };
}

/* Reads one balanced {...} group starting at s[i] === "{". Returns [content, indexAfter] or null. */
function group(s, i) {
  if (s[i] !== "{") return null;
  let depth = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === "\\") { k++; continue; }
    if (s[k] === "{") depth++;
    else if (s[k] === "}" && --depth === 0) return [s.slice(i + 1, k), k + 1];
  }
  return null;
}
/* Finds \name{a}{b}... with n groups. Calls fn(args, wholeMatch) for each and splices in what it returns. */
function replaceCommand(s, name, n, fn) {
  const re = new RegExp("\\\\" + name + "\\s*(?=\\{)", "g");
  let out = "", last = 0, m;
  while ((m = re.exec(s))) {
    let k = m.index + m[0].length;
    const args = [];
    for (let a = 0; a < n; a++) {
      while (a && /\s/.test(s[k] || "")) k++;
      const g = group(s, k);
      if (!g) break;
      args.push(g[0]); k = g[1];
    }
    if (args.length !== n) continue;
    out += s.slice(last, m.index) + fn(args);
    last = k; re.lastIndex = k;
  }
  return out + s.slice(last);
}

/* Commands a transcribed page has no business using. The LaTeX is compiled on the reader's computer, and the
   page text comes from a file somebody else wrote, so nothing that reads files or redefines TeX is let through. */
const FORBIDDEN = /\\(input|include|includeonly|InputIfFileExists|openin|openout|read|write|immediate|closein|closeout|catcode|csname|endcsname|usepackage|RequirePackage|documentclass|documentstyle|special|directlua|pdffiledump|pdfmdfivesum|verbatiminput|lstinputlisting|includepdf|def|gdef|edef|xdef|let|newcommand|renewcommand|providecommand|newenvironment|renewenvironment|makeatletter|makeatother)(?![a-zA-Z])\*?/g;

/* Tidies what the model returned for one page. → { tex, cont, title, author, refs } */
export function cleanPage(raw) {
  let t = String(raw || "").replace(/\r\n/g, "\n").trim();
  t = t.replace(/^```[a-zA-Z]*\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
  const bd = t.search(/\\begin\s*\{document\}/);
  if (bd >= 0) t = t.slice(bd).replace(/\\begin\s*\{document\}/, "");
  t = t.replace(/\\end\s*\{document\}[\s\S]*$/, "").replace(/\\maketitle\b/g, "").replace(/\\(clearpage|newpage|pagebreak)\b/g, "");
  let cont = false;
  if (/^%%\s*CONT\b/.test(t)) { cont = true; t = t.replace(/^%%\s*CONT\b[^\n]*\n?/, ""); }
  let title = "", author = "";
  t = replaceCommand(t, "title", 1, ([a]) => { if (!title) title = a.trim(); return ""; });
  t = replaceCommand(t, "author", 1, ([a]) => { if (!author) author = a.trim(); return ""; });
  const refs = [];
  t = replaceCommand(t, "tapref", 1, ([a]) => { if (a.trim()) refs.push(a.trim()); return ""; });
  t = t.replace(FORBIDDEN, "");
  title = title.replace(FORBIDDEN, ""); author = author.replace(FORBIDDEN, "");
  return { tex: t.replace(/\n{3,}/g, "\n\n").trim(), cont, title, author, refs: refs.map(r => r.replace(FORBIDDEN, "")) };
}

/* True when braces and \begin/\end pairs match, so one bad page cannot break the whole paper. */
export function balanced(tex) {
  let depth = 0;
  for (let k = 0; k < tex.length; k++) {
    if (tex[k] === "\\") { k++; continue; }
    if (tex[k] === "%") { while (k < tex.length && tex[k] !== "\n") k++; continue; }
    if (tex[k] === "{") depth++;
    else if (tex[k] === "}" && --depth < 0) return false;
  }
  if (depth) return false;
  const stack = [];
  for (const m of tex.matchAll(/\\(begin|end)\s*\{([^}]*)\}/g)) {
    if (m[1] === "begin") stack.push(m[2]);
    else if (stack.pop() !== m[2]) return false;
  }
  if (stack.length) return false;
  return (tex.replace(/\\\$/g, "").replace(/\$\$/g, "").match(/\$/g) || []).length % 2 === 0;
}

const ESC = { "\\": "\\textbackslash{}", "{": "\\{", "}": "\\}", "%": "\\%", "&": "\\&", "#": "\\#", "_": "\\_", "$": "\\$", "~": "\\textasciitilde{}", "^": "\\textasciicircum{}" };
export const escapeTex = s => String(s).replace(/[\\{}%&#_$~^]/g, c => ESC[c]);
/* Last resort for a page the model could not write as valid LaTeX: its plain text, as paragraphs. */
export function plainPage(textLayer) {
  return String(textLayer || "").split(/\n\s*\n/).map(p => escapeTex(p.replace(/\s+/g, " ").trim())).filter(Boolean).join("\n\n");
}

/* Turns the \taperfigure lines of one page into figure environments and a list of crops to make.
   In a two-column paper a graphic wider than a column spans both (figure*). */
export function takeFigures(tex, pageNo, twoColumn = false) {
  const figs = [];
  const out = replaceCommand(tex, "taperfigure", 5, ([x0, y0, x1, y1, caption]) => {
    const b = [x0, y0, x1, y1].map(Number);
    const ok = b.every(v => Number.isFinite(v) && v >= 0 && v <= 1) && b[2] - b[0] > 0.03 && b[3] - b[1] > 0.02;
    const cap = caption.trim();
    if (!ok) return cap ? `\n\n\\begin{center}\\emph{${cap}}\\end{center}\n\n` : "";
    const file = `${FIG_DIR}p${pageNo}-${figs.length + 1}.jpg`;
    figs.push({ file, box: b });
    const frac = b[2] - b[0], wide = twoColumn && frac > 0.55, env = wide ? "figure*" : "figure";
    // the graphic keeps about the share of the text width it had on the page
    const width = Math.max(0.3, Math.min(1, Math.round(frac * (twoColumn && !wide ? 2.4 : 1.2) * 20) / 20));
    return `\n\n\\begin{${env}}[htbp]\n\\centering\n\\includegraphics[width=${width}\\linewidth]{${file}}\n${cap ? `\\caption*{${cap}}\n` : ""}\\end{${env}}\n\n`;
  });
  return { tex: out.replace(/\n{3,}/g, "\n\n").trim(), figs };
}

/* Makes tables fit. Every outermost tabular is put in a box that is scaled down only when it is wider than the
   text (taperfit, defined in the preamble). In a two-column paper a table with six or more columns spans both. */
const TABULAR = /\\begin\s*\{tabular(\*?)\}\s*(?:\[[^\]]*\]\s*)?/;
/* Number of columns of the first tabular in a piece of LaTeX (0 when there is none). */
function tabularColumns(tex) {
  const m = TABULAR.exec(tex);
  if (!m) return 0;
  let g = group(tex, m.index + m[0].length);
  if (m[1] && g) g = group(tex, g[1] + (/^\s*/.exec(tex.slice(g[1]))[0].length));   // tabular*{width}{columns}
  return g ? (g[0].replace(/\{[^{}]*\}/g, "").match(/[lcrpmbXS]/g) || []).length : 0;
}
export function fitTables(tex, twoColumn = false) {
  const re = /\\(begin|end)\s*\{tabular\*?\}/g;
  let out = "", last = 0, depth = 0, m;
  while ((m = re.exec(tex))) {
    if (m[1] === "begin") {
      if (depth++ === 0) { out += tex.slice(last, m.index) + "\\begin{taperfit}" + m[0]; last = m.index + m[0].length; }
    } else if (depth > 0 && --depth === 0) { out += tex.slice(last, m.index) + m[0] + "\\end{taperfit}"; last = m.index + m[0].length; }
  }
  out += tex.slice(last);
  if (!twoColumn) return out;
  return out.replace(/\\begin\s*\{table\}([\s\S]*?)\\end\s*\{table\}/g, (whole, body) => tabularColumns(body) >= 6 ? `\\begin{table*}${body}\\end{table*}` : whole);
}

/* ---------- page setup, read from where the text sits in the PDF ---------- */
const quantile = (arr, q) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))] : 0; };
/* layouts: [{ width, height, items: [{ x, y, w, h, chars, font }] }] for some pages, in PDF points, y from the top.
   → { paperW, paperH, left, right, top, bottom, fontPt, twoColumn, family } or null when there is too little text. */
export function pageSetup(layouts) {
  const pages = (layouts || []).filter(p => p && p.items && p.items.length > 20);
  if (!pages.length) return null;
  // the body size is the text height that carries the most characters
  const bySize = new Map();
  for (const p of pages) for (const i of p.items) { const k = Math.round(i.h * 2) / 2; bySize.set(k, (bySize.get(k) || 0) + i.chars); }
  const bodyH = [...bySize.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const body = pages.map(p => p.items.filter(i => Math.abs(i.h - bodyH) <= 0.6 && i.chars > 3));
  // a first page has a title block and a last page may be half empty: judge margins on the fullest pages
  const order = pages.map((p, k) => [k, body[k].reduce((n, i) => n + i.chars, 0)]).sort((a, b) => b[1] - a[1]).slice(0, Math.max(1, Math.ceil(pages.length * 0.6))).map(x => x[0]);
  const W = pages[order[0]].width, H = pages[order[0]].height;
  const xs0 = [], xs1 = [], ys0 = [], ys1 = [];
  for (const k of order) for (const i of body[k]) { xs0.push(i.x); xs1.push(i.x + i.w); ys0.push(i.y); ys1.push(i.y + i.h); }
  if (xs0.length < 20) return null;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const left = clamp(quantile(xs0, 0.02), 28, 0.3 * W), right = clamp(W - quantile(xs1, 0.98), 28, 0.3 * W);
  // A short paper (a title block on page 1, a half-empty last page) makes the top and bottom look further in
  // than they are, so they are not allowed to be much larger than the side margins.
  const vmax = Math.min(0.25 * H, 1.3 * Math.max(left, right));
  const top = clamp(quantile(ys0, 0.01), 28, vmax), bottom = clamp(H - quantile(ys1, 0.99), 28, vmax);
  // two columns: text runs stay on one side of the middle, and plenty of them start right of it
  const mid = left + (W - left - right) / 2, gap = 0.012 * W;
  const runs = order.flatMap(k => body[k]).filter(i => i.w > 0.12 * W);
  const crossing = runs.filter(i => i.x < mid - gap && i.x + i.w > mid + gap).length, rightSide = runs.filter(i => i.x > mid - gap).length;
  const twoColumn = runs.length > 30 && crossing / runs.length < 0.08 && rightSide / runs.length > 0.3;
  // typeface: the family of the font that carries the body text
  const byFont = new Map();
  for (const k of order) for (const i of body[k]) byFont.set(i.font || "", (byFont.get(i.font || "") || 0) + i.chars);
  const font = [...byFont.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const family = /times|nimbus\s*rom|nimbusromno|termes|stix|newtx|txr|ptmr|tinos|liberation\s*serif/i.test(font) ? "times"
    : /palatino|palladio|pagella|pplr|newpx|pxr/i.test(font) ? "palatino" : "default";
  // a text item's height is close to the font's point size
  const fontPt = clamp(Math.round(bodyH), 9, 12);
  return { paperW: Math.round(W * 100) / 100, paperH: Math.round(H * 100) / 100, left: Math.round(left), right: Math.round(right), top: Math.round(top), bottom: Math.round(bottom), fontPt, twoColumn, family };
}

/* The preamble of the rebuilt paper. With a setup, it copies the original's paper size, margins, columns, font size
   and typeface; without one it is a plain article. */
export function preamble(setup) {
  const s = setup;
  const size = s ? (s.fontPt <= 9 ? "10pt" : s.fontPt + "pt") : "11pt";
  const lines = [`\\documentclass[${size}${s?.twoColumn ? ",twocolumn" : ""}]{article}`];
  lines.push(s ? `\\usepackage[paperwidth=${s.paperW}bp,paperheight=${s.paperH}bp,left=${s.left}bp,right=${s.right}bp,top=${s.top}bp,bottom=${s.bottom}bp]{geometry}` : "\\usepackage[margin=1in]{geometry}");
  if (s?.family === "times") lines.push("\\usepackage{mathptmx}");
  if (s?.family === "palatino") lines.push("\\usepackage{mathpazo}");
  if (s?.fontPt <= 9) lines.push("\\AtBeginDocument{\\small}");
  if (s?.twoColumn) lines.push("\\setlength{\\columnsep}{0.25in}");
  lines.push("\\usepackage{amsmath,amssymb}", "\\usepackage{graphicx}", "\\usepackage{booktabs}", "\\usepackage{caption}", "\\usepackage[hidelinks]{hyperref}",
    "% A table wider than the text is scaled down to fit; narrower ones are left alone.",
    "\\newsavebox{\\taperbox}",
    "\\newenvironment{taperfit}{\\begin{lrbox}{\\taperbox}}{\\end{lrbox}\\ifdim\\wd\\taperbox>\\linewidth\\resizebox{\\linewidth}{!}{\\usebox{\\taperbox}}\\else\\usebox{\\taperbox}\\fi}");
  return lines.join("\n");
}

/* One reference entry → a \bibitem that prints the label the paper printed, when it had one. */
function bibitem(entry, i) {
  const m = /^\s*\[([^\]]{1,24})\]\s*/.exec(entry) || /^\s*(\d{1,3})[.)]\s+/.exec(entry);
  return m ? `\\bibitem[${m[1]}]{tapref${i + 1}} ${entry.slice(m[0].length)}` : `\\bibitem{tapref${i + 1}} ${entry}`;
}

/* Joins the pages into the main .tex of a small project. pages: [{ tex, cont, title, author, refs }] in page order.
   setup (from pageSetup) carries the original's page setup over. */
export function assembleLatex(pages, fallbackTitle = "Untitled paper", setup = null) {
  const title = (pages.find(p => p.title)?.title || escapeTex(fallbackTitle)).replace(/\s+/g, " ");
  const author = pages.find(p => p.author)?.author || "";
  let body = "";
  for (const p of pages) {
    if (!p.tex) continue;
    body += !body ? p.tex : p.cont ? " " + p.tex : "\n\n" + p.tex;
  }
  body = fitTables(body, !!setup?.twoColumn);
  // captions are copied with the label the paper printed ("Table 2: ..."), so LaTeX must not number them again
  body = body.replace(/\\caption\s*(?=\{)/g, "\\caption*");
  const refs = pages.flatMap(p => p.refs || []);
  return `${preamble(setup)}
% This source was rebuilt by TAPER from a PDF, page by page. Check it against the original.
\\title{${title}}
\\author{${author}}
\\date{}

\\begin{document}
\\maketitle

${body}
${refs.length ? `\n\\begin{thebibliography}{99}\n${refs.map(bibitem).join("\n\n")}\n\\end{thebibliography}\n` : ""}
\\end{document}
`;
}
