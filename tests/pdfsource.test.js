import test from "node:test";
import assert from "node:assert/strict";
import { pagePrompt, cleanPage, balanced, plainPage, takeFigures, assembleLatex } from "../src/pdfsource.js";
import { parseProject } from "../src/latex.js";

test("the page prompt asks for raw LaTeX and carries the page's text layer", () => {
  const p = pagePrompt(2, 9, "some text layer");
  assert.equal(p.raw, true);
  assert.match(p.prompt, /page 2 of 9/);
  assert.match(p.prompt, /some text layer/);
  assert.doesNotMatch(pagePrompt(1, 1).prompt, /Text layer/);
});

test("a page is tidied: fences, preamble, title, author, references and the continuation mark", () => {
  const p = cleanPage("```latex\n\\documentclass{article}\\begin{document}\n\\title{A {Nested} Title}\n\\author{A. One \\and B. Two}\n\\maketitle\n\\begin{abstract}Short.\\end{abstract}\n\\tapref{[1] X. Author. A paper. 2020.}\n\\end{document}\n```");
  assert.equal(p.title, "A {Nested} Title");
  assert.equal(p.author, "A. One \\and B. Two");
  assert.deepEqual(p.refs, ["[1] X. Author. A paper. 2020."]);
  assert.equal(p.tex, "\\begin{abstract}Short.\\end{abstract}");
  assert.equal(p.cont, false);
  const q = cleanPage("%%CONT\nrest of the sentence.");
  assert.equal(q.cont, true); assert.equal(q.tex, "rest of the sentence.");
});

test("commands that read files or redefine TeX are removed from transcribed pages", () => {
  const p = cleanPage("Text \\input{/etc/passwd} more \\def\\x{y} \\usepackage{shellesc} \\write18{rm} \\catcode`\\@=11 end \\tapref{\\input{secret}}");
  for (const bad of ["\\input", "\\def", "\\usepackage", "\\write", "\\catcode"]) assert.ok(!p.tex.includes(bad), bad);
  assert.ok(!p.refs[0].includes("\\input"));
  assert.match(p.tex, /^Text .*end$/s);
});

test("unbalanced pages are detected", () => {
  assert.ok(balanced("A $x^2$ and \\begin{equation}a\\tag{1}\\end{equation} with 50\\% and \\{ok\\}."));
  assert.ok(!balanced("\\textbf{open"));
  assert.ok(!balanced("\\begin{itemize}\\item a"));
  assert.ok(!balanced("\\begin{equation}a\\end{align}"));
  assert.ok(!balanced("cost is $5 only"));
  assert.ok(balanced("% a comment with { in it\nfine"));
});

test("plain-text fallback escapes LaTeX's special characters", () => {
  assert.equal(plainPage("50% of A_B & C\n\nnext {para}"), "50\\% of A\\_B \\& C\n\nnext \\{para\\}");
});

test("figure lines become crops and figure environments; nonsense boxes keep only the caption", () => {
  const { tex, figs } = takeFigures("Before.\n\\taperfigure{0.1}{0.2}{0.6}{0.5}{Figure 1: A \\emph{diagram}.}\nAfter.\n\\taperfigure{0.5}{0.5}{0.4}{0.9}{Figure 2: Broken.}", 3);
  assert.deepEqual(figs, [{ file: "taper-figs/p3-1.jpg", box: [0.1, 0.2, 0.6, 0.5] }]);
  assert.match(tex, /\\includegraphics\[width=0\.6\\linewidth\]\{taper-figs\/p3-1\.jpg\}\n\\caption\*\{Figure 1: A \\emph\{diagram\}\.\}/);
  assert.match(tex, /\\emph\{Figure 2: Broken\.\}/);
  assert.ok(balanced(tex));
});

test("pages join into a project the parser accepts, with sentences continued across a page break", () => {
  const pages = [
    cleanPage("\\title{Reading PDFs}\\author{A. Tester}\n\\begin{abstract}We study language models.\\end{abstract}\n\\section{Introduction}\nLanguage models are useful. This sentence continues"),
    cleanPage("%%CONT\nacross the page break. Then $E=mc^2$ holds [1].\n\\begin{equation}a=b\\tag{1}\\end{equation}\n\\tapref{[1] A. Author. A paper. 2020.}\n\\tapref{Unlabelled entry. 2021.}")
  ];
  const tex = assembleLatex(pages, "file name");
  assert.match(tex, /This sentence continues across the page break\./);
  assert.match(tex, /\\bibitem\[1\]\{tapref1\} A\. Author\. A paper\. 2020\./);
  assert.match(tex, /\\bibitem\{tapref2\} Unlabelled entry\. 2021\./);
  const doc = parseProject({ "main.tex": new TextEncoder().encode(tex) });
  assert.equal(doc.title, "Reading PDFs");
  const text = doc.sents.map(s => s.en).join(" | ");
  assert.match(text, /This sentence continues across the page break\./);
  assert.doesNotMatch(text, /A\. Author\. A paper/);          // the reference list is kept, not translated
  assert.equal(assembleLatex([cleanPage("Body only.")], "my_file").match(/\\title\{(.*)\}/)[1], "my\\_file");
});
