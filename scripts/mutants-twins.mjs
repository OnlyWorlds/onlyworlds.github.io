#!/usr/bin/env node
// mutants-twins.mjs: verify-twins watched failing, on a copy of the built site. The untouched copy must pass;
// then each fault is planted in a fresh copy of dist/, the check is run on it (--dist), and it must end with
// the exit and the line named here. A plant that changes nothing stops the run.
//
// Usage: node scripts/mutants-twins.mjs [--dist dist]   (after npm run build)
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const i = argv.indexOf('--dist');
const DIST = i >= 0 ? argv[i + 1] : join(HERE, '..', 'dist');

// The pages the plants touch, each read in the build first: a page with its twin, the API reference
// (two copies point at it by their canonical link), and the not-found page.
const PAGE = 'docs/development/api/proposals.html';
const TWIN = 'docs/development/api/proposals.md';
const REF_TWIN = 'docs/development/api-reference.md';
const COPY = 'api/index.html';
for (const f of [PAGE, TWIN, REF_TWIN, COPY, '404.html']) {
  if (!existsSync(join(DIST, f))) { console.log(`mutants-twins: BLIND: ${f} is not in ${DIST} (run npm run build first)`); process.exit(2); }
}

const PLANTS = [
  { name: 'the build as it is (control)', exit: 0, says: 'verify-twins: PASS', plant: () => null },
  { name: "a page's twin gone", exit: 1, says: `MISSING ${PAGE}: no Markdown twin`, plant: (d) => rmSync(join(d, TWIN)) },
  { name: "a page's twin emptied", exit: 1, says: `EMPTY   ${PAGE}`, plant: (d) => writeFileSync(join(d, TWIN), '  \n') },
  { name: "a page's <head> no longer names its twin", exit: 1, says: `UNNAMED ${PAGE}`,
    plant: (d) => { const f = join(d, PAGE); writeFileSync(f, readFileSync(f, 'utf8').replace(`<link rel="alternate" type="text/markdown" href="/${TWIN}">`, '')); } },
  { name: "the twin two copies are held by gone", exit: 1, says: `MISSING ${COPY}: a copy of /docs/development/api-reference`, plant: (d) => rmSync(join(d, REF_TWIN)) },
  { name: 'a copy whose canonical link is lost', exit: 1, says: `MISSING ${COPY}: no Markdown twin`,
    plant: (d) => { const f = join(d, COPY); writeFileSync(f, readFileSync(f, 'utf8').replace(/<link rel="canonical"[^>]*>/, '')); } },
  { name: 'the named page given a twin', exit: 1, says: 'STALE   404.html: named as having no twin', plant: (d) => writeFileSync(join(d, '404.md'), '# Not found\n') },
  { name: 'the named page not built', exit: 1, says: 'STALE   404.html: named as having no twin, but no such page', plant: (d) => rmSync(join(d, '404.html')) },
  { name: 'no build at all', exit: 2, says: 'BLIND: no ', plant: (d) => rmSync(d, { recursive: true }) },
];

const root = mkdtempSync(join(tmpdir(), 'ow-twins-'));
let bad = 0;
try {
  for (const [k, p] of PLANTS.entries()) {
    const d = join(root, String(k));
    cpSync(DIST, d, { recursive: true });
    const before = existsSync(d) ? JSON.stringify([existsSync(join(d, TWIN)) && readFileSync(join(d, TWIN), 'utf8').length, existsSync(join(d, PAGE)) && readFileSync(join(d, PAGE), 'utf8').length, existsSync(join(d, REF_TWIN)), existsSync(join(d, COPY)) && readFileSync(join(d, COPY), 'utf8').length, existsSync(join(d, '404.md')), existsSync(join(d, '404.html'))]) : '';
    p.plant(d);
    const after = existsSync(d) ? JSON.stringify([existsSync(join(d, TWIN)) && readFileSync(join(d, TWIN), 'utf8').length, existsSync(join(d, PAGE)) && readFileSync(join(d, PAGE), 'utf8').length, existsSync(join(d, REF_TWIN)), existsSync(join(d, COPY)) && readFileSync(join(d, COPY), 'utf8').length, existsSync(join(d, '404.md')), existsSync(join(d, '404.html'))]) : 'gone';
    if (k > 0 && before === after) { console.log(`mutants-twins: the plant "${p.name}" changed nothing: stopped`); process.exit(2); }
    const r = spawnSync(process.execPath, [join(HERE, 'verify-twins.mjs'), '--dist', d], { encoding: 'utf8' });
    const ok = r.status === p.exit && r.stdout.includes(p.says);
    if (!ok) bad++;
    console.log(`${ok ? 'ok ' : 'BAD'}  ${p.name}: exit ${r.status} (want ${p.exit}) · ${r.stdout.trim().split('\n').pop().slice(0, 120)}`);
    rmSync(d, { recursive: true, force: true });
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
console.log(bad ? `mutants-twins: FAIL: ${bad} of ${PLANTS.length} cases did not end as named` : `mutants-twins: PASS: ${PLANTS.length} of ${PLANTS.length} cases as named`);
process.exit(bad ? 1 : 0);
