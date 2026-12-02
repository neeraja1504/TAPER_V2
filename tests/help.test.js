import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./helpers.js";
import { TOPICS, LOCALIZED, topicsFor } from "../src/help.js";
import { LANGS } from "../src/langs.js";

const tags = html => [...html.matchAll(/<\/?([a-z0-9]+)/g)].map(m => m[0]);
const attrs = (html, name) => [...html.matchAll(new RegExp(`${name}="([^"]*)"`, "g"))].map(m => m[1]);
const english = id => TOPICS.find(t => t.id === id);

test("every help picture exists", () => {
  for (const t of TOPICS) for (const src of attrs(t.html, "src")) assert.ok(fs.existsSync(path.join(ROOT, src)), src);
});

for (const code of Object.keys(LANGS)) {
  test(`the reader-facing help topics are translated into ${LANGS[code].name}, with the same structure, links and pictures`, async () => {
    const mod = (await import(`../src/help/${code}.js`)).default;
    for (const id of LOCALIZED) {
      const en = english(id), tr = mod[id];
      assert.ok(tr && tr.title && tr.html, `${code}.${id} is missing`);
      assert.notEqual(tr.html.trim(), en.html.trim(), `${code}.${id} is still English`);
      assert.deepEqual(tags(tr.html), tags(en.html), `${code}.${id}: HTML structure differs from the English topic`);
      assert.deepEqual(attrs(tr.html, "href"), attrs(en.html, "href"), `${code}.${id}: links differ`);
      assert.deepEqual(attrs(tr.html, "src"), attrs(en.html, "src"), `${code}.${id}: pictures differ`);
    }
    const topics = await topicsFor(code);
    assert.equal(topics.length, TOPICS.length);
    assert.equal(topics.find(t => t.id === "read").lang, code);
    assert.equal(topics.find(t => t.id === "keys").lang, undefined);   // setup topics stay in English
  });
}

test("an unknown language falls back to English help", async () => {
  assert.equal(await topicsFor("xx"), TOPICS);
  assert.equal(await topicsFor("en"), TOPICS);
});
