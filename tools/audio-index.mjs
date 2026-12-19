/* Regenerates audio/manifest.json from the files actually present in audio/.
   Run from the repo root:  node tools/audio-index.mjs
   Only pages listed in the manifest are ever requested by the viewer, so a page
   without a recording stays silent with no 404 and no console noise. */
import { readdirSync, writeFileSync } from 'node:fs';

const dir = new URL('../audio/', import.meta.url);
const out = { ar: [], en: [] };
for (const name of readdirSync(dir)) {
  const m = /^page-(\d{3})-(ar|en)\.mp3$/.exec(name);
  if (!m) continue;
  const n = parseInt(m[1], 10);
  if (!out[m[2]].includes(n)) out[m[2]].push(n);
}
out.ar.sort((a, b) => a - b);
out.en.sort((a, b) => a - b);
writeFileSync(new URL('manifest.json', dir), JSON.stringify(out) + '\n');
console.log('audio/manifest.json:', JSON.stringify(out));
