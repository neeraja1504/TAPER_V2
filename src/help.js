/* In-app help. Each topic is shown in the "? Help" drawer (the topic for the page you are on) and on the Help page.
 * Keep this in step with docs/USER_GUIDE.md. Screenshots live in docs/help/ and are retaken with
 * tools/help_screenshots.mjs after the interface changes. */

const shot = (file, alt, caption) => `<figure><img src="docs/help/${file}" alt="${alt}" loading="lazy"><figcaption>${caption}</figcaption></figure>`;

export const TOPICS = [
  { id: "start", title: "Getting started", html: `
<p>TAPER shows an English research paper in your own language, then adds a little more English each week until you are reading the original. Technical terms stay in English from the start, because that is the vocabulary you need.</p>
${shot("read.png", "The Read page: one row of controls, then the translated paper on the left and the English original on the right", "The Read page. The sample paper opens here the first time, already translated.")}
<ol>
<li><b>Read.</b> TAPER opens on the <a href="#reader">Read</a> page with a sample paper that is already translated into every language. Nothing to set up.</li>
<li><b>Choose your language.</b> Pick it in the <b>Language</b> menu, and set it as your own in <a href="#plan">My plan</a>.</li>
<li><b>Bring your own paper.</b> Press <b>Upload a paper</b> and choose the paper's PDF. TAPER offers to translate it. This step needs a model key, added once in <a href="#settings">Settings</a>.</li>
</ol>
<p>Every paper is translated <b>once</b> per language. Opening it again and changing how much English you read never cost credits.</p>` },

  { id: "read", title: "Reading a paper", html: `
<p>The translation is on the left and the English original on the right. Each scrolls on its own.</p>
<ul>
<li><b>Paper</b> appears once you have more than one paper, and switches between them.</li>
<li><b>Language</b> switches the translation. A language marked <em>not translated yet</em> opens the offer to translate the paper into it.</li>
<li><b>Show only the translation / Show only the English original</b>, at the top of each paper, gives that paper the whole window. Press <b>Show both papers</b> to go back.</li>
<li><b>− and +</b> make the pages smaller or larger. Pages start at the width of their panel.</li>
<li><b>Download</b> saves the paper at your current reading level as a PDF, or as LaTeX source (.zip, with fonts) to compile yourself or in Overleaf with the XeLaTeX compiler.</li>
</ul>
${shot("term.png", "A technical term clicked in the translated paper, with a small box showing the English term, its translation and a definition in the reader's language", "Click a coloured term to see it in both languages, with a definition in your language.")}
<p><b>Coloured terms</b> are technical terms: blue when shown in English, amber when translated. Click one to see both, with a short definition in your language and in English.</p>
<p>How much of the paper is in English is your <b>reading level</b>. It is shown at the top right and changed in <a href="#plan">My plan</a>.</p>` },

  { id: "translate", title: "Uploading and translating a paper", html: `
<p>Press <b>Upload a paper</b> and choose the paper's <b>PDF</b>, or drop the file anywhere on the Read page. What happens next depends on the paper:</p>
<ul>
<li><b>A PDF from arXiv.</b> TAPER reads the arXiv number printed on the first page and fetches the paper's LaTeX source by itself. This gives the most exact result and costs nothing extra.</li>
<li><b>Any other PDF.</b> The translator model reads the PDF page by page and copies out the text, equations and tables. Figures are cut out of the pages. TAPER copies the paper's page size, margins, columns and typeface, and shrinks wide tables to fit, but line and page breaks will differ from the original. This costs one model call per page, and small mistakes are possible, so the original stays beside the translation for you to check.</li>
<li><b>LaTeX source.</b> If you have it, upload it just as it is: .tar.gz (what arXiv's <em>Download source</em> gives), .zip, .gz or .tex. There is no need to unpack or re-zip anything.</li>
</ul>
${shot("translate.png", "After uploading a paper that is not translated yet: its title, size, the models that will be used, a cost estimate and one Translate button", "A paper that is not in your language yet. One button translates it.")}
<p>If the paper is already translated into the chosen language it simply opens. Otherwise TAPER shows what it found and one button: <b>Translate into …</b>. While it works you will see:</p>
<ol>
<li><b>Reading the PDF</b> (only for a PDF without LaTeX source): the model copies out each page.</li>
<li><b>Glossary</b>: the translator lists the paper's technical terms with their standard translation and a definition in your language.</li>
<li><b>Glossary check</b>: the verifier corrects wrong terms and removes words that are not technical terms.</li>
<li><b>Translating</b>: sentences are translated in batches.</li>
<li><b>Checking</b>: each sentence is checked automatically, then by the verifier model. Sentences that fail are tried again, and left in English if they still fail.</li>
</ol>
<p>Equations, citations, references, tables, code and figures are never rewritten: they are set aside and put back exactly. You can press <b>Stop translating</b> at any time. Finished work is kept, and <b>Resume translating</b> continues where it stopped.</p>
<p>The button is grey until a model key is set. The message under it says what is missing, with a link to <a href="#settings">Settings</a>.</p>` },

  { id: "plan", title: "My plan and reading level", html: `
${shot("plan.png", "My plan: a Reading level menu, then About you with name, native language, field, number of weeks, a slider for how hard English papers are, and one Save button", "My plan. The reading level at the top applies as soon as you change it.")}
<p><b>Reading level</b> is how much of each paper is in English. It has two parts:</p>
<ul>
<li><b>Technical terms</b>: translated · translated with the English term in brackets · kept in English.</li>
<li><b>Sentences in English</b>: the share of sentences shown in the original English. The shortest sentences switch first, and a sentence that is English at one level stays English at every higher level.</li>
</ul>
<p>Leave the menu on <b>Follow my plan</b> and the level rises by itself each week. Or choose one level to always use, or <b>Custom level…</b> to set both parts yourself. The change applies at once and is free. Go back to Read to see it.</p>
<p><b>About you</b> is filled in once: your name or participant ID, native language, field, how many weeks you want to take to reach full English, and how hard English papers are for you now. Answer <b>Yes</b> to <em>Is there anything else the plan should consider?</em> to add a note in your own words.</p>
<p>Press <b>Save my plan</b>. The plan starts on the day you first save it. If a model is set up in Settings, TAPER asks it to fit the weeks to your answers and your note, and tells you what it decided. Without a model you get the standard plan: technical terms in English in week 1, then an even rise to full English in the last week.</p>
<p><b>Week-by-week plan (optional)</b> at the bottom shows every week and lets you edit one by hand, go back to the standard plan, or restart from week 1.</p>
<p>Several people can share one computer: each reader has their own plan (the <b>Reading as</b> menu at the top). Stored papers are shared, so nobody pays twice for the same paper.</p>` },

  { id: "keys", title: "API keys and models", html: `
<p>Translating your own papers uses a language model with your own key. TAPER calls the provider straight from your browser. Supported:</p>
<ul>
<li><b>Anthropic (Claude)</b>: default <code>claude-opus-5-5</code>. Keys: platform.claude.com.</li>
<li><b>OpenAI</b>, <b>Google Gemini</b>, <b>OpenRouter</b>: paste a key, then <em>Load the model list</em> and pick one.</li>
<li><b>Custom / local</b>: any OpenAI-compatible server, e.g. Ollama (<code>http://localhost:11434/v1</code>; start Ollama with <code>OLLAMA_ORIGINS=*</code> so the browser may call it).</li>
</ul>
${shot("keys.png", "Settings: a row for each provider's API key, then the translator and verifier model boxes", "Settings. Paste one key, then choose a translator and a verifier.")}
<p><b>Translator and verifier:</b> the translator writes the glossary and the translation, and fits your plan. The verifier checks the glossary and every sentence. They can be different providers. Untick <em>Have the verifier model check every translation</em> to skip checking and use fewer credits.</p>
<p><b>Keys are stored</b> only in this browser: until the tab closes by default, or on this device if you tick <em>Remember keys</em>. They are sent only to the provider you chose. Do not tick it on a shared computer.</p>` },

  { id: "compile", title: "Compiling the PDF", html: `
<p>Translated papers are compiled with <b>XeLaTeX</b> (needed for Chinese, Japanese, Korean, Hindi and Vietnamese fonts). TAPER can compile in two ways:</p>
<ul>
<li><b>Local helper</b> (most reliable): run <code>python run.py</code>. It uses latexmk + XeLaTeX from MacTeX / TeX Live, or Tectonic, if installed. To use it from the GitHub Pages site, run <code>python run.py --cors</code> and set the helper address in Settings to <code>http://localhost:8000</code>.</li>
<li><b>In the browser</b>: BusyTeX (TeX Live 2026 in WebAssembly). Nothing to install, but the first compile downloads about 235 MB (the TeX engine and the common LaTeX packages), and a paper that needs less common packages downloads about 340 MB more once. The browser caches everything. EPS figures and a few rare packages will not compile this way.</li>
</ul>
<p><em>Auto</em> uses the local helper when it answers and the browser otherwise. If a compile fails, the paper's panel shows the reason and the log, with a button to try again and one to download the LaTeX source to compile in Overleaf (set the compiler to XeLaTeX).</p>
<p>The original English PDF is compiled with the paper's own engine (usually pdfLaTeX), or you can upload the PDF from arXiv instead.</p>` },

  { id: "stored", title: "Stored papers and credits", html: `
<p>Every paper you upload is kept in this browser with its translations and the levels you have opened, so reading it again is free. Use the <b>Paper</b> menu on the Read page to switch between papers.</p>
${shot("stored.png", "Settings, Papers stored in this browser: each paper with the languages it is translated into and a Delete button, then Back up and Restore buttons", "Settings → Papers stored in this browser.")}
<ul>
<li>Uploading the same .zip again is recognised, so nothing is translated twice.</li>
<li><b>Delete</b> removes a paper and all its translations from this browser.</li>
<li><b>Back up all papers (.zip)</b> saves everything to one file. <b>Restore from a backup</b> adds it back, here or in another browser.</li>
<li>If nothing is stored, the sample paper comes back when you open Read.</li>
</ul>
<p>Clearing the browser's site data deletes stored papers, so make a backup now and then.</p>` },

  { id: "data", title: "Study data", html: `
<p>For the course study, TAPER logs what happens while you read: opening papers, level changes, term lookups, reading time and plan changes. Each row has the reader and the week.</p>
<p>The log is kept in the background. The research team exports it as CSV or JSON from <b>Settings → Study data</b> after each session (<b>View the log</b> shows it). It stays in this browser until it is deleted. API keys and paper text are never written to the log.</p>` },

  { id: "privacy", title: "Privacy and costs", html: `
<ul>
<li>Paper text goes only to the model provider you choose. Nothing is sent anywhere else, except font and TeX downloads from public CDNs and, for in-browser compiling, package files fetched from the TeX Live mirror set in Settings.</li>
<li>Costs depend on the provider and model. Before you translate, TAPER shows an estimate of the number of calls and tokens. A typical 10-page paper is roughly 20–60 calls.</li>
<li>Machine translation is a starting point. Ask a native speaker to check papers used in a study.</li>
</ul>` },

  { id: "trouble", title: "Troubleshooting", html: `
<ul>
<li><b>The Translate button is grey</b>: read the message under it. Usually a key is missing: open Settings and paste the key for the provider you selected.</li>
<li><b>401 / 403</b>: the key is wrong, expired or has no credit. <b>429</b>: rate limit; TAPER waits and retries automatically.</li>
<li><b>"The translator model must be one that can read images"</b>: reading a PDF that has no LaTeX source sends each page to the model as a picture. Choose a model that accepts images, or upload the paper's LaTeX source instead.</li>
<li><b>A PDF from arXiv was read page by page instead of using its source</b>: fetching the source needs TAPER running on your computer (<code>python run.py</code>). On the website, download the source from arXiv and upload that file as it is.</li>
<li><b>No .tex file was found</b>: a source upload must contain a .tex file with <code>\\documentclass</code> and <code>\\begin{document}</code>. If several do, choose the right one in the list.</li>
<li><b>Compile failed</b>: read the log excerpt. Common causes are EPS figures (convert to PDF), packages the browser engine lacks (use the local helper or Overleaf), or a custom class that needs pdfLaTeX. You can still download the LaTeX source.</li>
<li><b>Ollama / local model gives a network error</b>: start it with <code>OLLAMA_ORIGINS=*</code>.</li>
<li><b>The page is blank</b> when opened as a file: use <code>python run.py</code> or the GitHub Pages address. Browsers block modules on file:// pages.</li>
<li><b>Everything disappeared</b>: browser storage was cleared. Restore your last backup in Settings.</li>
</ul>` }
];

/* The four topics a reader needs are also available in every language TAPER translates into (src/help/<code>.js).
   Setup topics stay in English. */
export const LOCALIZED = ["start", "read", "translate", "plan"];
const loaded = {};
export async function topicsFor(lang) {
  if (!lang || lang === "en") return TOPICS;
  if (!(lang in loaded)) { try { loaded[lang] = (await import(`./help/${lang}.js`)).default; } catch { loaded[lang] = null; } }
  const tr = loaded[lang];
  return tr ? TOPICS.map(t => LOCALIZED.includes(t.id) && tr[t.id]?.html ? { ...t, title: tr[t.id].title || t.title, html: tr[t.id].html, lang } : t) : TOPICS;
}

export const TAB_TOPIC = { reader: "read", plan: "plan", settings: "keys", data: "data", help: "start" };
