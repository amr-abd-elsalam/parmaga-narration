# Port list: narration repo → main project

Every place `amr-abd-elsalam/parmaga-narration` now differs from
`amr-abd-elsalam/parmaga`, and what the main project needs in order to match it.
One entry per place, kept current as the work goes.

Produced by diffing narration `d8503a0` against main `8718081`. The main repo was
only read while building this list; nothing was written to it.

Each entry gives: the main-repo file the change lands in, whether it is a content
or config edit or a code edit, and whether a republish from the main project
would overwrite it.

## Status: what has been ported

Amr authorised three items first: the narration bar, the scroll-to-top button and the top strip for switching lessons. They are in **PR #112** (`port/audio-bar-strip-scrolltop`, base main at 8718081), green on all seven test files, on `verify_lesson.py` for all 14 lessons and on both workflows. The entries below carry a **Ported in #112** mark where that is true, and say what was left out where the port is smaller than the sandbox.

Two companion changes went in with them, because the strip speaks in words and the page under it spoke in codes: the header line and the meta description now say «الدرس الثاني» as the strip does, and the header line takes the 13px/700 gold treatment. Everything else in this list is still to do.

## Highest impact first

1. **The grade phrase must reach the title and the description in main.** «ثانية بكالوريا» is now printed in the sandbox's page header, but main's `<title>` is only `{{DISPLAY_TITLE_AR}} | Parmaga` and its description sentence says «للبكالوريا» with no grade. Three edits in main: the `<title>` line in `tools/templates/lesson-page.html.tmpl`, the `meta_description` formula in `publish_lesson.py` (`build_html`), and a config field to carry the phrase so it is not hardcoded a second time. Content and config edit; republish overwrites. Nothing else in this list changes what a search result or a shared link says.
2. **The contract tests and CI are the largest unpriced item.** Main has three test files that pin today's markup and CSS byte for byte, and two workflows that run them, so a port cannot land without them being updated in the same change:
   - `tests/test_lesson_ui_contract.py` (772 lines) pins `PRINT_BLOCK_SHA1 = f8bf32aa9b06dd8d72704d6abab9a37a987a14c3` and `PRINT_BLOCK_LINES = 98` over everything from `@media print {` to the end of `assets/css/parmaga.css`, and reads the published `courses/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-01/index.html`.
   - `tests/test_lesson_board_contract.py` (963 lines) pins the same print block and the board markup.
   - `tests/test_publish_lesson.py` (421 lines) pins the exact footer markup `<footer class="lesson-foot">` and checks every published footer against the home order.
   - `.github/workflows/verify-lessons.yml` and `browser-baseline.yml` run them.
   Measured: in main the marker sits at line 1687 of 1784, so the hashed tail is exactly the pinned 98 lines, sha1 `f8bf32aa…`. In narration the marker sits at line 1767 of 2892 and the hashed tail is 1126 lines, sha1 `363f4588af7245c0d46cce4aae8ead58dddcc478`: the print block itself grew, and the appended UI block sits after the marker too. Either change alone moves the hash, so both UI contract tests fail until the contract is re-approved. Narration has no tests directory at all, so none of this was ever proved in the sandbox.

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

3. **Cover caption, lesson 1-1** — `assets/lessons/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-01/page-001.svg`. Content edit: two strings, «الدرس 1-1» → «الدرس الأول» and «Lesson 1-1» → «Lesson 1». A republish does not overwrite the SVG, but the manifest `sha256` goes stale until `inventory` runs.
4. **Cover caption, lesson 1-2** — `assets/lessons/.../chapter-01/lesson-02/page-001.svg`. Content edit: «الدرس 1-2» → «الدرس الثاني» and «Lesson 1-2» → «Lesson 2», same manifest follow-up. Note: main already has its own real 45-page lesson-02 cover; the copy in narration is a byte copy of lesson-01's cover with only the two strings changed, made to test lesson switching, and is not itself a port.
5. **Page 1's own text** — `tools/publish_configs/.../chapter-01/lesson-01.json`, fields `pages[0].descriptionAr` («الدرس 1-1»), `pages[0].transcript[0].text` (Arabic) and `pages[0].transcript[1].text` (English «Lesson 1-1»). Config edit; a republish rewrites the page from it, so this is the copy that has to change.
6. **The page header line** — `tools/templates/lesson-page.html.tmpl` line 33 renders `الدرس {{DISPLAY_NUMBER}} — البرمجة والذكاء الاصطناعي — البكالوريا 2`. Two changes belong here.
   - The ordinal: see entry 7 for what `displayNumber` actually reaches.
   - The grade: «البكالوريا 2» becomes «ثانية بكالوريا», which is how the config already names the course in `courseLabelAr` («البرمجة والذكاء الاصطناعي، ثانية بكالوريا»). The template is carrying a second, older copy of that label.
   Config and template edit; republish overwrites.
7. **What changing `displayNumber` actually moves.** Its surfaces are the eyebrow (template line 33), the meta description (`publish_lesson.py` line 340), the `patch` step's link text and its placeholder matching (line 457, and the `<p>1-3 — عنوان الدرس</p>` placeholder rule in README line 197), plus a stderr message. It does **not** touch the hub: the 14 lesson cards on the home page are hand-written (`li.home-lesson-card`, a preview image plus a screen-reader title and the pivot question, no number), and README line 199 states that `_patch_root_html` creates a text link only, not a card. `verify_lesson.py` does not check the field at all. So either set `displayNumber` to «الأول» and the eyebrow, description and future patch output follow, or add a `displayOrdinalAr` field and use it in the template. **That decision is still open.**
8. **The alt text of page 1** — comes from `pages[0].descriptionAr` in the same config, so it follows entry 5.
9. **The الدروس row's label line** — markup in `tools/templates/lesson-page.html.tmpl` (the sheet does not exist in main's template yet, see entry 15) plus the CSS in entry 10. Code edit; republish overwrites the generated page.
10. **The header eyebrow's styling** (Ported in #112.) — `assets/css/parmaga.css`, `.lesson-eyebrow`: 13px/700 in wood `#7A4E28`, line-height 18px, 12px under 360px so the line stays whole at 320. Code edit; never overwritten. The eyebrow's *text* is entry 6.

## Code (static assets: port directly)

11. **`assets/css/parmaga.css`** (Ported in #112 for the three items only: the strip, the scroll-top button and the narration bar.) — 1784 lines in main, 2892 in narration. Code edit; never overwritten, but see entry 2: the print block is pinned by two tests. Six edits to shared rules (the eyebrow; the `viewer-status` rules under `[data-panel-open]`; body padding now that the end card and footer row are gone; show mode with no lesson header above the page; the board toolbar kept inside the screen under 430px; the strip and top band hidden in print), then one appended block from line 1884 to the end covering:
    - audio narration language buttons
    - one persistent player bar at the bottom, glass controls, 44px targets down to 320
    - the المزيد sheet as a designed grid of tool tiles
    - the الصفحات sheet's page picker: a centred pill that opens a grid of page numbers as an overlay. Measured at 390: opening the grid grows the sheet from 196px to 520px (its cap is 560), the page list scrolls inside it (440px of content in 322px), and the pill does not move at all: top 712, centre 734, identical before and after, sampled at 60, 120, 200, 350, 600 and 1200ms and again after scrolling the grid. The sheet height does change; the pill is what stays put.
    - the lesson strip: unit and lesson in the middle, one arrow each side, sticky while reading, with the scroll margin the pages need under it
    - the الدروس sheet: one list, current lesson marked with navy border and cream tint, reading position per lesson, label line above the name
    - the end-of-lesson card (styles only, the card is no longer in the page, plus the `hidden` fix for its next-lesson link)
12. **`assets/js/lesson-viewer.js`** (Not ported: #112 leaves the viewer untouched, so the pen, phases, panels and idle behaviour are exactly as they were. The bar lives in a new file instead.) — 2992 lines in main, 4504 in narration. Code edit; never overwritten. Adds `NARRATION_MODE` and a ~550-line recorded-narration module, `closeAllPanels()` (real close for the modal sheets, including the geometric outside-tap test), a single owner of scroll position (`landOnSheet` + `keepPenInView`, replacing `alignFirstMount`), lesson identity read from the page with the reading position stored and restored, the page grid built from the static list with no idle collapse while it is open, the jump pill, real speed rates, the zoom scroll wrapper, and `t()` status strings. Narration also no longer has the double-tap hint that used to appear above the bar: element, functions, localStorage key and CSS rule are all gone, so there is nothing to carry over.
13. **`assets/js/lesson-nav.js`** (Ported in #112 without the reading position: that needs the viewer to expose the current page, which #112 does not change.) — new file in main (same path). Code edit; never overwritten. Lesson switching from `[data-lesson-list]` order, `arabicOrdinal`/`lessonOrdinal`, the الدروس sheet, per-lesson reading position in `localStorage`. Two things it needs that main does not have yet:
    - **`<body data-lesson-id>`.** Line 11 reads it and everything else hangs off it. Main's template emits `<body class="page-lesson">` with no attribute, so without it the strip reads «الدروس», both arrows stay disabled and nothing is marked current.
    - **Unit-aware labels.** `lessonOrdinal` takes the second number of the code, so `2-1` becomes «الدرس الأول», the same word as `1-1`. With four units that is ambiguous; the sandbox already prefers `data-lesson-label` («الوحدة الأولى ـ الدرس الأول») when present, so main must generate labels that carry the unit.
14. **`assets/js/top-band.js`** — new file in main. Code edit; never overwritten. The glass band at the top of the reading page hides on scroll down and returns on scroll up.
15. **`assets/js/scroll-top.js`** — new file in main. Code edit; never overwritten. The scroll-to-top button and its ring.
16. **`tools/templates/lesson-page.html.tmpl`** (Ported in #112 for the three items only.) — code edit; republish overwrites the generated page, so this is where the markup must live: the strip and its dialog trigger, the الصفحات sheet with the pill and grid, the الدروس sheet, the player bar's arrow order (← ▶ →), the lede with a live page count, no end-of-lesson card and no footer row, the top band, the audio element and language buttons, `<body data-lesson-id>`, and the script tags for the three new files.
17. **The lesson list and the strip arrows have to be generated per lesson.** (Ported in #112: the generator builds both from the hub's published order, unit names and card titles, grouped by unit.) In the sandbox both are hand-written for two lessons: two `<li>`s with hardcoded `data-lesson-label`, `data-lesson-title` and `data-lesson-pagecount="49"`, and two arrow buttons (`data-lesson-prev`, `data-lesson-next`) with no `href`. Main has 14 lessons across 4 units, so the template has to fill the list and the arrows from the published order rather than from a literal.
18. **Removing the footer is a crawl-path change, not a cosmetic one.** Main's lesson page ends with `<footer class="lesson-foot">` holding `<a class="action-link lesson-nav-home" href="/">الرئيسية</a>` and `<a class="action-link lesson-nav-next" rel="next" href="…">الدرس التالي</a>`. Narration removed that footer; its replacements are a closed `<dialog>` and JS-only arrows, so a crawler that does not run the script finds no prev, home or next link on the page at all. It also breaks the footer gate in `tests/test_publish_lesson.py` (entry 2).

## Do not carry over

#112 keeps every one of these out: the footer stays, no sandbox page head was copied, no relative path and no audio prefetch came across.


19. **Canonical and og:url are wrong in the sandbox.** Both pages hardcode `https://parmaga.com/courses/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-01/`, so lesson 1-2 claims to be lesson 1-1. Main generates both from the config's four path fields and is correct. Nothing to port; the thing to avoid is copying a sandbox page head into main.
20. **The sandbox head lost four things main has.** Compared with main's generated page, narration has no `<link rel="manifest">`, no `apple-touch-icon`, none of the four PNG icon links (`fav32`, `fav32D`, `fav16`, `fav16D`), and no `pwa-install.js`. All four belong to main and must not be dropped when anything else is ported.
21. **The sandbox prefetches the first page's audio on load.** Before anyone presses play, a page load fetches `audio/manifest.json` (292 bytes), `audio/timeline-ar.json` (5,116 bytes) and the whole of `audio/page-001-ar.mp3` (100,354 bytes), because `audioEl()` sets `preload = 'auto'` and the first page is primed on mount. This is a behaviour difference, not a file difference, and it must not follow the work into main: main has no audio at all and must not start downloading 100 KB on every lesson view.
22. **Relative asset paths** — narration is served from `/parmaga-narration/`, so its HTML says `assets/...` where main says `/assets/...`. Do not port.
23. **`audio/` and `tools/audio-index.mjs`** — 101 files in `audio/` (98 mp3, `manifest.json`, `timeline-ar.json`, `timeline-en.json`) plus the index builder. Main has no audio at all, so `NARRATION_MODE` in `lesson-viewer.js` is a mode, not a default.
24. **`lesson-1-2.html`** — a working copy of a second lesson page so lesson switching could be tested before main had a second lesson. Main has real per-lesson pages instead.
25. **`README.md`** — the sandbox readme; main keeps its own.

## Things to add in main (not differences to port)

26. **The home page title says nothing about the course.** `index.html` has `<title>برمجة | Parmaga</title>`: no grade, no «بكالوريا», no lesson count. Its meta description is fine and already present (`index.html` line 10, «منصة تعليمية لتعلّم البرمجة بالفهم، خطوة بخطوة، مع الأستاذ عمرو عبد السلام.»), so the hub gap is the title, not the description.
27. **HTTPS is not enforced on the custom domain.** `http://parmaga.com` answers `200` directly, with no redirect to https, and the https response carries no `Strict-Transport-Security` header. Both are host-level changes (Cloudflare or GitHub Pages settings), not repo files.
28. **The robots file has no `Sitemap:` line.** `https://parmaga.com/robots.txt` answers `200` and is Cloudflare's content-signals policy, 130 lines, with no `Sitemap:` directive. Nothing in either repo produces it, so adding the line is a host-level or generated-file decision, not a port.
29. **No structured data anywhere.** Neither repo has a JSON-LD block: zero matches for `application/ld+json` in main's generated page or in the sandbox. Adding `LearningResource` or `Article` markup is new work in the template, not a difference to port.

## SEO surfaces

What the comparison will lean on, checked in both repos. Everything the main project prints for a lesson page is generated by `publish_lesson.py render` from `tools/templates/lesson-page.html.tmpl` plus the lesson config, so all of it is overwritten by a republish and has to be changed at the source.

- **Title** — `{{DISPLAY_TITLE_AR}} | Parmaga`, from the config. No grade phrase today (entry 1).
- **Description and og:description** — one sentence built in `build_html` from `displayNumber`, `displayTitleAr` and `declaredPageCount`: «الدرس %s من مادة البرمجة والذكاء الاصطناعي للبكالوريا: %s، في %d صفحة مع النص الكامل بالعربية والإنجليزية.» The grade inside it is a fixed part of the sentence and says «للبكالوريا» with no number.
- **Canonical and og:url** — `https://parmaga.com/courses/<course>/<term>/<chapter>/<lesson>/`, built from the config's four path fields.
- **og:type, og:title, og:image** — `article`, the display title, and one shared cover `assets/images/og-cover.png` at 1200x630 by absolute URL.
- **Structured data** — none (entry 29).
- **robots** — no `<meta name="robots">` on the page, and no `robots.txt` in the repo; the live one is the host's (entry 28).
- **sitemap** — root `sitemap.xml`, one `<loc>` per lesson, appended by `publish_lesson.py patch`, which also patches the root `index.html` lesson link. A new lesson reaches the sitemap only through `patch`.
- **Alt text** — each page's `alt` is the config's `pages[i].descriptionAr`, so the cover's alt follows the same string as entry 5.
- **Manifest and PWA** — `/manifest.webmanifest` plus the icon set and `pwa-install.js`, all in main only (entry 20).
- **Home page** — hand-written `index.html`, not generated; its gap is the title (entry 26).

The narration build has the same title, the same description sentence (with the ordinal in place of «1-1»), and the same og:image, but its canonical and og:url both point at lesson 1-1 on every page. It has no `sitemap.xml`, no `robots.txt`, no manifest link, no PWA and no JSON-LD. Those are missing because the sandbox never built them, not because anything was decided against them.

## Caveats

- **Zoom only exists in show mode.** The double-tap handlers are bound to the zoom wrapper that wraps the mounted stage, so a student reading the page normally cannot zoom at all; only the board view zooms. Worth knowing before anyone describes the feature as "zoom works".

## Not started

Held, in neither repo: a per-lesson done state, and a unit header inside the الدروس sheet.
