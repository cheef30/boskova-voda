/**
 * Opciono: upisuje sadržaj iz content.js direktno u index.html.
 * Sajt radi i bez ovoga (JavaScript sam osveži sadržaj u pregledaču),
 * ali ovako jelovnik, kolibe i galerija postoje i za pretraživače i bez JS-a.
 *
 * Pokretanje iz korena projekta:  node tools/prerender.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { blocks, marker } from '../assets/js/render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const file = join(root, 'index.html');
let html = await readFile(file, 'utf8');

let count = 0;
for (const [key, render] of Object.entries(blocks)) {
  /* Ključevi sadrže samo slova, brojeve, dvotačku i crticu */
  const open = new RegExp(`<!-- render:${key}(?: h:[0-9a-z]+)? -->`);
  const close = `<!-- /render:${key} -->`;
  const match = html.match(open);
  const end = html.indexOf(close);
  if (!match || end === -1) continue;
  html = html.slice(0, match.index) + marker(key, render()) + html.slice(end + close.length);
  count++;
}

await writeFile(file, html);
console.log(`Upisano blokova: ${count}`);
