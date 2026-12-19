# parmaga-narration — lesson 1-1 with recorded narration

A standalone slice of the real Parmaga site for **Unit 1, lesson 1**
(`courses/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-01`): the real
lesson page, the real viewer, the real 49 page SVGs — with the pen sound and the
bird ambience replaced by recorded narration. One flag turns the old sound engine
back on.

Nothing else is copied: no other lesson, no PWA installer, no lesson board, no
manifest, no service worker.

## Run it

```bash
cd parmaga-narration && python3 -m http.server 8000 && open http://localhost:8000/
```

Serve it over HTTP, not `file://`: the viewer fetches each page SVG, and a
`file://` page cannot fetch.

## What is in here

| Path | What it is |
|---|---|
| `index.html` | the lesson-01 page, absolute paths rewritten to relative, PWA / board scripts and the manifest link removed |
| `assets/css/parmaga.css` | the real stylesheet (+ 14 lines for the language buttons) |
| `assets/fonts/Cairo-400.woff2`, `Cairo-700.woff2` | the only fonts the CSS asks for |
| `assets/js/lesson-viewer.js` | the real viewer, patched (see below) |
| `assets/lessons/programming-ai-baccalaureate-2/term-1/chapter-01/lesson-01/page-001…049.svg` | the 49 page drawings |
| `audio/` | the recordings: 49 Arabic clips (`page-001-ar.mp3` to `page-049-ar.mp3`) and 49 English clips (`page-001-en.mp3` to `page-049-en.mp3`) |
| `audio/manifest.json` | the list of pages that have a recording |
| `tools/audio-index.mjs` | regenerates that list from the files in `audio/` |
| `favicon.svg`, `favicon.ico` | the two icons the page still asks for |

## Audio: naming, index, behaviour

**Naming.** One clip per page per language:

```
audio/page-00N-<lang>.mp3      N = page number, 1-based, zero-padded to 3 digits
                               lang = ar | en
```

Page 2 in Arabic is `audio/page-002-ar.mp3`, page 17 in English is
`audio/page-017-en.mp3`.

**Index.** `audio/manifest.json` lists the pages that actually have a clip:

```json
{"ar":[2,3],"en":[2,3]}
```

After adding or removing files, regenerate it:

```bash
node tools/audio-index.mjs
```

A page that is not in the manifest is **never requested**. That is why the index
exists: probing for a missing file would log a network 404 in the console on every
page, and a page without a recording must behave exactly as it does today — the
pen writes, nothing plays, nothing is logged.

**Behaviour.**

- The clip starts at the same moment the page's writing starts, from the same
  gesture as Play (so mobile autoplay policy is satisfied), and runs alongside the
  pen at its normal pace. The writing is never stretched to the audio and never
  waits for it.
- Pause / Resume of the viewer pauses and resumes the clip. Replay, skip /
  show-all, page change, and leaving the interactive mode stop it and reset it.
- After a cancel, a stale audio callback is dropped by the viewer's existing
  generation guard.
- Language: the `ar` / `en` buttons in the writing panel. The choice is kept in
  `localStorage['parmaga.lang']`, default `ar`. Switching during playback stops the
  clip and restarts the same page in the other language from the beginning;
  switching while paused only loads it.
- A missing, unreadable or broken file is silence: no exception, no unhandled
  rejection, no console noise.

## What to port into the main project

1. `NARRATION_MODE = true` near the top of `lesson-viewer.js`, and the call sites it
   gates: `penTo`, `runPlan`, `pauseAnimation`, `resumeAnimation`, `onPlayPause`,
   `onToggleMode`, plus the stop hooks in `cancelEverything` and `returnToFull`.
2. The narration module in `lesson-viewer.js` (142 lines, one block, no
   dependencies): `readLang`, `saveLang`, `pad3`, `narrationSrc`, `hasNarration`,
   `readNarrationIndex`, `loadNarrationIndex`, `audioEl`, `stopNarration`,
   `playNarration`, `loadNarration`, `startNarration`, `pauseNarration`,
   `resumeNarration`, `applyLang`, `onLangClick`.
3. The two `<button data-viewer-lang="ar|en">` in the writing panel of
   `index.html` and the 14 CSS lines at the end of `parmaga.css`.
4. `audio/manifest.json` plus `tools/audio-index.mjs`.
5. The recording spec: mono MP3 64 kbps, one file per page per language, named
   after the page number, about -16 LUFS.

## Changes to `assets/js/lesson-viewer.js`

2992 → 3157 lines (+173 / −8). Nothing else in the file was touched: the audio
engine, the animation engine, the drawing order and the controls are as they were.

| Where | Lines | Change |
|---|---|---|
| top, after `SPEED_START_INDEX` | +4 | `var NARRATION_MODE = true;` with a comment saying how to turn it back off |
| `penTo` | +2 −1 | returns before any pen / bird / ambience call when `NARRATION_MODE` |
| `cancelEverything` | +1 | `stopNarration()` |
| `returnToFull` | +1 | `stopNarration()` |
| narration module (after `penRestore`) | +143 | the module listed above |
| `pauseAnimation` | +1 | `pauseNarration()` |
| `resumeAnimation` | +2 −1 | `Sound.resume()` gated, `resumeNarration()` added |
| `runPlan` | +9 −4 | `startNarration(gen)` instead of `Sound.unlock()` / `Sound.resume()` / the `sound =` console line |
| `onPlayPause` | +1 −1 | `Sound.unlock()` gated |
| `onToggleMode` | +1 −1 | `Sound.unlock()` gated |
| `init` | +1 +3 +4 | `el.langBtns`, its click listeners, saved language + index load |

## Verified / not verified

Verified in headless Chrome 159 over CDP, serving the folder with
`python3 -m http.server` (throwaway tone clips for pages 1–3, deleted afterwards):
clip starts with the writing on Play, `currentTime` advances, language switch,
pause and resume, stop on next page, no request and no console entry for a page
without a clip, `AudioContext` never constructed, choice kept across a reload.

Not verified: iOS and Android autoplay behaviour, and any real recording — none
ships in this repo.
