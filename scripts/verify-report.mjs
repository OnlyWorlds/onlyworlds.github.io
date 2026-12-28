#!/usr/bin/env node
/**
 * verify-report.mjs: a report-only step never calls a server that did not answer a change.
 *
 * Usage: node scripts/verify-report.mjs     (offline, a few seconds; in `npm run verify`)
 *
 * 1. Every step in .github/workflows that runs a node check and only warns goes through report.mjs.
 * 2. Each of those checks, run as the workflow runs it, ends with 2 when every request is answered with
 *    503, and when no request gets through. (A 1 would say that something moved.)
 * 3. report.mjs itself, on commands that end with 0, 1, 2, 2 then 0, and 3: the right words, exit 0.
 *
 * Not checked: a source that answers 200 with half a page; the Python checks, whose warnings name both
 * causes; indexnow.mjs, which tells and does not compare.
 *
 * Exit: 0 PASS, 1 FAIL, 2 BLIND (no such step found: never a pass).
 */
import { readdirSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIR = join(ROOT, '.github', 'workflows');
const fails = [], checks = new Set();
for (const f of readdirSync(DIR).filter((f) => /\.ya?ml$/.test(f))) readFileSync(join(DIR, f), 'utf8').split(/\r?\n/).forEach((line, i) => {
  const through = /node scripts\/report\.mjs "::warning::[^"]+" node (scripts\/\S+\.mjs(?: --\S+)*)\s*$/.exec(line);
  if (through) checks.add(through[1]);
  else if (/scripts\/report\.mjs/.test(line)) fails.push(`${f}:${i + 1}: a call of report.mjs this does not read: ${line.trim().slice(0, 90)}`);
  else if (/node scripts\/(?!indexnow)\S+.*\|\|.*::warning::/.test(line)) fails.push(`${f}:${i + 1}: warns without report.mjs: ${line.trim().slice(0, 90)}`);
});
if (!checks.size) { console.log('verify-report: BLIND: no step calls report.mjs. Not a pass.'); process.exit(2); }

const run = (args, env = {}) => new Promise((ok) => {
  let out = ''; const p = spawn(process.execPath, args, { cwd: ROOT, env: { ...process.env, ...env } });
  const t = setTimeout(() => p.kill(), 60000);
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { out += d; });
  p.on('close', (code) => { clearTimeout(t); ok({ code, out }); });
});
const tmp = mkdtempSync(join(tmpdir(), 'ow-report-'));
try {
  const shim = `globalThis.fetch = async () => { if (process.env.NO_ANSWER === 'dead') throw new TypeError('fetch failed'); return new Response('Service Unavailable', { status: 503 }); };`;
  const load = ['--import', `data:text/javascript,${encodeURIComponent(shim)}`];
  await Promise.all([...checks].flatMap((c) => ['503', 'dead'].map(async (how) => {
    const { code, out } = await run([...load, ...c.split(' ')], { NO_ANSWER: how, ASK_WAIT: '0' });
    if (code !== 2) fails.push(`${c} ends with ${code}, not 2, when ${how === '503' ? 'every answer is a 503' : 'nothing answers'}: ${out.trim().split('\n').pop().slice(0, 140)}`);
  })));

  const once = join(tmp, 'once'), W = '::warning::it moved: run it';
  const cases = [
    ['0', 'process.exit(0)', (o) => !o.includes('::warning::')],
    ['1', 'process.exit(1)', (o) => o.includes(W) && !o.includes('could not look')],
    ['2', 'process.exit(2)', (o) => o.includes('::warning::could not look, twice') && !o.includes(W)],
    ['2, then 0', `const fs=require('fs');if(fs.existsSync(${JSON.stringify(once)}))process.exit(0);fs.writeFileSync(${JSON.stringify(once)},'');process.exit(2)`, (o) => o.includes('once more') && !o.includes('::warning::')],
    ['3', 'process.exit(3)', (o) => o.includes('::warning::the check itself broke (3)') && !o.includes(W)],
  ];
  await Promise.all(cases.map(async ([name, code, good]) => {
    const r = await run(['scripts/report.mjs', W, 'node', '-e', code], { REPORT_WAIT: '0' });
    if (r.code !== 0 || !good(r.out)) fails.push(`report.mjs on a check that ends with ${name}: exit ${r.code}, said ${JSON.stringify(r.out.trim().slice(0, 160))}`);
  }));
} finally { rmSync(tmp, { recursive: true, force: true }); }

for (const f of fails) console.log(`  ${f}`);
console.log(fails.length ? `FAIL: ${fails.length}` : `PASS: ${checks.size} report-only checks say "could not look" when nothing answers, and report.mjs keeps the two apart`);
process.exit(fails.length ? 1 : 0);
