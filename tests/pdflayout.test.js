import test from "node:test";
import assert from "node:assert/strict";
import { pageSetup, preamble, fitTables, takeFigures, assembleLatex, cleanPage, balanced } from "../src/pdfsource.js";
import { parseProject } from "../src/latex.js";

/* A page of body text as pdf.js reports it: one item per line of each column. */
function page({ W = 612, H = 792, left = 72, right = 72, top = 72, bottom = 72, size = 10, columns = 1, font = "CMR10", lines = 50 }) {
  const items = [], textW = W - left - right, gap = 18, colW = columns === 2 ? (textW - gap) / 2 : textW;
  for (let c = 0; c < columns; c++) for (let l = 0; l < lines; l++)
    items.push({ x: left + c * (colW + gap), y: top + l * ((H - top - bottom - size) / (lines - 1)), w: colW - (l % 7 === 6 ? colW * 0.4 : 0), h: size, chars: 80, font });
  items.push({ x: W / 2 - 100, y: 30, w: 200, h: 8, chars: 30, font });            // running header
  items.push({ x: left, y: top - 30, w: textW * 0.8, h: 17, chars: 40, font: "CMBX12" });   // a heading
  return { width: W, height: H, items };
}

test("page setup is read from where the text sits: size, margins, columns, font size and typeface", () => {
  const one = pageSetup([page({}), page({}), page({})]);
  assert.deepEqual({ w: one.paperW, h: one.paperH, two: one.twoColumn, pt: one.fontPt, family: one.family }, { w: 612, h: 792, two: false, pt: 10, family: "default" });
  for (const k of ["left", "right", "top", "bottom"]) assert.ok(Math.abs(one[k] - 72) <= 3, `${k} margin ${one[k]}`);

  const two = pageSetup([page({ W: 595.28, H: 841.89, left: 54, right: 54, size: 9, columns: 2, font: "NimbusRomNo9L-Regu" }), page({ W: 595.28, H: 841.89, left: 54, right: 54, size: 9, columns: 2, font: "NimbusRomNo9L-Regu" })]);
  assert.equal(two.twoColumn, true);
  assert.equal(two.family, "times");
  assert.equal(two.fontPt, 9);
  assert.ok(Math.abs(two.left - 54) <= 3 && Math.abs(two.paperW - 595.28) < 0.01);
  assert.equal(pageSetup([page({ font: "URWPalladioL-Roma" })]).family, "palatino");
  assert.equal(pageSetup([]), null);
  assert.equal(pageSetup([{ width: 612, height: 792, items: [] }]), null);
});

test("the rebuilt paper's preamble copies the setup", () => {
  const p = preamble({ paperW: 595.28, paperH: 841.89, left: 54, right: 54, top: 70, bottom: 70, fontPt: 9, twoColumn: true, family: "times" });
  assert.match(p, /\\documentclass\[10pt,twocolumn\]\{article\}/);
  assert.match(p, /paperwidth=595\.28bp,paperheight=841\.89bp,left=54bp,right=54bp,top=70bp,bottom=70bp/);
  assert.match(p, /\\usepackage\{mathptmx\}/);          // assemble.js keeps Times for the translation when it sees this
  assert.match(p, /\\AtBeginDocument\{\\small\}/);
  assert.match(preamble(null), /\\documentclass\[11pt\]\{article\}\n\\usepackage\[margin=1in\]\{geometry\}/);
  assert.match(preamble(null), /\\newenvironment\{taperfit\}/);
});

test("tables are boxed so that wide ones shrink to fit, and many-column tables span both columns", () => {
  const small = "\\begin{table}[htbp]\\centering\\caption{T}\\begin{tabular}{lr}a & b\\\\\\end{tabular}\\end{table}";
  const big = "\\begin{table}[htbp]\\caption{Big}\\begin{tabular}[t]{l@{}rrrr p{2cm} c}a&b&c&d&e&f&g\\\\ \\begin{tabular}{c}x\\end{tabular}\\\\\\end{tabular}\\end{table}";
  const one = fitTables(small + big);
  assert.equal(one.match(/\\begin\{taperfit\}/g).length, 2);       // the nested tabular is not boxed again
  assert.equal(one.match(/\\end\{taperfit\}/g).length, 2);
  assert.ok(balanced(one));
  assert.doesNotMatch(one, /table\*/);
  const two = fitTables(small + big, true);
  assert.match(two, /\\begin\{table\}\[htbp\]\\centering\\caption\{T\}/);   // two columns: stays in its column
  assert.match(two, /\\begin\{table\*\}\[htbp\]\\caption\{Big\}[\s\S]*\\end\{table\*\}/);
  assert.match(fitTables("\\begin{table}\\begin{tabular*}{\\linewidth}{lrrrrrr}a\\end{tabular*}\\end{table}", true), /table\*/);
});

test("in a two-column paper a graphic wider than a column spans both", () => {
  const wide = takeFigures("\\taperfigure{0.1}{0.1}{0.9}{0.3}{Figure 1: Wide.}", 1, true);
  assert.match(wide.tex, /\\begin\{figure\*\}[\s\S]*width=0\.95\\linewidth[\s\S]*\\end\{figure\*\}/);
  const narrow = takeFigures("\\taperfigure{0.1}{0.1}{0.45}{0.3}{Figure 2: Narrow.}", 1, true);
  assert.match(narrow.tex, /\\begin\{figure\}\[htbp\]/);
  assert.match(narrow.tex, /width=0\.85\\linewidth/);
});

test("a rebuilt two-column paper parses, and table cells are kept rather than translated", () => {
  const pages = [cleanPage("\\title{T}\\author{A}\\section{Results}\nThe table shows accuracy.\n\\begin{table}[htbp]\\centering\\caption{Accuracy of each system.}\\begin{tabular}{lrrrrr}\\toprule System & A & B & C & D & E \\\\ \\midrule Baseline model & 1 & 2 & 3 & 4 & 5 \\\\ \\bottomrule\\end{tabular}\\end{table}\nAfter the table.")];
  const tex = assembleLatex(pages, "x", { paperW: 612, paperH: 792, left: 54, right: 54, top: 72, bottom: 72, fontPt: 10, twoColumn: true, family: "default" });
  assert.match(tex, /^\\documentclass\[10pt,twocolumn\]\{article\}/);
  assert.match(tex, /\\begin\{table\*\}[\s\S]*\\begin\{taperfit\}\\begin\{tabular\}/);
  assert.match(tex, /\\caption\*\{Accuracy of each system\.\}/);   // the printed label is in the caption; LaTeX adds none
  assert.doesNotMatch(tex, /\\caption\{/);
  const doc = parseProject({ "main.tex": new TextEncoder().encode(tex) });
  const text = doc.sents.map(s => s.en).join(" | ");
  assert.match(text, /The table shows accuracy\./);
  assert.match(text, /Accuracy of each system\./);          // the caption is translated
  assert.doesNotMatch(text, /Baseline model/);             // the cells are not
});
