// verify-llms-links.mjs: every docs address that www.onlyworlds.com/llms.txt links is a row in contract/urls.tsv.
// That page is built by the platform's server from a variable, so the repository scan that fills the contract
// never sees its addresses; nine of them went without a row for two weeks (rows added 2026-12-18). This reads
// the live page and holds each link to the contract, so a move of one of those pages cannot pass the build.
//
// Run:  node scripts/verify-llms-links.mjs [--page URL] [--contract contract/urls.tsv]
// Exit: 0 every link has its row · 1 a link with no row (FAIL, one line each, and how many) ·
//       2 CANNOT SEE (the page unreadable, or it links no docs address at all: never a pass).
// Not checked: the platform's other pages that link the docs; whether each row's class is the right one.
import { readFileSync } from 'node:fs';
import { join, resolve as resolvePath } from 'node:path';

const ROOT = resolvePath(import.meta.dirname, '..');
const argv = process.argv.slice(2);
const arg = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
const PAGE = arg('--page', 'https://www.onlyworlds.com/llms.txt');
const CONTRACT = resolvePath(ROOT, arg('--contract', join('contract', 'urls.tsv')));
const DOCS = 'https://docs.onlyworlds.com';
const blind = (why) => { console.log(`CANNOT SEE: ${why}`); process.exit(2); };

let text;
try {
  const res = await fetch(PAGE, { headers: { Accept: 'text/plain' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) blind(`${PAGE} answered ${res.status}`);
  text = await res.text();
} catch (e) { blind(`${PAGE} could not be read (${e.message})`); }

const paths = [...new Set([...text.matchAll(/https:\/\/docs\.onlyworlds\.com(\/[^\s)<>"'\]]*)/g)].map((m) => m[1]))];
if (paths.length === 0) blind(`${PAGE} links no ${DOCS} address, so nothing was checked`);

let rows;
try { rows = new Set(readFileSync(CONTRACT, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')[0])); }
catch (e) { blind(`${CONTRACT} could not be read (${e.message})`); }
// The site's root is the contract's first row: a contract without it was not read whole.
if (!rows.has('/')) blind(`${CONTRACT} holds no row for /, so it was not read as the contract`);
const missing = paths.filter((p) => !rows.has(p));
for (const p of missing) console.log(`  FAIL   ${p}: linked from ${PAGE}, no row in ${arg('--contract', 'contract/urls.tsv')}`);
if (missing.length) {
  console.log(`FAIL: ${missing.length} of ${paths.length} docs address(es) linked from ${PAGE} have no contract row: add each as load-bearing`);
  process.exit(1);
}
console.log(`PASS: all ${paths.length} docs addresses linked from ${PAGE} are rows in the contract. Not checked: the platform's other pages.`);
