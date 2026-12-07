#!/usr/bin/env node
// verify-definitions.mjs: the Schema page's table of the 22 element types against the type pages.
//
// A type's definition is the opening paragraph of its own page (docs/schema/element_categories/<type>.md).
// The Schema page's table gives one sentence per type, and that sentence is the page's own: its first
// sentence, or for the two types whose page opens by placing them ("A Pin is a special Map element.") its
// second. The table is written by hand, so nothing kept it to the pages: a reworded intro left the table
// saying the old words. This check fails on a row that is not its page's sentence, a page with no row and
// a row with no page.
//
// The Conventions page's table of neighbouring types quotes the type pages too, in fragments chosen for the
// contrast. Each cell is two halves split at ';', each naming one type of its pair (singular or plural) before
// its quotes; every quoted fragment (a quote split at '...') must stand word for word in that type's page,
// the whole body read with its whitespace folded (the first letter's case aside). A half that names neither
// type or both is INCOMPLETE: a gap in this check, never a drift.
//
// Usage: node scripts/verify-definitions.mjs [--root <dir>]   (reads the page sources, no build needed)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { intro, sentences } from './type-pages.mjs';

const at = process.argv.indexOf('--root');
const ROOT = at > -1 ? process.argv[at + 1] : join(dirname(fileURLToPath(import.meta.url)), '..');
const SCHEMA = join(ROOT, 'src', 'content', 'docs', 'docs', 'schema');
const PAGES = join(SCHEMA, 'element_categories');
const TABLE = join(SCHEMA, 'index.mdx');
const CONVENTIONS = join(SCHEMA, 'conventions.mdx');
const PAIRS_HEADING = '## Choosing between neighbouring element types';
// The types whose table row is their page's second sentence: the first only says where the type belongs.
const SECOND = new Set(['pin', 'marker']);

for (const need of [PAGES, TABLE, CONVENTIONS]) if (!existsSync(need)) { console.log(`CANNOT SEE: ${need} is missing`); process.exit(2); }

const pages = new Map();
const bodies = new Map();
for (const f of readdirSync(PAGES).filter((f) => /\.mdx?$/.test(f) && !f.startsWith('index.')).sort()) {
  const text = readFileSync(join(PAGES, f), 'utf8');
  pages.set(f.replace(/\.mdx?$/, ''), intro(text));
  bodies.set(f.replace(/\.mdx?$/, ''), (text.startsWith('---') ? text.split('---').slice(2).join('---') : text).replace(/\s+/g, ' '));
}
const rows = new Map();
for (const line of readFileSync(TABLE, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\| \[[A-Za-z]+\]\(\/docs\/schema\/element_categories\/([a-z]+)\) \| (.*) \|$/);
  if (m) rows.set(m[1], m[2].trim());
}
if (pages.size !== 22 || rows.size === 0) {
  console.log(`CANNOT SEE: ${pages.size} type pages (22 expected) and ${rows.size} table rows read`);
  process.exit(2);
}

const bad = [];
for (const [type, full] of pages) {
  const row = rows.get(type);
  if (row === undefined) { bad.push(`${type}: its page has no row in the Schema table`); continue; }
  const want = sentences(full)[SECOND.has(type) ? 1 : 0];
  if (!want) { bad.push(`${type}: its page's opening paragraph has no ${SECOND.has(type) ? 'second ' : ''}sentence to compare`); continue; }
  if (row !== want) bad.push(`${type}: the table says "${row}" and the page's ${SECOND.has(type) ? 'second' : 'first'} sentence is "${want}"`);
}
for (const type of rows.keys()) if (!pages.has(type)) bad.push(`${type}: a row in the Schema table with no type page`);

// The Conventions page's pairs: the section's table rows, `| A / B | cell |`.
const conv = readFileSync(CONVENTIONS, 'utf8').split(/\r?\n/);
const start = conv.indexOf(PAIRS_HEADING);
const pairRows = [];
if (start > -1) {
  for (const line of conv.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    const m = line.match(/^\| ([A-Z][a-z]+) \/ ([A-Z][a-z]+) \| (.*) \|$/);
    if (m) pairRows.push(m);
  }
}
if (pairRows.length === 0) { console.log(`CANNOT SEE: no pair rows under "${PAIRS_HEADING}" in ${CONVENTIONS}`); process.exit(2); }
const plural = (w) => (w === 'Phenomenon' ? 'Phenomena' : `${w}s`);
const found = (body, frag) => body.includes(frag) || body.includes(frag[0].toUpperCase() + frag.slice(1));
const gaps = [];
let fragments = 0;
for (const [, a, b, cell] of pairRows) {
  const pair = `${a} / ${b}`;
  for (const type of [a, b]) if (!pages.has(type.toLowerCase())) bad.push(`Conventions ${pair}: ${type} has no type page`);
  for (const half of cell.split(';')) {
    const quotes = [...half.matchAll(/"([^"]+)"/g)].map((q) => q[1]);
    if (quotes.length === 0) { gaps.push(`Conventions ${pair}: a half with no quote ("${half.trim()}")`); continue; }
    const lead = half.slice(0, half.indexOf('"'));
    const named = [a, b].filter((t) => new RegExp(`\\b(${t}|${plural(t)})\\b`).test(lead));
    if (named.length !== 1) { gaps.push(`Conventions ${pair}: "${lead.trim()}" names ${named.length} of the pair's types before its quote`); continue; }
    const type = named[0].toLowerCase();
    const body = bodies.get(type);
    if (!body) continue;
    for (const frag of quotes.flatMap((q) => q.split(/\.\.\.|…/)).map((f) => f.trim()).filter(Boolean)) {
      fragments++;
      if (!found(body, frag)) bad.push(`Conventions ${pair}: "${frag}" is not in the ${type} page`);
    }
  }
}

for (const b of bad) console.log(`  DRIFT  ${b}`);
for (const g of gaps) console.log(`  INCOMPLETE  ${g}`);
if (bad.length) { console.log(`FAIL: ${bad.length} definition(s) differ from the type pages (the Schema table's ${rows.size} rows, the Conventions page's ${fragments} quoted fragments)`); process.exit(1); }
if (gaps.length) { console.log(`INCOMPLETE: ${gaps.length} half(s) of the Conventions pairs could not be given to a type; not a pass`); process.exit(2); }
console.log(`definitions: PASS — the Schema table's ${rows.size} rows are each their type page's own sentence (the first; the second for ${[...SECOND].sort().join(' and ')}), and the Conventions page's ${pairRows.length} pairs quote ${fragments} fragments, each word for word in its type's page`);
