# casino-randomizer-3d

**The Requirements Draw** — a bilingual EquipLend defence question machine.
40 questions from `Assignment_1_EquipLend_Defence_Question_Bank.xlsx`; every question, hint and model answer is shown in **English and Russian**.
Software Architecture (APO 3215) · Assignment 1 · Astana IT University, 2026–2027.

Pull the lever. The reels lock to the card's **Q-number**. A card flies out of the machine carrying the bank's bilingual question. Scratch a foil for both-language hints; flip the card for the bank's model answer in English and Russian.

---

## Quick start

Open **`index.html`** in a modern browser. That is the whole installation.

```bash
git clone https://github.com/DiarCode/casino-randomizer-3d.git
cd casino-randomizer-3d
open index.html          # macOS; or double-click index.html
```

- No server, no build step, no network connection, no external assets are needed to use the machine.
- Fonts — including Cyrillic — styles, questions, sound synthesis and animation are embedded in one file.
- Works from `file://`, a USB stick, Moodle or an email attachment.
- Sound starts only after the first click or tap.

### Tooling requirements

| Tool | Needed for |
| --- | --- |
| Modern Chrome, Safari, Firefox or Edge | Opening `index.html` |
| Python 3 (stdlib only) | `npm run import`, `npm run serve` |
| Node.js 20+ and `npm install` | `npm run build`, `validate`, `export`, `npm test` |
| Google Chrome | Playwright verification (`CHROME_PATH` if not in `/Applications`) |

### Serve over HTTP

```bash
python3 scripts/serve.py 8080
# local: http://localhost:8080/
# phone: http://<your-LAN-IP>:8080/  (same Wi-Fi)
```

The server exposes only `index.html` (plus `/healthz`); the workbook, source and `Assignment.docx` are not served. Stop it with `Ctrl+C`, or if it is backgrounded: `lsof -ti tcp:8080 | xargs kill`.

---

## The interaction

| Action | How |
| --- | --- |
| Draw a card | Pull the lever, press the red jewel, or press `Space` / `Enter` when focus is not on a control |
| Read the question | English and Russian are stacked on the card; the bank ID is shown as `Q01`–`Q40` |
| Check the source | The card shows the bank's Source / Основа field and extracted T-turn chips |
| Get a hint | Scratch the red foil with mouse or finger; `Tab` to a foil and press `Enter` for keyboard |
| See the answer | Press **Reveal answer** to flip the card in 3D; the model answer is shown in English and Russian |
| Draw another | **Draw another** on either face |
| Close | `Esc`, the close button, or the backdrop |
| Field guide | Top-right **i** button, including the bank title, source and note |
| Sound | Top-right speaker button; preference remembered |
| Reset the deck | Top-right reset button — click twice to confirm |

The reel code matches the bank ID: `Q · 0 · 4` produces card **Q04**.

- **40 cards.** Every question is drawn once per pass; the deck reshuffles after all 40.
- **Bilingual by design.** The English question uses Fraunces; the Russian uses PT Serif. Hints and answers use Manrope with its Cyrillic companion.
- **Progress is local.** Deck order and position are stored in `localStorage`; reloading resumes.
- **The bank is the authority.** No question, hint or model answer is re-authored here — all 40 rows come from both language sheets.

---

## The bank

The workbook's own **Topic** column forms six visual groups:

| Code | English topic | Русская тема | Cards |
| --- | --- | --- | --- |
| `SCO` | Scope & stakeholders | Границы и стейкхолдеры | 5 |
| `FR` | Functional requirements | Функциональные требования | 10 |
| `NFR` | Non-functional requirements | Нефункциональные требования | 7 |
| `RSK` | Risks & conflicts | Риски и противоречия | 4 |
| `SMT` | SMART & SRS quality | SMART и качество SRS | 4 |
| `CHG` | Change request | Запрос на изменение | 10 |

The bank note states: **"40 questions. Q31–Q40 are hypothetical changes. Model answers guide assessment; justified alternatives are acceptable."** The machine uses the same note in both languages in its field guide.

Every card displays:

- the bilingual **topic** (English badge + Russian subtitle);
- the bank ID `Qxx`, which the reels reproduce;
- the **Source / Основа** field in both languages (where the Russian differs) plus any T1–T22 chips;
- the **English and Russian question**;
- two **scratch-off hints**, each in English and Russian;
- the **model answer in English and Russian** on the reverse;
- the source block again beside the model answer.

The 40-card deck covers scope, functional requirements, quality requirements, risks and conflicts, SMART/SRS quality, and ten hypothetical change requests that mirror the defence's impact-analysis challenge.

### Classroom use

- Project the machine; draw a card and give a student 60–120 seconds to answer from the transcript.
- Ask for the answer aloud before revealing either hint. The hints are on foil so they can be taken one at a time.
- Flip only after an attempt; compare both language versions of the bank's model answer.
- Use a `CHG` card (Q31–Q40) for a two-minute change-impact drill.
- Reset between sections.

- The official defence permits only the submitted PDF unless the instructor directs otherwise. This machine is for rehearsal, classroom questioning and feedback.
- The model answers are the bank's guidance; justified alternatives are explicitly acceptable.

---

## Excel-first workflow

`Assignment_1_EquipLend_Defence_Question_Bank.xlsx` is the single content source. The importer reads **both sheets** (Русский / English), pairs every row by ID, validates that all 40 IDs align and all fields are non-empty, groups the bank's Topic column, extracts T-turn references, and writes the generated deck.

```bash
npm run import     # parse the XLSX -> src/questions/bank.js
npm run validate   # structural checks: 40 rows, bilingual fields, categories, turns
npm run build      # inline questions, styles, fonts and app -> index.html
npm run export     # regenerate question-bank.md (printable bilingual handout)
npm test           # full Playwright verification of the built index.html
```

`npm install` is only needed for the Playwright test runner. `python3` (standard library only) is needed for the importer.

To change the content, edit the Excel workbook and run the sequence again. Do not hand-edit `src/questions/bank.js`; it is generated and says so at the top.

If you add rows, the importer expects `Q01`–`Q40` in both sheets and the six known English Topic labels; it fails loudly rather than guessing a mapping.

---

## Project layout

```
index.html                 ← the finished, self-contained bilingual machine
question-bank.md           ← printable export of all 40 cards in both languages
Assignment_1_EquipLend_Defence_Question_Bank.xlsx  ← content authority
src/
  template.html            ← page structure, card markup, SVG sprite
  styles/                  ← base, machine, card, responsive CSS
  questions/bank.js        ← generated from the XLSX (do not edit by hand)
  app/                     ← core, audio, confetti, reels, scratch, deck, controller
assets/fonts.css           ← embedded Fraunces, Manrope + Cyrillic, PT Serif (SIL OFL)
scripts/
  import-xlsx.py           ← Excel (RU/EN) → generated bank
  validate-questions.mjs   ← deck structure and bilingual completeness
  export-bank.mjs          ← generated bank → printable markdown
  build.mjs                ← inline sources into index.html
tests/
  verify.mjs               ← end-to-end Chrome test with screenshots
```

---

## Verification

`npm test` launches the real built `index.html` in Chrome and checks:

- landing composition, lever geometry, deck total **40**, no horizontal overflow;
- the field guide populates from the bank's bilingual title/source/note;
- lever lock, reel landing and the reels encoding the drawn **Q-number**;
- the card's English and Russian questions, Russian Cyrillic, source basis;
- scratch-to-reveal by pointer and by keyboard, with bilingual hint content;
- focus handoff, the 3D answer flip and both model-answer languages;
- draw-another, Escape close, persistence, two-click reset, rapid double activation;
- Space-to-draw and sound persistence;
- 40-card exhaustion, reshuffle announcement and restart;
- a 390 × 844 touch layout, including a real CDP touch-scratch gesture;
- the reduced-motion path;
- direct `file://` loading with no server;
- zero console errors or page exceptions.

Screenshots of each stage are written to `.artifacts/`.
Set `CHROME_PATH=/path/to/chrome` if Chrome is not in the default macOS location.

### Animation performance measurement

The machine has a reproducible resource harness. It measures the complete draw window (click → lever/reels → eject → 1.2 s settle tail):

```bash
# serve first: python3 scripts/serve.py 8080
npm run measure -- --runs 8
npm run measure -- --runs 5 --mobile
```

It records Chrome renderer/GPU/browser CPU time, main-thread task/script/style timings, rAF frame pacing, long tasks and Long Animation Frames, JS heap, DOM counters, Chrome RSS and the idle baseline after a warm-up. Raw JSON and a Markdown report are written to `.artifacts/performance-*.{json,md}` (ignored by git).

Reference run on Apple M4 / Chrome 148 / 1440 × 900 at DPR 2, after one warm-up: eight draws at ~60 FPS, median **2.6 CPU-seconds per 5.1-second window** (≈0.6 CPU-s marginal above the page's idle baseline), **~3.3 MB JS heap peak**, and no long tasks after warm-up. Your numbers will vary with display scale, Chrome build and background load.

---

## Craft notes

- **The bank in, the bank out.** The importer uses both language sheets and every column: ID, topic, source/basis, question, both hints and model answer. The card shows all of them.
- **One machine, two languages.** English questions use Fraunces; Russian uses PT Serif (a Cyrillic-native companion). Manrope's Cyrillic subset covers hints, answers and UI. The language blocks carry `lang` attributes for assistive technology.
- **The bank's topics drive the visual grouping.** Six groups with bilingual names, preserved as the card badge and Russian subtitle. No invented question categories.
- **Pure CSS/JS machine.** No Three.js or sprite sheets. Reels use a constant-speed phase followed by an under-damped spring; the cabinet, chrome, glass and lever are layered gradients.
- **The card is the product.** Ticket stock, letterpress texture, double rule, serial chip, maker's mark, scratch foil and a 3D flip. The dispenser card becomes the reading card through a coordinate-matched eject.
- **Accessibility.** Dialog semantics, focus trap, inert hidden faces, keyboard-reachable foil, `prefers-reduced-motion`, live-region announcements and touch targets.
- **No network requests.** The deck and fonts are embedded; the page is self-contained.

---

## Sources and credits

- Content: **`Assignment_1_EquipLend_Defence_Question_Bank.xlsx`**, sheets «Русский» and «English» — all 40 questions, hints and model answers used verbatim.
- Case and assessment: **Assignment 1: Software Requirements**, Software Architecture, Astana IT University, 2026–2027; **Software Architecture syllabus 2026–2027**.
- Quality-model terminology referenced in the bank and guide follows **ISO/IEC 25010:2023** (nine product quality characteristics, including interaction capability, flexibility and safety).
- Fonts: **Fraunces**, **Manrope** and **PT Serif**, SIL Open Font License, embedded for offline use.
- No affiliation with any gambling operator. “House of Why” is a study conceit; the machine deals questions, not money.
