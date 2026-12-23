// What the site's own search holds, read from the built index (dist/pagefind/fragment): the page actions menu
// stands on every page, so its words must not be in the index, or a search for "ChatGPT" answers with the whole
// site (found 2026-12-23: 95 results). And the index is there and holds the pages' own words.
//   node scripts/verify-search.mjs [dist]     0 pass · 1 a finding · 2 the index could not be read
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const DIR = join(process.argv[2] ?? 'dist', 'pagefind', 'fragment');
/** The menu's presses, as the plugin words them. */
const MENU = ['Open in ChatGPT', 'Open in Claude', 'Copy Markdown'];
/** A page that must be found by its own words: that the index holds text at all. */
const HELD = ['/docs/getting-started/connect-your-ai', 'Connect ChatGPT'];
/** Pages that write about the menu itself may say its words. */
const MAY = new Set(['/docs/changelog']);

let pages;
try {
  pages = readdirSync(DIR).filter((f) => f.endsWith('.pf_fragment')).map((f) => {
    const text = gunzipSync(readFileSync(join(DIR, f))).toString('utf8');
    return JSON.parse(text.slice(text.indexOf('{')));
  });
} catch (e) {
  console.log(`verify-search: BLIND: ${e.message} (run npm run build first)`);
  process.exit(2);
}
const at = (p) => p.url.replace(/\.html$/, '').replace(/\/$/, '');
const bad = pages.filter((p) => !MAY.has(at(p)) && MENU.some((w) => p.content.includes(w)));
for (const p of bad.slice(0, 5)) console.log(`  FAIL ${p.url}: the page actions menu is in the search index`);
const held = pages.find((p) => at(p) === HELD[0]);
if (!held?.content.includes(HELD[1])) {
  console.log(`  FAIL ${HELD[0]}: the search index does not hold "${HELD[1]}"`);
  bad.push(null);
}
console.log(bad.length ? `verify-search: FAIL: ${bad.length} finding(s) in ${pages.length} indexed pages` : `verify-search: PASS: ${pages.length} indexed pages, none with the page actions menu's words`);
process.exit(bad.length ? 1 : 0);
