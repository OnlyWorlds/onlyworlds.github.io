#!/usr/bin/env node
// verify-conflict-markers.mjs: no tracked text file holds a git conflict marker at the start of a line.
// Markdown takes one as text, so on 2026-12-21 a changelog with `<<<<<<<` in it built and passed every
// other check. The lines looked for: seven of <, > or | and then a space or the line's end. Seven = alone
// is not looked for: it is a heading's underline in Markdown, and git never writes it without the others.
// Read from the working tree, so a conflict not yet committed is seen too.
//
// Exit 0 clean, 1 a marker, 2 when git cannot read the files: not a pass.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const text = git('grep', '-I', '-l', '-e', ''); // every tracked text file with a line in it: what the search below reads
const count = text.status === 0 ? text.stdout.split('\n').filter(Boolean).length : 0;
if (!count) { console.log('CANNOT SEE: git listed no tracked text file here'); process.exit(2); }

const hits = git('grep', '-I', '-n', '-E', '-e', '^(<{7}|>{7}|[|]{7})([[:space:]]|$)');
if (hits.status !== 0 && hits.status !== 1) { console.log(`CANNOT SEE: git grep answered ${hits.status}: ${hits.stderr.trim()}`); process.exit(2); }
const lines = hits.stdout.split('\n').filter(Boolean);
for (const l of lines.slice(0, 20)) console.log(`  FOUND  ${l.slice(0, 160)}`);
if (lines.length) { console.log(`FAIL: ${lines.length} conflict marker line(s): finish the merge, then build again`); process.exit(1); }
console.log(`PASS: no conflict marker in ${count} tracked text file(s)`);
