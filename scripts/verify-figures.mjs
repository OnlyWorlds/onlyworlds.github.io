#!/usr/bin/env node
// verify-figures.mjs: each figure on the built site says what its source says. Reads dist/, so it
// runs after a build, in `npm run verify`. Exit 0 PASS, 1 FAIL, 2 CANNOT SEE.
//
// The link map (/docs/schema, CategoryLinks): its data is built from the SDK's field table; this
// holds it to the 22 element pages' field tables, which are generated from schema-dist (a second
// source). Every link it draws must be a row on that category's page, and every link row on a
// page must be drawn: other categories, the category's own, and the generic link. The page's
// text version must carry the same 22 categories, and each element page must link to the map
// opened on itself.
//
// The four nouns (/docs/lenses): the address it shows is parsed by the SDK's own
// parseOwLink, filled with sample values, and must read back world, type, id, moment and lens;
// the same address with the moment after the lens must be refused, so the check can see an order.
//
// The error families (/api/errors/, ErrorFamilies): built from keel's list of error codes; this
// holds it to the summary table on the same built page (generated from that list by
// gen_errors.mjs): every public code drawn in the family its row prints, once under each status
// the row prints (a code with several statuses in each group, its chip naming the others), the
// Retry-After mark (ring, ↻ and spoken text) exactly on the rows whose summary names it, and the
// counts in its words to the table and the Upload host errors table. Then a cross-check against
// the API's own document: each marked code's status is one some operation declares Retry-After
// on. That document unreachable is CANNOT SEE for that half only: printed, never the exit code.
//
// The category fields (/docs/schema, CategoryFields): built from the SDK's field table and its
// families; this holds each drawn row (its field count, its link count, its bar) to that
// category's element page, generated from schema-dist: the rows of its Fields tables, a row
// reading "link to" or "links to" a link, and a generic link's two rows (`<x>_type`, then
// `<x>_id`, "id of an element of that type") one link. Each category drawn once, under the family
// the SDK's presentation data gives it, the families in the SDK's order; the lead's numbers, the
// text version under the figure, the caption's generic link and the Markdown twin to the same.
//
// The page palettes (/docs/development/api/public, PagePalettes): built from keel's palette table
// (contract/palettes.json, vendored by gen_palettes.mjs); this holds each card's name, mood and
// painted colours to the table, in its order, and its printed ratios to the painted colours,
// recomputed with a formula of its own; the lead's claim (every text colour on every surface it can
// sit on at least 4.5 to 1, the focus ring 3) over the eleven pairs keel's own test checks, for
// every palette; the text version, the twin and the page's hand-written Palette row to the table.
// It does not measure what a browser paints: the colours are read from the built HTML's styles.
//
// The world folder (/docs/schema/folders, FolderExample): built from Hyperion, schema-dist's example
// world, through the snapshot contract/folder-example.json (gen_elements.py, the run that writes the
// element pages); this holds the tree's folders and counts, the opened folder's files and the
// derivations to the snapshot, and to the schema-dist checkout itself when OW_SCHEMA_DIST names one
// (its MANIFEST hashes, files and serial). Every file name is recomputed by a second implementation
// of the naming rule whose numbers come from the page's own paragraph; each folder must be one of
// the SDK's categories; each derivation a real element; the twin the same. It does not judge the
// rule's words against a writer's code: the page's paragraph is taken as the rule.
//
// The credentials (/docs/development/api-reference, ApiCallers): built from the API document's
// security per operation through the snapshot contract/callers.json (gen_callers.mjs); this
// recounts it with code of its own: every family's cells and total, every route group's dots and
// marks, each drawn route expanded back to its operations (each snapshot operation drawn exactly
// once), the All row, the lead's and the key's counts, the caption's day; the operations that list
// no key beside a key are exactly the public worlds page's keyless reads table; the lens routes
// take an account token and are never keyless; the twin's table and routes the same. Then the
// snapshot against the live document, operation by operation: a difference is printed STALE, never
// failed (the sweep fails on it; refresh the same hour), an unreachable document is CANNOT SEE for that half only. It takes the document's word: it
// does not judge whether keel's code accepts what the document lists (a legacy key's reads need
// its PIN, as the key line says).
//
// The sign-in steps (/docs/development/api/signin, SigninSteps): built from the API document through
// the snapshot contract/signin.json (gen_signin.mjs); this reads each hop of the built figure (its
// two ends, its route, its parameters or fields) and holds it to the snapshot: the authorize page's
// path and parameters with S256 as the method's value, the query a code comes back with, the code's
// lifetime, the token route and its "no credential" to the route's security, the body to the
// document's required fields, the answer's fields and the token's prefix. Then to the page's own
// words, read from its Markdown twin: the parameter and body tables row by row, the address and the
// count of parameters, the grant_type and S256 rows, the exchange example's route, the answer
// example's keys, the code's lifetime, the Cancel's error, the prefix and the refused page's status;
// the twin's text of the figure the same. Then the snapshot against the live document, fact by
// fact, printed STALE, never failed, as the credentials snapshot is. What keel's code does beyond
// the document (the 302, the 400 page, the Cancel's error) gen_signin.mjs holds to keel, locally;
// here signin.mjs's Cancel error and 400 are held to the page's source sentences, and the 302,
// which the page does not name, is held by keel's code only.
//
// The time ladder (/docs/schema/worlds, TimeLadder): built from the snapshot contract/time.json
// (gen_time.mjs): the standard's World time fields at schema-dist's newest tag and its example
// folder's world.json, the API document's World time fields, and the demo world Moppetopia as the
// public reads it. This derives the two spellings of now itself (the one time field each source
// spells alone, and the folder's), holds what the figure claims of the sources (dates and the line
// whole numbers, an equivalent a count of the basic unit per step, the standard's example the same
// in both sources), then reads the built figure: the steps (the world's own, else that example,
// with the bars to scale) and each mark on the line (field, value, place, the element it dates).
// Then the page's words: time.mjs's typed words read from the module and held to their rows of the
// Timeline table in the page's source, the table's fields to the API's, now's spellings to the
// folders page, the world's values to the worked example, the twin the same. Then the snapshot
// against the live document, the world and the schema-dist checkout (OW_SCHEMA_DIST), printed
// STALE, never failed.
//
// The public view (/docs/development/api/public, PublicView): built from the platform's public
// reader through the snapshot contract/public.json (gen_public.mjs, read from keel's code) and the
// keyless routes from the API document through contract/callers.json. This reads the built figure:
// the removals and their marks to the snapshot; the keyless reads, expanded back to operations, to
// the operations that list no credential beside a key, each once; the /w/ routes to keel's,
// segment for segment, with the page's words for their placeholders; the graph's leave-outs to
// keel's and to the page's sentence by the SDK's labels; never shown to the document (no file read
// takes no key, /members takes a key) and the snapshot (owner_character null, no tombstones); the
// two 404s' statuses and words to keel's, quoted on the page. Then every phrase the figure says to
// the page's source, the twin the same. keel is private: gen_public.mjs holds the snapshot to its
// code, locally, and the sweep's check 2f.
//
// The write body (/docs/schema/fields, WriteBody): built from the API document's 22 write schemas
// through the snapshot contract/write.json (gen_write.mjs). This sorts the snapshot's fields into the
// three answers by a rule of its own (typed: stored; described "Tolerated and ignored": ignored;
// forbidden: refused, with its code; the server-managed fields the schema's description names: refused)
// and reads the built figure: each column's keys exactly those, each cap the schema's maxLength, each
// ignored key with the document's reason and, for id and hidden, the methods that ignore them; the
// extension prefixes and byte cap to the pattern; the category's own fields counted, and each
// category's own fields to the rows of its element page (generated from schema-dist, a second
// source). Then the page's own sentences (what is refused, what is tolerated, the prefixes, the caps)
// to the snapshot, every phrase the figure says to the page's source, the twin the same, and the
// snapshot against the live document, printed STALE, never failed.
//
// The draught (drawn on /docs/world-graph/draught, its words from /docs/development/api/draught; DraughtRead): built from the API document's route
// GET /api/v2/character/{id}/context through the snapshot contract/draught.json (gen_draught.mjs).
// This derives by rules of its own the sections served by default and only when named (the
// components parameter's words), the ones the budget never cuts (its clause, and the packet's own
// "Never cut."), each section's packet key and the policy's parameters with their values and
// defaults from their schemas, and holds the built figure to them; then the page's policy and
// sections tables and its sentences to the same, every phrase the figure says to the page's source,
// the twin the same, and the snapshot against the live document, printed STALE, never failed.
//
// The proposals (/docs/development/api/proposals, ProposalLife): built from the API document's
// proposal routes, the queue and the schemas they answer through the snapshot contract/proposals.json
// (gen_proposals.mjs). This derives by rules of its own the states a row is decided in (the withdraw's
// 422) and so the undecided ones, each act's route, one 2xx, PIN (its security) and refusals (the
// *_proposal codes and the already decided 422 in its answers), the state each decision leaves (the act
// made past, as the route's own words say), the expiry from the body's words, the writes the switch
// turns into proposals (every operation answering 202), the review's decisions and the queue's states,
// default and kinds, and holds the built figure to them; then the page's own sentences to the same,
// every phrase the figure says to the page's source (or, for two, the document), the twin the same,
// and the snapshot against the live document, printed STALE, never failed.
//
// The roles (/docs/development/api/members, RolesView): one invented world of 36 elements read by the
// owner, a co-builder, a contributor, a guest and the public, its words read at build time from the
// page's roles table, the Hidden page's `public` row and the public worlds page's keyless writes line
// (roles.mjs). This reads the built figure: each reader's two halves word for word against the table
// the built page prints, the public's against the Hidden page's built row and the public page's
// source, the role names against the API document's /me role values (unreachable: CANNOT SEE for that
// half only), the player line on the guest row alone and its phrases on the page's source, each count
// against its own dots and its printed number, and the shape against each reader's rule with sets of
// its own (the owner's hidden dots, the contributor's own); then the text version and the twin. The
// table's claims against keel's code are a reading, not a gate: the words are the page's.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseOwLink, ELEMENT_TYPES, ELEMENT_LABELS, ELEMENT_GROUPS, GROUP_ORDER } from '@onlyworlds/sdk';
import { contrast, pageColours, CONTRAST } from '../src/components/figures/fields.mjs';
import { CANCEL_ERROR, REFUSED_STATUS, REDIRECT_STATUS } from '../src/components/figures/signin.mjs';
import { MARKS as TIME_MARKS, WHERE as TIME_WHERE } from '../src/components/figures/time.mjs';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const fails = [];
const blind = (why) => { console.log(`CANNOT SEE: ${why}`); process.exit(2); };
const read = (rel) => {
  const f = join(DIST, rel);
  if (!existsSync(f)) blind(`${rel} is not in dist/ (build first)`);
  return readFileSync(f, 'utf8');
};
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

// ---- the link map ----
const schema = read('docs/schema/index.html');
const m = schema.match(/<script type="application\/json" class="ow-fig-data\b[^"]*"[^>]*>([\s\S]*?)<\/script>/);
if (!m) blind('the schema page carries no link map data (class="ow-fig-data")');
const fig = JSON.parse(m[1]);
const key = (k, to, field) => `${k} -> ${to} via ${field}`;
const drawn = new Set();
for (const k of fig.order) {
  for (const l of fig.links[k]) for (const f of l.fields) drawn.add(key(k, l.to, f));
  for (const f of fig.self[k]) drawn.add(key(k, k, f));
  for (const f of fig.generic[k]) drawn.add(key(k, 'any', f));
}
if (JSON.stringify([...fig.order].sort()) !== JSON.stringify([...ELEMENT_TYPES].sort())) {
  fails.push(`the map's categories (${fig.order.length}) are not the SDK's ${ELEMENT_TYPES.length}`);
}
const rows = new Set();
for (const k of ELEMENT_TYPES) {
  const page = read(`docs/schema/element_categories/${k}.html`);
  // A row's first two cells: <td><code>field</code> (required)?</td><td>link(s) to X | id of an element of that type</td>
  // Any case: Character's ability scores (STR to CHA) are uppercase, and a link field could be too.
  for (const r of page.matchAll(/<td><code[^>]*>([A-Za-z0-9_]+)<\/code>[^<]*<\/td>\s*<td>([^<]*)<\/td>/g)) {
    const [, field, type] = r;
    const t = type.match(/^links? to ([A-Z][a-z]+)$/);
    if (t) rows.add(key(k, t[1].toLowerCase(), field));
    else if (type === 'id of an element of that type') rows.add(key(k, 'any', field));
  }
  if (!page.includes(`href="/docs/schema/?kind=${k}#what-links-to-what"`)) fails.push(`${k}'s page has no link to the map opened on it`);
}
if (rows.size === 0) blind('no link rows read from the element pages (has the table format moved?)');
for (const d of drawn) if (!rows.has(d)) fails.push(`drawn but on no element page: ${d}`);
for (const r of rows) if (!drawn.has(r)) fails.push(`on its element page but not drawn: ${r}`);
// The back-references (drawn dark) are their own derivation, so they meet the pages too: every
// link to k from another category's page is in incoming[k], and nothing else is.
if (!fig.incoming) fails.push('the link map carries no back-references (incoming)');
else {
  const back = new Set();
  for (const k of fig.order) for (const l of fig.incoming[k] ?? []) for (const f of l.fields) back.add(key(l.from, k, f));
  const want = new Set([...rows].filter((r) => { const [, from, to] = r.match(/^(\w+) -> (\w+) via/); return to !== 'any' && to !== from; }));
  for (const b of back) if (!want.has(b)) fails.push(`drawn as a back-reference but on no element page: ${b}`);
  for (const w of want) if (!back.has(w)) fails.push(`a link the back-references leave out: ${w}`);
}
const tiles = new Set([...schema.matchAll(/<button\b[^>]*\bclass="ow-links-tile\b[^"]*"[^>]*\bdata-k="([a-z]+)"|<button\b[^>]*\bdata-k="([a-z]+)"[^>]*\bclass="ow-links-tile\b/g)].map((t) => t[1] || t[2]));
if (tiles.size !== fig.order.length) fails.push(`the map draws ${tiles.size} tiles for ${fig.order.length} categories`);
// the first text version after the link map (the category fields figure above it has its own)
const text = schema.slice(schema.indexOf('data-ow-figure="category-links"')).match(/<details class="ow-fig-text\b[^"]*"[^>]*>([\s\S]*?)<\/details>/);
if (!text) fails.push('the link map has no text version');
else {
  const items = [...text[1].matchAll(/<li[^>]*><strong[^>]*>([A-Za-z]+)<\/strong> links to/g)].map((i) => i[1].toLowerCase());
  if (JSON.stringify(items) !== JSON.stringify(fig.order)) fails.push(`the text version names ${items.length} categories, not the map's ${fig.order.length} in its order`);
}
if (!/id="what-links-to-what"/.test(schema)) fails.push('the schema page has no #what-links-to-what anchor for the element pages to open');
const pairs = new Set([...drawn].map((d) => d.replace(/ via .*/, ''))).size;
console.log(`link map: ${fig.order.length} categories, ${drawn.size} link fields drawn (${pairs} category pairs, the generic and self links included), ${rows.size} link rows on the element pages`);

// ---- the four nouns ----
const lensPage = read('docs/lenses.html');
const a = lensPage.match(/<code\b[^>]*\bdata-ow-address="([^"]+)"[^>]*>([^<]*)<\/code>/);
if (!a) blind('the lenses page carries no four nouns address (data-ow-address)');
const tpl = unescape(a[1]);
if (unescape(a[2]) !== tpl) fails.push('the address the figure shows is not the one it declares');
const world = '019a1e2b-0000-7000-8000-000000000001', id = '019a1e2b-0000-7000-8000-000000000002', lens = '019a1e2b-0000-7000-8000-000000000003';
const ids = [id, lens];
const filled = tpl.replace('<world id>', world).replace('<type>', 'character').replace('<step>', '12').replace(/<id>/g, () => ids.shift());
if (/[<>]/.test(filled) || ids.length) fails.push(`the address has placeholders this check does not know: ${tpl}`);
else {
  let r = null;
  try { r = parseOwLink(filled); } catch (e) { fails.push(`parseOwLink refuses the figure's address (${e.reason || e.message}): ${filled}`); }
  if (r && !(r.world === world && r.type === 'character' && r.id === id && r.moment === 12 && r.lens === lens)) {
    fails.push(`the figure's address reads back as ${JSON.stringify({ world: r.world, type: r.type, id: r.id, moment: r.moment, lens: r.lens })}`);
  }
  const swapped = filled.replace('@12?lens=' + lens, '?lens=' + lens + '@12');
  let refused = false;
  try { parseOwLink(swapped); } catch { refused = true; }
  if (!refused) fails.push('control: parseOwLink accepted the moment after the lens, so this check cannot see an order');
}
console.log(`four nouns: the address ${tpl} parsed by the SDK's parseOwLink`);

// ---- the error families ----
const errs = read('api/errors/index.html');
const ef = errs.match(/<figure\b[^>]*\bdata-ow-figure="error-families"[^>]*>([\s\S]*?)<\/figure>/);
if (!ef) blind('the errors page carries no error families figure (data-ow-figure="error-families")');
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const strip = (s) => unescape(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
// The figure, as drawn: family blocks, status groups inside them, a chip per code inside those. A
// code with several statuses has a chip in each of its groups, inside one family; it is counted once.
const shown = new Map();
const famTypes = [];
for (const fb of ef[1].split(/(?=<div\b[^>]*\bclass="ow-err-fam\b)/).slice(1)) {
  const type = attr(fb.match(/^<div\b[^>]*>/)[0], 'data-family');
  famTypes.push(type);
  const name = fb.match(/<p\b[^>]*class="ow-err-name\b[^>]*>\s*<code\b[^>]*>([a-z_]+)<\/code>/);
  if (name?.[1] !== type) fails.push(`errors figure: the ${type} family is named ${name?.[1] ?? 'nothing'}`);
  for (const gb of fb.split(/(?=<div\b[^>]*\bclass="ow-err-grp\b)/).slice(1)) {
    const status = Number(attr(gb.match(/^<div\b[^>]*>/)[0], 'data-status'));
    const label = gb.match(/<span\b[^>]*class="ow-err-st\b[^>]*>(\d{3})<\/span>/);
    if (Number(label?.[1]) !== status) fails.push(`errors figure: a ${type} group holds ${status} and shows ${label?.[1] ?? 'no status'}`);
    for (const li of gb.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)) {
      const code = attr(li[1], 'data-code'), body = li[2];
      const chip = {
        status,
        ring: /\bretry\b/.test(attr(li[1], 'class') ?? ''),
        mark: /class="ow-err-mark\b[^"]*"[^>]*>↻</.test(body),
        said: /class="sr-only\b[^"]*"[^>]*>[^<]*Retry-After/.test(body),
        // the other statuses, as the chip states them: its data-also, its visible mark and its spoken text
        also: (attr(li[1], 'data-also') ?? '').split(' ').filter(Boolean).map(Number),
        alsoMark: strip(body.match(/<span\b[^>]*class="ow-err-also\b[^>]*>([^<]*)<\/span>/)?.[1] ?? ''),
        alsoSaid: /class="sr-only\b[^"]*"[^>]*>[^<]*also answers/.test(body),
      };
      const s = shown.get(code);
      if (!s) shown.set(code, { type, chips: [chip] });
      else if (s.type !== type || s.chips.some((h) => h.status === status)) fails.push(`errors figure: ${code} is drawn twice under ${type} ${status}${s.type !== type ? ` (and under ${s.type})` : ''}`);
      else s.chips.push(chip);
      if (!new RegExp(`<a\\b[^>]*href="#${code}"`).test(body)) fails.push(`errors figure: ${code}'s chip does not link to #${code}`);
    }
  }
}
for (const s of shown.values()) {
  s.statuses = s.chips.map((h) => h.status).sort((a, b) => a - b);
  for (const k of ['ring', 'mark', 'said']) s[k] = s.chips.every((h) => h[k]);
  s.anyMark = s.chips.some((h) => h.ring || h.mark || h.said);
}
const same = (a, b) => a.join(',') === b.join(',');
// The summary table on the same page, generated from the same list by gen_errors.mjs; a status cell
// names one status or several (`409`, `422`).
const head = errs.indexOf('>What happened</th>');
const tbl = head < 0 ? '' : errs.slice(head, errs.indexOf('</table>', head));
const table = new Map();
for (const r of tbl.matchAll(/<tr>\s*<td[^>]*><a href="#([a-z_]+)"><code[^>]*>([a-z_]+)<\/code><\/a><\/td>\s*<td[^>]*><code[^>]*>([a-z_]+)<\/code><\/td>\s*<td[^>]*>((?:<code[^>]*>\d{3}<\/code>)(?:, <code[^>]*>\d{3}<\/code>)*)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/g)) {
  const [, anchor, code, type, cellText, what] = r;
  if (anchor !== code) fails.push(`errors table: the ${code} row links to #${anchor}`);
  const statuses = [...cellText.matchAll(/>(\d{3})</g)].map((m) => Number(m[1]));
  if (!same(statuses, [...statuses].sort((a, b) => a - b))) fails.push(`errors table: the ${code} row's statuses ${statuses.join(', ')} are not in order`);
  table.set(code, { type, statuses: [...new Set(statuses)].sort((a, b) => a - b), retry: /Retry-After/.test(strip(what)) });
}
// Presence before sameness: the figure draws every public code in the list, and the table has rows.
const list = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'error-codes.json'), 'utf8'));
const publicCodes = Object.keys(list).filter((c) => !list[c].internal && !list[c].host);
if (!table.size) blind('no rows read from the errors page\'s summary table (has its format moved?)');
if (shown.size !== publicCodes.length) fails.push(`errors figure: draws ${shown.size} codes; the list has ${publicCodes.length} public codes`);
if (table.size !== publicCodes.length) fails.push(`errors table: ${table.size} rows; the list has ${publicCodes.length} public codes`);
for (const c of publicCodes) {
  const own = [...new Set([].concat(list[c].status).map(Number))].sort((a, b) => a - b);
  if (table.has(c) && !same(table.get(c).statuses, own)) fails.push(`errors table: the ${c} row says ${table.get(c).statuses.join(', ')}; the list says ${own.join(', ')} (rebuild)`);
}
for (const [c, t] of table) {
  const s = shown.get(c);
  if (!s) { fails.push(`errors figure: ${c} (${t.type} ${t.statuses.join(', ')}) is in the table and not drawn`); continue; }
  if (s.type !== t.type || !same(s.statuses, t.statuses)) fails.push(`errors figure: ${c} is drawn under ${s.type} ${s.statuses.join(', ')}; the table says ${t.type} ${t.statuses.join(', ')}`);
  if (t.retry && !(s.ring && s.mark && s.said)) fails.push(`errors figure: ${c}'s row names Retry-After, and a chip of it lacks the ${[!s.ring && 'ring', !s.mark && '↻ mark', !s.said && 'spoken text'].filter(Boolean).join(', ')}`);
  if (!t.retry && s.anyMark) fails.push(`errors figure: ${c} is marked Retry-After; its row does not name it`);
  // Each chip of a code names the code's other statuses, in all three places; a one-status chip names none.
  for (const h of s.chips) {
    const others = t.statuses.filter((x) => x !== h.status);
    const mark = others.length ? `also ${others.join(', ')}` : '';
    if (!same(h.also, others) || h.alsoMark !== mark || h.alsoSaid !== others.length > 0) {
      fails.push(`errors figure: ${c}'s chip under ${h.status} states also [${h.also.join(', ')}], "${h.alsoMark}"${h.alsoSaid ? ', spoken' : ''}; the table's other statuses are [${others.join(', ')}]`);
    }
  }
}
for (const c of shown.keys()) if (!table.has(c)) fails.push(`errors figure: draws ${c}, which is not in the table`);
const tableTypes = [...new Set([...table.values()].map((t) => t.type))];
if (JSON.stringify([...famTypes].sort()) !== JSON.stringify([...tableTypes].sort())) fails.push(`errors figure: families ${famTypes.join(', ')}; the table's types are ${tableTypes.join(', ')}`);
// The generated words: the counts in the lead and the key, the example family, the host line.
const lead = strip(ef[1].match(/<p\b[^>]*class="ow-err-lead\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const lm = lead.match(/^(\d+) error codes? in (\d+) famil(?:y|ies)\. .*the ([a-z_]+) family alone answers with (\d+) statuses \(([\d, ]+)\)\.$/);
const statusesOf = (type) => [...new Set([...table.values()].filter((t) => t.type === type).flatMap((t) => t.statuses))].sort((a, b) => a - b);
if (!lm) fails.push(`errors figure: the lead does not read as counts and an example: "${lead}"`);
else {
  const [, nCodes, nFams, ex, nSt, sts] = lm;
  if (Number(nCodes) !== table.size || Number(nFams) !== tableTypes.length) fails.push(`errors figure: the lead says ${nCodes} codes in ${nFams} families; the table has ${table.size} in ${tableTypes.length}`);
  const most = Math.max(...tableTypes.map((t) => statusesOf(t).length));
  if (Number(nSt) !== statusesOf(ex).length || sts !== statusesOf(ex).join(', ')) fails.push(`errors figure: the lead says ${ex} answers with ${nSt} statuses (${sts}); the table gives it ${statusesOf(ex).join(', ')}`);
  if (statusesOf(ex).length !== most) fails.push(`errors figure: the lead's example ${ex} is not the family with the most statuses (${most})`);
}
const marked = [...shown].filter(([, s]) => s.chips.some((h) => h.ring));
const legend = strip(ef[1].match(/<p\b[^>]*class="ow-err-key\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
if (!legend.includes(`then retry (${marked.length} code${marked.length === 1 ? '' : 's'})`)) fails.push(`errors figure: the key does not count the ${marked.length} marked codes: "${legend}"`);
const hostRows = (errs.split('id="upload-host-errors"')[1] ?? '').split('</table>')[0];
const hostCodes = [...hostRows.matchAll(/<tr>\s*<td[^>]*><code[^>]*>(\d{3})<\/code><\/td>\s*<td[^>]*><code[^>]*>([a-z_]+)<\/code><\/td>/g)];
const hostLine = strip(ef[1].match(/<p\b[^>]*class="ow-err-host\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const hostSt = [...new Set(hostCodes.map((h) => Number(h[1])))].sort((a, b) => a - b).join(', ');
if (!hostCodes.length) fails.push('errors page: no rows read from the Upload host errors table');
else if (!hostLine.includes(`its own ${hostCodes.length} codes (statuses ${hostSt})`)) fails.push(`errors figure: the host line does not say its own ${hostCodes.length} codes (statuses ${hostSt}): "${hostLine}"`);
console.log(`error families: ${shown.size} codes in ${famTypes.length} families drawn, ${table.size} table rows, ${marked.length} marked Retry-After, the upload host's ${hostCodes.length}`);

// The marks against the API's own document: each marked code's status is one that some operation
// declares a Retry-After header on. A cross-check, so a document that can't be fetched is named
// and does not block the build.
const OPENAPI = 'https://www.onlyworlds.com/api/v2/openapi.json';
let doc = null;
try {
  const r = await fetch(OPENAPI, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  doc = await r.json();
} catch (e) {
  console.log(`CANNOT SEE: ${OPENAPI} (${e.message}); the Retry-After cross-check did not run`);
}
if (doc) {
  const deref = (o) => { for (let i = 0; o?.$ref && i < 10; i++) o = o.$ref.replace(/^#\//, '').split('/').reduce((a, k) => a?.[k], doc); return o; };
  const hasRetry = (resp) => Object.keys(deref(resp)?.headers ?? {}).some((h) => h.toLowerCase() === 'retry-after');
  const declared = new Set(), keyed = [], remembered = [];
  for (const ops of Object.values(doc.paths ?? {})) for (const [m, op] of Object.entries(ops)) {
    if (!op?.responses) continue;
    for (const [st, resp] of Object.entries(op.responses)) if (hasRetry(resp)) declared.add(Number(st));
    const params = [...(ops.parameters ?? []), ...(op.parameters ?? [])].map(deref);
    const key = params.find((p) => p?.in === 'header' && p.name?.toLowerCase() === 'idempotency-key');
    // A key the server only remembers (x-ow-remembered: the key mint) is never replayed, so the
    // operation never answers idempotency_in_flight and declares no Retry-After for it.
    if (key?.['x-ow-remembered'] === true) remembered.push(op);
    else if (key) keyed.push(op);
  }
  if (remembered.length) console.log(`idempotency: ${remembered.map((o) => o.operationId ?? '?').join(', ')} only ${remembered.length === 1 ? 'remembers' : 'remember'} the key (x-ow-remembered), held to no in-flight Retry-After`);
  if (!declared.size) fails.push(`the API document declares no Retry-After header at all (has its shape moved?)`);
  for (const [c, s] of marked) for (const st of s.statuses) if (!declared.has(st)) fails.push(`errors figure: ${c} is marked Retry-After, and no operation in the API document declares Retry-After on a ${st}`);
  // idempotency_in_flight answers on any write that takes an Idempotency-Key: every such operation
  // declares Retry-After on that status (the server's document closed the gap this printed until 2026-10-28).
  const inflight = shown.get('idempotency_in_flight');
  if (inflight?.anyMark) {
    if (!keyed.length) fails.push('the API document has no operation taking an Idempotency-Key (has its shape moved?)');
    for (const op of keyed) for (const st of inflight.statuses) {
      if (!(op.responses[st] && hasRetry(op.responses[st]))) {
        fails.push(`errors figure: idempotency_in_flight is marked Retry-After, and ${op.operationId ?? 'an operation'} takes an Idempotency-Key without declaring Retry-After on its ${st}`);
      }
    }
  }
  console.log(`error families: the API document declares Retry-After on ${[...declared].sort((a, b) => a - b).join(', ')}; the ${marked.length} marked codes' statuses held to it`);
}

// ---- the category fields ----
const cf = schema.match(/<figure\b[^>]*\bdata-ow-figure="category-fields"[^>]*>([\s\S]*?)<\/figure>/);
if (!cf) blind('the schema page carries no category fields figure (data-ow-figure="category-fields")');
const cap = (k) => k[0].toUpperCase() + k.slice(1);
// The second source: each category's element page, its Fields tables row by row.
const onPage = {};
for (const k of ELEMENT_TYPES) {
  const page = read(`docs/schema/element_categories/${k}.html`);
  const at = page.indexOf('id="fields"');
  const end = page.indexOf('</main>', at);
  if (at < 0 || end < 0) { fails.push(`category fields: ${k}'s element page has no Fields section`); continue; }
  let rows = 0, trs = 0, links = 0;
  const generic = [];
  for (const tb of page.slice(at, end).matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)) {
    trs += (tb[1].match(/<tr>/g) ?? []).length;
    for (const tr of tb[1].matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>/g)) {
      rows++;
      const t = strip(tr[2]);
      if (/^links? to /.test(t)) links++;
      else if (t === 'id of an element of that type') generic.push(strip(tr[1]).replace(/_id$/, ''));
    }
  }
  if (rows !== trs) fails.push(`category fields: read ${rows} of the ${trs} rows on ${k}'s element page (has the table format moved?)`);
  onPage[k] = { fields: rows - generic.length, links: links + generic.length, generic };
}
if (!Object.values(onPage).some((p) => p.fields)) blind('no field rows read from the element pages (has the table format moved?)');
const want = Object.values(onPage);
const maxWant = Math.max(...want.map((p) => p.fields));
// The figure, as drawn: a section per family, a row per category inside it.
const kf = new Map();
const kfFams = [];
const pct = (style) => Number(style?.match(/width:\s*([\d.]+)%/)?.[1]);
for (const sb of cf[1].split(/(?=<section\b[^>]*\bclass="ow-kf-fam\b)/).slice(1)) {
  const fam = attr(sb.match(/^<section\b[^>]*>/)[0], 'data-family');
  kfFams.push(fam);
  const here = [];
  for (const li of sb.matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)) {
    const k = attr(li[1], 'data-k'), n = Number(attr(li[1], 'data-fields')), l = Number(attr(li[1], 'data-links')), body = li[2];
    if (kf.has(k)) fails.push(`category fields: ${k} is drawn twice`);
    kf.set(k, { fam, n, l });
    here.push({ k, n });
    const said = strip(body.match(/<span\b[^>]*class="ow-kf-n\b[^>]*>([\s\S]*?)<\/span>\s*$/)?.[1] ?? '');
    if (said !== `${n} fields, ${l} of them links`) fails.push(`category fields: ${k}'s row says "${said}" for ${n} fields, ${l} of them links`);
    if (!new RegExp(`<a\\b[^>]*href="/docs/schema/element_categories/${k}"[^>]*>${cap(k)}</a>`).test(body)) fails.push(`category fields: ${k}'s row does not name it with a link to its page`);
    const bl = pct(body.match(/<i\b[^>]*class="l\b[^>]*style="([^"]*)"/)?.[1] ?? body.match(/<i\b[^>]*style="([^"]*)"[^>]*class="l\b/)?.[1]);
    const bv = pct(body.match(/<i\b[^>]*class="v\b[^>]*style="([^"]*)"/)?.[1] ?? body.match(/<i\b[^>]*style="([^"]*)"[^>]*class="v\b/)?.[1]);
    if (!(Math.abs(bl - (100 * l) / maxWant) < 0.01 && Math.abs(bv - (100 * (n - l)) / maxWant) < 0.01)) {
      fails.push(`category fields: ${k}'s bar is ${bl}% links and ${bv}% values; ${l} links and ${n - l} values of the longest ${maxWant} are ${((100 * l) / maxWant).toFixed(2)}% and ${((100 * (n - l)) / maxWant).toFixed(2)}%`);
    }
  }
  const head = strip(sb.match(/<p\b[^>]*class="ow-kf-name\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
  if (!head.startsWith(cap(fam ?? '?')) || !head.endsWith(` ${here.length}`)) fails.push(`category fields: the ${fam} family's heading "${head}" does not name it and its ${here.length} categories`);
  const sorted = [...here].sort((a, b) => b.n - a.n || (a.k < b.k ? -1 : 1)).map((r) => r.k);
  if (here.map((r) => r.k).join() !== sorted.join()) fails.push(`category fields: ${fam} is not drawn most fields first: ${here.map((r) => r.k).join(', ')}`);
}
if (kf.size !== ELEMENT_TYPES.length) fails.push(`category fields: draws ${kf.size} categories; the SDK has ${ELEMENT_TYPES.length}`);
for (const k of ELEMENT_TYPES) {
  const d = kf.get(k), p = onPage[k];
  if (!d) { fails.push(`category fields: ${k} is not drawn`); continue; }
  if (d.fam !== ELEMENT_GROUPS[k]) fails.push(`category fields: ${k} is drawn under ${d.fam}; the SDK's presentation data puts it in ${ELEMENT_GROUPS[k]}`);
  if (p && (d.n !== p.fields || d.l !== p.links)) fails.push(`category fields: ${k} is drawn with ${d.n} fields, ${d.l} links; its element page has ${p.fields} fields, ${p.links} links`);
}
for (const k of kf.keys()) if (!ELEMENT_TYPES.includes(k)) fails.push(`category fields: draws ${k}, which is not a category`);
const famWant = GROUP_ORDER.filter((f) => ELEMENT_TYPES.some((k) => ELEMENT_GROUPS[k] === f));
if (kfFams.join() !== famWant.join()) fails.push(`category fields: families drawn ${kfFams.join(', ')}; the SDK's order is ${famWant.join(', ')}`);
if (Number(attr(cf[0].match(/^<figure\b[^>]*>/)[0], 'data-max')) !== maxWant) fails.push(`category fields: the bars are scaled to ${attr(cf[0], 'data-max')} fields; the longest element page has ${maxWant}`);
// The lead's numbers, from the element pages (a tie goes to the first A to Z).
const az = [...ELEMENT_TYPES].sort().filter((k) => onPage[k]);
const best = (better) => az.reduce((w, k) => (better(onPage[k], onPage[w]) ? k : w));
const fewest = best((c, w) => c.fields < w.fields), most = best((c, w) => c.fields > w.fields);
const linked = best((c, w) => c.links * w.fields > w.links * c.fields);
const WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const kfLead = strip(cf[1].match(/<p\b[^>]*class="ow-kf-lead\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const leadWant = `${az.length} element types. From ${cap(fewest)}'s ${onPage[fewest].fields} fields to ${cap(most)}'s ${onPage[most].fields}. ${cap(linked)} is the most linked: ${onPage[linked].links} of its ${onPage[linked].fields} fields are links to other elements.`;
if (kfLead !== leadWant) fails.push(`category fields: the lead reads "${kfLead}"; the element pages give "${leadWant}"`);
// The caption names each generic link the element pages show as two rows.
const kfCap = strip(cf[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
for (const k of az) for (const g of onPage[k].generic) {
  if (!kfCap.includes(`A ${cap(k)}'s ${g} link counts as one field; on the wire it is two, ${g}_type and ${g}_id.`)) fails.push(`category fields: the caption does not say ${k}'s ${g} link counts once: "${kfCap}"`);
}
// The text version under the figure, and the Markdown twin, say the same counts.
const kfText = schema.slice(schema.indexOf('data-ow-figure="category-fields"')).match(/<details class="ow-fig-text\b[^"]*"[^>]*>([\s\S]*?)<\/details>/);
const twin = read('docs/schema.md');
const listed = (s) => [...s.matchAll(/([A-Z][a-z]+) (\d+) fields \((\d+) links?\)/g)].map((m) => `${m[1].toLowerCase()} ${m[2]} fields ${m[3]} links`);
const drawnList = [...kf].map(([k, d]) => `${k} ${d.n} fields ${d.l} links`);
// what one list says that the figure does not, and the other way; the same entries in another order
const differ = (where, got) => {
  const a = got.filter((x) => !drawnList.includes(x)), b = drawnList.filter((x) => !got.includes(x));
  if (a.length || b.length) return `category fields: ${where} says ${a.join(', ') || 'nothing more'}; the figure draws ${b.join(', ') || 'nothing more'}`;
  if (got.join() !== drawnList.join()) return `category fields: ${where} lists the categories in another order than the figure`;
};
if (!kfText) fails.push('category fields: no text version under the figure');
else { const d = differ('the text version', listed(strip(kfText[1]))); if (d) fails.push(d); }
if (/^<CategoryFields \/>$/m.test(twin)) fails.push('category fields: the Markdown twin carries the bare tag, not the text');
else if (differ('the Markdown twin', listed(twin))) fails.push(differ('the Markdown twin', listed(twin)));
else if (!twin.includes(leadWant.replace(/^(\d+ element types\.)/, '**$1**'))) fails.push('category fields: the Markdown twin does not carry the lead');
// The bars' colours as painted (the figure's own style attribute), against the page's background in
// each theme as ow.css sets it: every family's link half clears CONTRAST.link and its value half
// CONTRAST.value, in both themes.
const page = pageColours(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'styles', 'ow.css'), 'utf8'));
if (!page.dark || !page.light) blind('no --sl-color-black for both themes in src/styles/ow.css');
const painted = Object.fromEntries([...attr(cf[0].match(/^<figure\b[^>]*>/)[0], 'style').matchAll(/--ow-kf-([a-z]+)-(lv|dv|l|d):\s*(#[0-9a-f]{6})/gi)].map((m) => [`${m[1]}-${m[2]}`, m[3]]));
let painted4 = 0;
for (const f of famWant) {
  for (const [theme, t] of [['light', 'l'], ['dark', 'd']]) {
    for (const [half, key, min] of [['link', t, CONTRAST.link], ['value', `${t}v`, CONTRAST.value]]) {
      const c = painted[`${f}-${key}`];
      if (!c) { fails.push(`category fields: no ${theme} ${half} colour painted for ${f}`); continue; }
      painted4++;
      const r = contrast(c, page[theme]);
      if (r < min) fails.push(`category fields: ${f}'s ${half} half in ${theme} is ${c}, ${r.toFixed(2)}:1 against the page's ${page[theme]}; it needs ${min}:1`);
    }
  }
}
console.log(`category fields: ${painted4} bar colours painted, each clearing ${CONTRAST.link}:1 (links) or ${CONTRAST.value}:1 (values) against the page in its theme`);
console.log(`category fields: ${kf.size} categories in ${kfFams.length} families drawn, ${[...kf.values()].reduce((a, d) => a + d.n, 0)} own fields and ${[...kf.values()].reduce((a, d) => a + d.l, 0)} links, held to ${az.length} element pages' Fields tables`);

// ---- the page palettes ----
// The figure on /docs/development/api/public, against keel's palette table as vendored
// (contract/palettes.json, written by gen_palettes.mjs from keel's published branch). Its ratios
// are recomputed here from the colours the built cards paint, with a formula and a pair list of
// this file's own (not palettes.mjs, which printed them). keel's floors are this file's too: the
// lead must state them, and every pair must clear them.
const pubPage = read('docs/development/api/public.html');
const pubTwin = read('docs/development/api/public.md');
const palSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'palettes.json'), 'utf8'));
const pf = pubPage.match(/<figure\b[^>]*\bdata-ow-figure="palettes"[^>]*>([\s\S]*?)<\/figure>/);
if (!pf) blind('the public worlds page carries no palettes figure (data-ow-figure="palettes")');
if (!palSnap.palettes?.length) blind('contract/palettes.json holds no palettes');
// A second luminance: the sRGB curve's own 0.04045 knee, rgb parsed from either form the HTML holds.
const chan = (h) => (h.startsWith('#') ? [h.slice(1, 3), h.slice(3, 5), h.slice(5, 7)].map((x) => Number.parseInt(x, 16)) : h.match(/\d+/g).slice(0, 3).map(Number));
const relLum = (h) => chan(h).map((v) => v / 255).map((s) => (s > 0.04045 ? Math.pow((s + 0.055) / 1.055, 2.4) : s / 12.92)).reduce((sum, s, i) => sum + s * [0.2126, 0.7152, 0.0722][i], 0);
const cr = (a, b) => { const x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const over = (bg, rgba) => { const m = rgba.match(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/); const base = chan(bg); return '#' + [1, 2, 3].map((i) => Math.round(Number(m[4]) * Number(m[i]) + (1 - Number(m[4])) * base[i - 1]).toString(16).padStart(2, '0')).join(''); };
// keel's contrast check (tests/test_public_page_settings.py _vet): ten text pairs at 4.5, the focus
// ring (the accent outline, page.css :focus-visible) at 3 on the page.
const KEEL_TEXT = 4.5, KEEL_RING = 3;
const keelPairs = (p) => {
  const w = over(p.bg, p.wash);
  return [
    ...[['text', p.text], ['muted', p.muted], ['accent', p.accent]].flatMap(([n, fg]) => [[`${n} on page`, fg, p.bg], [`${n} on card`, fg, p.surf], [`${n} on the pin wash`, fg, w]]),
    ['on-fill on fill', p.onfill, p.fill],
  ].map(([what, fg, bg]) => ({ what, r: cr(fg, bg), need: KEEL_TEXT })).concat([{ what: 'focus ring on page', r: cr(p.accent, p.bg), need: KEEL_RING }]);
};
const style = (tag, prop) => tag.match(new RegExp(`\\bstyle="(?:[^"]*?;)?\\s*${prop}:\\s*([^;"]+)`))?.[1]?.trim().toLowerCase();
const roleTag = (body, role) => body.match(new RegExp(`<[a-z]+\\b[^>]*\\bdata-role="${role}"[^>]*>`))?.[0] ?? '';
const roleText = (body, role) => strip(body.match(new RegExp(`<([a-z]+)\\b[^>]*\\bdata-role="${role}"[^>]*>([\\s\\S]*?)</\\1>`))?.[2] ?? '');
const cards = [];
for (const cb of pf[1].split(/(?=<li\b[^>]*\bclass="ow-pal-card\b)/).slice(1)) {
  const key = attr(cb.match(/^<li\b[^>]*>/)[0], 'data-palette');
  const pg = roleTag(cb, 'page'), surf = roleTag(cb, 'surface'), btn = roleTag(cb, 'button');
  const card = {
    key, name: roleText(cb, 'title'), mood: roleText(cb, 'muted'),
    bg: style(pg, 'background'), surf: style(surf, 'background'), line: style(surf, 'border-color'),
    text: style(roleTag(cb, 'title'), 'color'), boxText: style(roleTag(cb, 'text'), 'color'), muted: style(roleTag(cb, 'muted'), 'color'),
    accent: style(roleTag(cb, 'link'), 'color'), fill: style(btn, 'background'), onfill: style(btn, 'color'),
    printed: Object.fromEntries([...cb.matchAll(/<dd\b[^>]*\bdata-pair="([a-z]+)"[^>]*>([^<]*)<\/dd>/g)].map((d) => [d[1], d[2].trim()])),
  };
  cards.push(card);
}
const keysWant = palSnap.palettes.map((p) => p.key);
if (cards.map((c) => c.key).join() !== keysWant.join()) fails.push(`palettes: the figure draws ${cards.map((c) => c.key).join(', ')}; keel's table (contract/palettes.json) has ${keysWant.join(', ')}, in that order`);
let palRatios = 0;
for (const c of cards) {
  const p = palSnap.palettes.find((x) => x.key === c.key);
  if (!p) { fails.push(`palettes: draws ${c.key}, which keel's table does not have`); continue; }
  if (c.name !== p.name || c.mood !== p.mood) fails.push(`palettes: the ${c.key} card is named "${c.name}" (${c.mood}); the table says "${p.name}" (${p.mood})`);
  for (const f of ['bg', 'surf', 'line', 'text', 'muted', 'accent', 'fill', 'onfill']) {
    if (c[f] !== p[f]) fails.push(`palettes: the ${c.key} card paints ${f} ${c[f] ?? 'nothing'}; the table says ${p[f]}`);
  }
  if (c.boxText !== p.text) fails.push(`palettes: the ${c.key} card's text on its surface is ${c.boxText}; the table's text is ${p.text}`);
  // the printed numbers, recomputed from what the card paints
  const want = { text: [c.text, c.bg], muted: [c.muted, c.bg], link: [c.accent, c.bg], button: [c.onfill, c.fill] };
  if (Object.keys(c.printed).join() !== Object.keys(want).join()) fails.push(`palettes: the ${c.key} card prints ${Object.keys(c.printed).join(', ') || 'nothing'}; it should print ${Object.keys(want).join(', ')}`);
  for (const [label, [fg, bg]] of Object.entries(want)) {
    if (!fg || !bg || c.printed[label] === undefined) continue;
    palRatios++;
    const r = cr(fg, bg);
    if (!/^\d+\.\d\d$/.test(c.printed[label]) || Math.abs(Number(c.printed[label]) - r) > 0.0051) fails.push(`palettes: the ${c.key} card prints ${label} ${c.printed[label]}; its painted ${fg} on ${bg} is ${r.toFixed(3)} to 1`);
  }
}
// The lead's claim, over every pair keel's own check holds, for every palette in the table.
const palLead = strip(pf[1].match(/<p\b[^>]*class="ow-pal-lead\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const pl = palLead.match(/^([A-Z][a-z]+) palettes, each checked\. Every text colour on every surface it can sit on is at least ([\d.]+) to 1, and the focus ring ([\d.]+) to 1\. The default is ([A-Z][a-z]+)\.$/);
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const palDefault = palSnap.palettes.find((p) => p.key === palSnap.default);
if (!palDefault) fails.push(`palettes: the table's default ${palSnap.default} is not one of its palettes`);
if (!pl) fails.push(`palettes: the lead does not read as a count, two floors and the default: "${palLead}"`);
else {
  const [, n, textFloor, ringFloor, def] = pl;
  if (COUNT.indexOf(n) !== palSnap.palettes.length) fails.push(`palettes: the lead says ${n} palettes; the table has ${palSnap.palettes.length}`);
  if (Number(textFloor) !== KEEL_TEXT || Number(ringFloor) !== KEEL_RING) fails.push(`palettes: the lead claims ${textFloor} and ${ringFloor} to 1; keel's check holds ${KEEL_TEXT} and ${KEEL_RING}`);
  if (def !== palDefault?.name) fails.push(`palettes: the lead names ${def} the default; the table's default is ${palDefault?.name}`);
}
let palPairs = 0;
for (const p of palSnap.palettes) for (const x of keelPairs(p)) {
  palPairs++;
  if (x.r < x.need) fails.push(`palettes: ${p.name}'s ${x.what} is ${x.r.toFixed(2)} to 1, under ${x.need}, and the lead claims every one clears it`);
}
if (attr(pf[0].match(/^<figure\b[^>]*>/)[0], 'data-default') !== palSnap.default) fails.push(`palettes: the figure's default is ${attr(pf[0], 'data-default')}; the table's is ${palSnap.default}`);
const wire = strip(pf[1].match(/<p\b[^>]*class="ow-pal-key\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
if (!wire.includes(`public_page.palette is one of ${keysWant.join(', ')}, or null for ${palDefault?.name}.`)) fails.push(`palettes: the key line does not list the keys ${keysWant.join(', ')} and null for the default: "${wire}"`);
// The text version under the figure and the twin: each palette's line, its colours and numbers.
const palLine = (p, c) => `${p.name} (${p.key}, ${p.mood}${p.key === palSnap.default ? ', the default' : ''}): page ${p.bg}, card ${p.surf}, text ${p.text}, muted ${p.muted}, link and focus ring ${p.accent}, button label ${p.onfill} on ${p.fill}. Contrast: text ${c.text}, muted ${c.muted}, link ${c.link}, button ${c.button} to 1.`;
const recomputed = (p) => Object.fromEntries([['text', p.text, p.bg], ['muted', p.muted, p.bg], ['link', p.accent, p.bg], ['button', p.onfill, p.fill]].map(([l, a, b]) => [l, cr(a, b).toFixed(2)]));
const palText = pubPage.slice(pubPage.indexOf('data-ow-figure="palettes"')).match(/<details class="ow-fig-text\b[^"]*"[^>]*>([\s\S]*?)<\/details>/);
const textItems = palText ? [...palText[1].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((li) => strip(li[1])) : [];
const twinItems = [...pubTwin.matchAll(/^- \*\*([A-Z][a-z]+)\*\* (\(.*)$/gm)].map((m) => `${m[1]} ${m[2]}`.replace(/`/g, ''));
for (const [where, items] of [['the text version', textItems], ['the Markdown twin', twinItems]]) {
  const wantLines = palSnap.palettes.map((p) => palLine(p, recomputed(p)));
  if (items.length !== wantLines.length) { fails.push(`palettes: ${where} lists ${items.length} palettes; the table has ${wantLines.length}`); continue; }
  items.forEach((got, i) => { if (got !== wantLines[i]) fails.push(`palettes: ${where} reads "${got}"; the table gives "${wantLines[i]}"`); });
}
if (/^<PagePalettes \/>$/m.test(pubTwin)) fails.push('palettes: the Markdown twin carries the bare tag, not the text');
// The page's own Palette row, hand-written: the count, the names in the table's order, the default's mood.
const rowWant = `One of ${COUNT[palSnap.palettes.length]?.toLowerCase()}: ${palSnap.palettes.map((p) => (p.key === palSnap.default ? `${p.name} (${p.mood}, the default)` : p.name)).reduce((s, n, i, all) => (i === 0 ? n : `${s}${i === all.length - 1 ? ' or ' : ', '}${n}`), '')}`;
const rowHtml = strip(pubPage.match(/<td\b[^>]*><strong>Palette<\/strong><\/td>\s*<td\b[^>]*>([\s\S]*?)<\/td>/)?.[1] ?? '');
const rowMd = pubTwin.match(/^\| \*\*Palette\*\* \| (.*?) \|$/m)?.[1] ?? '';
if (rowHtml !== rowWant) fails.push(`palettes: the page's Palette row reads "${rowHtml}"; the table gives "${rowWant}"`);
if (rowMd !== rowWant) fails.push(`palettes: the twin's Palette row reads "${rowMd}"; the table gives "${rowWant}"`);
console.log(`page palettes: ${cards.length} cards drawn in keel's order (read at ${palSnap.read_at}), ${palRatios} printed ratios recomputed from their painted colours, ${palPairs} pairs held to keel's floors (${KEEL_TEXT}, the ring ${KEEL_RING}), the Palette row held to the table`);

// ---- the world folder ----
// The figure on /docs/schema/folders, against Hyperion, the example world in schema-dist, as the
// snapshot contract/folder-example.json holds it (written by gen_elements.py in the run that writes
// the element pages), and against the schema-dist checkout itself when OW_SCHEMA_DIST names one
// (the deploy's clone): its MANIFEST.json hashes, its files and its serial. The naming rule is
// implemented a second time here, character by character, with its two numbers and its separator
// read from the built page's own paragraph, never from folders.mjs.
const foldPage = read('docs/schema/folders.html');
const foldTwin = read('docs/schema/folders.md');
const ff = foldPage.match(/<figure\b[^>]*\bdata-ow-figure="folder-example"[^>]*>([\s\S]*?)<\/figure>/);
if (!ff) blind('the folders page carries no world folder figure (data-ow-figure="folder-example")');
const foldSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'folder-example.json'), 'utf8'));
if (!foldSnap.elements?.length) blind('contract/folder-example.json holds no elements');
// The rule's numbers, from the page's paragraph (the figure's own rule line is not read for them).
const foldOutside = foldPage.replace(ff[0], '');
const ruleP = strip(foldOutside.match(/<p>((?:(?!<\/p>)[\s\S])*?The recommended name is[\s\S]*?)<\/p>/)?.[1] ?? '');
const cutN = Number(ruleP.match(/cut to (\d+) characters/)?.[1]);
const tailN = Number(ruleP.match(/id(?:'|’)s last (\d+) code points/)?.[1]);
const sep = ruleP.match(/The recommended name is <slug>(\S+?)<tail>\.json\./)?.[1];
if (!(cutN > 0 && tailN > 0 && sep)) blind(`the folders page's paragraph does not state the rule as this check reads it (cut ${cutN}, tail ${tailN}, separator ${sep}): "${ruleP}"`);
// The second implementation: decompose the name (NFKD) and drop its combining marks (U+0300 to
// U+036F) code point by code point, lowercase it, then walk it: letters and digits kept, a run of
// anything else one hyphen, but only between kept characters (none at either end); cut; then every
// hyphen left at the end off; then the separator and the id's tail: its last tailN code points, an
// id of tailN or fewer as it stands, and a cut that begins with - or holds -- made instead from the
// id with every - removed (the paragraph after it; schema-dist serial 150).
const foldAccents = (s) => [...s.normalize('NFKD')].filter((ch) => { const cp = ch.codePointAt(0); return cp < 0x300 || cp > 0x36f; }).join('');
const ruleSlug = (name) => {
  if (typeof name !== 'string') return '';
  let out = '', gap = false;
  for (const ch of foldAccents(name).toLowerCase()) {
    if ((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')) { if (gap && out) out += '-'; gap = false; out += ch; } else gap = true;
  }
  out = out.substring(0, cutN);
  while (out.endsWith('-')) out = out.substring(0, out.length - 1);
  return out;
};
const ruleTail = (id) => {
  const cps = Array.from(id);
  if (cps.length <= tailN) return id;
  const cut = cps.slice(cps.length - tailN).join('');
  if (cut[0] !== '-' && cut.indexOf('--') < 0) return cut;
  const bare = Array.from(id.split('-').join(''));
  return bare.slice(Math.max(0, bare.length - tailN)).join('');
};
const ruleFile = (name, id) => (ruleSlug(name) ? `${ruleSlug(name)}${sep}${ruleTail(id)}.json` : `${id}.json`);
// The source: the snapshot, or the checkout when one is given (then the snapshot is held to it too).
const exKey = (e) => `${e.kind}/${e.file} ${e.id} ${JSON.stringify(e.name)}`;
let exSource = { serial: foldSnap.serial, root: foldSnap.root, elements: foldSnap.elements, from: `contract/folder-example.json (serial ${foldSnap.serial})` };
const distDir = process.env.OW_SCHEMA_DIST;
if (distDir) {
  const { createHash } = await import('node:crypto');
  const { readdirSync, statSync } = await import('node:fs');
  if (!existsSync(join(distDir, 'MANIFEST.json'))) blind(`OW_SCHEMA_DIST=${distDir} holds no MANIFEST.json`);
  const man = JSON.parse(readFileSync(join(distDir, 'MANIFEST.json'), 'utf8'));
  const hashes = man.files ?? man;
  const prefix = `example/${foldSnap.folder}/`;
  const listedEx = Object.keys(hashes).filter((r) => r.startsWith(prefix)).sort();
  const walkDir = (d) => readdirSync(join(distDir, d)).flatMap((f) => (statSync(join(distDir, d, f)).isDirectory() ? walkDir(`${d}/${f}`) : [`${d}/${f}`]));
  const onDisk = walkDir(prefix.slice(0, -1)).sort();
  if (listedEx.join() !== onDisk.join()) fails.push(`folders: the checkout's ${prefix} holds ${onDisk.length} files and its MANIFEST.json lists ${listedEx.length}`);
  for (const r of listedEx) {
    const got = createHash('sha256').update(readFileSync(join(distDir, r))).digest('hex');
    if (got !== String(hashes[r]).replace(/^sha256:/, '')) fails.push(`folders: the checkout's ${r} does not match its MANIFEST.json hash`);
  }
  const serial = readFileSync(join(distDir, 'VERSION'), 'utf8').match(/^serial: (\S+)/m)?.[1];
  const elements = listedEx.filter((r) => /^[^/]+\/[^/]+\/elements\/[^/]+\/[^/]+\.json$/.test(r)).map((r) => {
    const [, , , kind, file] = r.split('/');
    const d = JSON.parse(readFileSync(join(distDir, r), 'utf8'));
    return { kind, file, id: d.id, name: d.name };
  });
  const root = listedEx.map((r) => r.slice(prefix.length)).filter((r) => !r.includes('/'));
  exSource = { serial, root, elements, from: `the checkout at ${distDir} (serial ${serial})` };
  if (serial !== foldSnap.serial) fails.push(`folders: contract/folder-example.json is serial ${foldSnap.serial}; the checkout is serial ${serial} (run scripts/gen_elements.py --dist on it)`);
  const a = new Set(elements.map(exKey)), b = new Set(foldSnap.elements.map(exKey));
  const onlyA = [...a].filter((x) => !b.has(x)), onlyB = [...b].filter((x) => !a.has(x));
  if (onlyA.length || onlyB.length) fails.push(`folders: the snapshot and the checkout differ: in the checkout only ${onlyA.join('; ') || 'nothing'}; in the snapshot only ${onlyB.join('; ') || 'nothing'}`);
  if ([...root].sort().join() !== [...foldSnap.root].sort().join()) fails.push(`folders: the checkout's ${prefix} holds ${root.join(', ')} at its top; the snapshot ${foldSnap.root.join(', ')}`);
} else {
  console.log('  note  folders: no schema-dist checkout given (OW_SCHEMA_DIST), so the figure is held to the snapshot only');
}
// The page's table of id tails: each row is the file the rule gives an element named Bob, and with
// a checkout given, the rows are the written cases of fixtures/folder-writer/id-tail.cases.json, in order.
const tailTable = foldOutside.match(/For an element named Bob:[\s\S]*?<table\b[\s\S]*?<\/table>/)?.[0] ?? '';
const tailRows = [...tailTable.matchAll(/<tr>\s*<td>([\s\S]*?)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/g)].map((m) => ({ id: strip(m[1]), file: strip(m[2]) }));
if (!tailRows.length) blind('the folders page carries no table of id tails after "For an element named Bob:"');
for (const r of tailRows) if (ruleFile('Bob', r.id) !== r.file) fails.push(`folders: the tail table gives ${r.file} for the id ${r.id}; the rule gives ${ruleFile('Bob', r.id)}`);
if (distDir) {
  const tc = join(distDir, 'fixtures', 'folder-writer', 'id-tail.cases.json');
  if (!existsSync(tc)) blind(`OW_SCHEMA_DIST=${distDir} holds no fixtures/folder-writer/id-tail.cases.json`);
  const want = JSON.parse(readFileSync(tc, 'utf8')).written.map((c) => `${c.id} ${c.path.split('/').pop()}`);
  const got = tailRows.map((r) => `${r.id} ${r.file}`);
  if (got.join('\n') !== want.join('\n')) fails.push(`folders: the tail table is not the written cases of id-tail.cases.json: the page ${got.join('; ')}; the cases ${want.join('; ')}`);
}
// Every one of the example's real files is the name the rule gives.
const exCount = {};
for (const e of exSource.elements) {
  exCount[e.kind] = (exCount[e.kind] ?? 0) + 1;
  if (ruleFile(e.name, e.id) !== e.file) fails.push(`folders: the example's elements/${e.kind}/${e.file} is not the name the rule gives (${ruleFile(e.name, e.id)})`);
}
// The tree as drawn: the root entries, the category folders with their counts, the opened folder.
const treeKinds = [...ff[1].matchAll(/<div\b[^>]*\bdata-kind="([^"]*)"[^>]*\bdata-count="(\d+)"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => ({ kind: m[1], count: Number(m[2]), text: strip(m[3]) }));
if (!treeKinds.length) fails.push('folders: the figure draws no category folders (data-kind)');
for (const t of treeKinds) {
  if (!ELEMENT_TYPES.includes(t.kind)) fails.push(`folders: the figure draws a ${t.kind}/ folder, and ${t.kind} is not one of the SDK's ${ELEMENT_TYPES.length} categories`);
  if (t.count !== (exCount[t.kind] ?? 0)) fails.push(`folders: the figure draws ${t.kind}/ with ${t.count} files; ${exSource.from} has ${exCount[t.kind] ?? 0}`);
  if (t.text !== `${t.kind}/ ${t.count} file${t.count === 1 ? '' : 's'}`) fails.push(`folders: the ${t.kind}/ line reads "${t.text}" for ${t.count} files`);
}
const drawnKinds = treeKinds.map((t) => t.kind);
for (const k of Object.keys(exCount)) if (!drawnKinds.includes(k)) fails.push(`folders: the example has elements/${k}/ (${exCount[k]} files), and the figure does not draw it`);
const cpSorted = [...drawnKinds].sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
if (drawnKinds.join() !== cpSorted.join()) fails.push(`folders: the category folders are not drawn in code point order: ${drawnKinds.join(', ')}`);
const rootDrawn = [...ff[1].matchAll(/<div\b[^>]*\bdata-line="root"[^>]*\bdata-name="([^"]*)"/g)].map((m) => unescape(m[1]));
if ([...rootDrawn].sort().join() !== [...exSource.root].sort().join()) fails.push(`folders: the figure draws ${rootDrawn.join(', ') || 'nothing'} at the folder's top; ${exSource.from} holds ${exSource.root.join(', ')}`);
if (!/data-line="elements"[^>]*>elements\/<\/div>/.test(ff[1])) fails.push('folders: the figure draws no elements/ folder');
// The opened folder lists exactly that category's files, each its rule-given name.
const opened = [...ff[1].matchAll(/<div\b[^>]*\bdata-file="([^"]*)"[^>]*\bdata-id="([^"]*)"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => ({ file: unescape(m[1]), id: m[2], text: strip(m[3]) }));
const openedKind = exSource.elements.find((e) => e.id === opened[0]?.id)?.kind;
if (!opened.length || !openedKind) fails.push('folders: the figure opens no folder of the example\'s files');
else {
  const want = exSource.elements.filter((e) => e.kind === openedKind).map((e) => e.file).sort((x, y) => (x < y ? -1 : x > y ? 1 : 0));
  if (opened.map((o) => o.file).join() !== want.join()) fails.push(`folders: the opened ${openedKind}/ folder lists ${opened.map((o) => o.file).join(', ')}; the example's are ${want.join(', ')}`);
  for (const o of opened) {
    const e = exSource.elements.find((x) => x.id === o.id && x.file === o.file);
    if (o.text !== o.file) fails.push(`folders: a file line reads "${o.text}" for ${o.file}`);
    if (!e) fails.push(`folders: the opened folder lists ${o.file} (${o.id}), which is not an element file of the example`);
    else if (ruleFile(e.name, e.id) !== o.file) fails.push(`folders: the opened folder lists ${o.file}; the rule gives ${ruleFile(e.name, e.id)} for ${e.name}`);
  }
}
// The derivations: each shown name and id gives the shown file by the rule, its colours mark the
// slug and the tail the rule gives, and the three together are a real element of the example.
const derivations = [...ff[1].matchAll(/<dl\b[^>]*\bdata-derivation[^>]*>([\s\S]*?)<\/dl>/g)].map((m) => {
  const dd = (part) => m[1].match(new RegExp(`<dd\\b[^>]*\\bdata-part="${part}"[^>]*>([\\s\\S]*?)</dd>`))?.[1] ?? '';
  const span = (html, cls) => strip(html.match(new RegExp(`<span\\b[^>]*class="${cls}\\b[^"]*"[^>]*>([^<]*)</span>`))?.[1] ?? '');
  return { name: strip(dd('name')), id: strip(dd('id')), file: strip(dd('file')), idTail: span(dd('id'), 'ow-fold-tail'), fileSlug: span(dd('file'), 'ow-fold-slug'), fileTail: span(dd('file'), 'ow-fold-tail') };
});
if (!derivations.length) fails.push('folders: the figure shows no derivation (data-derivation)');
for (const d of derivations) {
  if (ruleFile(d.name, d.id) !== d.file) fails.push(`folders: the derivation of "${d.name}" (${d.id}) shows ${d.file}; the rule gives ${ruleFile(d.name, d.id)}`);
  if (d.fileSlug !== ruleSlug(d.name)) fails.push(`folders: the derivation of "${d.name}" marks the slug ${d.fileSlug}; the rule gives ${ruleSlug(d.name)}`);
  if (d.idTail !== ruleTail(d.id) || d.fileTail !== ruleTail(d.id)) fails.push(`folders: the derivation of "${d.name}" marks the tail ${d.idTail} in the id and ${d.fileTail} in the file; the id's last ${tailN} are ${ruleTail(d.id)}`);
  if (!exSource.elements.some((e) => e.id === d.id && e.name === d.name && e.file === d.file)) fails.push(`folders: the derivation of "${d.name}" (${d.id}, ${d.file}) is not an element of the example in ${exSource.from}`);
}
// The figure's own words: its rule line states the paragraph's numbers; its caption counts the source.
const foldRule = strip(ff[1].match(/<p\b[^>]*class="ow-fold-rule\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
if (!foldRule.includes(`cut to ${cutN} characters`) || !foldRule.includes(`then ${sep}; then the id's last ${tailN} code points`)) fails.push(`folders: the figure's rule line does not state the paragraph's cut ${cutN}, separator ${sep} and tail ${tailN}: "${foldRule}"`);
const foldCap = strip(ff[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
const capWant = `(serial ${exSource.serial}, example/${foldSnap.folder}), when the docs are built: ${exSource.elements.length} element files in ${Object.keys(exCount).length} of the ${ELEMENT_TYPES.length} element type folders`;
if (!foldCap.includes(capWant)) fails.push(`folders: the caption does not say "${capWant}": "${foldCap}"`);
// Nothing the figure shows contradicts the page's Layout block: its top entries are named there,
// and the block's category folders are one per category present, lowercase singular.
const layoutAt = foldPage.indexOf('id="layout"');
const layoutPre = layoutAt < 0 ? '' : foldPage.slice(layoutAt).match(/<pre\b[^>]*>([\s\S]*?)<\/pre>/)?.[1] ?? '';
const layoutLines = layoutPre.split(/<div class="ec-line">/).map((l) => unescape(l.replace(/<[^>]+>/g, '')).replace(/\n/g, '')).filter(Boolean);
if (!layoutLines.length) fails.push('folders: no Layout block read on the page');
for (const r of [...rootDrawn, 'elements/']) if (!layoutLines.some((l) => l.startsWith(`  ${r}`) && !l.startsWith('   '))) fails.push(`folders: the figure draws ${r} at the folder's top, and the Layout block does not`);
if (!layoutLines.some((l) => /one folder per element type present, lowercase singular/.test(l))) fails.push('folders: the Layout block no longer says one folder per element type present, lowercase singular; recheck the figure against it');
for (const k of drawnKinds) if (!/^[a-z]+$/.test(k)) fails.push(`folders: the figure draws a ${k}/ folder, not a lowercase singular category name`);
// The Markdown twin: the same tree counts and derivations, by the same rule.
if (/^<FolderExample \/>$/m.test(foldTwin)) fails.push('folders: the Markdown twin carries the bare tag, not the text');
else {
  const twinTree = foldTwin.slice(foldTwin.indexOf(`\n${foldSnap.folder}/\n`));
  const twinKinds = [...twinTree.split('```')[0].matchAll(/^ {4}([a-z]+)\/ +(\d+) files?$/gm)].map((m) => `${m[1]} ${m[2]}`);
  const wantKinds = Object.keys(exCount).sort((x, y) => (x < y ? -1 : x > y ? 1 : 0)).map((k) => `${k} ${exCount[k]}`);
  if (twinKinds.join() !== wantKinds.join()) fails.push(`folders: the twin's tree reads ${twinKinds.join(', ') || 'nothing'}; ${exSource.from} has ${wantKinds.join(', ')}`);
  const twinDer = [...foldTwin.matchAll(/^- \*\*(.+?)\*\*, id `([^`]+)`: `([^`]+)`$/gm)].map((m) => ({ name: m[1], id: m[2], file: m[3] }));
  if (twinDer.map((d) => d.id).join() !== derivations.map((d) => d.id).join()) fails.push(`folders: the twin shows ${twinDer.length} derivations, not the figure's ${derivations.length}`);
  for (const d of twinDer) {
    if (ruleFile(d.name, d.id) !== d.file) fails.push(`folders: the twin derives ${d.file} from "${d.name}"; the rule gives ${ruleFile(d.name, d.id)}`);
    if (!exSource.elements.some((e) => e.id === d.id && e.name === d.name && e.file === d.file)) fails.push(`folders: the twin's derivation of "${d.name}" is not an element of the example`);
  }
}
console.log(`world folder: ${exSource.elements.length} example files in ${Object.keys(exCount).length} folders from ${exSource.from}, each named by the page's rule (cut ${cutN}, separator ${sep}, tail ${tailN}) reimplemented here; ${treeKinds.length} folders drawn, ${opened.length} files in the opened one, ${derivations.length} derivations, the twin held to the same`);

// ---- the credentials ----
// Recounted here from the snapshot with code of its own (not callers.mjs): each alternative's
// schemes to a column, each path to its family, each drawn route expanded back to operations.
// In a block of its own: its names stay its own.
{
const apiPage =read('docs/development/api-reference.html');
const apiTwin = read('docs/development/api-reference.md');
const af = apiPage.match(/<figure\b[^>]*\bdata-ow-figure="callers"[^>]*>([\s\S]*?)<\/figure>/);
if (!af) blind('the API overview carries no credentials figure (data-ow-figure="callers")');
const callSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'callers.json'), 'utf8'));
if (!callSnap.operations?.length) blind('contract/callers.json holds no operations');
const COLS = ['none', 'key', 'keypin', 'account'];
const SCHEME_COL = { '': 'none', ApiKey: 'key', 'ApiKey+ApiPin': 'keypin', AccountToken: 'account' };
const opKey = (m, p) => `${m} ${p}`;
const want = new Map();   // "GET /api/v2/x" -> { fam, cols, mark, session }
for (const [m, p, sec] of callSnap.operations) {
  const seg = p.split('/')[3];
  const fam = ELEMENT_TYPES.includes(seg) ? '{type}' : seg;
  let cols = new Set(), mark = 'list', session = false, ai = false;
  if (sec === null) { cols.add('none'); mark = 'absent'; }
  else if (sec.length === 0) { cols.add('none'); mark = 'empty'; }
  else for (const alt of sec) {
    const s = [...alt].sort().join('+');
    if (s === 'SessionToken') session = true;
    else if (s === 'AiToken') ai = true;
    else if (SCHEME_COL[s]) cols.add(SCHEME_COL[s]);
    else fails.push(`credentials: ${m} ${p} lists ${s}, which no column of the figure is`);
  }
  if (session && !cols.has('account')) fails.push(`credentials: ${m} ${p} takes a session token and no account token, so the account token column does not hold it`);
  if (ai && !cols.has('account')) fails.push(`credentials: ${m} ${p} takes an AI door token and no account token, so the account token column does not hold it`);
  want.set(opKey(m, p), { fam, cols: COLS.filter((c) => cols.has(c)), mark, session });
}
const wantFams = new Map();
for (const w of want.values()) {
  if (!wantFams.has(w.fam)) wantFams.set(w.fam, { total: 0, cells: Object.fromEntries(COLS.map((c) => [c, 0])) });
  const f = wantFams.get(w.fam);
  f.total++;
  for (const c of w.cols) f.cells[c]++;
}
const famOrder = [...wantFams].sort((x, y) => y[1].total - x[1].total || (`/${x[0]}` < `/${y[0]}` ? -1 : 1)).map(([k]) => k);
// the column words as the figure's header draws them, to read the twin by
const colLabel = Object.fromEntries([...af[1].matchAll(/<span\b[^>]*role="columnheader"[^>]*data-cred="([a-z]+)"[^>]*>([\s\S]*?)<\/span>/g)].map((h) => [h[1], strip(h[2])]));
if (Object.keys(colLabel).join() !== COLS.join()) fails.push(`credentials: the header's columns are ${Object.keys(colLabel).join(', ')}; the check knows ${COLS.join(', ')}`);
// a drawn route back to its operations: {type} is each of the SDK's categories
const expand = (route, n, where) => {
  const [m, p] = route.split(' ');
  const ops = p.startsWith('/api/v2/{type}') ? ELEMENT_TYPES.map((t) => opKey(m, p.replace('/api/v2/{type}', `/api/v2/${t}`))) : [opKey(m, p)];
  if (ops.length !== n) fails.push(`credentials: ${where} draws ${route} as ${n} operation(s); it stands for ${ops.length}`);
  return ops;
};
const seen = new Map();
const drawnFams = [];
for (const fb of af[1].split(/(?=<div\b[^>]*\bclass="ow-call-fam\b)/).slice(1)) {
  const fam = attr(fb.match(/^<div\b[^>]*>/)[0], 'data-family');
  drawnFams.push(fam);
  const wf = wantFams.get(fam);
  if (!wf) { fails.push(`credentials: the figure draws a family ${fam}, which no operation in the snapshot is in`); continue; }
  const famRow = fb.match(/<div\b[^>]*class="ow-call-row ow-call-famrow\b[\s\S]*?(?=<div\b[^>]*class="ow-call-row ow-call-grp\b|$)/)?.[0] ?? '';
  if (Number(attr(fb.match(/^<div\b[^>]*>/)[0], 'data-total')) !== wf.total) fails.push(`credentials: ${fam} is marked ${attr(fb, 'data-total')} operations; the snapshot has ${wf.total}`);
  for (const c of COLS) {
    const cell = famRow.match(new RegExp(`<span\\b[^>]*data-cred="${c}"[^>]*>([\\s\\S]*?)</span>\\s*(?=<span\\b[^>]*class="ow-call-(?:cell|all)\\b)`));
    const shownN = cell ? Number(strip(cell[1])) : NaN;
    if (shownN !== wf.cells[c]) fails.push(`credentials: ${fam} shows ${cell ? strip(cell[1]) : 'nothing'} under ${colLabel[c] ?? c}; the snapshot gives ${wf.cells[c]}`);
  }
  const famAll = strip(famRow.match(/<span\b[^>]*class="ow-call-all\b[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '');
  if (Number(famAll) !== wf.total) fails.push(`credentials: ${fam}'s All reads ${famAll}; the snapshot gives ${wf.total}`);
  for (const gb of fb.split(/(?=<div\b[^>]*\bclass="ow-call-row ow-call-grp\b)/).slice(1)) {
    const tag = gb.match(/^<div\b[^>]*>/)[0];
    const routes = [...gb.matchAll(/<li\b[^>]*data-route="([^"]+)"[^>]*data-ops="(\d+)"[^>]*>([\s\S]*?)<\/li>/g)];
    const dots = COLS.filter((c) => /ow-call-dot/.test(gb.match(new RegExp(`<span\\b[^>]*data-cred="${c}"[^>]*>([\\s\\S]*?)</span>\\s*(?=<span\\b[^>]*class="ow-call-(?:cell|all)\\b)`))?.[1] ?? ''));
    const takes = COLS.filter((c) => new RegExp(`data-cred="${c}"[^>]*data-takes="yes"`).test(gb));
    if (dots.join() !== takes.join()) fails.push(`credentials: a ${fam} group paints dots under ${dots.join(', ')} and says it takes ${takes.join(', ')}`);
    const marks = { absent: /data-mark="absent"/.test(gb), session: /data-mark="session"/.test(gb) };
    let n = 0;
    for (const [, route, ops, inner] of routes) {
      const shown = strip(inner);
      const short = unescape(route).replace(' /api/v2/', ' /');
      if (shown.replace(/\s/g, '') !== `${short}${Number(ops) > 1 ? `×${ops}` : ''}`.replace(/\s/g, '')) fails.push(`credentials: the route ${route} reads "${shown}"`);
      for (const k of expand(unescape(route), Number(ops), `the ${fam} group`)) {
        n++;
        seen.set(k, (seen.get(k) ?? 0) + 1);
        const w = want.get(k);
        if (!w) { fails.push(`credentials: draws ${k}, which is not in the snapshot`); continue; }
        if (w.fam !== fam) fails.push(`credentials: draws ${k} under ${fam}; its family is ${w.fam}`);
        if (w.cols.join() !== dots.join()) fails.push(`credentials: draws ${k} as taking ${dots.join(', ') || 'nothing'}; the document lists ${w.cols.join(', ')}`);
        if ((w.mark === 'absent') !== marks.absent) fails.push(`credentials: ${k} ${w.mark === 'absent' ? 'states no security, unmarked' : 'is marked as stating no security, and does'}`);
        if (w.session !== marks.session) fails.push(`credentials: ${k} ${w.session ? 'takes a session token, unmarked' : 'is marked as taking a session token, and does not'}`);
      }
    }
    if (Number(attr(tag, 'data-ops')) !== n || Number(strip(gb.match(/<span\b[^>]*class="ow-call-all\b[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '')) !== n) fails.push(`credentials: a ${fam} group counts ${attr(tag, 'data-ops')} operations and lists ${n}`);
  }
}
for (const [k, c] of seen) if (c > 1) fails.push(`credentials: draws ${k} ${c} times`);
for (const k of want.keys()) if (!seen.has(k)) fails.push(`credentials: ${k} is in the snapshot and not drawn`);
if (drawnFams.join() !== famOrder.join()) fails.push(`credentials: families drawn ${drawnFams.join(', ')}; by count they are ${famOrder.join(', ')}`);
const colTotal = Object.fromEntries(COLS.map((c) => [c, [...want.values()].filter((w) => w.cols.includes(c)).length]));
const sumRow = af[1].match(/<div\b[^>]*class="ow-call-row ow-call-sum\b[\s\S]*$/)?.[0] ?? '';
for (const c of COLS) {
  const got = Number(strip(sumRow.match(new RegExp(`<span\\b[^>]*data-cred="${c}"[^>]*>([\\s\\S]*?)</span>\\s*(?=<span\\b)`))?.[1] ?? ''));
  if (got !== colTotal[c]) fails.push(`credentials: the All row shows ${got} under ${colLabel[c] ?? c}; the snapshot gives ${colTotal[c]}`);
}
if (Number(strip(sumRow.match(/<span\b[^>]*class="ow-call-all\b[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? '')) !== want.size) fails.push(`credentials: the All row does not total ${want.size} operations`);
// the words
const keylessOps = [...want].filter(([, w]) => w.cols.includes('none') && w.cols.length > 1).map(([k]) => k);
const callLead = strip(af[1].match(/<p\b[^>]*class="ow-call-lead\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
const cl = callLead.match(/^(\d+) operations in (\d+) route families\. Each counts under every credential the API document lists for it\. (\d+) take no key as well as a key or an account token: the keyless reads of a world open to anyone\.$/);
if (!cl) fails.push(`credentials: the lead does not read as its counts: "${callLead}"`);
else if (Number(cl[1]) !== want.size || Number(cl[2]) !== wantFams.size || Number(cl[3]) !== keylessOps.length) fails.push(`credentials: the lead says ${cl[1]} operations, ${cl[2]} families, ${cl[3]} keyless; the snapshot gives ${want.size}, ${wantFams.size}, ${keylessOps.length}`);
// "the keyless reads": the same operations as the public worlds page's table of them
const kAt = pubPage.indexOf('id="the-keyless-reads"');
const kTable = kAt < 0 ? '' : pubPage.slice(kAt, pubPage.indexOf('</table>', kAt));
const kRoutes = [...kTable.matchAll(/<code[^>]*>(\/api\/v2\/[^<]*)<\/code>/g)].map((x) => unescape(x[1]));
if (!kRoutes.length) fails.push('credentials: no /api/v2/ route read from the public worlds page\'s keyless reads table');
const kPage = kRoutes.flatMap((p) => (p.startsWith('/api/v2/{type}') ? ELEMENT_TYPES.map((t) => opKey('GET', p.replace('{type}', t))) : [opKey('GET', p)])).sort();
if (kPage.join() !== [...keylessOps].sort().join()) fails.push(`credentials: the operations listing no key beside a key (${keylessOps.length}) are not the public worlds page's keyless reads (${kPage.length}): ${[...kPage.filter((k) => !keylessOps.includes(k)), ...keylessOps.filter((k) => !kPage.includes(k))].slice(0, 4).join(', ')}`);
const absentN = [...want.values()].filter((w) => w.mark === 'absent').length;
const sessionN = [...want.values()].filter((w) => w.session).length;
const callKey = strip(af[1].match(/<p\b[^>]*class="ow-call-key\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '');
if (absentN && !callKey.includes(`${absentN} operation${absentN === 1 ? '' : 's'}, marked, state${absentN === 1 ? 's' : ''} no security at all`)) fails.push(`credentials: the key does not count the ${absentN} operations that state no security: "${callKey}"`);
if (!callKey.includes(`Account token: ${sessionN} of these also take`)) fails.push(`credentials: the key does not count the ${sessionN} operations that take a session token: "${callKey}"`);
const callCap = strip(af[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
if (!callCap.includes(`as read on ${callSnap.read_at}.`) || !callCap.includes(`any of the ${ELEMENT_TYPES.length} element types`)) fails.push(`credentials: the caption does not give the snapshot's day ${callSnap.read_at} and the ${ELEMENT_TYPES.length} categories: "${callCap}"`);
// the lens routes take an account token and are never keyless (keel's rule, stated on the changelog)
const lensOps = [...want].filter(([k]) => k.endsWith('/lenses'));
if (!lensOps.length) fails.push('credentials: no lens route in the snapshot');
for (const [k, w] of lensOps) if (!w.cols.includes('account') || w.cols.includes('none')) fails.push(`credentials: ${k} lists ${w.cols.join(', ')}; a lens route takes an account token and is never keyless`);
// the Markdown twin: the same table and the same routes under the same credentials
if (/^<ApiCallers \/>$/m.test(apiTwin)) fails.push('credentials: the Markdown twin carries the bare tag, not the text');
else {
  const twinRows = [...apiTwin.matchAll(/^\| `\/([^`]+)` \|((?: [0-9]* \|){5})$/gm)].map((r) => [r[1], r[2].split('|').slice(0, 5).map((x) => Number(x.trim() || 0))]);
  const rowsWant = famOrder.map((f) => [f, [...COLS.map((c) => wantFams.get(f).cells[c]), wantFams.get(f).total]]);
  if (JSON.stringify(twinRows) !== JSON.stringify(rowsWant)) fails.push(`credentials: the twin's table reads ${twinRows.map(([f, v]) => `${f} ${v.join('/')}`).join('; ') || 'nothing'}`);
  const byLabel = Object.fromEntries(Object.entries(colLabel).map(([c, l]) => [l, c]));
  const twinSeen = new Map();
  for (const [, fam, labels, rest] of apiTwin.matchAll(/^- \*\*`\/([^`]+)`\*\*, ([A-Za-z ,]+?)(?: \([^)]*\))?: (.*)$/gm)) {
    const cols = labels.split(', ').map((l) => byLabel[l] ?? `?${l}`);
    for (const [, route, , times] of rest.matchAll(/`([A-Z]+ \/[^`]*)`( \(×(\d+)\))?/g)) {
      const full = route.replace(' /', ' /api/v2/');
      for (const k of expand(full, Number(times ?? 1), 'the twin')) {
        twinSeen.set(k, (twinSeen.get(k) ?? 0) + 1);
        if (want.get(k)?.cols.join() !== cols.join() || want.get(k)?.fam !== fam) fails.push(`credentials: the twin lists ${k} under ${fam} as ${cols.join(', ')}; the snapshot gives ${want.get(k)?.fam} ${want.get(k)?.cols.join(', ')}`);
      }
    }
  }
  if (twinSeen.size !== want.size || [...twinSeen.values()].some((c) => c !== 1)) fails.push(`credentials: the twin lists ${twinSeen.size} operations (each once?); the snapshot has ${want.size}`);
}
console.log(`credentials: ${seen.size} operations drawn in ${drawnFams.length} families from contract/callers.json (read ${callSnap.read_at}), recounted here; ${keylessOps.length} keyless reads held to the public worlds page's table, the lens routes to keel's rule, the twin the same`);
// the snapshot against the live document (fetched above for the Retry-After check)
if (doc) {
  const cpo = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  const live = [];
  for (const [p, item] of Object.entries(doc.paths ?? {})) for (const m of ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']) {
    if (!item[m]) continue;
    const sec = item[m].security ?? doc.security ?? null;
    live.push([m.toUpperCase(), p, sec === null ? null : sec.map((r) => Object.keys(r).sort(cpo))]);
  }
  const liveMap = new Map(live.map(([m, p, s]) => [opKey(m, p), JSON.stringify(s)]));
  const snapMap = new Map(callSnap.operations.map(([m, p, s]) => [opKey(m, p), JSON.stringify(s)]));
  const drift = [
    ...[...liveMap.keys()].filter((k) => !snapMap.has(k)).map((k) => `${k} is in the live document, not the snapshot`),
    ...[...snapMap.keys()].filter((k) => !liveMap.has(k)).map((k) => `${k} is in the snapshot, not the live document`),
    ...[...liveMap].filter(([k, s]) => snapMap.has(k) && snapMap.get(k) !== s).map(([k, s]) => `${k} lists ${s} live, ${snapMap.get(k)} in the snapshot`),
  ];
  const liveSchemes = Object.keys(doc.components?.securitySchemes ?? {}).sort(cpo).join();
  if (liveSchemes !== Object.keys(callSnap.schemes).join()) drift.push(`the live document's schemes are ${liveSchemes}; the snapshot's ${Object.keys(callSnap.schemes).join()}`);
  // Printed, never failed: a keel route change must not block an unrelated docs deploy (the errors
  // snapshot is the same: CI warns). The weekly sweep's check 2c fails on it, and SWEEP.md rule 1
  // says to refresh the same hour.
  for (const d of drift.slice(0, 5)) console.log(`  STALE  credentials snapshot (node scripts/gen_callers.mjs --refresh): ${d}`);
  if (drift.length > 5) console.log(`  STALE  credentials: … and ${drift.length - 5} more differences from the live document`);
  console.log(`credentials: the snapshot held to the live API document, ${live.length} operations`);
} else {
  console.log('CANNOT SEE: the live API document (see above); the credentials snapshot was not compared with it');
}
}

// ---- the sign-in steps ----
// Read here with code of its own (not signin.mjs): each hop's ends, route, parameters and fields
// from the built figure, against the snapshot and against the page's own words around it. In a
// block of its own: its names stay its own.
{
const sPage = read('docs/development/api/signin.html');
const sTwin = read('docs/development/api/signin.md');
const sf = sPage.match(/<figure\b[^>]*\bdata-ow-figure="signin"[^>]*>([\s\S]*?)<\/figure>/);
if (!sf) blind('the sign-in page carries no sign-in figure (data-ow-figure="signin")');
const sSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'signin.json'), 'utf8'));
const sa = sSnap.authorize, st = sSnap.token;
if (!sa?.params?.length || !st?.body?.length || !st?.answer?.length) blind('contract/signin.json holds no authorize parameters, token fields or answer');
const bad = (m) => fails.push(`sign-in: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const authPath = new URL(sa.url).pathname;
// a hop: its own tag, and its body up to the next hop, box or step (a field is an <li> too)
const hop = (name) => {
  const at = sf[1].search(new RegExp(`<div\\b[^>]*\\bdata-hop="${name}"`));
  if (at < 0) { bad(`the figure draws no ${name} hop`); return { tag: '', body: '', codes: [] }; }
  const rest = sf[1].slice(at);
  const end = rest.slice(1).search(/<div\b[^>]*\bclass="ow-sig-(?:hop|box)\b|<li\b[^>]*\bclass="ow-sig-step\b|<\/ol>/);
  const body = end < 0 ? rest : rest.slice(0, end + 1);
  const codes = [...body.matchAll(/<code\b([^>]*)>([\s\S]*?)<\/code>/g)].map((c) => ({ at: c[1], text: strip(c[2]) }));
  return { tag: body.match(/^<div\b[^>]*>/)[0], body, codes };
};
const ends = (h, name, from, to) => { if (attr(h.tag, 'data-from') !== from || attr(h.tag, 'data-to') !== to) bad(`the ${name} hop runs ${attr(h.tag, 'data-from')} → ${attr(h.tag, 'data-to')}, not ${from} → ${to}`); };
const routeOf = (h, name, want) => {
  const declared = unescape(attr(h.tag, 'data-route') ?? '');
  const shown = h.codes.find((c) => /\bclass="ow-sig-route\b/.test(c.at))?.text;
  if (declared !== want) bad(`the ${name} hop declares ${declared || 'no route'}; ${want} is the snapshot's`);
  if (shown !== declared) bad(`the ${name} hop shows ${shown} and declares ${declared}`);
};
const ticks = (s) => [...(s ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const listed = (h, key) => h.codes.filter((c) => attr(c.at, key) !== undefined).map((c) => ({ name: attr(c.at, key), value: attr(c.at, 'data-value'), prefix: attr(c.at, 'data-prefix'), text: c.text }));

ends(hop('send'), 'send', 'tool', 'browser');
const auth = hop('authorize');
ends(auth, 'authorize', 'browser', 'site');
routeOf(auth, 'authorize', `GET ${authPath}`);
const params = listed(auth, 'data-param');
if (!same(params.map((p) => p.name), sa.params)) bad(`the authorize hop names ${params.map((p) => p.name).join(', ')}; the snapshot's parameters are ${sa.params.join(', ')}`);
for (const p of params) {
  const value = p.name === 'code_challenge_method' ? sa.method : undefined;
  if (p.value !== value) bad(`the authorize hop gives ${p.name} the value ${p.value}; the snapshot gives ${value}`);
  if (p.text !== (value ? `${p.name}=${value}` : p.name)) bad(`the authorize hop shows "${p.text}" for ${p.name}`);
}
const redirect = hop('redirect');
ends(redirect, 'redirect', 'site', 'browser');
if (redirect.codes.find((c) => attr(c.at, 'data-status'))?.text !== '302') bad('the redirect hop does not show its 302');
const back = hop('return');
ends(back, 'return', 'browser', 'tool');
const backCode = back.codes.find((c) => attr(c.at, 'data-back') !== undefined);
if (!backCode || attr(backCode.at, 'data-back') !== sa.back.join(' ') || backCode.text !== `redirect_uri?${sa.back.map((k) => `${k}=…`).join('&')}`) bad(`the return hop shows ${backCode?.text}; the snapshot's query is ${sa.back.join(', ')}`);
const cancel = back.codes.find((c) => attr(c.at, 'data-error') !== undefined);
const cancelErr = cancel && attr(cancel.at, 'data-error');
if (!cancel || cancel.text !== `redirect_uri?error=${cancelErr}&state=…`) bad(`the Cancel address reads "${cancel?.text}" for the error ${cancelErr}`);
const lifeTag = back.body.match(/<p\b[^>]*\bdata-seconds="(\d+)"[^>]*>([\s\S]*?)<\/p>/);
if (!lifeTag || Number(lifeTag[1]) !== st.code_seconds || !strip(lifeTag[2]).includes(`${st.code_seconds} seconds`)) bad(`the code's lifetime reads "${lifeTag ? strip(lifeTag[2]) : 'nothing'}" (${lifeTag?.[1]}); the snapshot gives ${st.code_seconds} seconds`);
if (Number(attr(sf[0].match(/^<figure\b[^>]*>/)[0], 'data-seconds')) !== st.code_seconds) bad(`the figure is marked ${attr(sf[0], 'data-seconds')} seconds; the snapshot gives ${st.code_seconds}`);
const tok = hop('token');
ends(tok, 'token', 'tool', 'site');
routeOf(tok, 'token', `${st.method} ${st.path}`);
// "no credential": the operation lists no security, or only the empty alternative
const takesNone = Array.isArray(st.security) && st.security.every((alt) => !Object.keys(alt ?? {}).length);
if ((attr(tok.tag, 'data-credential') === 'none') !== takesNone || /data-mark="no-credential"/.test(tok.body) !== takesNone) bad(`the token hop ${takesNone ? 'does not say it takes no credential' : 'says it takes no credential'}; the snapshot's security is ${JSON.stringify(st.security)}`);
const body = listed(tok, 'data-field');
// The figure draws the exchange every tool makes: the required fields; the optional ones are the page's table
if (!same(body.map((f) => f.name), st.required) || body.some((f) => f.text !== f.name)) bad(`the token hop posts ${body.map((f) => f.text).join(', ')}; the snapshot's required body is ${st.required.join(', ')}`);
if (!st.required.length || !st.required.every((f) => st.body.includes(f))) bad(`the snapshot's required body fields ${st.required.join(', ')} are not all in its body ${st.body.join(', ')}`);
const ans = hop('answer');
ends(ans, 'answer', 'site', 'tool');
if (ans.codes.find((c) => attr(c.at, 'data-status'))?.text !== '200') bad('the answer hop does not show its 200');
const answer = listed(ans, 'data-field');
if (!Array.isArray(st.answer_required) || !st.answer_required.length || !st.answer_required.every((k) => st.answer.includes(k))) bad(`the snapshot's required answer keys ${JSON.stringify(st.answer_required)} are not all in its answer ${st.answer.join(', ')}`);
if (!same(answer.map((f) => f.name), st.answer_required ?? []) || answer.some((f) => f.text !== f.name)) bad(`the answer hop shows ${answer.map((f) => f.text).join(', ')}; the snapshot's required answer is ${(st.answer_required ?? []).join(', ')}`);
const tokenField = answer.find((f) => f.name === 'token');
if (tokenField?.prefix !== st.prefix || !ans.codes.some((c) => c.text === `${st.prefix}…`)) bad(`the token shows the prefix ${tokenField?.prefix}; the snapshot gives ${st.prefix}`);
const refused = sf[1].match(/<p\b[^>]*\bclass="ow-sig-refused\b[^>]*\bdata-status="(\d+)"[^>]*>([\s\S]*?)<\/p>/);
if (!refused || !strip(refused[2]).includes(`a ${refused[1]} page`)) bad(`the refused note reads "${refused ? strip(refused[2]) : 'nothing'}"`);

// The page's own words, from its Markdown twin (the same source, unrendered).
const section = (head, next) => { const at = sTwin.indexOf(`\n## ${head}\n`); return at < 0 ? '' : sTwin.slice(at, next ? sTwin.indexOf(`\n## ${next}\n`, at) : undefined); };
const sending = section('Sending the person to sign in', 'Trading the code');
const trading = section('Trading the code', 'Errors');
if (!sending || !trading) bad('the twin has no "Sending the person to sign in" or "Trading the code" section');
const firstCells = (s, head) => {
  const at = s.indexOf(head);
  if (at < 0) return [];
  return s.slice(at).split('\n').slice(2).filter((l) => l.startsWith('|')).map((l) => l.split('|')[1].trim());
};
const pageParams = firstCells(sending, '| Parameter | Meaning |');
if (!same(pageParams, sa.params.map((p) => `\`${p}\``))) bad(`the page's parameter table lists ${pageParams.join(', ') || 'nothing'}; the figure and the snapshot name ${sa.params.join(', ')}`);
const intro = sending.match(/sends the browser to `([^`]+)` with (\w+) query parameters/);
if (!intro || intro[1] !== sa.url || intro[2] !== (WORD[sa.params.length] ?? String(sa.params.length))) bad(`the page sends the browser to ${intro?.[1]} with ${intro?.[2]} parameters; the snapshot gives ${sa.url} with ${sa.params.length}`);
if (!new RegExp(`^\\| \`code_challenge_method\` \\| \`${sa.method}\`\\.`, 'm').test(sending)) bad(`the page's code_challenge_method row does not give \`${sa.method}\` first`);
const pageFields = firstCells(trading, '| Field | Meaning |').flatMap((c) => c.split(', '));
if (!same(pageFields, st.body.map((f) => `\`${f}\``))) bad(`the page's body table lists ${pageFields.join(', ') || 'nothing'}; the figure and the snapshot post ${st.body.join(', ')}`);
if (!new RegExp(`^\\| \`grant_type\` \\| \`${st.grant_type}\` \\|$`, 'm').test(trading)) bad(`the page's grant_type row does not read \`${st.grant_type}\``);
const curl = trading.match(/curl -s -X (\w+) "https:\/\/www\.onlyworlds\.com([^"]+)"/);
if (!curl || `${curl[1]} ${curl[2]}` !== `${st.method} ${st.path}`) bad(`the page's exchange example sends ${curl ? `${curl[1]} ${curl[2]}` : 'nothing'}; the snapshot's route is ${st.method} ${st.path}`);
if (trading.includes(`\`${st.method} ${st.path}\`, as JSON, with no credential`) !== takesNone) bad(`the page ${takesNone ? 'does not say' : 'says'} the exchange takes no credential; the snapshot's security is ${JSON.stringify(st.security)}`);
let example = null;
try { example = JSON.parse(trading.match(/```json\n(\{ "token"[\s\S]*?)\n```/)?.[1] ?? 'null'); } catch { /* reported below */ }
if (!example || !same(Object.keys(example), st.answer_required ?? []) || !String(example.token).startsWith(st.prefix)) bad(`the page's answer example has ${example ? Object.keys(example).join(', ') : 'no JSON'}; the snapshot's required answer is ${(st.answer_required ?? []).join(', ')}, the token ${st.prefix}…`);
// each optional answer key is shown in an example of its own on the page, after the plain one
for (const k of st.answer.filter((x) => !(st.answer_required ?? []).includes(x))) {
  if (!new RegExp(`^\\s*"${k}": \\{`, 'm').test(trading) && !trading.includes(`"${k}":`)) bad(`the page shows no example with the optional answer key ${k}`);
}
const life = sTwin.match(/\*\*A code lives (\d+) seconds and is spent by its first exchange,\*\*/);
if (!life || Number(life[1]) !== st.code_seconds) bad(`the page says a code lives ${life?.[1]} seconds; the snapshot gives ${st.code_seconds}`);
const pageCancel = sTwin.match(/Cancel sends `redirect_uri\?error=([a-z_]+)&state=…`/)?.[1];
if (pageCancel !== cancelErr) bad(`the page's Cancel goes back with ${pageCancel}; the figure's with ${cancelErr}`);
const pagePrefix = sTwin.match(/trades the code once for an `(ow_[a-z]+_)` \[account token\]/)?.[1];
if (pagePrefix !== st.prefix) bad(`the page's opening names the token ${pagePrefix}; the snapshot ${st.prefix}`);
if (refused && !sending.includes(`answers a \`${refused[1]}\` page on onlyworlds.com`)) bad(`the figure's refused request gets a ${refused[1]} page; the page does not say so`);
// The twin carries the figure as text: the same route, parameters and fields.
if (/^<SigninSteps \/>$/m.test(sTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const t1 = sTwin.match(/^1\. \*\*Send\.\*\* .*? to `GET ([^`]+)` on \S+ with (.*)\.$/m);
  const t4 = sTwin.match(/^4\. \*\*Trade\.\*\* The tool posts (.*?) to `(\w+ [^`]+)`, no credential\. The answer, `200`: (.*)\.$/m);
  if (!t1 || t1[1] !== authPath || !same(ticks(t1[2]).map((p) => p.split('=')[0]), sa.params)) bad(`the twin's step 1 reads ${t1?.[0] ?? 'nothing'}`);
  if (!t4 || t4[2] !== `${st.method} ${st.path}` || !same(ticks(t4[1]), st.required) || !same(ticks(t4[3]).filter((f) => !f.endsWith('…')), st.answer_required ?? [])) bad(`the twin's step 4 reads ${t4?.[0] ?? 'nothing'}`);
}
// The three words signin.mjs types, which no document holds (keel's code does, and keel is private:
// gen_signin.mjs reads it, CI never does). Read from the module itself, not the build, so a changed
// word goes red before it is built; each held to the page's own sentence in its source and to the
// built figure. The redirect's status is held to the page's list of what the person sees, as well as to keel's code.
const mdx = readFileSync(join(DIST, '..', 'src', 'content', 'docs', 'docs', 'development', 'api', 'signin.mdx'), 'utf8');
if (!mdx.includes(`Cancel sends \`redirect_uri?error=${CANCEL_ERROR}&state=…\``)) bad(`signin.mjs's Cancel error is ${CANCEL_ERROR}; the page's source sends Cancel back with ${mdx.match(/Cancel sends `redirect_uri\?error=([a-z_]+)/)?.[1]}`);
if (cancelErr !== CANCEL_ERROR) bad(`the built figure's Cancel error is ${cancelErr}; signin.mjs's is ${CANCEL_ERROR} (rebuild)`);
if (!mdx.includes(`answers a \`${REFUSED_STATUS}\` page on onlyworlds.com`)) bad(`signin.mjs's refused status is ${REFUSED_STATUS}; the page's source answers a ${mdx.match(/answers a `(\d+)` page on onlyworlds\.com/)?.[1]} page`);
if (Number(refused?.[1]) !== REFUSED_STATUS) bad(`the built figure's refused page is ${refused?.[1]}; signin.mjs's is ${REFUSED_STATUS} (rebuild)`);
const redirectShown = Number(redirect.codes.find((c) => attr(c.at, 'data-status'))?.text);
if (redirectShown !== REDIRECT_STATUS) bad(`the built figure's redirect is ${redirectShown}; signin.mjs's is ${REDIRECT_STATUS} (rebuild)`);
const pageRedirect = [...mdx.matchAll(/`(30\d)`/g)].map((m) => Number(m[1])).find((s) => s !== REDIRECT_STATUS);
if (pageRedirect) bad(`the page's source names a ${pageRedirect}; signin.mjs's redirect is ${REDIRECT_STATUS}`);
if (!mdx.includes(`A \`${REDIRECT_STATUS}\` sends the browser straight back to \`redirect_uri?code=…&state=…\``)) bad(`signin.mjs's redirect is ${REDIRECT_STATUS}; the page's list of what the person sees does not send the browser back with it`);
console.log(`sign-in: signin.mjs's Cancel error ${CANCEL_ERROR}, refused ${REFUSED_STATUS} and redirect ${REDIRECT_STATUS} held to the page's source; the redirect to keel's code as well (gen_signin.mjs, local)`);
console.log(`sign-in: ${params.length} authorize parameters, ${body.length} body fields and ${answer.length} answer fields drawn from contract/signin.json (read ${sSnap.read_at}), a ${st.code_seconds}-second code; held to the page's tables, its answer example and its words, the twin the same`);
// the snapshot against the live document (fetched above for the Retry-After check)
if (doc) {
  const drift = [];
  const lt = doc.paths?.[st.path]?.[st.method.toLowerCase()];
  const lb = lt?.requestBody?.content?.['application/json']?.schema;
  const la = lt?.responses?.['200']?.content?.['application/json']?.schema;
  const lw = (doc.paths?.['/api/v2/auth/clients']?.get?.description ?? '').replace(/\s+/g, ' ');
  const lu = lw.match(/sends the browser to `([^`]+)` with (.*?);/);
  const live = {
    url: lu?.[1],
    params: ticks(lu?.[2]).map((p) => p.split('=')[0]),
    method: ticks(lu?.[2]).find((p) => p.startsWith('code_challenge_method='))?.split('=')[1],
    back: (lw.match(/back to `redirect_uri\?([^`]+)`/)?.[1] ?? '').split('&').map((kv) => kv.split('=')[0]),
    security: lt?.security ?? doc.security ?? null,
    body: Object.keys(lb?.properties ?? {}),
    required: lb?.required ?? [],
    grant_type: lb?.properties?.grant_type?.const,
    code_seconds: Number(lb?.properties?.code?.description?.match(/valid for (\d+) seconds/)?.[1]),
    answer: Object.keys(la?.properties ?? {}),
    prefix: la?.properties?.token?.description?.match(/`(ow_[a-z]+_)`/)?.[1],
  };
  const held = { url: sa.url, params: sa.params, method: sa.method, back: sa.back, security: st.security, body: st.body, required: st.required, grant_type: st.grant_type, code_seconds: st.code_seconds, answer: st.answer, prefix: st.prefix };
  if (!lt) drift.push(`${st.method} ${st.path} is not in the live document`);
  else for (const k of Object.keys(held)) if (!same(live[k], held[k])) drift.push(`${k} is ${JSON.stringify(live[k])} live, ${JSON.stringify(held[k])} in the snapshot`);
  // Printed, never failed, as the credentials snapshot's: the sweep's check 2d fails on it.
  for (const d of drift) console.log(`  STALE  sign-in snapshot (node scripts/gen_signin.mjs --refresh): ${d}`);
  console.log(`sign-in: the snapshot held to the live API document, ${Object.keys(held).length - drift.length} of ${Object.keys(held).length} facts the same`);
} else {
  console.log('CANNOT SEE: the live API document (see above); the sign-in snapshot was not compared with it');
}
}

// ---- the time ladder ----
// Read here with code of its own (not time.mjs): the steps and the marks from the built figure,
// against the snapshot, the two sources' own words and the pages that state the same facts. In a
// block of its own: its names stay its own.
{
const tPage = read('docs/schema/worlds.html');
const tTwin = read('docs/schema/worlds.md');
const tf = tPage.match(/<figure\b[^>]*\bdata-ow-figure="time"[^>]*>([\s\S]*?)<\/figure>/);
if (!tf) blind('the Worlds page carries no time figure (data-ow-figure="time")');
const tSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'time.json'), 'utf8'));
const bad = (m) => fails.push(`time: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const ticks = (s) => [...(s ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const tag = tf[0].match(/^<figure\b[^>]*>/)[0];
const stdF = tSnap.standard?.fields ?? [], apiF = tSnap.api?.fields ?? [];
if (!stdF.length || !apiF.length || !tSnap.world?.values) blind('contract/time.json holds no standard fields, API fields or world values');
const stdNames = stdF.map((f) => f.name), apiNames = apiF.map((f) => f.name);
// The two spellings of now: the one time field each source spells alone.
const onlyStd = stdNames.filter((n) => !apiNames.includes(n)), onlyApi = apiNames.filter((n) => !stdNames.includes(n));
if (onlyStd.length !== 1 || onlyApi.length !== 1) bad(`the standard alone has ${onlyStd.join(', ') || 'no time field'}, the API alone ${onlyApi.join(', ') || 'none'}; the figure draws one field with two spellings`);
const [nowStd] = onlyStd, [nowApi] = onlyApi;
const nowFolder = tSnap.folder.keys.filter((k) => k === nowStd || k === nowApi);
if (!same(nowFolder, [nowStd])) bad(`${tSnap.folder.file} spells now ${nowFolder.join(' and ') || 'neither way'}; the folder format follows the standard's ${nowStd}`);
// What the figure claims of the sources: dates and the line are whole numbers; an equivalent is a
// count of the basic unit per step; the standard's example as both sources give it.
const kind = (n) => stdF.find((f) => f.name === n)?.kind;
for (const n of ['time_range_min', 'time_range_max', nowStd]) if (kind(n) !== 'scalar_int') bad(`the standard's ${n} is ${kind(n)}, not a whole number`);
if (stdF.find((f) => f.name === 'time_format_equivalents')?.items !== 'scalar_int') bad('the standard\'s time_format_equivalents are not whole numbers');
if (tSnap.standard.date.kind !== 'scalar_int' || ![tSnap.api.date.kind].flat().includes('integer') || [tSnap.api.date.kind].flat().includes('number')) bad(`a ${tSnap.standard.date.type}'s ${tSnap.standard.date.name} is ${tSnap.standard.date.kind} in the standard and ${JSON.stringify(tSnap.api.date.kind)} in the API; the figure draws a date as a whole number`);
const stdEq = stdF.find((f) => f.name === 'time_format_equivalents')?.desc ?? '';
const apiEq = apiF.find((f) => f.name === 'time_format_equivalents')?.desc ?? '';
if (!/equivalent number of basic units for each time format step/.test(stdEq)) bad(`the standard's time_format_equivalents no longer reads as basic units per step: "${stdEq}"`);
if (!/^How many time_basic_unit each step of time_format_names holds, in the same order/.test(apiEq)) bad(`the API's time_format_equivalents no longer reads as basic units per step: "${apiEq}"`);
const exStd = stdEq.match(/\[([^\]]+)\] for (.+?) if basic unit is (\w+)/);
const exApiN = apiEq.match(/e\.g\. \[([^\]]+)\] when the basic unit is (\w+)/);
const exApiNames = apiF.find((f) => f.name === 'time_format_names')?.desc.match(/\[([^\]]+)\]/);
const nums = (s) => s.split(',').map((x) => Number(x));
const example = exStd && { names: exStd[2].split(/,\s*/), units: nums(exStd[1]), unit: exStd[3] };
if (!example) bad(`the standard's time_format_equivalents description gives no example this reads: "${stdEq}"`);
else if (!exApiN || !exApiNames || !same(nums(exApiN[1]), example.units) || exApiN[2] !== example.unit || !same(exApiNames[1].split(/,\s*/).map((s) => s.replace(/'/g, '')), example.names)) bad(`the API's example steps (${exApiNames?.[1]} as ${exApiN?.[1]} ${exApiN?.[2]}) are not the standard's (${example.names} as ${example.units} ${example.unit})`);
// The steps the figure draws: the world's own when it names any, else the standard's example.
const wv = tSnap.world.values;
const own = (wv.time_format_names ?? []).length > 0;
const wantSteps = own ? { names: wv.time_format_names, units: wv.time_format_equivalents.map(Number), unit: wv.time_basic_unit } : example;
const rungsTag = tf[1].match(/<ol\b[^>]*\bclass="ow-time-rungs\b[^>]*>/)?.[0] ?? '';
const rungs = [...tf[1].matchAll(/<li\b[^>]*\bdata-step="([^"]*)"[^>]*\bdata-units="(\d+)"[^>]*>([\s\S]*?)<\/li>/g)].map((m) => ({ name: unescape(m[1]), units: Number(m[2]), body: m[3] }));
if (attr(rungsTag, 'data-own') !== String(own)) bad(`the steps are marked ${attr(rungsTag, 'data-own') === 'true' ? 'the world\'s own' : 'the standard\'s example'}; ${tSnap.world.name} ${own ? 'names steps' : 'names none'}`);
if (wantSteps && (!same(rungs.map((r) => r.name), wantSteps.names) || !same(rungs.map((r) => r.units), wantSteps.units) || attr(rungsTag, 'data-unit') !== wantSteps.unit)) bad(`the figure draws the steps ${rungs.map((r) => `${r.name} ${r.units}`).join(', ')} in ${attr(rungsTag, 'data-unit')}; ${own ? `${tSnap.world.name}'s` : 'the standard\'s example'} are ${wantSteps.names.map((n, i) => `${n} ${wantSteps.units[i]}`).join(', ')} in ${wantSteps.unit}`);
const top = Math.max(...rungs.map((r) => r.units));
for (const r of rungs) {
  const w = Number(r.body.match(/--w: ([\d.]+)%/)?.[1]);
  if (Math.abs(w - (r.units / top) * 100) > 0.01) bad(`the ${r.name} bar is ${w}% wide; ${r.units} of ${top} is ${((r.units / top) * 100).toFixed(2)}%`);
  if (!strip(r.body).includes(`${r.units} ${wantSteps?.unit}`)) bad(`the ${r.name} step reads "${strip(r.body)}"`);
}
if (!own && !strip(tf[1]).includes(`${tSnap.world.name} names none (time_format_names and time_format_equivalents are [])`)) bad(`the figure draws the standard's example without saying ${tSnap.world.name} names no steps`);
// The line: each mark's field, value and place.
const tMarks = [...tf[1].matchAll(/<li\b([^>]*\bdata-mark="[^"]*"[^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({
  key: attr(m[1], 'data-mark'), field: attr(m[1], 'data-field'), folder: attr(m[1], 'data-folder'), value: Number(attr(m[1], 'data-value')),
  element: attr(m[1], 'data-element'), at: Number(m[1].match(/--at: ([\d.]+)%/)?.[1]), text: strip(m[2]),
}));
const el = tSnap.world.element;
const wantMarks = [
  { key: 'min', field: 'time_range_min', value: wv.time_range_min },
  { key: 'date', field: el.field, value: el.date, element: el.id },
  { key: 'now', field: nowApi, folder: nowStd, value: wv[nowApi] },
  { key: 'max', field: 'time_range_max', value: wv.time_range_max },
].sort((a, b) => a.value - b.value);
if (!same(tMarks.map((m) => m.key), wantMarks.map((m) => m.key))) bad(`the line's marks run ${tMarks.map((m) => m.key).join(', ')}; by value they run ${wantMarks.map((m) => m.key).join(', ')}`);
const span = wv.time_range_max - wv.time_range_min;
for (const want of wantMarks) {
  const m = tMarks.find((x) => x.key === want.key);
  if (!m) { bad(`the line has no ${want.key} mark`); continue; }
  if (m.field !== want.field || m.value !== want.value || (want.folder && m.folder !== want.folder) || (want.element && m.element !== want.element)) bad(`the ${want.key} mark is ${m.field}${m.folder ? `/${m.folder}` : ''} ${m.value}; the snapshot gives ${want.field}${want.folder ? `/${want.folder}` : ''} ${want.value}`);
  if (Math.abs(m.at - ((want.value - wv.time_range_min) / span) * 100) > 0.01) bad(`the ${want.key} mark sits at ${m.at}%; ${want.value} on ${wv.time_range_min} to ${wv.time_range_max} is ${(((want.value - wv.time_range_min) / span) * 100).toFixed(2)}%`);
  if (!m.text.startsWith(String(want.value))) bad(`the ${want.key} mark reads "${m.text}"`);
}
const nowMark = tMarks.find((m) => m.key === 'now');
if (nowMark && !(nowMark.text.includes(`${nowApi} in ${TIME_WHERE.api}`) && nowMark.text.includes(`${nowStd} in ${TIME_WHERE.folder}`))) bad(`the now mark reads "${nowMark.text}"; ${nowApi} is the API's spelling, ${nowStd} a world folder's`);
const dateMark = tMarks.find((m) => m.key === 'date');
if (dateMark && !dateMark.text.includes(`${el.name}'s ${el.field}`)) bad(`the date mark reads "${dateMark.text}"; the snapshot dates ${el.name}'s ${el.field}`);
for (const [k, f] of [['min', 'time_range_min'], ['now', nowApi], ['max', 'time_range_max']]) {
  const m = tMarks.find((x) => x.key === k);
  if (m && !m.text.includes(TIME_MARKS[k])) bad(`the built ${k} mark does not say "${TIME_MARKS[k]}", time.mjs's word for ${f} (rebuild)`);
}
if (attr(tag, 'data-read-at') !== tSnap.read_at || attr(tag, 'data-world') !== tSnap.world.name || attr(tag, 'data-serial') !== tSnap.standard.serial || attr(tag, 'data-unit') !== wv.time_basic_unit) bad(`the figure is marked ${attr(tag, 'data-world')}, ${attr(tag, 'data-read-at')}, serial ${attr(tag, 'data-serial')}, ${attr(tag, 'data-unit')}; the snapshot is ${tSnap.world.name}, ${tSnap.read_at}, serial ${tSnap.standard.serial}, ${wv.time_basic_unit}`);
const tCap = strip(tf[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
if (!tCap.includes(`as the API served it on ${tSnap.read_at}`) || !tCap.includes(`schema-dist serial ${tSnap.standard.serial}`)) bad(`the caption reads "${tCap}"`);

// The page's own words. time.mjs's typed words, read from the module (not the build), each held
// to its row of the Timeline table in the page's source, so a changed word goes red before it is
// built; the table's fields to the API's; the spelling of now to the folders page; the world's
// values to the worked example, which reads Moppetopia too.
const wSrc = readFileSync(join(DIST, '..', 'src', 'content', 'docs', 'docs', 'schema', 'worlds.mdx'), 'utf8');
const timeTable = wSrc.slice(wSrc.indexOf('\n## Timeline\n'), wSrc.indexOf('\n### Timeline examples\n'));
const rowOf = (f) => timeTable.split('\n').find((l) => l.startsWith(`| \`${f}\` |`)) ?? '';
const tableFields = timeTable.split('\n').filter((l) => /^\| `/.test(l)).map((l) => l.match(/^\| `([^`]+)`/)[1]);
if (!same(tableFields, apiNames)) bad(`the page's Timeline table lists ${tableFields.join(', ')}; the API's World has ${apiNames.join(', ')}`);
for (const [k, f] of [['min', 'time_range_min'], ['now', nowApi], ['max', 'time_range_max']]) {
  if (!rowOf(f).toLowerCase().includes(TIME_MARKS[k].toLowerCase())) bad(`time.mjs calls ${f} "${TIME_MARKS[k]}"; the page's row for it reads "${rowOf(f).split('|')[4]?.trim()}"`);
}
const nowRow = rowOf(nowApi);
if (!nowRow.includes(`as ${TIME_WHERE.api} names it`) || !new RegExp(`\\b${TIME_WHERE.folder.replace(/^a /, 'a \\[')}\\]\\([^)]*\\) name it \`${nowStd}\``).test(nowRow)) bad(`time.mjs says ${nowApi} in "${TIME_WHERE.api}" and ${nowStd} in "${TIME_WHERE.folder}"; the page's row reads "${nowRow.split('|')[4]?.trim()}"`);
const fSrc = read('docs/schema/folders.md');
const fSay = fSrc.match(/The current time is `([a-z_]+)` on disk, the standard's name; the API calls it `([a-z_]+)`\./);
if (!fSay || fSay[1] !== nowStd || fSay[2] !== nowApi) bad(`the folders page says ${fSay?.[1]} on disk and ${fSay?.[2]} in the API; the sources say ${nowStd} and ${nowApi}`);
const exSay = read('docs/schema/example.md').match(/Moppetopia counts in (\w+) \(`time_basic_unit`\), from (-?\d+) to (-?\d+), and its present is (-?\d+) \(`([a-z_]+)`\)\. [^\n]*?Fluffington's `([a-z_]+)` (-?\d+):/);
const exWant = [`${wv.time_basic_unit.toLowerCase()}s`, wv.time_range_min, wv.time_range_max, wv[nowApi], nowApi, el.field, el.date].map(String);
if (tSnap.world.name !== 'Moppetopia' || !el.name.includes('Fluffington') || !exSay || !same(exSay.slice(1), exWant)) bad(`the worked example reads ${exSay ? exSay.slice(1).join(', ') : 'no sentence this reads'}; the snapshot's ${tSnap.world.name} is ${exWant.join(', ')}`);
// The twin carries the figure as text: the same steps and marks.
if (/^<TimeLadder \/>$/m.test(tTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const twSteps = [...tTwin.matchAll(/^- (\w+): (\d+) (\w+)$/gm)].map((m) => [m[1], Number(m[2])]);
  const twMarks = [...tTwin.matchAll(/^- `(-?\d+)`: (.*)$/gm)].map((m) => [Number(m[1]), ticks(m[2])]);
  if (!same(twSteps, rungs.map((r) => [r.name, r.units]))) bad(`the twin's steps read ${twSteps.map((s) => s.join(' ')).join(', ')}`);
  if (!same(twMarks.map((m) => m[0]), wantMarks.map((m) => m.value)) || !same(twMarks.map((m) => m[1].join(' ')), wantMarks.map((m) => [m.field, m.folder].filter(Boolean).join(' ')))) bad(`the twin's line reads ${twMarks.map((m) => `${m[0]} ${m[1].join('/')}`).join(', ')}`);
}
console.log(`time: ${rungs.length} steps (${own ? `${tSnap.world.name}'s own` : `the standard's example; ${tSnap.world.name} names none`}) and ${tMarks.length} marks on ${tSnap.world.name}'s line from contract/time.json (read ${tSnap.read_at}, serial ${tSnap.standard.serial}); now ${nowApi} in the API, ${nowStd} in the standard and a world folder; held to the page's Timeline table, the folders page, the worked example and the twin`);
// The snapshot against its live sources: the API document (fetched above), the world as the public
// reads it, and the schema-dist checkout when OW_SCHEMA_DIST names one. Printed STALE, never
// failed, as the other snapshots are: the sweep's check 2e fails on it.
const drift = [];
if (doc) {
  const lw = doc.components?.schemas?.World?.properties ?? {};
  const live = Object.entries(lw).filter(([k]) => k.startsWith('time_')).map(([name, p]) => ({ name, type: p.type, ...(p.items ? { items: p.items.type } : {}), desc: p.description }));
  if (!same(live, apiF)) drift.push(`the API document's World time fields are ${live.map((f) => f.name).join(', ')} as served now, and differ from the snapshot's`);
} else console.log('CANNOT SEE: the live API document (see above); the time snapshot\'s API half was not compared with it');
try {
  const r = await fetch(`https://www.onlyworlds.com/api/v2/world?world=${tSnap.world.id}`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lv = await r.json();
  for (const k of Object.keys(wv)) if (!same(lv[k], wv[k])) drift.push(`${tSnap.world.name}'s ${k} is ${JSON.stringify(lv[k])} live, ${JSON.stringify(wv[k])} in the snapshot`);
} catch (e) { console.log(`CANNOT SEE: ${tSnap.world.name} with no key (${e.message}); its values were not compared`); }
const tDist = process.env.OW_SCHEMA_DIST;
if (tDist && existsSync(join(tDist, 'schema.json'))) {
  const ls = JSON.parse(readFileSync(join(tDist, 'schema.json'), 'utf8')).world?.filter((f) => f.name.startsWith('time_')).map((f) => ({ name: f.name, kind: f.kind, ...(f.items ? { items: f.items } : {}), desc: f.desc }));
  if (!same(ls, stdF)) drift.push(`the schema-dist checkout's World time fields differ from the snapshot's (serial ${tSnap.standard.serial})`);
  const lk = Object.keys(JSON.parse(readFileSync(join(tDist, ...tSnap.folder.file.split('/')), 'utf8'))).filter((k) => k.startsWith('time_'));
  if (!same(lk, tSnap.folder.keys)) drift.push(`the checkout's ${tSnap.folder.file} spells ${lk.join(', ')}; the snapshot ${tSnap.folder.keys.join(', ')}`);
}
for (const d of drift) console.log(`  STALE  time snapshot (node scripts/gen_time.mjs --refresh): ${d}`);
console.log(`time: the snapshot held to the live API document, ${tSnap.world.name}${tDist ? ' and the schema-dist checkout' : ''}, ${drift.length ? `${drift.length} difference(s)` : 'the same'}`);
}

// ---- the public view ----
// Read here with code of its own (not public.mjs): the removals, the routes, the graph's
// leave-outs, what is never shown and the two 404s from the built figure, against the two
// snapshots and the page's own source. In a block of its own: its names stay its own.
{
const vPage = read('docs/development/api/public.html');
const vTwin = read('docs/development/api/public.md');
const vf = vPage.match(/<figure\b[^>]*\bdata-ow-figure="public"[^>]*>([\s\S]*?)<\/figure>/);
if (!vf) blind('the public worlds page carries no public view figure (data-ow-figure="public")');
const vSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'public.json'), 'utf8'));
const vCall = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'callers.json'), 'utf8'));
if (!vSnap.removed?.length || !vSnap.pages?.length || !vCall.operations?.length) blind('contract/public.json holds no removals or pages, or contract/callers.json no operations');
const bad = (m) => fails.push(`public view: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const low = (s) => s.toLowerCase().replace(/\s+/g, ' ');
// The page's source as a reader reads it: links as their text, no code ticks or bold.
const vSrc = readFileSync(join(DIST, '..', 'src', 'content', 'docs', 'docs', 'development', 'api', 'public.mdx'), 'utf8');
const prose = (s) => low(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, ''));
const src = prose(vSrc);
const nevers = prose(vSrc.split('\n').find((l) => l.startsWith('- **Never shown**')) ?? '');
if (!nevers) bad('the page has no "Never shown" line');
const text = low(strip(vf[1]));

// The removals: each the snapshot's, once, with its mark; each named so on the page's Never shown line.
const vRem = [...vf[1].matchAll(/<li\b([^>]*\bdata-remove="[^"]*"[^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({ key: attr(m[1], 'data-remove'), mark: attr(m[1], 'data-mark') || null, text: low(strip(m[2])) }));
const wantRem = vSnap.removed.map((r) => ({ key: r.key, mark: r.mark })).sort((a, b) => (a.key < b.key ? -1 : 1));
if (!same(vRem.map((r) => ({ key: r.key, mark: r.mark })).sort((a, b) => (a.key < b.key ? -1 : 1)), wantRem)) bad(`the figure removes ${vRem.map((r) => `${r.key}${r.mark ? ` (${r.mark})` : ''}`).join(', ')}; the public reader removes ${wantRem.map((r) => `${r.key}${r.mark ? ` (${r.mark})` : ''}`).join(', ')}`);
const REM_SAY = { hidden: 'hidden elements', proposed: 'elements still proposed', room: "a world's chat-room elements and marked messages" };
for (const r of vRem) {
  const say = REM_SAY[r.key];
  if (!say) { bad(`the figure removes ${r.key}, which this check has no word for`); continue; }
  if (!r.text.includes(say)) bad(`the ${r.key} removal reads "${r.text}", not "${say}"`);
  if (!nevers.includes(say)) bad(`the page's Never shown line does not name "${say}"`);
  if (r.mark && !(r.text.includes(r.mark) && nevers.includes(`${say} (${r.mark}`))) bad(`the ${r.key} removal's mark ${r.mark} is not the page's: "${nevers}"`);
}
if (vRem.some((r) => r.key === 'proposed') && !(nevers.includes('x_review_proposed with a value that counts as present') && text.includes('x_review_proposed with a value that counts as present'))) bad('the proposal mark is not "a value that counts as present" on both the page and the figure');
for (const k of ['link', 'count']) if (!vSnap.absent_from?.includes(k)) bad(`the public reader's removals are absent from every ${vSnap.absent_from?.join(', ')}; the figure says their ${k}s go with them`);

// The keyless reads: the operations that list no credential beside a key, each drawn once.
const keyless = vCall.operations.filter(([, , s]) => Array.isArray(s) && s.some((a) => a.length === 0) && s.some((a) => a.length > 0)).map(([m, p]) => `${m} ${p}`).sort();
const drawnOps = [];
const apiCard = vf[1].match(/<li\b[^>]*data-way="api"[^>]*>([\s\S]*?)<\/ul>/)?.[1] ?? '';
for (const [, route, ops, inner] of apiCard.matchAll(/<li\b[^>]*data-route="([^"]+)"[^>]*data-ops="(\d+)"[^>]*>([\s\S]*?)<\/li>/g)) {
  const r = unescape(route);
  const [m, p] = r.split(' ');
  const exp = p.startsWith('/api/v2/{type}') ? ELEMENT_TYPES.map((t) => `${m} ${p.replace('{type}', t)}`) : [r];
  if (exp.length !== Number(ops)) bad(`${r} is drawn as ${ops} operation(s); it stands for ${exp.length}`);
  if (!strip(inner).startsWith(r)) bad(`the route ${r} reads "${strip(inner)}"`);
  drawnOps.push(...exp);
}
const dup = drawnOps.filter((k, i) => drawnOps.indexOf(k) !== i);
if (dup.length) bad(`draws ${dup[0]} twice`);
if (!same([...new Set(drawnOps)].sort(), keyless)) bad(`the keyless reads drawn are not the document's: ${[...drawnOps.filter((k) => !keyless.includes(k)).map((k) => `${k} (drawn, not keyless)`), ...keyless.filter((k) => !drawnOps.includes(k)).map((k) => `${k} (keyless, not drawn)`)].slice(0, 4).join(', ')}`);

// The /w/ routes: keel's path, segment for segment; the page's words for its placeholders.
const generic = (p) => p.replace(/<[^>]+>/g, '<>');
const wRoutes = (way) => [...(vf[1].match(new RegExp(`<li\\b[^>]*data-way="${way}"[^>]*>([\\s\\S]*?)</ul>`))?.[1] ?? '').matchAll(/data-route="([^"]+)"/g)].map((m) => unescape(m[1]));
const keelPath = (view) => vSnap.pages.find((p) => p.view === view)?.path;
for (const [way, views] of [['page', ['world_page', 'element_page']], ['graph', ['graph_page']]]) {
  const got = wRoutes(way);
  if (!same(got.map(generic), views.map((v) => generic(keelPath(v) ?? '?')))) bad(`${way} draws ${got.join(', ')}; keel routes ${views.map(keelPath).join(', ')}`);
  for (const r of got) if (!vSrc.includes(`\`${r}\``) && !vSrc.includes(`\`onlyworlds.com${r}\``)) bad(`the route ${r} is not written so on the page`);
}
if (!vSnap.address?.id_first || !vSrc.includes('`onlyworlds.com/w/<world id>`, whatever address the owner chose') || !text.includes('/w/<world id> answers too, whatever address the owner chose')) bad('the figure and the page do not both say /w/<world id> always answers, or keel reads the address as something other than an id first');

// The graph's leave-outs: keel's, named by the SDK's labels, the same set as the page's sentence.
const graphTag = vf[1].match(/<li\b[^>]*data-way="graph"[^>]*>/)?.[0] ?? '';
const left = (attr(graphTag, 'data-left-out') ?? '').split(' ').filter(Boolean).sort();
if (!same(left, [...vSnap.graph_left_out].sort())) bad(`the graph leaves out ${left.join(', ')}; keel's LEFT_OUT is ${vSnap.graph_left_out.join(', ')}`);
const pageLeft = vSrc.match(/\.\s+([A-Z][a-z]+(?:, [A-Z][a-z]+)* and [A-Z][a-z]+) are left out, with every line to one\./)?.[1]?.split(/, | and /).sort() ?? [];
if (!same(pageLeft, left.map((t) => ELEMENT_LABELS[t]).sort())) bad(`the page's graph leaves out ${pageLeft.join(', ') || 'nothing this reads'}; the figure ${left.map((t) => ELEMENT_LABELS[t]).join(', ')}`);
for (const t of left) if (!text.includes(low(ELEMENT_LABELS[t]))) bad(`the graph card does not name ${ELEMENT_LABELS[t]}`);

// Never shown: files (no file read takes no key), the roster (owner_character null, /members
// takes a key), deleted elements (no tombstones: a 404).
const vNev = [...vf[1].matchAll(/<li\b[^>]*\bdata-never="([^"]+)"/g)].map((m) => m[1]);
if (!same(vNev, ['files', 'roster', 'deleted'])) bad(`never shown draws ${vNev.join(', ')}`);
const openFile = vCall.operations.find(([m, p, s]) => m === 'GET' && /\/files(\/|$)/.test(p) && (s === null || s.length === 0 || s.some((a) => a.length === 0)));
if (openFile) bad(`${openFile[0]} ${openFile[1]} reads a file with no key; the figure says files are never shown`);
const members = vCall.operations.find(([m, p]) => m === 'GET' && p === '/api/v2/members');
if (!members || !members[2]?.length || members[2].some((a) => a.length === 0)) bad('GET /api/v2/members is missing from the document or takes no key; the figure says the roster is never shown');
if (vSnap.world_body?.owner_character !== null) bad('keel\'s keyless world body keeps owner_character; the figure says it is always null');
if (vSnap.tombstones !== false) bad('keel\'s public reader meets a 410; the figure says a deleted element is a 404');
for (const w of ['files', 'the roster', 'deleted elements']) if (!nevers.includes(w)) bad(`the page's Never shown line does not name ${w}`);

// The two 404s: keel's statuses and words, quoted on the page.
for (const [k, m] of Object.entries(vSnap.misses ?? {})) {
  const p = vf[1].match(new RegExp(`<p\\b[^>]*data-miss="${k}"[^>]*data-status="(\\d+)"[^>]*>([\\s\\S]*?)</p>`));
  const quote = k === 'world' ? `"${m.head}.` : `"${m.text}"`;
  if (!p || Number(p[1]) !== m.status || !strip(p[2]).includes(`${m.status}`) || !strip(p[2]).includes(quote)) bad(`the ${k} miss reads "${p ? strip(p[2]) : 'nothing'}"; keel answers ${m.status} with ${quote}`);
  const full = k === 'world' ? `"${m.head}. ${m.text}"` : `"${m.text}"`;
  if (!vSrc.includes(full)) bad(`the page does not quote keel's ${k} 404 page: ${full}`);
}

// The figure's words: each a phrase of the page's source, and in the built figure.
const PHRASES = [
  'are off for every world until its owner turns them on', 'the links to them and their counts', 'with its fields, links and pictures',
  'a picture is public by its own link', 'api-key header', '?world=<world id>', 'every public element as a point and every link as a line',
  'the roster of who plays whom', 'owner_character', 'never 410', 'the public reads no tombstones',
  'a mistyped address, a world whose page is off, and a private world', 'the same page, status 404', 'under a live page', 'a hidden, deleted or unknown element',
];
for (const ph of PHRASES) {
  if (!src.includes(ph)) bad(`"${ph}" is not on the page's source`);
  if (!text.includes(ph)) bad(`the figure does not say "${ph}"`);
}
const vCap = strip(vf[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
if (!vCap.includes(`as read on ${vCall.read_at}.`) || attr(vf[0].match(/^<figure\b[^>]*>/)[0], 'data-read-at') !== vSnap.read_at) bad(`the caption or the figure's mark is not the snapshots' (${vCall.read_at}, ${vSnap.read_at}): "${vCap}"`);

// The twin carries the figure as text: the same removals, routes and never shown.
if (/^<PublicView \/>$/m.test(vTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const tw = vTwin.slice(vTwin.indexOf('**An open world, read by a stranger.**'));
  if (tw.length < 2) bad('the twin has no text of the figure');
  for (const r of vRem) if (REM_SAY[r.key] && !tw.includes(`- ${REM_SAY[r.key]}`)) bad(`the twin does not remove ${REM_SAY[r.key]}`);
  const twApi = [...(tw.split('\n').find((l) => l.startsWith('- Keyless API reads')) ?? '').matchAll(/`([A-Z]+ \/api\/v2\/[^`]+)`/g)].map((m) => m[1]);
  if (!same(twApi.flatMap((r) => (r.includes('{type}') ? ELEMENT_TYPES.map((t) => r.replace('{type}', t)) : [r])).sort(), keyless)) bad(`the twin's keyless reads are ${twApi.join(', ')}`);
  for (const r of [...wRoutes('page'), ...wRoutes('graph')]) if (!tw.includes(`\`${r}\``)) bad(`the twin does not carry ${r}`);
}
console.log(`public view: ${vRem.length} removals (${vRem.map((r) => r.key).join(', ')}), ${new Set(drawnOps).size} keyless reads, ${wRoutes('page').length + wRoutes('graph').length} /w/ routes, the graph without ${left.join(', ')}, never shown ${vNev.join(', ')} and the two 404s, from contract/public.json (keel ${vSnap.read_at}) and contract/callers.json (read ${vCall.read_at}); every word held to the page's source, the twin the same. keel's half is held by gen_public.mjs, locally`);
}

// ---- the write body ----
// Read here with code of its own (not write.mjs): the three answers sorted from the snapshot by a
// rule of its own, against the built figure, the page's own sentences and the element pages. In a
// block of its own: its names stay its own.
{
const bPage = read('docs/schema/fields.html');
const bTwin = read('docs/schema/fields.md');
const bf = bPage.match(/<figure\b[^>]*\bdata-ow-figure="write-body"[^>]*>([\s\S]*?)<\/figure>/);
if (!bf) blind('the fields page carries no write body figure (data-ow-figure="write-body")');
const bSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'write.json'), 'utf8'));
if (!bSnap.write?.fields || !bSnap.patch?.fields || !bSnap.own) blind('contract/write.json holds no write or patch fields, or no categories');
const bad = (m) => fails.push(`write body: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const low = (s) => s.toLowerCase().replace(/\s+/g, ' ');
const set = (xs) => [...new Set(xs)].sort();
// The page's source as a reader reads it: links as their text, no code ticks or bold.
const bSrc = readFileSync(join(DIST, '..', 'src', 'content', 'docs', 'docs', 'schema', 'fields.mdx'), 'utf8');
const prose = (s) => low(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, ''));
const src = prose(bSrc);
const text = low(strip(bf[1]));

// The snapshot, sorted by this check's own rule.
const answer = (d) => (/^Tolerated and ignored\b/.test(d?.description ?? '') ? 'ignored' : d && 'not' in d ? 'refused' : 'stored');
const reason = (d) => d.description.replace(/^Tolerated and ignored: /, '').replace(/\.$/, '');
const W = bSnap.write, P = bSnap.patch;
const storedWant = Object.keys(W.fields).filter((f) => answer(W.fields[f]) === 'stored');
// ignored: by both; or stored by the full write and ignored by the partial (when: PATCH); or a field
// whose own description says PUT and PATCH ignore it (when: PUT and PATCH)
const ignoredWant = [];
for (const f of Object.keys(W.fields)) {
  const w = answer(W.fields[f]), p = answer(P.fields[f]);
  if (w === 'ignored' && p === 'ignored') ignoredWant.push({ f, when: '', why: reason(W.fields[f]) });
  else if (w === 'stored' && p === 'ignored') ignoredWant.push({ f, when: 'PATCH', why: reason(P.fields[f]) });
  else if (w !== p) bad(`${f} is ${w} on a full write and ${p} on a partial one, which the figure has no answer for`);
  const putPatch = W.fields[f].description?.match(/PUT\/PATCH: ignored, ([^.]+)\./);
  if (w === 'stored' && putPatch) ignoredWant.push({ f, when: 'PUT PATCH', why: putPatch[1] });
}
const managedOf = (says) => says.match(/including the server-managed ([a-z_, ]+?)\.(?:\s|$)/)?.[1]?.split(/, | and /) ?? [];
const managed = managedOf(W.says);
if (!managed.length || !same(managed, managedOf(P.says))) bad(`the write schemas name ${managed.join(', ') || 'no'} server-managed fields, the partial ones ${managedOf(P.says).join(', ') || 'none'}`);
for (const f of managed) if (W.fields[f] || P.fields[f]) bad(`${f} is server-managed and a property of the write schema`);
const forbiddenWant = Object.keys(W.fields).filter((f) => answer(W.fields[f]) === 'refused').map((f) => ({ f, code: W.fields[f].description?.match(/\b422 ([a-z_]+)/)?.[1] }));
if (W.additional !== false || P.additional !== false) bad('a write schema takes keys it does not list (additionalProperties is not false); the figure says any other key is a 422');

// The figure, as drawn: each column's cards, each card's keys, cap, when and text.
const column = (a) => bf[1].match(new RegExp(`<div\\b[^>]*\\bdata-answer="${a}"[^>]*>([\\s\\S]*?)</ul>`))?.[1] ?? '';
const cardsOf = (a) => [...column(a).matchAll(/<li\b([^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({ tag: m[1], fields: (attr(m[1], 'data-fields') ?? '').split(' ').filter(Boolean), max: attr(m[1], 'data-max') ?? '', when: attr(m[1], 'data-when') ?? '', text: low(strip(m[2])) }));
const stored = cardsOf('stored'), ignored = cardsOf('ignored'), refused = cardsOf('refused');
if (!stored.length || !ignored.length || !refused.length) bad('the figure does not draw the three columns (data-answer stored, ignored, refused)');

// Stored: the full write's typed fields, each once, its cap the schema's maxLength, on the page's base table too.
const sDrawn = stored.filter((c) => c.fields.length);
if (!same(sDrawn.flatMap((c) => c.fields).sort(), [...storedWant].sort())) bad(`stored draws ${sDrawn.flatMap((c) => c.fields).join(', ')}; the write schemas type ${storedWant.join(', ')}`);
for (const c of sDrawn) {
  const max = W.fields[c.fields[0]]?.maxLength;
  if (String(max ?? '') !== c.max) bad(`${c.fields[0]} is drawn with cap ${c.max || 'none'}; the schema's maxLength is ${max ?? 'none'}`);
  if (max && !c.text.includes(`up to ${max} characters`)) bad(`${c.fields[0]}'s card reads "${c.text}", not "up to ${max} characters"`);
  if (max && !(bSrc.split('\n').find((l) => l.startsWith(`| \`${c.fields[0]}\` |`)) ?? '').includes(`up to ${max} characters`)) bad(`the page's base table does not give ${c.fields[0]} "up to ${max} characters"`);
}
if (!same(W.required, ['name']) || (P.required ?? []).length) bad(`the full write requires ${W.required.join(', ')}, the partial ${(P.required ?? []).join(', ') || 'nothing'}; the figure says only name, only as a key on a full write`);
if (!(stored.find((c) => c.fields[0] === 'name')?.text ?? '').includes('the key must be present on create and full replace')) bad('the name card does not say the key must be present on create and full replace');

// Ignored: each key once per answer, with the document's reason; id and hidden with the methods that ignore them.
const iDrawn = ignored.flatMap((c) => c.fields.map((f) => ({ f, when: c.when, text: c.text })));
const iKey = (x) => `${x.f}${x.when ? ` (${x.when})` : ''}`;
// a drawn "when" read back: a PUT that replaces goes with PATCH (the partial write's rule), else the methods it names
const whenOf = (s) => (/\bPUT that replaces\b/.test(s) ? 'PATCH' : ['PUT', 'PATCH'].filter((m) => new RegExp(`\\b${m}\\b`).test(s)).join(' '));
if (!same(set(iDrawn.map((x) => `${x.f}|${whenOf(x.when)}`)),set(ignoredWant.map((x) => `${x.f}|${x.when}`)))) bad(`ignored draws ${iDrawn.map(iKey).join(', ')}; the write schemas ignore ${ignoredWant.map(iKey).join(', ')}`);
for (const x of ignoredWant) {
  const d = iDrawn.find((y) => y.f === x.f && (x.when ? y.when : !y.when));
  if (d && !d.text.includes(low(x.why))) bad(`${iKey(x)} reads "${d.text}", not the document's "${x.why}"`);
  if (d && x.when === 'PATCH' && !(/\bPATCH\b/.test(d.when) && W.fields[x.f].description.includes('On a PUT that replaces an existing element it is ignored') && /\bput that replaces\b/.test(low(d.when)))) bad(`${x.f} is ignored on PATCH and on a PUT that replaces; the figure says "${d.when}"`);
}
// The page's sentences: what is refused, what is tolerated and ignored, id and hidden.
const ticks = (s) => [...(s ?? '').matchAll(/`([a-z_]+)`/g)].map((m) => m[1]);
const refusedLine = bSrc.match(/A write body that carries ([^.]*?) is rejected with `422`\./)?.[1];
if (!same(set(ticks(refusedLine)), set(managed))) bad(`the page refuses ${ticks(refusedLine).join(', ') || 'nothing this reads'}; the schemas name ${managed.join(', ')}`);
const toleratedLine = bSrc.match(/((?:`[a-z_]+`, )*`[a-z_]+` and `[a-z_]+`) are tolerated and ignored\./)?.[1];
if (!same(set(ticks(toleratedLine)), set(ignoredWant.filter((x) => !x.when).map((x) => x.f)))) bad(`the page tolerates ${ticks(toleratedLine).join(', ') || 'nothing this reads'}; the schemas ${ignoredWant.filter((x) => !x.when).map((x) => x.f).join(', ')}`);
// id and hidden: one sentence of the page names the key, "ignored" and each method that ignores it
const sentences = src.split(/\.\s+/);
for (const x of ignoredWant.filter((y) => y.when)) if (!sentences.some((s) => new RegExp(`\\b${x.f}\\b`).test(s) && /\bignored\b/.test(s) && x.when.split(' ').every((m) => new RegExp(`\\b${m.toLowerCase()}\\b`).test(s)))) bad(`no sentence of the page says ${x.f} is ignored on ${x.when.split(' ').join(' and ')}`);

// Refused: the server-managed fields as one card, each forbidden field with its code, any other key.
const mCard = refused.find((c) => /\bdata-managed\b/.test(c.tag));
if (!mCard || !same(set(mCard.fields), set(managed))) bad(`the server-managed card draws ${mCard?.fields.join(', ') ?? 'nothing'}; the schemas name ${managed.join(', ')}`);
const fCards = refused.filter((c) => attr(c.tag, 'data-code'));
if (!same(set(fCards.map((c) => `${c.fields.join(' ')} ${attr(c.tag, 'data-code')}`)), set(forbiddenWant.map((x) => `${x.f} ${x.code}`)))) bad(`refused draws ${fCards.map((c) => `${c.fields.join(' ')} (${attr(c.tag, 'data-code')})`).join(', ') || 'no forbidden field'}; the schemas forbid ${forbiddenWant.map((x) => `${x.f} (${x.code})`).join(', ')}`);
for (const c of fCards) if (!c.text.includes(attr(c.tag, 'data-code'))) bad(`${c.fields[0]}'s card does not name its code`);
for (const x of forbiddenWant) if (!bSrc.includes(`\`${x.f}\``) || !bSrc.includes(`#${x.code})`)) bad(`the page does not name ${x.f} and link its code ${x.code}`);
const other = refused.find((c) => /\bdata-other\b/.test(c.tag));
if (!other || !other.text.includes('any other unknown field')) bad('refused draws no card for any other unknown field');
const all = [...sDrawn.flatMap((c) => c.fields), ...ignored.flatMap((c) => c.fields), ...refused.flatMap((c) => c.fields)];
for (const f of set(all)) if (all.filter((g) => g === f).length > 1 && !ignoredWant.some((x) => x.f === f && x.when)) bad(`${f} is drawn in two answers`);

// The extension fields: the pattern's prefixes and its byte cap; the page's table and cap the same.
const [pattern, ext] = Object.entries(W.extensions ?? {})[0] ?? [];
const prefixes = pattern?.match(/^\^\(([a-z_|]+)\)$/)?.[1]?.split('|') ?? [];
const bytes = Number(ext?.description?.match(/at most (\d+) bytes/)?.[1]);
if (!same(W.extensions, P.extensions)) bad('the full and partial writes take different extension fields');
const eCard = stored.find((c) => attr(c.tag, 'data-ext'));
if (!eCard || !same(set(attr(eCard.tag, 'data-ext').split(' ')), set(prefixes)) || Number(attr(eCard.tag, 'data-bytes')) !== bytes) bad(`the extension card draws ${eCard ? attr(eCard.tag, 'data-ext') : 'nothing'} (${eCard ? attr(eCard.tag, 'data-bytes') : '?'} bytes); the schema's pattern is ${pattern}, ${bytes} bytes`);
for (const x of prefixes) {
  if (eCard && !eCard.text.includes(`${x}*`)) bad(`the extension card does not show ${x}*`);
  if (!bSrc.includes(`| \`${x}*\` |`)) bad(`the page's prefix table has no row for ${x}*`);
}
const kb = bytes / 1024;
if (!Number.isInteger(kb) || !eCard?.text.includes(`at most ${kb} kb`) || !src.includes(`at most ${kb} kb`)) bad(`the extension cap is ${bytes} bytes; the figure or the page does not say "at most ${kb} KB"`);

// The category's own fields: the fewest and most, and each category's own fields to its element page.
if (!same(Object.keys(bSnap.own).sort(), [...ELEMENT_TYPES].sort())) bad(`the snapshot's categories are not the SDK's 22: ${Object.keys(bSnap.own).join(', ')}`);
const counts = Object.entries(bSnap.own).map(([t, fs]) => [t, fs.length]);
const lo = Math.min(...counts.map((c) => c[1])), hi = Math.max(...counts.map((c) => c[1]));
const oCard = stored.find((c) => attr(c.tag, 'data-own'));
if (!oCard || attr(oCard.tag, 'data-own') !== `${lo} ${hi}`) bad(`the own fields card draws ${oCard ? attr(oCard.tag, 'data-own') : 'nothing'}; the categories have ${lo} to ${hi}`);
for (const [n, at] of [[lo, 'fewest'], [hi, 'most']]) for (const [t] of counts.filter((c) => c[1] === n)) if (oCard && !(oCard.text.includes(String(n)) && oCard.text.includes(low(ELEMENT_LABELS[t])))) bad(`the own fields card does not name ${ELEMENT_LABELS[t]} with the ${at}, ${n}`);
let rowsRead = 0;
for (const [t, fs] of Object.entries(bSnap.own)) {
  const twin = read(`docs/schema/element_categories/${t}.md`);
  const rows = [...twin.matchAll(/^\| `([A-Za-z_]+)` \|/gm)].map((m) => m[1]);
  rowsRead += rows.length;
  if (!same(set(rows), set(fs))) bad(`${t}'s own fields in the API (${fs.length}) are not its element page's rows (${rows.length}): ${[...fs.filter((f) => !rows.includes(f)).map((f) => `${f} (API only)`), ...rows.filter((f) => !fs.includes(f)).map((f) => `${f} (page only)`)].slice(0, 4).join(', ')}`);
}
if (!src.includes(`the same in all ${Object.keys(bSnap.own).length} element types`)) bad(`the page does not say "the same in all ${Object.keys(bSnap.own).length} element types"`);

// The figure's words: each a phrase of the page's source, and in the built figure.
const PHRASES = [
  'any rfc 4122 uuid is accepted', 'the key must be present on create and full replace, and an empty string is accepted', 'any kind of details about the element',
  'free text', 'link to a representative image', 'counts only on a create, where true creates the element hidden', 'the fields of its own element type',
  "each element type's own fields are listed on its page", 'any json value', 'stored as they are, and returned verbatim', 'counted as compact utf-8 json',
  'merges extension fields by key', 'tolerated and ignored', 'rejected with 422', 'the api adds these to every element it returns',
  'the server adds it to a message, a lens or any construct whose', 'any other unknown field', 'naming the field, so a typo such as freinds fails loudly',
  'on put and patch', 'on patch, or a put that replaces',
];
for (const ph of PHRASES) {
  if (!src.includes(ph)) bad(`"${ph}" is not on the page's source`);
  if (!text.includes(ph)) bad(`the figure does not say "${ph}"`);
}
const bCap = strip(bf[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
if (!bCap.includes(`as read on ${bSnap.read_at}.`) || attr(bf[0].match(/^<figure\b[^>]*>/)[0], 'data-read-at') !== bSnap.read_at) bad(`the caption or the figure's mark is not the snapshot's (${bSnap.read_at}): "${bCap}"`);

// The twin carries the figure as text: the three answers and every key drawn.
if (/^<WriteBody \/>$/m.test(bTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const tw = bTwin.slice(bTwin.indexOf('**Stored.**'));
  if (tw.length < 2) bad('the twin has no text of the figure');
  for (const h of ['**Tolerated and ignored.**', '**Rejected with 422.**']) if (!tw.includes(h)) bad(`the twin has no ${h}`);
  for (const f of set(all)) if (!tw.includes(`\`${f}\``)) bad(`the twin does not carry ${f}`);
  for (const c of sDrawn) if (c.max && !tw.includes(`up to ${c.max} characters`)) bad(`the twin does not cap ${c.fields[0]} at ${c.max}`);
}
console.log(`write body: ${storedWant.length} stored fields, ${ignoredWant.length} ignored keys, ${managed.length + forbiddenWant.length} refused and any other, ${prefixes.length} extension prefixes up to ${bytes} bytes, the categories' own fields ${lo} to ${hi} held to ${rowsRead} element page rows, from contract/write.json (read ${bSnap.read_at}); every word held to the page's source, the twin the same`);

// The snapshot against the live document (fetched above for the Retry-After check), with code of
// its own: each of the 22 Write and Patch schemas against the snapshot's fields, rules and own
// fields. Printed, never failed, as the credentials snapshot is; the sweep's check 2g fails on it.
if (doc) {
  const drift = [];
  const cap = (t) => `${t[0].toUpperCase()}${t.slice(1)}`;
  const norm = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
  for (const [v, suffix] of [['write', 'Write'], ['patch', 'Patch']]) for (const t of Object.keys(bSnap.own)) {
    const s = doc.components?.schemas?.[`${cap(t)}${suffix}`];
    if (!s?.properties) { drift.push(`${cap(t)}${suffix} is not in the live document`); continue; }
    const fs = Object.keys(s.properties);
    for (const f of Object.keys(bSnap[v].fields)) if (norm(s.properties[f]) !== norm(bSnap[v].fields[f])) drift.push(`${cap(t)}${suffix} ${f} is ${norm(s.properties[f] ?? null)} live`);
    if (!same(fs.filter((f) => !bSnap[v].fields[f]), bSnap.own[t])) drift.push(`${cap(t)}${suffix}'s own fields differ live`);
    if ((s.description ?? '').split(`${t} write`).join('{type} write') !== bSnap[v].says) drift.push(`${cap(t)}${suffix}'s description differs live`);
    if (!same(s.required ?? [], bSnap[v].required) || (s.additionalProperties ?? null) !== bSnap[v].additional || norm(s.patternProperties ?? null) !== norm(bSnap[v].extensions)) drift.push(`${cap(t)}${suffix}'s required, additionalProperties or extension pattern differs live`);
  }
  for (const d of drift.slice(0, 5)) console.log(`  STALE  write body snapshot (node scripts/gen_write.mjs --refresh): ${d}`);
  if (drift.length > 5) console.log(`  STALE  write body: … and ${drift.length - 5} more differences from the live document`);
  console.log(`write body: the snapshot held to the live API document, ${Object.keys(bSnap.own).length * 2} write schemas`);
} else {
  console.log('CANNOT SEE: the live API document (see above); the write body snapshot was not compared with it');
}
}

// ---- the draught ----
// Read here with code of its own (not draught.mjs): the sections, which are off unless named, which
// the budget never cuts and the policy's parameters, derived from the snapshot by rules of its own,
// against the built figure, the page's own tables and sentences, and the live document. In a block of
// its own: its names stay its own.
{
// The figure is drawn on the World graph's draught page (since 2026-11-05); its words are held to the
// API page's source, where the tables it draws from live.
const dPage = read('docs/world-graph/draught.html');
const dTwin = read('docs/world-graph/draught.md');
const df = dPage.match(/<figure\b[^>]*\bdata-ow-figure="draught"[^>]*>([\s\S]*?)<\/figure>/);
if (!df) blind('the draught page carries no draught figure (data-ow-figure="draught")');
const dSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'draught.json'), 'utf8'));
if (!dSnap.parameters?.components?.schema?.items?.enum || !dSnap.packet?.keys) blind('contract/draught.json holds no components sections or no packet keys');
const bad = (m) => fails.push(`draught: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const low = (s) => s.toLowerCase().replace(/\s+/g, ' ');
const set = (xs) => [...new Set(xs)].sort();
const ticks = (s) => [...(s ?? '').matchAll(/`([a-z_]+)`/g)].map((m) => m[1]);
// The page's source as a reader reads it: links as their text, no code ticks or bold.
const dSrc = readFileSync(join(DIST, '..', 'src', 'content', 'docs', 'docs', 'development', 'api', 'draught.mdx'), 'utf8');
const prose = (s) => low(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, ''));
const src = prose(dSrc);
const text = low(strip(df[1]));
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'];

// The snapshot, read by this check's own rules.
const P = dSnap.parameters;
const sections = P.components.schema.items.enum;
// off unless named: the backticked names between "every one but" and "each off unless named", every
// parenthesis removed (innermost first)
let offSays = (P.components.description ?? '').split('each off unless named')[0].split(/every one but/i)[1] ?? '';
for (let i = 0; i < 10 && /\([^()]*\)/.test(offSays); i++) offSays = offSays.replace(/\([^()]*\)/g, '');
const offWant = ticks(offSays);
if (!offWant.length) bad(`the components parameter names no section off unless named: "${P.components.description}"`);
for (const s of offWant) if (!sections.includes(s)) bad(`${s} is off unless named and not a section`);
const onWant = sections.filter((s) => !offWant.includes(s));
// never cut: the section names in the budget's clause that says "never cut"
const ncClause = (P.budget?.description ?? '').split(/[.;:]/).find((c) => /\bnever cut\b/.test(c)) ?? '';
const ncWant = sections.filter((s) => new RegExp(`\\b${s}\\b`).test(ncClause));
if (!ncWant.length) bad(`the budget names no section it never cuts: "${P.budget?.description}"`);
// a second witness: the packet's own description of each never-cut section but self says so
for (const s of ncWant) if (s !== 'self' && !/\bNever cut\./.test(dSnap.packet.keys[s] ?? '')) bad(`the budget never cuts ${s}; the packet's ${s} does not say "Never cut."`);
// the policy: every query parameter but world, which names the world a keyless or account-token reader reads
if (!/^The id of a world to read without the key that owns it/.test(P.world?.description ?? '')) bad('the world parameter is not the reader\'s world the figure leaves out of the policy');
const policyWant = Object.keys(P).filter((k) => k !== 'world');
const valuesWant = (s) => (s.enum ? s.enum.join(' or ') : s.type === 'boolean' ? 'true or false' : s.minimum !== undefined && s.maximum !== undefined ? `${s.minimum} to ${s.maximum}` : '');

// The figure, as drawn: each section card, each parameter card.
const cards = [...df[1].matchAll(/<li\b([^>]*\bdata-section="[^"]*"[^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({ tag: m[1], section: attr(m[1], 'data-section'), key: attr(m[1], 'data-key'), on: attr(m[1], 'data-default'), nc: /\bdata-never-cut\b/.test(m[1]), since: /\bdata-since\b/.test(m[1]), html: m[2], text: low(strip(m[2])) }));
const onDrawn = cards.filter((c) => c.on === 'on').map((c) => c.section);
const offDrawn = cards.filter((c) => c.on === 'off').map((c) => c.section);
if (!same(onDrawn, onWant)) bad(`by default the figure draws ${onDrawn.join(', ')}; the document serves ${onWant.join(', ')}`);
if (!same(offDrawn, offWant)) bad(`only when named the figure draws ${offDrawn.join(', ')}; the document leaves out ${offWant.join(', ')}`);
for (const c of cards) {
  const want = c.section === 'self' ? dSnap.packet.self : c.section;
  if (c.key !== want || !(c.key in dSnap.packet.keys)) bad(`${c.section} is drawn as the packet's ${c.key}; the packet's key is ${want}${want in dSnap.packet.keys ? '' : ' (not in the packet)'}`);
  if (c.key !== c.section && !c.text.includes(`in the packet: ${c.key}`)) bad(`${c.section}'s card does not name its packet key ${c.key}`);
  const says = low(strip(c.html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ''));
  if (!says || !src.includes(says)) bad(`${c.section}'s card says "${says}", which is not on the page's source`);
}
const ncDrawn = cards.filter((c) => c.nc).map((c) => c.section);
if (!same(set(ncDrawn), set(ncWant))) bad(`the figure marks ${ncDrawn.join(', ')} never cut; the budget never cuts ${ncWant.join(', ')}`);
for (const c of cards.filter((x) => x.nc)) if (!c.text.includes('never cut')) bad(`${c.section} is marked never cut and does not say so`);
// recent and since: the one card marked, and the document says recent is empty without since
if (!same(cards.filter((c) => c.since).map((c) => c.section), ['recent']) || !cards.find((c) => c.section === 'recent')?.text.includes('with since')) bad('the recent card is not the one marked "with since"');
if (!/\bAbsent, `recent` is empty\b/.test(P.since?.description ?? '')) bad('the since parameter no longer says recent is empty without it');
// the lenses: a packet key no section names, beside the shelf
if (!/\bdata-key="lenses"/.test(df[1]) || !dSnap.packet.keys.lenses || !P.lens) bad('the lenses are drawn and not in the packet, or the other way');
// the counts in words
const countOf = (s, after) => WORDS.indexOf(s.match(new RegExp(`\\b(${WORDS.join('|')}) ${after}\\b`))?.[1]);
// read with a space for each tag, so a heading's first word stays a word
const spaced = low(unescape(df[1].replace(/<[^>]+>/g, ' '))).replace(/\s+/g, ' ');
if (countOf(spaced, 'by default') !== onWant.length) bad(`the figure says "${spaced.match(/\b\w+ by default\b/)?.[0]}"; the document serves ${onWant.length} by default`);
if (countOf(spaced, 'query parameters') !== policyWant.length) bad(`the figure counts ${countOf(spaced, 'query parameters')} query parameters; the policy has ${policyWant.length}`);
if (countOf(src, 'query parameters, all optional') !== policyWant.length) bad(`the page counts ${countOf(src, 'query parameters, all optional')} query parameters; the policy has ${policyWant.length}`);

// The page's own tables and sentences.
const rowOf = (name) => dSrc.split('\n').find((l) => l.startsWith(`| \`${name}\` |`)) ?? '';
const policyRows = (dSrc.split('## The policy')[1] ?? '').split('\n## ')[0].split('\n').map((l) => l.match(/^\| `([a-z_]+)` \|/)?.[1]).filter(Boolean);
if (!same(set(policyRows), set(policyWant))) bad(`the page's policy table lists ${policyRows.join(', ')}; the document's policy is ${policyWant.join(', ')}`);
if (!/`world=<id>`/.test(dSrc.split('## Who may read it')[1]?.split('\n## ')[0] ?? '')) bad('the page\'s "Who may read it" does not name world=<id>');
const defaultCell = rowOf('components').split('|').slice(-2)[0] ?? '';
if (!/^ *Every one but /.test(defaultCell) || !same(set(ticks(defaultCell)), set(offWant))) bad(`the page's components default reads "${defaultCell.trim()}"; the document leaves out ${offWant.join(', ')}`);
for (const s of offWant) if (!rowOf(s).includes('Only when `components` names it')) bad(`the page's ${s} row does not say "Only when components names it"`);
const ncLine = dSrc.match(/((?:`[a-z_]+`, )*`[a-z_]+` and `[a-z_]+`) are never cut\./)?.[1];
if (!same(set(ticks(ncLine)), set(ncWant))) bad(`the page never cuts ${ticks(ncLine).join(', ') || 'nothing this reads'}; the budget ${ncWant.join(', ')}`);
if (!rowOf(dSnap.packet.self).includes('Named `self` in `components`')) bad(`the page's ${dSnap.packet.self} row does not say it is named self in components`);

// The parameters: each in the document's order, its values and default from its schema, the page's row the same.
const sets = [...df[1].matchAll(/<li\b([^>]*\bdata-param="[^"]*"[^>]*)>([\s\S]*?)<\/li>/g)].map((m) => ({ param: attr(m[1], 'data-param'), values: unescape(attr(m[1], 'data-values') ?? ''), def: unescape(attr(m[1], 'data-default') ?? ''), html: m[2], text: low(strip(m[2])) }));
if (!same(sets.map((s) => s.param), policyWant)) bad(`the figure draws the parameters ${sets.map((s) => s.param).join(', ')}; the document's policy is ${policyWant.join(', ')}`);
for (const s of sets) {
  const sc = P[s.param]?.schema ?? {};
  const v = valuesWant(sc);
  if (s.values !== v || (v && !s.text.includes(low(v)))) bad(`${s.param} is drawn with values "${s.values}"; its schema gives "${v}"`);
  const d = sc.default === undefined ? '' : String(sc.default);
  if (s.def !== d || (d && !s.text.includes(`default ${d}`))) bad(`${s.param} is drawn with default "${s.def}"; its schema gives "${d}"`);
  const row = rowOf(s.param);
  if (sc.enum) for (const e of sc.enum) if (!row.includes(`\`${e}\``)) bad(`the page's ${s.param} row does not name ${e}`);
  if (sc.minimum !== undefined && !row.includes(`${sc.minimum} to ${sc.maximum}`)) bad(`the page's ${s.param} row does not say ${sc.minimum} to ${sc.maximum}`);
  if (d && !(row.split('|').slice(-2)[0] ?? '').includes(`\`${d}\``)) bad(`the page's ${s.param} row does not default to ${d}`);
  // what the card says, each part a phrase of the page's source
  const says = low(strip(s.html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '')).replace(new RegExp(`^${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}: `), '');
  for (const part of says.split('; ')) if (!src.includes(part)) bad(`${s.param}'s card says "${part}", which is not on the page's source`);
  const defSays = low(strip(s.html.match(/class="ow-dr-def[^"]*"[^>]*>([\s\S]*?)<\/span>\s*<\/div>/)?.[1] ?? '')).replace(/^default /, '');
  if (!defSays || (!d && !src.includes(defSays))) bad(`${s.param}'s default reads "${defSays}", which is not on the page's source`);
}
if (!/\bdefault the world's now\b/.test(P.as_of?.description ?? '') || !sets.find((s) => s.param === 'as_of')?.text.includes("the world's now, time_range_current")) bad('as_of\'s default is not the document\'s: the world\'s now, time_range_current');

// The figure's other words: each a phrase of the page's source, and in the built figure; the
// caption's first sentence is the document's.
const PHRASES = [
  'in one read', 'one character', 'as the recorded world holds it', 'only when components names it', 'never cut', 'with since',
  'one frame with that lens read for your own view', 'one frame per lens you start with', 'query parameters, all optional', 'every key resolved',
];
for (const ph of PHRASES) {
  if (!src.includes(ph)) bad(`"${ph}" is not on the page's source`);
  if (!text.includes(ph)) bad(`the figure does not say "${ph}"`);
}
const dCap = strip(df[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
if (!low(P.budget?.description ?? '').includes('on its own, never one order across sections') || !low(dCap).includes('on its own, never one order across sections')) bad(`the caption's "on its own, never one order across sections" is not the budget's: "${dCap}"`);
if (!dCap.includes(`as read on ${dSnap.read_at}.`) || attr(df[0].match(/^<figure\b[^>]*>/)[0], 'data-read-at') !== dSnap.read_at) bad(`the caption or the figure's mark is not the snapshot's (${dSnap.read_at}): "${dCap}"`);
if (attr(df[0].match(/^<figure\b[^>]*>/)[0], 'data-route') !== dSnap.route || !text.includes(`get ${dSnap.route}`) || !dSrc.includes(`\`GET ${dSnap.route}\``)) bad(`the figure or the page does not name the route GET ${dSnap.route}`);

// The twin carries the figure as text: both shelves, every section and every parameter.
if (/^<DraughtRead \/>$/m.test(dTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const tw = dTwin.slice(dTwin.indexOf('**A Character in one read.**'));
  if (tw.length < 2) bad('the twin has no text of the figure');
  for (const h of ['**Only when `components` names it.**', 'query parameters, all optional**']) if (!tw.includes(h)) bad(`the twin has no ${h}`);
  for (const s of [...sections, ...policyWant]) if (!tw.includes(`- \`${s}\``)) bad(`the twin does not carry ${s}`);
  for (const s of ncWant) if (!(tw.split('\n').find((l) => l.startsWith(`- \`${s}\``)) ?? '').includes('never cut')) bad(`the twin does not mark ${s} never cut`);
}
console.log(`draught: ${onWant.length} sections by default, ${offWant.length} only when named (${offWant.join(', ')}), ${ncWant.length} never cut (${ncWant.join(', ')}), ${policyWant.length} policy parameters with their values and defaults, from contract/draught.json (read ${dSnap.read_at}); held to the page's tables and sentences, every word to the page's source, the twin the same`);

// The snapshot against the live document (fetched above for the Retry-After check), with code of
// its own. Printed, never failed, as the credentials snapshot is; the sweep's check 2h fails on it.
if (doc) {
  const drift = [];
  const norm = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
  const op = doc.paths?.[dSnap.route]?.get;
  if (!op) drift.push(`GET ${dSnap.route} is not in the live document`);
  else {
    const q = (op.parameters ?? []).filter((p) => p.in === 'query');
    if (!same(q.map((p) => p.name), Object.keys(P))) drift.push(`the query parameters are ${q.map((p) => p.name).join(', ')} live`);
    for (const p of q) if (P[p.name] && (norm(p.schema) !== norm(P[p.name].schema) || (p.description ?? null) !== P[p.name].description)) drift.push(`${p.name} differs live`);
    let s = op.responses?.['200']?.content?.['application/json']?.schema;
    for (let i = 0; s?.$ref && i < 10; i++) s = s.$ref.replace(/^#\//, '').split('/').reduce((a, k) => a?.[k], doc);
    const props = s?.properties ?? {};
    if (!same(Object.keys(props), Object.keys(dSnap.packet.keys))) drift.push(`the packet's keys are ${Object.keys(props).join(', ')} live`);
    for (const [k, v] of Object.entries(props)) if (k in dSnap.packet.keys && (v.description ?? null) !== dSnap.packet.keys[k]) drift.push(`the packet's ${k} reads otherwise live`);
    if (!same(s?.required ?? [], dSnap.packet.required)) drift.push('the packet\'s required keys differ live');
    const selfLive = Object.keys(props).filter((k) => [props[k], ...(props[k].oneOf ?? [])].some((x) => x?.properties?.self?.const === true));
    if (!same(selfLive, [dSnap.packet.self])) drift.push(`her own element is ${selfLive.join(', ') || 'no key'} live`);
  }
  for (const d of drift.slice(0, 5)) console.log(`  STALE  draught snapshot (node scripts/gen_draught.mjs --refresh): ${d}`);
  if (drift.length > 5) console.log(`  STALE  draught: … and ${drift.length - 5} more differences from the live document`);
  console.log(`draught: the snapshot held to the live API document, ${Object.keys(P).length} query parameters and ${Object.keys(dSnap.packet.keys).length} packet keys`);
} else {
  console.log('CANNOT SEE: the live API document (see above); the draught snapshot was not compared with it');
}
}

// ---- the proposals ----
// Read here with code of its own (not proposals.mjs): the states, which are decided and which not,
// each act's route, answer, PIN, refusals and the state it leaves, the expiry, the review's decisions,
// the switch's writes and the queue's states and kinds, derived from the snapshot by rules of its own,
// against the built figure, the page's own sentences, and the live document. In a block of its own:
// its names stay its own.
{
const pPage = read('docs/development/api/proposals.html');
const pTwin = read('docs/development/api/proposals.md');
const pf = pPage.match(/<figure\b[^>]*\bdata-ow-figure="proposals"[^>]*>([\s\S]*?)<\/figure>/);
if (!pf) blind('the proposals page carries no proposals figure (data-ow-figure="proposals")');
const pSnap = JSON.parse(readFileSync(join(DIST, '..', 'contract', 'proposals.json'), 'utf8'));
if (!pSnap.routes?.accept || !pSnap.proposal?.state?.enum || !pSnap.new_element?.state?.enum) blind('contract/proposals.json holds no accept route or no states');
const bad = (m) => fails.push(`proposals: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const low = (s) => s.toLowerCase().replace(/\s+/g, ' ');
const set = (xs) => [...new Set(xs)].sort();
const ticks = (s) => [...(s ?? '').matchAll(/`([a-z_]+)`/g)].map((m) => m[1]);
// The page's source as a reader reads it: links as their text, no code ticks or bold.
const pSrc = readFileSync(join(DIST, '..', 'src', 'content', 'docs', 'docs', 'development', 'api', 'proposals.mdx'), 'utf8');
const prose = (s) => low(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, ''));
const src = prose(pSrc);
const text = low(strip(pf[1]));
const R = pSnap.routes;
const head = attr(pf[0].match(/^<figure\b[^>]*>/)[0], 'data-read-at');

// The snapshot, read by this check's own rules.
const states = pSnap.proposal.state.enum;
// decided: the two states the withdraw's 422 says a row has already reached
const decided = (R.withdraw?.responses?.['422'] ?? '').match(/\balready ([a-z]+) or ([a-z]+)\b/)?.slice(1, 3) ?? [];
if (decided.length !== 2 || decided.some((s) => !states.includes(s))) bad(`the withdraw's 422 names no two decided states: "${R.withdraw?.responses?.['422']}"`);
const undecided = states.filter((s) => !decided.includes(s));
const routeOf = (r) => `${r.method.toUpperCase()} ${r.path}`;
const oks = (r) => Object.keys(r.responses).filter((s) => /^2\d\d$/.test(s));
const pinned = (r) => r.security.length > 0 && r.security.every((alt) => alt.includes('ApiPin'));
// refusals: each 4xx naming a *_proposal code, and the 4xx saying the row is already decided
const refusalsOf = (r) => set(Object.entries(r.responses).filter(([s]) => /^4/.test(s)).flatMap(([s, d]) => [
  ...[...(d ?? '').matchAll(/\b([a-z]+_proposal)\b/g)].map((m) => `${s} ${m[1]}`),
  ...(/\balready accepted or declined\b/.test(d ?? '') ? [s] : []),
]));
// the state a decision leaves: the act's name made past (accept, accepted)
const past = (a) => (a.endsWith('e') ? `${a}d` : `${a}ed`);

// The figure, as drawn.
const stateCards = [...pf[1].matchAll(/<[a-z]+\b[^>]*\bdata-state="([a-z_]+)"/g)].map((m) => m[1]);
if (!same(stateCards, states)) bad(`the figure draws the states ${stateCards.join(', ')}; the Proposal's state is ${states.join(', ')}`);
const frame = pf[1].match(/<div\b[^>]*class="ow-pr-undecided\b[\s\S]*?<\/ol>/)?.[0] ?? '';
const framed = [...frame.matchAll(/\bdata-state="([a-z_]+)"/g)].map((m) => m[1]);
if (!same(framed, undecided)) bad(`the undecided frame holds ${framed.join(', ')}; undecided are ${undecided.join(', ')}`);
if (!low(strip(frame)).startsWith('undecided')) bad('the undecided frame does not say undecided');
const [open, lapsed] = undecided;
const card = (st) => low(strip(pf[1].match(new RegExp(`<[a-z]+\\b[^>]*\\bdata-state="${st}"[^>]*>([\\s\\S]*?)</(?:li|div)>`))?.[1] ?? ''));
if (!card(lapsed).includes('once expires has passed') || !card(lapsed).includes('can still be accepted or declined')) bad(`the ${lapsed} card does not say once expires has passed and can still be accepted or declined`);
if (!(pSnap.proposal.state.description ?? '').includes(`${lapsed} once \`expires\` has passed (it may still be accepted or declined)`)) bad(`the Proposal's state no longer says ${lapsed} once expires has passed and may still be decided`);
if (!/\bA lapsed proposal may still be accepted\b/.test(R.accept.description ?? '')) bad('the accept no longer says a lapsed proposal may still be accepted');
if (!card(open).includes("waits for a keeper's word")) bad(`the ${open} card does not say it waits for a keeper's word`);

// The acts: each its route, its one 2xx, the PIN, its refusals and where it leaves the row.
const acts = [...pf[1].matchAll(/<li\b([^>]*\bdata-action="([a-z]+)"[^>]*)>([\s\S]*?)<\/li>\s*(?=<li\b[^>]*\bdata-action=|<\/ul>\s*<div\b[^>]*data-part=)/g)].map((m) => ({ tag: m[1], action: m[2], html: m[3], text: low(strip(m[3])), spaced: ` ${low(unescape(m[3].replace(/<[^>]+>/g, ' ')))} ` }));
if (!same(acts.map((a) => a.action), ['accept', 'decline', 'withdraw'])) bad(`the figure draws the acts ${acts.map((a) => a.action).join(', ')}; it should draw accept, decline, withdraw`);
for (const a of acts) {
  const r = R[a.action];
  if (!r) { bad(`${a.action} is no route in the snapshot`); continue; }
  if (attr(a.tag, 'data-route') !== routeOf(r) || !text.includes(low(routeOf(r)))) bad(`${a.action} is drawn as ${attr(a.tag, 'data-route')}; the document's route is ${routeOf(r)}`);
  if (!same([attr(a.tag, 'data-status')], oks(r)) || !a.spaced.includes(` ${oks(r)[0]} `)) bad(`${a.action} is drawn answering ${attr(a.tag, 'data-status')}; the document answers ${oks(r).join(', ')}`);
  if (/\bdata-pin\b/.test(a.tag) !== pinned(r)) bad(`${a.action} is drawn ${pinned(r) ? 'without' : 'with'} the PIN; the document's security is ${JSON.stringify(r.security)}`);
  const drawn = set((attr(a.tag, 'data-refusals') ?? '').split('|').filter(Boolean));
  if (!same(drawn, refusalsOf(r))) bad(`${a.action} is drawn refusing ${drawn.join(', ') || 'nothing'}; the document refuses ${refusalsOf(r).join(', ') || 'nothing'}`);
  for (const x of drawn) if (!a.text.includes(x)) bad(`${a.action}'s card does not say ${x}`);
  // an empty attribute is built bare (data-outcome), so present and valueless reads as ''
  const out = /\bdata-outcome\b/.test(a.tag) ? (attr(a.tag, 'data-outcome') ?? '') : null;
  if (a.action === 'withdraw') {
    if (out !== '' || !/\bdata-gone\b/.test(a.html) || !a.text.includes('the row goes')) bad('withdraw is drawn leaving a state, not the row gone');
    if (!/\bwhile it is undecided: the row goes\b/.test(r.description ?? '') || oks(r)[0] !== '204') bad('the withdraw no longer says the undecided row goes with a 204');
    if (!a.text.includes('the proposer') || !/^The member who made it\b/.test(r.description ?? '')) bad('withdraw is not the proposer\'s, in the figure or the document');
  } else {
    if (out !== past(a.action) || !decided.includes(out) || !a.spaced.includes(` ${out} `)) bad(`${a.action} is drawn leaving the row ${out}; it leaves ${past(a.action)}`);
    if (!new RegExp(`\\b[Tt]he row turns ${past(a.action)}\\b`).test(r.description ?? '')) bad(`the document's ${a.action} no longer says the row turns ${past(a.action)}`);
    if (!a.text.includes(`the owner or a co-builder${pinned(r) ? ' with the pin' : ''}`) || !/\bThe world's owner key, or a co-builder's, with its PIN\b/.test(r.description ?? '')) bad(`${a.action} is not drawn as the owner's or a co-builder's${pinned(r) ? ' with the PIN' : ''}, as the document says`);
  }
}
const acc = acts.find((a) => a.action === 'accept');
if (acc && (!acc.text.includes('writes the element as their own write') || !acc.text.includes('the feed gets one row') || !/\ba \/changes row\b/.test(R.accept.description ?? ''))) bad('accepted does not say the keeper\'s own write and one feed row, as the document\'s accept does');

// The propose and its expiry.
const prop = pf[1].match(/<div\b([^>]*\bdata-action="propose"[^>]*)>([\s\S]*?)<\/div>/);
const ex = (pSnap.expires?.description ?? '').match(/\b(\d+) to (\d+) days out; default (\d+) days\b/);
if (!prop || !ex) bad(`the propose card or the document's expiry ("${pSnap.expires?.description}") is not there`);
else {
  const t = low(strip(prop[2]));
  if (attr(prop[1], 'data-route') !== routeOf(R.propose) || !t.includes(low(routeOf(R.propose)))) bad(`the propose is drawn as ${attr(prop[1], 'data-route')}; the document's route is ${routeOf(R.propose)}`);
  if (!same([attr(prop[1], 'data-status')], oks(R.propose))) bad(`the propose is drawn answering ${attr(prop[1], 'data-status')}; the document answers ${oks(R.propose).join(', ')}`);
  const says = `${ex[1]} to ${ex[2]} days from now, default ${ex[3]} days`;
  if (attr(prop[1], 'data-expires') !== `${ex[1]} ${ex[2]} ${ex[3]}` || !t.includes(`expires: ${says}`)) bad(`the propose's expiry is drawn "${attr(prop[1], 'data-expires')}"; the document says ${ex[1]} to ${ex[2]} days, default ${ex[3]}`);
  if (!src.includes(says)) bad(`the page does not say "${says}"`);
  if (!/\bexpires` defaults to (\d+) days, and may be (\d+) to (\d+) days out\b/.test(R.propose.description ?? '') || R.propose.description.match(/defaults to (\d+) days, and may be (\d+) to (\d+)/).slice(1).join(' ') !== `${ex[3]} ${ex[1]} ${ex[2]}`) bad('the propose\'s own description gives another expiry than its body');
}

// The switch: the writes on an existing element that answer 202, and the review of a new one.
const methodsWant = set(pSnap.switch.proposed.map((k) => { const [m, p] = k.split(' '); return p === '/api/v2/{type}/{id}' ? m.toUpperCase() : /\/links\/\{field\}$/.test(p) && m === 'post' ? 'link' : `${m} ${p}`; }));
const methodsDrawn = set((pf[1].match(/\bdata-row="existing"[^>]*\bdata-methods="([^"]*)"/)?.[1] ?? '').split(' ').filter(Boolean));
if (!same(methodsDrawn, methodsWant)) bad(`the switch is drawn turning ${methodsDrawn.join(', ')} into proposals; the document answers 202 on ${methodsWant.join(', ')}`);
if (!/\bPATCH, PUT, link edit\b/.test(pSnap.switch.description) || !text.includes('a link edit')) bad('the World\'s agent_writes_proposed no longer names a PATCH, PUT and link edit, or the figure no link edit');
if (pSnap.switch.readOnly !== true || !text.includes(`${pSnap.switch.field}, read-only on the api`)) bad(`the figure does not draw ${pSnap.switch.field} read-only as the document marks it`);
if (!/\bA person's key, through MCP or not, is never held\b/.test(pSnap.switch.description)) bad('the document no longer says a person\'s key is never held');
if (attr(pf[1].match(/<[a-z]+\b[^>]*\bdata-row-state="[^"]*"[^>]*>/)?.[0] ?? '', 'data-row-state') !== open) bad(`a write under the switch is not drawn landing ${open}`);
const ne = pf[1].match(/<[a-z]+\b[^>]*\bdata-kind="([a-z_]+)"[^>]*\bdata-states="([^"]*)"/);
if (!ne || ne[1] !== pSnap.new_element.kind[0] || ne[2] !== pSnap.new_element.state.enum.join(' ')) bad(`a marked new element is drawn as ${ne?.[1]} (${ne?.[2]}); the queue's row is ${pSnap.new_element.kind[0]} (${pSnap.new_element.state.enum.join(' ')})`);
if (!/x_review_proposed/.test(pSnap.new_element.description ?? '') || !text.includes('created and carries x_review_proposed')) bad('the new element is not drawn carrying x_review_proposed, as the queue\'s row says');
const rv = pf[1].match(/<li\b([^>]*class="[^"]*ow-pr-review[^>]*)>([\s\S]*?)<\/li>\s*<\/ol>/);
const rvDec = [...(rv?.[2] ?? '').matchAll(/\bdata-decision="([a-z]+)"/g)].map((m) => m[1]);
if (!rv || attr(rv[1], 'data-route') !== routeOf(R.review) || !low(strip(rv[2])).includes(low(routeOf(R.review)))) bad(`the review is drawn as ${rv ? attr(rv[1], 'data-route') : 'nothing'}; the document's route is ${routeOf(R.review)}`);
else {
  if (/\bdata-pin\b/.test(rv[1]) !== pinned(R.review) || attr(rv[1], 'data-status') !== oks(R.review)[0]) bad('the review\'s PIN or answer is not the document\'s');
  if (!same(rvDec, R.review.decisions)) bad(`the review is drawn deciding ${rvDec.join(', ')}; the document takes ${R.review.decisions.join(', ')}`);
  if (!text.includes('accept clears the mark') || !/\{"decision": "accept"\}` writes the mark null\b/.test(R.review.description ?? '')) bad('accept is not drawn clearing the mark, or the document\'s review no longer writes it null');
  if (!text.includes('decline deletes the element') || !/\bdeletes the element\b/.test(R.review.description ?? '')) bad('decline is not drawn deleting the element, or the document\'s review no longer does');
}

// The queue.
const qPart = pf[1].match(/<div\b[^>]*\bdata-part="queue"[^>]*>([\s\S]*?)<\/div>/);
const qTag = qPart?.[0].match(/^<div\b[^>]*>/)[0] ?? '';
const q = R.queue.state.schema;
const qDrawn = [...(qPart?.[1] ?? '').matchAll(/\bdata-queue-state="([a-z]+)"/g)].map((m) => m[1]);
const qDef = [...(qPart?.[1] ?? '').matchAll(/\bdata-queue-state="([a-z]+)"[^>]*\bdata-default\b/g)].map((m) => m[1]);
if (attr(qTag, 'data-route') !== routeOf(R.queue)) bad(`the queue is drawn as ${attr(qTag, 'data-route')}; the document's is ${routeOf(R.queue)}`);
if (!same(qDrawn, q.enum)) bad(`the queue is drawn filtering ${qDrawn.join(', ')}; the document's state is ${q.enum.join(', ')}`);
if (!same(qDef, [q.default])) bad(`the queue's default is drawn ${qDef.join(', ')}; the document's is ${q.default}`);
const kinds = [pSnap.proposal.kind[0], pSnap.new_element.kind[0]];
if (attr(qPart?.[1].match(/<p\b[^>]*\bdata-kinds="[^"]*"/)?.[0] ?? '', 'data-kinds') !== kinds.join(' ') || !text.includes(`two kinds of row, told apart by kind: ${kinds.join(' and ')}`)) bad(`the queue's kinds are not drawn as ${kinds.join(' and ')}`);
const and = (xs, w = 'and') => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${w} ${xs[xs.length - 1]}`);
const listed = q.enum.filter((s) => pSnap.new_element.state.enum.includes(s) || !states.includes(s));
const marked = `a marked element is listed under ${and(listed)}, never ${and(q.enum.filter((s) => !listed.includes(s)), 'or')}`;
if (!text.includes(marked)) bad(`the figure does not say "${marked}"`);
if (!src.includes(marked)) bad(`the page does not say "${marked}"`);

// The page's own sentences against the snapshot.
if (!same(ticks(pSrc.match(/`state` \(((?:`[a-z]+`, )*`[a-z]+`)\)/)?.[1]), states)) bad(`the page's proposal state list is not ${states.join(', ')}`);
const qLine = pSrc.match(/`state` is (`[a-z]+` \(the default\)(?:, `[a-z]+`)* or `[a-z]+`);/)?.[1];
if (!same(ticks(qLine), q.enum) || !qLine.startsWith(`\`${q.default}\` (the default)`)) bad(`the page's queue states read "${qLine}"; the document's are ${q.enum.join(', ')}, default ${q.default}`);
for (const r of Object.values(R)) if (!pSrc.includes(`\`${routeOf(r)}`)) bad(`the page does not name ${routeOf(r)}`);
for (const x of refusalsOf(R.accept).filter((s) => s.includes(' '))) if (!pSrc.includes(`\`${x}\``)) bad(`the page does not name the accept's ${x}`);
if (!/\*\*Withdraw\*\*: `DELETE [^`]+` by the proposer: `204`/.test(pSrc)) bad('the page does not say withdraw by the proposer answers 204');
for (const d of R.review.decisions) if (!pSrc.includes(`"${d}"`)) bad(`the page's review body does not name ${d}`);

// The figure's other words: each a phrase of the page's source, and in the built figure; the two
// in DOC are the document's, held to it above.
const PHRASES = [
  "a change to an element that waits for a keeper's word", 'any member whose key reads the element', 'the element does not change', 'undecided',
  'their own proposal', 'a proposed field moved since', 'nothing is written', 'already decided', 'ai seats propose, a person accepts',
  "a person's key is never held by the switch", 'an existing element', 'becomes a proposal instead of a write', 'a new element',
  'waits in the queue as a new_element row', 'the queue', 'the default', 'a proposal never enters the feed; an accept\'s write does',
  "waits for a keeper's word", 'can still be accepted or declined', 'the owner or a co-builder with the pin', 'the proposer',
  'writes the element as their own write', 'the feed gets one row', 'read-only on the api', 'a link edit',
  'created and carries x_review_proposed', 'accept clears the mark', 'decline deletes the element', 'kinds of row, told apart by kind',
];
for (const ph of PHRASES) {
  if (!src.includes(ph)) bad(`"${ph}" is not on the page's source`);
  if (!text.includes(ph)) bad(`the figure does not say "${ph}"`);
}
const pCap = strip(pf[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? '');
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
if (WORDS.indexOf(low(pCap).match(/^(\w+) states, the proposal's state;/)?.[1]) !== states.length) bad(`the caption does not count ${states.length} states: "${pCap}"`);
if (!pCap.includes(`every route is the same on all ${pSnap.types} element types`) || attr(pf[0].match(/^<figure\b[^>]*>/)[0], 'data-types') !== String(pSnap.types)) bad(`the caption or the figure's mark does not say all ${pSnap.types} categories`);
if (!pCap.includes(`as read on ${pSnap.read_at}.`) || head !== pSnap.read_at) bad(`the caption or the figure's mark is not the snapshot's (${pSnap.read_at}): "${pCap}"`);

// The twin carries the figure as text: every state, act and route.
if (/^<ProposalLife \/>$/m.test(pTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const tw = pTwin.slice(pTwin.indexOf("**A proposal's life:**"));
  if (tw.length < 2) bad('the twin has no text of the figure');
  for (const s of states) if (!tw.includes(`\`${s}\``)) bad(`the twin does not carry ${s}`);
  for (const a of ['propose', 'accept', 'decline', 'withdraw']) if (!tw.includes(`- \`${a}\``)) bad(`the twin does not carry ${a}`);
  for (const r of Object.values(R)) if (!tw.includes(`\`${routeOf(r)}\``)) bad(`the twin does not carry ${routeOf(r)}`);
  if (!tw.replace(/`/g, '').includes(marked)) bad('the twin does not say where a marked element is listed');
}
console.log(`proposals: ${states.length} states (${undecided.join(', ')} undecided), propose, accept, decline and withdraw with their routes, answers, PIN and refusals, the review's ${R.review.decisions.length} decisions, the switch's ${methodsWant.length} writes and the queue's ${q.enum.length} states and ${kinds.length} kinds, from contract/proposals.json (read ${pSnap.read_at}); held to the page's sentences, every word to the page's source or the document, the twin the same`);

// The snapshot against the live document (fetched above for the Retry-After check), with code of
// its own. Printed, never failed, as the credentials snapshot is; the sweep's check 2i fails on it.
if (doc) {
  const drift = [];
  const deref = (o) => { for (let i = 0; o?.$ref && i < 10; i++) o = o.$ref.replace(/^#\//, '').split('/').reduce((a, k) => a?.[k], doc); return o; };
  for (const [name, r] of Object.entries(R)) {
    const op = doc.paths?.[r.path.replace('{type}', 'character')]?.[r.method];
    if (!op) { drift.push(`${routeOf(r)} is not in the live document`); continue; }
    if ((op.description ?? null) !== r.description) drift.push(`${name}'s description reads otherwise live`);
    if (!same(set((op.security ?? []).map((alt) => Object.keys(alt).sort().join('+'))), set(r.security.map((alt) => alt.join('+'))))) drift.push(`${name}'s security differs live`);
    const live = Object.fromEntries(Object.entries(op.responses ?? {}).map(([s, x]) => [s, deref(x)?.description ?? null]));
    if (!same(Object.keys(live).sort(), Object.keys(r.responses).sort())) drift.push(`${name} answers ${Object.keys(live).join(', ')} live`);
    else for (const s of Object.keys(live)) if (live[s] !== r.responses[s]) drift.push(`${name}'s ${s} reads otherwise live`);
  }
  const P = doc.components?.schemas?.Proposal?.properties;
  if (!same(P?.state?.enum, states) || (P?.state?.description ?? null) !== pSnap.proposal.state.description) drift.push('the Proposal\'s state differs live');
  const e = deref(doc.paths?.['/api/v2/character/{id}/proposals']?.post?.requestBody?.content?.['application/json']?.schema)?.properties?.expires;
  if ((e?.description ?? null) !== pSnap.expires.description) drift.push('the propose body\'s expires reads otherwise live');
  const row = (doc.components?.schemas?.ProposalList?.properties?.data?.items?.oneOf ?? []).map(deref).find((x) => x?.properties?.kind?.enum?.includes('new_element'));
  if (!same(row?.properties?.state?.enum, pSnap.new_element.state.enum)) drift.push('the queue\'s new_element row has other states live');
  if ((doc.components?.schemas?.World?.properties?.agent_writes_proposed?.description ?? null) !== pSnap.switch.description) drift.push('the World\'s agent_writes_proposed reads otherwise live');
  const typed = new Set(Object.keys(doc.paths ?? {}).map((p) => p.match(/^\/api\/v2\/([a-z]+)\/\{id\}\/proposals$/)?.[1]).filter(Boolean));
  const p202 = set(Object.entries(doc.paths ?? {}).flatMap(([p, ops]) => Object.entries(ops).filter(([, op]) => op?.responses?.['202'] && (!op.security?.length || op.security.some((alt) => 'ApiKey' in alt))).map(([m]) => { const t = p.split('/')[3]; return `${m} ${typed.has(t) ? p.replace(`/api/v2/${t}/`, '/api/v2/{type}/') : p}`; })));
  if (!same(p202, set(pSnap.switch.proposed))) drift.push(`the operations with a world key answering 202 are ${p202.join(', ')} live`);
  if (typed.size !== pSnap.types) drift.push(`${typed.size} categories take proposals live`);
  for (const d of drift.slice(0, 5)) console.log(`  STALE  proposals snapshot (node scripts/gen_proposals.mjs --refresh): ${d}`);
  if (drift.length > 5) console.log(`  STALE  proposals: … and ${drift.length - 5} more differences from the live document`);
  console.log(`proposals: the snapshot held to the live API document, ${Object.keys(R).length} routes, the states, the expiry, the switch and ${pSnap.switch.proposed.length} operations answering 202`);
} else {
  console.log('CANNOT SEE: the live API document (see above); the proposals snapshot was not compared with it');
}
}

// ---- the roles ----
// Read here with code of its own (not roles.mjs): each reader's words, tag and dots from the built
// figure, against the roles table as the built page prints it, the Hidden page's `public` row, the
// public worlds page's keyless writes line and the API's own document. In a block of its own: its
// names stay its own.
{
const rPage = read('docs/development/api/members.html');
const rTwin = read('docs/development/api/members.md');
const hPage = read('docs/development/api/hidden.html');
const rf = rPage.match(/<figure\b[^>]*\bdata-ow-figure="roles"[^>]*>([\s\S]*?)<\/figure>/);
if (!rf) blind('the members page carries no roles figure (data-ow-figure="roles")');
const bad = (m) => fails.push(`roles: ${m}`);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// the built text and the source say one apostrophe two ways (the build curls it)
const norm = (s) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ').trim();
const low = (s) => norm(s).toLowerCase();
const API = join(DIST, '..', 'src', 'content', 'docs', 'docs', 'development', 'api');
const prose = (s) => low(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, ''));
const mSrc = prose(readFileSync(join(API, 'members.mdx'), 'utf8'));
const pubSrc = readFileSync(join(API, 'public.mdx'), 'utf8');

// The roles table as the built page prints it: the first table after the Roles heading.
const tAt = rPage.search(/<h2 id="roles"/);
const table = tAt < 0 ? null : rPage.slice(tAt).match(/<table>([\s\S]*?)<\/table>/)?.[1];
if (!table) blind('the members page has no table under its Roles heading');
const rows = [...table.split(/<tbody>/)[1].matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/g)].map((c) => norm(strip(c[1]))));
const roles = rows.map((r) => r[0]);
if (!rows.length || rows.some((r) => r.length !== 3)) bad(`the roles table reads ${rows.length} row(s), not rows of three cells`);

// The readers as drawn: a row each, its tag, and per half its count, its dots and its words.
const drawn = [...rf[1].matchAll(/<li\b[^>]*class="ow-rv-reader\b[^"]*"[^>]*data-role="([^"]+)"[^>]*>([\s\S]*?)(?=<li\b[^>]*class="ow-rv-reader\b[^"]*"|<\/ol>)/g)].map(([, role, body]) => {
  const half = (k) => {
    const h = body.match(new RegExp(`<div\\b[^>]*data-half="${k}"[^>]*data-count="(\\d+)"[^>]*>([\\s\\S]*?)(?=<div\\b[^>]*data-half=|$)`));
    if (!h) return null;
    const dots = [...h[2].matchAll(/<i\b([^>]*)>/g)].map((d) => ({ i: Number(attr(d[1], 'data-i')), cls: (attr(d[1], 'class') ?? '').split(/\s+/) }));
    return {
      count: Number(h[1]),
      printed: strip(h[2].match(/<span\b[^>]*class="ow-rv-n\b[^"]*"[^>]*>([\s\S]*?)<\/span>/)?.[1] ?? ''),
      dots,
      on: new Set(dots.filter((d) => d.cls.includes('on')).map((d) => d.i)),
      hid: new Set(dots.filter((d) => d.cls.includes('hid')).map((d) => d.i)),
      out: new Set(dots.filter((d) => d.cls.includes('out')).map((d) => d.i)),
      words: norm(strip(h[2].match(/<p\b[^>]*class="ow-rv-words\b[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '')),
      note: norm(strip(h[2].match(/<p\b[^>]*data-note="player"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '')),
    };
  };
  const who = body.match(/<p\b[^>]*class="ow-rv-who\b[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
  const name = norm(strip(who.match(/<b\b[^>]*>([\s\S]*?)<\/b>/)?.[1] ?? ''));
  return { role, name, tag: norm(strip(who.replace(/<b\b[^>]*>[\s\S]*?<\/b>/, ''))), sees: half('sees'), changes: half('changes') };
});
const P = Object.fromEntries(drawn.map((d) => [d.role, d]));
if (!same(drawn.map((d) => d.role), [...roles, 'public'])) bad(`the figure draws ${drawn.map((d) => d.role).join(', ')}; the table's roles are ${roles.join(', ')}, then the public`);
if (drawn.some((d) => !d.sees || !d.changes)) blind('a reader in the roles figure has no Sees or no Changes half');

// The role names against the API's own document: the role values /me answers with.
if (doc) {
  const meRole = doc.paths?.['/api/v2/me']?.get?.responses?.['200']?.content?.['application/json']?.schema?.properties?.role?.enum;
  if (!meRole) bad('the API document\'s GET /api/v2/me no longer lists its role values');
  else if (!same([...roles].sort(), [...meRole].sort())) bad(`the table's roles are ${roles.join(', ')}; the API document's /me answers ${meRole.join(', ')}`);
  for (const d of drawn) if (d.role !== 'public' && d.tag !== d.role) bad(`the ${d.role} row's tag reads "${d.tag}"`);
} else {
  console.log('CANNOT SEE: the live API document (see above); the roles table\'s role names were not compared with it');
}

// The words: each role's two halves are the table's two cells, word for word.
for (const [role, sees, changes] of rows) {
  const d = P[role];
  if (!d) continue;
  if (d.sees.words !== sees) bad(`${role} sees "${d.sees.words}" in the figure; the table says "${sees}"`);
  if (d.changes.words !== changes) bad(`${role} changes "${d.changes.words}" in the figure; the table says "${changes}"`);
}
// The public: the Hidden page's `public` row up to its colon, and the public page's keyless writes.
const hRow = hPage.match(/<tr>\s*<td\b[^>]*><code\b[^>]*>public<\/code><\/td>\s*<td\b[^>]*>([\s\S]*?)<\/td>/)?.[1];
const hSay = hRow ? norm(strip(hRow)).split(':')[0] : null;
if (!hSay) bad('the Hidden page has no `public` row in its view-as table');
else if (P.public && P.public.sees.words !== `An open world, read with no key: ${hSay[0].toLowerCase()}${hSay.slice(1)}`) bad(`the public sees "${P.public.sees.words}"; the Hidden page's public row says "${hSay}"`);
const keylessWrites = pubSrc.split('\n').find((l) => /every write answer[^\n]*keyless request/.test(l)) ?? '';
if (!/`401`/.test(keylessWrites)) bad('the public worlds page no longer says every write answers a keyless request 401');
if (P.public && !(P.public.changes.words.startsWith('Nothing: ') && /every write answers a keyless request 401$/.test(P.public.changes.words))) bad(`the public changes "${P.public?.changes.words}"`);
if (P.public && P.public.tag !== 'no key') bad(`the public row's tag reads "${P.public.tag}"`);

// The player line: on the guest row only, and every phrase of it on the page's own source.
for (const d of drawn) if (d.role !== 'guest' && d.changes.note) bad(`the ${d.role} row carries the player line`);
const player = P.guest?.changes.note ?? '';
if (!player) bad('the guest row has no player line');
for (const ph of ['a player reads exactly what a guest playing that character reads', 'writes nothing', 'read key']) {
  if (!mSrc.includes(ph)) bad(`"${ph}" is not on the members page's source`);
  if (!low(player).includes(ph)) bad(`the player line does not say "${ph}"`);
}
if (/\bonly the elements it created\b/i.test(player)) bad('the player line gives a player a guest\'s Changes words');

// The dots: 36 in every half, each count its own dots and its printed number.
const n = Number(attr(rf[0].match(/^<figure\b[^>]*>/)[0], 'data-n'));
const all = [...Array(n).keys()];
for (const d of drawn) for (const k of ['sees', 'changes']) {
  const h = d[k];
  if (!same(h.dots.map((x) => x.i), all)) bad(`${d.role} ${k} draws ${h.dots.length} dots, not 0 to ${n - 1} in order`);
  if (h.on.size !== h.count) bad(`${d.role} ${k} says ${h.count} and draws ${h.on.size}`);
  if (h.printed !== `${h.on.size} of ${n}`) bad(`${d.role} ${k} prints "${h.printed}" over ${h.on.size} of ${n} dots`);
  if (k === 'changes') for (const i of h.on) if (!d.sees.on.has(i)) bad(`${d.role} changes element ${i}, which it does not see`);
  if (d.role !== 'public' && h.out.size) bad(`${d.role} ${k} marks dots the public read leaves out`);
}
// The shape, each reader by the table's rule: the owner's hidden dots are the world's, the
// contributor's changes are what it made.
const H = P.owner?.sees.hid ?? new Set();
const made = P.contributor?.changes.on ?? new Set();
const eq = (a, b) => same([...a].sort((x, y) => x - y), [...b].sort((x, y) => x - y));
for (const d of drawn) for (const k of ['sees', 'changes']) if (!eq(d[k].hid, H)) bad(`${d.role} ${k} marks other dots hidden than the owner's`);
if (!H.size || !made.size) bad('the world has no hidden element or the contributor made none: the figure shows no shape');
for (const r of ['owner', 'co_builder']) if (P[r] && (P[r].sees.on.size !== n || P[r].changes.on.size !== n)) bad(`${r} does not see and change all ${n}`);
if (P.contributor && !eq(P.contributor.sees.on, all.filter((i) => !H.has(i) || made.has(i)))) bad('the contributor does not see exactly everything but the hidden elements it did not create');
if (P.guest) {
  for (const i of P.guest.sees.on) if (H.has(i) && !made.has(i)) bad(`the guest sees element ${i}, hidden and not its own`);
  for (const i of made) if (!P.guest.sees.on.has(i)) bad(`the guest does not see element ${i}, which it made`);
  if (!eq(P.guest.changes.on, made)) bad('the guest changes other elements than the ones it made');
  if (P.guest.sees.on.size >= P.contributor?.sees.on.size) bad('the guest sees as much as the contributor');
}
if (P.public) {
  const O = P.public.sees.out;
  if (!O.size) bad('the public panel marks nothing still proposed or a room element');
  if (!eq(P.public.sees.on, all.filter((i) => !H.has(i) && !O.has(i)))) bad('the public does not see exactly what is not hidden, not a room element and not still proposed');
  if (P.public.changes.on.size) bad('the public changes something');
}

// The caption and the text version under the figure.
const rCap = norm(strip(rf[1].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/)?.[1] ?? ''));
if (!rCap.includes('the roles table is the rule') || !/\bdots are a shape\b/.test(rCap)) bad(`the caption does not say the dots are a shape and the table the rule: "${rCap}"`);
const rText = rPage.slice(rPage.indexOf(rf[0]) + rf[0].length).match(/^\s*<details\b[^>]*class="[^"]*ow-rv-text[^"]*"[^>]*>([\s\S]*?)<\/details>/)?.[1];
if (!rText) bad('no text version (<details>) right under the figure');
else for (const d of drawn) {
  const li = norm(strip(rText.match(new RegExp(`<li\\b[^>]*data-role="${d.role}"[^>]*>([\\s\\S]*?)</li>`))?.[1] ?? ''));
  for (const k of ['sees', 'changes']) if (!li.includes(`(${d[k].on.size} of ${n}): ${d[k].words}.`)) bad(`the text version's ${d.role} line does not carry its ${k}: "${li}"`);
}

// The twin carries the figure as text: every reader, its words and its counts.
if (/^<RolesView \/>$/m.test(rTwin)) bad('the Markdown twin carries the bare tag, not the text');
else {
  const tw = rTwin.slice(rTwin.indexOf('**One world, read five ways.**'));
  if (tw.length < 2) bad('the twin has no text of the figure');
  const plain = (s) => norm(s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[`*]/g, ''));
  // a reader's line each, in the figure's order
  const twLines = tw.split('\n\n')[1]?.split('\n').filter((l) => l.startsWith('- **')).map(plain) ?? [];
  if (twLines.length !== drawn.length) bad(`the twin has ${twLines.length} reader line(s); the figure ${drawn.length}`);
  drawn.forEach((d, at) => {
    const line = twLines[at] ?? '';
    if (!line.startsWith(`- ${d.name} (${d.tag}).`)) bad(`the twin's line ${at + 1} is not ${d.role}'s: "${line}"`);
    for (const k of ['sees', 'changes']) if (!line.includes(`(${d[k].on.size} of ${n}): ${d[k].words}.`)) bad(`the twin's ${d.role} line does not carry its ${k}: "${line}"`);
  });
}
console.log(`roles: ${drawn.length} readers (${drawn.map((d) => d.role).join(', ')}), each half's words the roles table's cells (the public's the Hidden page's public row and the public page's keyless writes), the role names ${doc ? 'the API document\'s' : 'not compared with the API document'}, ${drawn.length * 2} counts each its own ${n} dots, the shape each reader's rule; the text version and the twin the same`);
}

if (fails.length) {
  for (const f of fails) console.log(`  FAIL  ${f}`);
  console.log(`\nFAIL — ${fails.length} figure claim(s) differ from their source.`);
  process.exit(1);
}
console.log('\nPASS — the link map draws exactly the element pages\' link rows, the four nouns\' address parses as it reads, the error families draw exactly the errors table\'s codes and marks, the category fields draw each element page\'s field and link counts under the SDK\'s families, the page palettes paint keel\'s colours with the ratios they print, the world folder draws the example\'s folders and files, each named by the page\'s rule, the credentials figure draws every operation under the credentials the API document lists for it, the sign-in steps draw the API document\'s route, parameters and fields as the page\'s own tables give them, the time ladder draws the demo world\'s line and the standard\'s steps under the names each source gives them, the public view draws what the public reader removes, the keyless reads and the /w/ routes as the page\'s own words give them, the write body draws what the API\'s write schemas store, ignore and refuse, as the page\'s own sentences say, the draught draws the sections the API serves by default and only when named, what the budget never cuts and the policy\'s parameters, as the page\'s own tables give them, the proposals figure draws the states, the acts with their routes, answers and refusals, the switch and the queue as the API\'s document gives them, in the page\'s own words, and the roles figure draws each reader in the roles table\'s own words, over dots that count what they say.');
