#!/usr/bin/env node
// verify-bar-kit.mjs: the header's files (src/assets/bar/) are the main site's bar kit, unchanged. The kit is
// copied in byte for byte and never edited here, so a copy that drifted is a header that no longer matches
// onlyworlds.com's top bar.
//
//   node scripts/verify-bar-kit.mjs              each file kit.json lists has the bytes and sha256 kit.json says
//   node scripts/verify-bar-kit.mjs --kit <dir>  every vendored file (kit.json too) is byte-equal to <dir>'s copy
//
// Exit 0 pass, 1 a file differs, 2 a file could not be read (never a pass). In `npm run verify` (the default form).
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BAR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'bar');
const args = process.argv.slice(2);
const at = args.indexOf('--kit');
const kitDir = at >= 0 ? args[at + 1] : null;
if (at >= 0 && !kitDir) { console.log('CANNOT SEE: --kit needs a directory'); process.exit(2); }

const unreadable = [];
const differ = [];
const read = (p) => { try { return readFileSync(p); } catch (e) { unreadable.push(`${p} (${e.code ?? e.message})`); return null; } };
const sha = (b) => createHash('sha256').update(b).digest('hex');
let checked = 0;

if (kitDir) {
  let names = [];
  try { names = readdirSync(BAR).sort(); } catch (e) { unreadable.push(`${BAR} (${e.code ?? e.message})`); }
  for (const name of names) {
    const ours = read(join(BAR, name));
    const theirs = read(join(kitDir, name));
    if (!ours || !theirs) continue;
    checked++;
    if (!ours.equals(theirs)) differ.push(`${name}: ${ours.length} bytes sha256 ${sha(ours).slice(0, 12)} here, ${theirs.length} bytes sha256 ${sha(theirs).slice(0, 12)} in ${kitDir}`);
  }
} else {
  const raw = read(join(BAR, 'kit.json'));
  let files = {};
  if (raw) {
    try { files = JSON.parse(raw.toString('utf8')).files ?? {}; } catch (e) { unreadable.push(`kit.json does not parse (${e.message})`); }
    if (!unreadable.length && !Object.keys(files).length) unreadable.push('kit.json lists no files');
  }
  for (const [name, want] of Object.entries(files)) {
    const b = read(join(BAR, name));
    if (!b) continue;
    checked++;
    const got = { bytes: b.length, sha256: sha(b) };
    if (got.bytes !== want.bytes || got.sha256 !== want.sha256) {
      differ.push(`${name}: ${got.bytes} bytes sha256 ${got.sha256.slice(0, 12)}, kit.json says ${want.bytes} bytes sha256 ${String(want.sha256).slice(0, 12)}`);
    }
  }
}

const against = kitDir ? `byte-equal to ${kitDir}` : 'equal to kit.json (bytes, sha256)';
for (const d of differ) console.log(`  differs: ${d}`);
for (const u of unreadable) console.log(`  unreadable: ${u}`);
if (unreadable.length) { console.log(`FAIL: bar kit: ${unreadable.length} unreadable, ${differ.length} of ${checked} differ (${against})`); process.exit(2); }
if (differ.length) { console.log(`FAIL: bar kit: ${differ.length} of ${checked} file(s) differ (${against})`); process.exit(1); }
console.log(`PASS: bar kit: ${checked} of ${checked} file(s) ${against}`);
