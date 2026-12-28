#!/usr/bin/env node
/**
 * report.mjs: run a check that only reports, and say which of two things happened: something moved, or
 * the check could not look.
 *
 * Usage: node scripts/report.mjs "::warning::<what moved, and what to run>" node scripts/verify-x.mjs --live
 *
 * The workflows' report-only steps call it. The checks exit 0 (as written), 1 (something moved) or 2 (the
 * source could not be read). A 2 is often a server that answered 503 for a second, so the check runs once
 * more after 15 seconds (REPORT_WAIT, in seconds). Still 2: a warning that says nobody has seen a change.
 * Any other end than 0, 1 or 2 is a check that broke, and says so.
 *
 * Exit: always 0 for a check that was run, so a step never stops a deploy; 64 when called wrongly.
 */
import { spawnSync } from 'node:child_process';

const [warning, command, ...rest] = process.argv.slice(2);
if (!warning?.startsWith('::warning::') || !command) { console.error('usage: node scripts/report.mjs "::warning::<text>" <command> [args]'); process.exit(64); }
const wait = Number(process.env.REPORT_WAIT ?? 15);
const run = () => { const r = spawnSync(command === 'node' ? process.execPath : command, rest, { stdio: 'inherit' }); return r.error ? r.error.message : r.status ?? r.signal; };
let end = run();
if (end === 2) {
  console.log(`report: the check could not look; once more in ${wait} seconds`);
  await new Promise((ok) => setTimeout(ok, wait * 1000));
  end = run();
}
const name = rest.join(' ') || command;
if (end === 1) console.log(warning);
else if (end === 2) console.log(`::warning::could not look, twice, ${wait} seconds apart: ${name}. Nothing is known to have moved; the lines above say what did not answer`);
else if (end !== 0) console.log(`::warning::the check itself broke (${end}): ${name}. Nothing is known to have moved`);
