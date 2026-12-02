import test from "node:test";
import assert from "node:assert/strict";
import zlib from "node:zlib";
import { sniff, untar, tidyFiles, readSource, arxivId, ARXIV_ID } from "../src/archive.js";

const enc = s => new TextEncoder().encode(s);
const TEX = "\\documentclass{article}\n\\begin{document}\nHello.\n\\end{document}\n";

/* A tar archive built by hand: one 512-byte header and padded data per file. */
function tar(entries) {
  const blocks = [];
  for (const [name, text, type = "0"] of entries) {
    const data = enc(text), h = new Uint8Array(512);
    h.set(enc(name).subarray(0, 100), 0);
    h.set(enc("0000644\0"), 100); h.set(enc("0000000\0"), 108); h.set(enc("0000000\0"), 116);
    h.set(enc(data.length.toString(8).padStart(11, "0") + "\0"), 124);
    h.set(enc("00000000000\0"), 136);
    h[156] = type.charCodeAt(0);
    h.set(enc("ustar\0" + "00"), 257);
    const body = new Uint8Array(Math.ceil(data.length / 512) * 512); body.set(data);
    blocks.push(h, body);
  }
  blocks.push(new Uint8Array(1024));
  const out = new Uint8Array(blocks.reduce((n, b) => n + b.length, 0));
  let off = 0; for (const b of blocks) { out.set(b, off); off += b.length; }
  return out;
}
const gz = b => new Uint8Array(zlib.gzipSync(b));

test("file types are recognised from their first bytes, not their names", () => {
  assert.equal(sniff(new Uint8Array([0x50, 0x4b, 3, 4, 0])), "zip");
  assert.equal(sniff(gz(enc("x"))), "gzip");
  assert.equal(sniff(enc("%PDF-1.5\n...")), "pdf");
  assert.equal(sniff(tar([["main.tex", TEX]])), "tar");
  assert.equal(sniff(enc(TEX)), "tex");
  assert.equal(sniff(enc("just some notes")), "unknown");
});

test("a tar keeps files, long names and nested folders", () => {
  const long = "sections/" + "a".repeat(120) + ".tex";
  const files = untar(tar([["paper/main.tex", TEX], ["././@LongLink", long + "\0", "L"], ["short", "body"], ["paper/fig/", "", "5"]]));
  assert.deepEqual(Object.keys(files).sort(), ["paper/main.tex", long].sort());
  assert.equal(new TextDecoder().decode(files["paper/main.tex"]), TEX);
  assert.equal(new TextDecoder().decode(files[long]), "body");
});

test("a single wrapping folder and Mac junk are removed", () => {
  assert.deepEqual(Object.keys(tidyFiles({ "paper/main.tex": 1, "paper/figs/a.pdf": 2, "__MACOSX/paper/._main.tex": 3 })).sort(), ["figs/a.pdf", "main.tex"]);
  assert.deepEqual(Object.keys(tidyFiles({ "main.tex": 1, "figs/a.pdf": 2 })).sort(), ["figs/a.pdf", "main.tex"]);
});

test("arXiv's source downloads open as they are: .tar.gz, a single gzipped .tex, a bare .tex", async () => {
  const unzip = async () => { throw new Error("not a zip"); };
  const a = await readSource(gz(tar([["main.tex", TEX], ["refs.bib", "@article{x}"]])), unzip);
  assert.equal(a.kind, "tar.gz"); assert.deepEqual(Object.keys(a.files).sort(), ["main.tex", "refs.bib"]);
  const b = await readSource(gz(enc(TEX)), unzip);
  assert.equal(b.kind, "tex.gz"); assert.equal(new TextDecoder().decode(b.files["main.tex"]), TEX);
  const c = await readSource(enc(TEX), unzip);
  assert.equal(c.kind, "tex");
  const d = await readSource(tar([["p/main.tex", TEX]]), unzip);
  assert.deepEqual(Object.keys(d.files), ["main.tex"]);
  assert.equal((await readSource(enc("%PDF-1.7 ..."), unzip)).kind, "pdf");
  assert.equal((await readSource(gz(enc("%PDF-1.7 ...")), unzip)).kind, "pdf-only");
  await assert.rejects(readSource(enc("hello"), unzip), /not a PDF or LaTeX source/);
});

test("the arXiv number is read from the first page or the file name", () => {
  assert.equal(arxivId("paper.pdf", "arXiv:1706.03762v7 [cs.CL] 2 Aug 2023 Attention Is All You Need"), "1706.03762v7");
  assert.equal(arxivId("x.pdf", "arXiv:hep-th/9901001v2 1 Jan 1999"), "hep-th/9901001v2");
  assert.equal(arxivId("2301.01234v2.pdf", ""), "2301.01234v2");
  assert.equal(arxivId("C:\\Downloads\\2301.01234 (1).pdf", ""), "2301.01234");
  assert.equal(arxivId("thesis-2024.12345.pdf", "no stamp here"), null);
  assert.equal(arxivId("notes.pdf", "Published in 2019.12345 copies"), null);
  for (const ok of ["1706.03762", "1706.03762v7", "hep-th/9901001", "math.AG/0601001v3"]) assert.match(ok, ARXIV_ID);
  for (const bad of ["../etc", "1706.03762/../x", "http://x", "1706"]) assert.doesNotMatch(bad, ARXIV_ID);
});
