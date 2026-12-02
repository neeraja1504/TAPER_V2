/* Reading whatever a reader uploads: a .zip, a .tar.gz / .tgz / .tar (what arXiv's "Download source" gives),
 * a single gzipped .tex, a bare .tex, or a PDF. Everything except the PDF becomes one { path: bytes } map. */

const dec = new TextDecoder();
const ascii = (b, from, to) => { let s = ""; for (let i = from; i < to && b[i]; i++) s += String.fromCharCode(b[i]); return s; };

/* "zip" | "gzip" | "tar" | "pdf" | "tex" | "unknown", from the first bytes rather than the file name
   (arXiv source downloads often have no extension at all). */
export function sniff(b) {
  if (b.length >= 4 && b[0] === 0x50 && b[1] === 0x4b && (b[2] === 3 || b[2] === 5) && (b[3] === 4 || b[3] === 6)) return "zip";
  if (b.length >= 2 && b[0] === 0x1f && b[1] === 0x8b) return "gzip";
  if (b.length >= 5 && ascii(b, 0, 5) === "%PDF-") return "pdf";
  if (b.length >= 262 && ascii(b, 257, 262) === "ustar") return "tar";
  const head = dec.decode(b.subarray(0, Math.min(b.length, 20000)));
  if (/\\documentclass|\\documentstyle|\\begin\s*\{document\}/.test(head)) return "tex";
  return "unknown";
}

export async function gunzip(bytes) {
  if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot open .gz files. Unpack the file and upload a .zip instead.");
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/* Minimal tar reader: regular files, GNU long names and pax path records. */
export function untar(b) {
  const files = {};
  let longName = null, paxPath = null;
  for (let off = 0; off + 512 <= b.length;) {
    const name = ascii(b, off, off + 100);
    if (!name && !b[off + 124]) break;                       // end-of-archive blocks
    const size = parseInt(ascii(b, off + 124, off + 136).trim() || "0", 8) || 0;
    const type = String.fromCharCode(b[off + 156] || 48);
    const prefix = ascii(b, off + 345, off + 500);
    const data = b.subarray(off + 512, off + 512 + size);
    off += 512 + Math.ceil(size / 512) * 512;
    if (type === "L") { longName = dec.decode(data).replace(/\0+$/, ""); continue; }
    if (type === "x") { const m = /\d+ path=([^\n]*)\n/.exec(dec.decode(data)); if (m) paxPath = m[1]; continue; }
    if (type === "g") continue;
    const path = (paxPath || longName || (prefix ? prefix + "/" + name : name)).replace(/^\.\//, "");
    longName = paxPath = null;
    if ((type === "0" || type === "\0" || type === "7") && path && !path.endsWith("/")) files[path] = new Uint8Array(data);
  }
  return files;
}

/* Drops junk entries and a single wrapping folder, so main.tex sits at the top either way. */
export function tidyFiles(files) {
  const out = {};
  for (const [p, v] of Object.entries(files)) if (!/(^|\/)(__MACOSX|\.DS_Store|\._)/.test(p)) out[p.replace(/\\/g, "/")] = v;
  const paths = Object.keys(out);
  if (paths.length) {
    const first = paths[0].split("/")[0] + "/";
    if (paths.every(p => p.startsWith(first))) return Object.fromEntries(paths.map(p => [p.slice(first.length), out[p]]));
  }
  return out;
}

/* Bytes of an uploaded source → { kind, files }. unzip(bytes) is passed in so this module needs no zip library.
   kind "pdf" comes back with no files: the caller decides what to do with a PDF. */
export async function readSource(bytes, unzip) {
  let kind = sniff(bytes);
  if (kind === "pdf") return { kind: "pdf", files: null };
  if (kind === "zip") return { kind, files: tidyFiles(await unzip(bytes)) };
  if (kind === "gzip") {
    const inner = await gunzip(bytes);
    const k = sniff(inner);
    if (k === "tar") return { kind: "tar.gz", files: tidyFiles(untar(inner)) };
    if (k === "pdf") return { kind: "pdf-only", files: null };   // arXiv sends this when a paper has no source
    if (k === "tex") return { kind: "tex.gz", files: { "main.tex": inner } };
    throw new Error("The .gz file does not contain LaTeX source.");
  }
  if (kind === "tar") return { kind, files: tidyFiles(untar(bytes)) };
  if (kind === "tex") return { kind, files: { "main.tex": bytes } };
  throw new Error("That file is not a PDF or LaTeX source. Upload the paper's PDF from arXiv, or its source as .zip, .tar.gz or .tex.");
}

/* The arXiv number of a paper, from its file name or the text of its first page ("arXiv:2301.01234v2 [cs.CL] ..."). */
export const ARXIV_ID = /^(\d{4}\.\d{4,5}|[a-z][a-z-]+(?:\.[A-Z]{2})?\/\d{7})(v\d+)?$/;
export function arxivId(fileName = "", text = "") {
  const stamped = /arXiv:\s*(\d{4}\.\d{4,5}|[a-z][a-z-]+(?:\.[A-Z]{2})?\/\d{7})(v\d+)?/i.exec(text);
  if (stamped) return stamped[1] + (stamped[2] || "");
  // a PDF saved from arXiv is named after its number, e.g. 2301.01234v2.pdf
  const m = /^(\d{4}\.\d{4,5})(v\d+)?$/.exec(fileName.replace(/^.*[\\/]/, "").replace(/\.pdf$/i, "").replace(/ ?\(\d+\)$/, ""));
  return m ? m[1] + (m[2] || "") : null;
}
