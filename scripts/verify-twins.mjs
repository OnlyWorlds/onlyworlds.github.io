#!/usr/bin/env node
// verify-twins.mjs: every built page has its Markdown twin, the lean copy an agent reads (llms.txt and each
// page's <head> point at it). Twins are written by starlight-page-actions at build: /x.html -> /x.md,
// /dir/index.html -> /dir.md, /index.html -> /index.md; postbuild names each in its page's <head>, and
// skips a page whose twin is missing without a word. So this reads dist/ itself, page by page:
// - a redirect stub (an old address, contract/old-urls.tsv) is no page and needs no twin;
// - a copy served at a second path (its canonical link names another path) is held by that path's twin;
// - every other page has a twin that is there and holds text, and names it in its <head>;
// - unless it is named below with its reason. A named page that has a twin, or that was not built, fails.
//
// Usage: node scripts/verify-twins.mjs [--dist dist]
// Exit 0 PASS · 1 a page without its twin, or a stale name · 2 BLIND (no dist, or no page read)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const i = argv.indexOf('--dist');
const DIST = i >= 0 ? argv[i + 1] : join(ROOT, 'dist');

// Pages with no twin, each for its reason. A page joins here only with one.
const NO_TWIN = new Map([
  ['404.html', 'the not-found page: nothing to read'],
  ['small-valley.html', 'an example tool, not a text: the page that explains it, /docs/development/add-an-export, has its twin'],
  ['drawn-map.html', 'a tool, not a text'],
  ['world-quiz.html', 'a game, not a text'],
]);

if (!existsSync(DIST)) { console.log(`verify-twins: BLIND: no ${DIST} (run npm run build first)`); process.exit(2); }
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const twinOf = (rel) => (rel === 'index.html' ? 'index.md' : rel.endsWith('/index.html') ? `${rel.slice(0, -'/index.html'.length)}.md` : `${rel.slice(0, -'.html'.length)}.md`);
// The path a page is served at, as its canonical link would name it: /x.html -> /x, /dir/index.html -> /dir, index.html -> /.
const pathOf = (rel) => (rel === 'index.html' ? '/' : `/${rel.endsWith('/index.html') ? rel.slice(0, -'/index.html'.length) : rel.slice(0, -'.html'.length)}`);
const twinOfPath = (p) => (p === '/' ? 'index.md' : `${p.replace(/^\/|\/$/g, '')}.md`);
const text = (path) => existsSync(path) && statSync(path).size > 0 && readFileSync(path, 'utf8').trim() !== '';

const pages = walk(DIST).filter((f) => f.endsWith('.html')).map((f) => relative(DIST, f).split('\\').join('/')).sort();
if (pages.length === 0) { console.log(`verify-twins: BLIND: no .html page under ${DIST}`); process.exit(2); }

const faults = [];
let held = 0, stubs = 0, copies = 0, named = 0;
for (const rel of pages) {
  const html = readFileSync(join(DIST, rel), 'utf8');
  const head = html.split('</head>')[0];
  const twin = twinOf(rel);
  if (NO_TWIN.has(rel)) {
    if (existsSync(join(DIST, twin))) faults.push(`STALE   ${rel}: named as having no twin (${NO_TWIN.get(rel)}), but /${twin} is there`);
    else named++;
    continue;
  }
  if (/<meta\s+http-equiv="refresh"/i.test(head)) { stubs++; continue; }
  const canonical = head.match(/<link rel="canonical" href="https?:\/\/[^/"]+([^"]*)"/)?.[1];
  const own = pathOf(rel);
  if (canonical !== undefined && canonical.replace(/\/$/, '') !== own.replace(/\/$/, '') && !(canonical === '/' && own === '/')) {
    const theirs = twinOfPath(canonical);
    if (!text(join(DIST, theirs))) faults.push(`MISSING ${rel}: a copy of ${canonical}, whose twin /${theirs} is not there or holds no text`);
    else copies++;
    continue;
  }
  if (!existsSync(join(DIST, twin))) { faults.push(`MISSING ${rel}: no Markdown twin at /${twin}`); continue; }
  if (!text(join(DIST, twin))) { faults.push(`EMPTY   ${rel}: its twin /${twin} holds no text`); continue; }
  if (!head.includes(`type="text/markdown" href="/${twin}"`)) { faults.push(`UNNAMED ${rel}: its <head> does not name /${twin}`); continue; }
  held++;
}
for (const rel of NO_TWIN.keys()) if (!pages.includes(rel)) faults.push(`STALE   ${rel}: named as having no twin, but no such page was built`);

const tally = `${held} with their twin, ${copies} copies held by their canonical page's twin, ${stubs} redirect stubs, ${named} named without`;
if (faults.length) {
  console.log(faults.slice(0, 20).join('\n') + (faults.length > 20 ? `\n... and ${faults.length - 20} more` : ''));
  console.log(`verify-twins: FAIL: ${faults.length} of ${pages.length} pages (${tally})`);
  process.exit(1);
}
console.log(`verify-twins: PASS: ${pages.length} pages: ${tally}`);
