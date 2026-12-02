# TAPER user guide

TAPER (Translation-Assisted Progressive English Reading) helps researchers read English papers faster while they learn to read them in English. You give it a paper's LaTeX source. It translates the paper into your language once, then shows it to you at a level that moves toward English week by week. Technical terms always come first: they stay in English from the start, because most of them only really exist in English.

The same help, with pictures, is built into the app: the **? Help** button at the top right opens help for the page you are on, and there is a **Help** tab. The topics a reader needs (getting started, reading, uploading, My plan) are shown in the reader's own language, with a button to switch to English.

---

## 1. Opening TAPER

- **On the web:** open the GitHub Pages address your team shared.
- **On your computer:** in the project folder, run

  ```
  python run.py
  ```

  It opens `http://localhost:8000/index.html`. Keep using the same address and port: your papers are stored per address.

Do not open `index.html` by double-clicking it. Browsers block parts of the app on `file://` pages.

There are four tabs: **Read**, **My plan**, **Settings** and **Help**. Almost everything happens on Read.

## 2. Read

![The Read page](help/read.png)

TAPER opens on **Read**. The first time, it shows a short sample paper (*Grounding Answers in Retrieved Evidence*) that is already translated into all ten languages, so there is nothing to set up. If you ever delete every paper, the sample comes back.

The translation is on the left and the English original on the right.

| Control | What it does |
|---|---|
| **Paper** | Switches between your papers. It appears once you have more than one. |
| **Upload a paper** | Adds a paper from its PDF or its LaTeX source (section 3). |
| **Language** | Switches the translation. A language marked *not translated yet* opens the offer to translate the paper into it. |
| **−  +** | Make the pages smaller or larger. Pages start at the width of their panel. |
| **Download** | Saves the paper at your current reading level as a **PDF** or as **LaTeX source (.zip)**. The .zip includes the fonts; compile it with XeLaTeX (`latexmk -xelatex main.tex`, `tectonic main.tex`, or Overleaf with the XeLaTeX compiler). |
| **Show only the translation** / **Show only the English original** | At the top of each paper. Gives that paper the whole window; **Show both papers** goes back. |

**Coloured terms** are technical terms: blue when shown in English, amber when translated. Click one to see both languages, with a definition in your language and the English definition underneath.

![A term clicked in the paper](help/term.png)

How much of the paper is in English is your **reading level**. It is shown at the top right (for example *Week 2 of 12: 10% English*). Click it, or open **My plan**, to change it (section 4).

The sample translations were written for this demo and have not been reviewed by native speakers.

## 3. Uploading and translating your own paper

On **Read**, press **Upload a paper** and choose the paper's **PDF**, or drop the file anywhere on the page. What happens next depends on the paper:

| You upload | What TAPER does |
|---|---|
| A PDF from arXiv | Reads the arXiv number printed on the first page and fetches the paper's LaTeX source by itself. The most exact result, at no extra cost. This needs TAPER running on your computer (`python run.py`); on the website the PDF is read page by page instead. |
| Any other PDF | The translator model reads the PDF page by page and copies out the text, equations and tables; figures are cut out of the pages. TAPER copies the paper's page size, margins, one or two columns, font size and typeface, and shrinks wide tables to fit; line and page breaks will still differ from the original. One model call per page, with a model that can read images. Small mistakes are possible, so the uploaded PDF stays beside the translation for you to check. |
| LaTeX source | Used as it is: `.tar.gz` (what arXiv's *Download source* gives, with or without a file extension), `.zip`, `.tar`, `.gz` or `.tex`. No need to unpack or re-zip. |

If the paper is already translated into the language in the **Language** menu, it opens. Otherwise TAPER shows what it found, which models it will use, an estimate of calls, and one button: **Translate into …**.

![A paper that is not translated yet](help/translate.png)

Translating needs a model key, added once in **Settings** (section 5). Until then the button is grey and the message under it says what is missing.

While it works you will see the steps:

| Step | What happens |
|---|---|
| Reading the PDF | Only for a PDF with no LaTeX source: the model copies out each page. Pages already read are kept if you stop. |
| Glossary | The translator lists the paper's technical terms, their standard translation and a definition in your language. Always first. |
| Glossary check | The verifier corrects wrong translations and removes words that are not technical terms. |
| Translating | Sentences are translated in batches. Equations, citations, references, tables and code are never translated; they are protected and put back exactly. |
| Checking | Each sentence is checked automatically (protected parts, braces, LaTeX commands) and then by the verifier for meaning, terms and fluency. Sentences that fail go back to the translator (2 retries by default) and are left in English if they still fail. |

**Stop translating** at any time. Finished work is saved; **Resume translating** continues where it stopped. When it finishes, the paper opens.

To read the same paper in another language, pick it in the **Language** menu and press **Translate into …** again. If the zip holds several main `.tex` files, choose the right one in the list that appears.

## 4. My plan

![My plan](help/plan.png)

**Reading level** (top card) is how much of each paper is in English. It has two parts: how technical terms are shown (translated, translated with the English term in brackets, or kept in English) and the share of sentences shown in English. The shortest sentences switch to English first, and once a sentence is English it stays English at higher levels.

- **Follow my plan** raises the level by itself each week.
- Or pick one level to always use, from *All native* to *All English*.
- **Custom level…** sets both parts yourself.

A change applies at once and never uses model credits. Go back to Read to see it.

**About you** is filled in once:

1. Your name or participant ID, native language, field, and how many weeks you want to take to reach full English (12 by default).
2. How hard reading English papers is for you now (the slider).
3. *Is there anything else the plan should consider?* Answer **Yes** to add a note in your own words.
4. Press **Save my plan**.

The plan starts on the day you first save it. If a model is set up in Settings, TAPER asks it to fit the weeks to your answers and your note, and shows what it decided. If you change your answers later and save again, it fits the remaining weeks again. Without a model you get the standard plan: technical terms in English in week 1, then an even rise to full English in the last week.

**Week-by-week plan (optional)**, at the bottom, shows every week. There you can edit a week by hand (**Save these weeks**; hand-edited weeks are then kept), **Reset to the standard plan**, or **Restart from week 1 today**.

Several people can share one computer. Use the **Reading as** menu at the top to switch or add readers. Each reader has their own plan; stored papers are shared, so nobody pays twice for the same paper.

## 5. Settings

### Add a model

1. Paste an API key for at least one provider:

   | Provider | Where to get a key | Notes |
   |---|---|---|
   | Anthropic (Claude) | platform.claude.com | Default model `claude-opus-5-5` |
   | OpenAI | platform.openai.com | Press **Load the model list**, pick one |
   | Google Gemini | aistudio.google.com | Press **Load the model list**, pick one |
   | OpenRouter | openrouter.ai | Many models with one key |
   | Custom / local | — | Any OpenAI-compatible server, e.g. Ollama at `http://localhost:11434/v1` (start it with `OLLAMA_ORIGINS=*`) |

2. Choose the **translator** and the **verifier**:
   - The **translator** writes the glossary and the translation, and fits your plan.
   - The **verifier** checks the glossary and every translated sentence. It can be a different provider. Untick **Have the verifier model check every translation** to skip checking.
3. Press **Test this model** next to each to make sure the key and model work.

Keys are kept only in your browser: for this tab by default, or on this device if you tick **Remember keys**. They are sent only to the provider you chose.

### Papers stored in this browser

Every paper you upload is kept with its translations, so reading it again is free and uploading the same .zip again is recognised.

- **Delete** removes a paper and all its translations.
- **Back up all papers (.zip)** saves everything (sources, translations, original PDFs) to one file. **Restore from a backup** adds such a file back, here or in another browser.

Papers live in your browser. Clearing site data deletes them, so make a backup now and then.

## 6. Compiling: what you need

The translated paper is compiled with XeLaTeX. There are two ways:

| | Local helper | In the browser |
|---|---|---|
| How | `python run.py`, with MacTeX / TeX Live (latexmk + XeLaTeX) or Tectonic installed | Nothing to install (BusyTeX: TeX Live 2026 in WebAssembly) |
| First run | Instant | Downloads ~235 MB of TeX files once (plus ~340 MB if a paper needs less common packages); the browser caches them |
| Coverage | Any paper your TeX installation can build | Most papers; EPS figures and rare packages can fail |

**Settings → Compiling PDFs → Compile with** chooses: *Auto* (helper if running, otherwise browser), *Local helper only*, or *Browser only*.

To use your computer's LaTeX from the GitHub Pages site, run `python run.py --cors` and set **Local helper address** to `http://localhost:8000`.

Install a compiler:

- macOS: `brew install tectonic`, or MacTeX from tug.org/mactex
- Windows: MiKTeX or TeX Live, or Tectonic
- Linux: `sudo apt install latexmk texlive-xetex texlive-latex-extra`, or Tectonic

## 7. Study data

TAPER logs, per reader and week, in the background (there is no tab for it):

- opening papers
- reading level and layout changes
- reading time
- term lookups
- plan saves and changes
- compiles and downloads

Export it from **Settings → Study data** (**Download the log (CSV)** or **Download the log (JSON)**) after each session; **View the log** shows the rows. API keys and paper text are never logged.

## 8. Troubleshooting

| Problem | What to do |
|---|---|
| The Translate button is grey | Read the message under it. Usually: Settings → paste the key for the provider you selected |
| 401 / 403 | Key wrong, expired, or out of credit |
| 429 | Rate limit. TAPER waits and retries; lower *Parallel requests* in Settings if it keeps happening |
| "No .tex file was found" | A source upload needs a `.tex` with `\documentclass` and `\begin{document}` |
| An arXiv PDF was read page by page | Fetching the source needs `python run.py`. On the website, download the source from arXiv and upload that file as it is |
| Reading a PDF fails at once | The translator model must accept images. Choose one that does, or upload the LaTeX source |
| Compile failed | Read the log excerpt shown. Convert EPS figures to PDF; use the local helper or Overleaf for unusual packages; you can always download the LaTeX source |
| Original failed to compile | Upload the original PDF (e.g. from arXiv) with **Upload the original PDF instead** |
| Ollama gives a network error | Start Ollama with `OLLAMA_ORIGINS=*` |
| Blank page | Use `python run.py` or the web address, not a `file://` page |
| My papers are gone | Browser storage was cleared, or you are on a different port or address. Restore your last backup in Settings |

## 9. Good to know

- Machine translation is a starting point. Have a native speaker check papers used in a study.
- Paper text goes only to the model provider you chose. Fonts and TeX files come from public CDNs.
- Right-to-left languages (Arabic, Persian, Hebrew) are not supported yet.
