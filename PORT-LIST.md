# Port list: narration repo → main project

Every place `amr-abd-elsalam/parmaga-narration` now differs from
`amr-abd-elsalam/parmaga`, and what the main project needs in order to match it.
One entry per place, kept current as the work goes.

Produced by diffing narration `bc7628d` against main `8718081`. The main repo was
only read while building this list; nothing was written to it.

Each entry gives: the main-repo file the change lands in, whether it is a content
or config edit or a code edit, and whether a republish from the main project
would overwrite it.

## Three facts that decide the mechanism

- **Main's lesson pages are generated.** `tools/publish_lesson.py render` writes
  `courses/<course>/<term>/<chapter>/<lesson>/index.html` from
  `tools/templates/lesson-page.html.tmpl` plus
  `tools/publish_configs/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-0N.json`.
  Editing the generated HTML is lost on the next republish, so any page change
  has to go into the template or the config.
- **Page SVGs are custody bytes.** `assets/lessons/.../page-NNN.svg` are committed
  as is (`.gitattributes` marks `*.svg -text`, "never normalize line endings")
  and every page's `sha256` is recorded in the lesson manifest. Changing a cover
  means re-running `tools/publish_lesson.py inventory <config>` so the manifest
  matches the file again.
- **CSS and JS are static assets.** No publish step rewrites `assets/css/parmaga.css`
  or `assets/js/*.js`, so those edits port straight across. Line endings differ:
  main's copies are CRLF in the index, narration's are LF.

## Content and config

1. **Cover caption, lesson 1-1** — `assets/lessons/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-01/page-001.svg`. Content edit: two strings, «الدرس 1-1» → «الدرس الأول» and «Lesson 1-1» → «Lesson 1». A republish does not overwrite the SVG, but the manifest `sha256` goes stale until `inventory` runs. Already in narration as `61b09f8`.
2. **Cover caption, lesson 1-2** — `assets/lessons/.../chapter-01/lesson-02/page-001.svg`. Content edit: «الدرس 1-2» → «الدرس الثاني» and «Lesson 1-2» → «Lesson 2», same manifest follow-up. Note: main already has its own real 45-page lesson-02 cover; the copy in narration is a byte copy of lesson-01's cover with only the two strings changed, made to test lesson switching, and is not itself a port.
3. **Page 1's own text** — `tools/publish_configs/.../chapter-01/lesson-01.json`, fields `pages[0].descriptionAr` («الدرس 1-1»), `pages[0].transcript[0].text` (Arabic) and `pages[0].transcript[1].text` (English «Lesson 1-1»). Config edit; a republish rewrites the page from it, so this is the copy that has to change.
4. **The page header line** — `tools/templates/lesson-page.html.tmpl` line 33 renders `الدرس {{DISPLAY_NUMBER}} — البرمجة والذكاء الاصطناعي — البكالوريا 2`. Two changes belong here.
   - The ordinal: the same `displayNumber` feeds the meta description (`publish_lesson.py` line 340) and the chapter-listing link text (line 457), and `verify_lesson.py` does not check the field at all. Either set `displayNumber` to «الأول» and every surface follows from one field, or add a `displayOrdinalAr` field and use it in the template. **That decision is still open.**
   - The grade: «البكالوريا 2» becomes «ثانية بكالوريا», which is how the config already names the course in `courseLabelAr` («البرمجة والذكاء الاصطناعي، ثانية بكالوريا»). The template is carrying a second, older copy of that label.
   Config and template edit; republish overwrites.
5. **The alt text of page 1** — comes from `pages[0].descriptionAr` in the same config, so it follows entry 3.
6. **The الدروس row's label line** — markup in `tools/templates/lesson-page.html.tmpl` (the sheet does not exist in main's template yet, see entry 12) plus the CSS in entry 7. Code edit; republish overwrites the generated page.
7. **The header eyebrow's styling** — `assets/css/parmaga.css`, `.lesson-eyebrow`: 13px/700 in wood `#7A4E28`, line-height 18px, 12px under 360px so the line stays whole at 320. Code edit; never overwritten. The eyebrow's *text* is entry 4.

## Code (static assets: port directly)

8. **`assets/css/parmaga.css`** — 1784 lines in main, 2907 in narration. Code edit; never overwritten. Six edits to shared rules (the eyebrow; the `viewer-status` rules under `[data-panel-open]`; body padding now that the end card and footer row are gone; show mode with no lesson header above the page; the board toolbar kept inside the screen under 430px; the strip and top band hidden in print), then one appended block from line 1884 to the end covering:
   - audio narration language buttons
   - one persistent player bar at the bottom, glass controls, 44px targets down to 320
   - the المزيد sheet as a designed grid of tool tiles
   - the الصفحات sheet's page picker: a centred pill that opens a grid of page numbers as an overlay, so the pill never moves and the sheet never changes height
   - the lesson strip: unit and lesson in the middle, one arrow each side, sticky while reading, with the scroll margin the pages need under it
   - the الدروس sheet: one list, current lesson marked with navy border and cream tint, reading position per lesson, label line above the name
   - the end-of-lesson card (styles only, the card is no longer in the page, plus the `hidden` fix for its next-lesson link)
9. **`assets/js/lesson-viewer.js`** — 2992 lines in main, 4538 in narration. Code edit; never overwritten. Adds `NARRATION_MODE` and a ~550-line recorded-narration module, `closeAllPanels()` (real close for the modal sheets, including the geometric outside-tap test), a single owner of scroll position (`landOnSheet` + `keepPenInView`, replacing `alignFirstMount`), lesson identity read from the page with the reading position stored and restored, the page grid built from the static list with no idle collapse while it is open, the jump pill, real speed rates, the zoom scroll wrapper, and `t()` status strings.
10. **`assets/js/lesson-nav.js`** — new file in main (same path). Code edit; never overwritten. Lesson switching from `[data-lesson-list]` order, `arabicOrdinal`/`lessonOrdinal` (1 to 99), the الدروس sheet, per-lesson reading position in `localStorage`.
11. **`assets/js/top-band.js`** — new file in main. Code edit; never overwritten. The glass band at the top of the reading page hides on scroll down and returns on scroll up.
12. **`assets/js/scroll-top.js`** — new file in main. Code edit; never overwritten. The scroll-to-top button and its ring.
13. **`tools/templates/lesson-page.html.tmpl`** — code edit; republish overwrites the generated page, so this is where the markup must live: the strip and its dialog trigger, the الصفحات sheet with the pill and grid, the الدروس sheet, the player bar's arrow order (← ▶ →), the lede with a live page count, no end-of-lesson card and no footer row, the top band, the audio element and language buttons, and the script tags for the three new files. Main's generated page also loads `pwa-install.js`, which narration does not.

## SEO surfaces

What the comparison will lean on, checked in both repos. Everything the main project prints for a lesson page is generated by `publish_lesson.py render` from `tools/templates/lesson-page.html.tmpl` plus the lesson config, so all of it is overwritten by a republish and has to be changed at the source.

- **Title** — `{{DISPLAY_TITLE_AR}} | Parmaga`, from the config.
- **Description and og:description** — one sentence built in `build_html` from `displayNumber`, `displayTitleAr` and `declaredPageCount`: «الدرس %s من مادة البرمجة والذكاء الاصطناعي للبكالوريا: %s، في %d صفحة مع النص الكامل بالعربية والإنجليزية.» So the grade phrase inside the description is a fixed part of the sentence, separate from the eyebrow, and it says «للبكالوريا» without a number.
- **Canonical and og:url** — `https://parmaga.com/courses/<course>/<term>/<chapter>/<lesson>/`, built from the config's four path fields.
- **og:type, og:title, og:image** — `article`, the display title, and one shared cover `assets/images/og-cover.png` at 1200x630 by absolute URL.
- **Structured data** — none. There is no JSON-LD block on the page (zero matches for `application/ld+json`).
- **robots** — no `<meta name="robots">` on the page, and no `robots.txt` anywhere in the repo.
- **sitemap** — root `sitemap.xml`, one `<loc>` per lesson, appended by `publish_lesson.py patch`, which also patches the root `index.html` lesson link. So a new lesson enters the sitemap only through `patch`.
- **Alt text** — each page's `alt` is the config's `pages[i].descriptionAr`, so the cover's alt follows the same string as entry 3.
- **Manifest and PWA** — `/manifest.webmanifest` plus the icon set and `pwa-install.js`.

The narration build has the same title, the same description sentence (with the ordinal in place of «1-1»), and the same canonical, og:url and og:image, still pointing at `parmaga.com`. It has no `sitemap.xml`, no `robots.txt`, no manifest link, no PWA and no JSON-LD. Those are missing because the sandbox never built them, not because anything was decided against them.

## Narration only, not a port unless he wants it

14. **`audio/`** (98 mp3 files plus `manifest.json`) and **`tools/audio-index.mjs`** — main has no audio at all (its generated lesson page contains no audio markup), so `NARRATION_MODE` in `lesson-viewer.js` is a mode, not a default.
15. **`lesson-1-2.html`** — a working copy of a second lesson page so lesson switching could be tested before main had a second lesson. Main has real per-lesson pages instead.
16. **Relative asset paths** — narration is served from `/parmaga-narration/`, so its HTML says `assets/...` where main says `/assets/...`. Do not port.
17. **`README.md`** — the sandbox readme; main keeps its own.

## Not started

Held, in neither repo: a per-lesson done state, and a unit header inside the الدروس sheet.
