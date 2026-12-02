# Help in the reader's language

One file per language (`<code>.js`, the codes in `src/langs.js`), each with the four reader-facing help topics
translated from `src/help.js`: `start`, `read`, `translate`, `plan`. The other topics (keys, compiling, stored
papers, study data, privacy, troubleshooting) stay in English.

Rules for these files:

- Same HTML structure, links and pictures as the English topic. `tests/help.test.js` checks this.
- Names of buttons and menus stay in English, exactly as on screen (they are inside `<b>`), because the
  interface itself is in English.
- The translations were machine-written. Have a native speaker review a language before using it with participants.
