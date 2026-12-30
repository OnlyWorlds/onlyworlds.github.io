#!/usr/bin/env node
/**
 * sweep.mjs: what has moved under the docs since the last sweep, and what in them is already stale?
 *
 * Run:  node scripts/sweep.mjs [--no-links] [--no-deck] [--since YYYY-MM-DD] [--old-host-sample N]
 *
 * The docs state facts owned elsewhere (the API, the SDKs, the schema, the tools). The gates catch
 * what they can name: URLs (verify-urls), error codes (gen_errors), the element tables (the build), the MCP page's tables (verify-mcp), the CORS page's origins and headers (verify-cors), the toolkit's skills (verify-toolkit), the API pages' JSON examples and field tables (verify-shapes), the pages' limit numbers (verify-limits), the stability page's policy paragraph and announced changes (verify-stability), the API document's description of each element type (verify-groups), the LLM guide's codes, SDK names, types, key kinds, routes and list parameters (verify-guide), schema-dist's fixture counts on the pages (verify-sd-counts), the TypeScript names the pages give against the pinned SDK (verify-identifiers).
 * This reads the rest. It prints two lists:
 *
 *   CHECKS   things that can be measured, each PASS or STALE: the SDK pin the reference is generated
 *            from against npm; the error-code snapshot against keel's live list; the palettes
 *            snapshot against keel's palette table (on a machine with keel); the credentials
 *            snapshot against the API document's security; the sign-in snapshot against the API
 *            document and keel's code (on a machine with keel); the time snapshot against
 *            schema-dist's newest tag, the API document and the demo world; the public view
 *            snapshot against keel's public reader (on a machine with keel); the write body
 *            snapshot against the API document's write schemas; the draught snapshot against
 *            the API document's context route; the proposals snapshot against the API
 *            document's proposal routes, queue and schemas; the MCP snapshot against the
 *            live MCP server's tools and resources; the CORS snapshot against keel's settings
 *            (on a machine with keel) and a live preflight; the toolkit snapshot against its
 *            newest release's skills and agents; the shapes snapshot against the API document's
 *            schemas and routes the examples and tables name; the limits snapshot against the API document's
 *            x-ow-limits; the schema-dist counts snapshot against its newest serial; the routes in the
 *            API reference against keel's OpenAPI; every external link; the old address's redirect of every
 *            contract path to the same path on docs.onlyworlds.com; words the docs must not use;
 *            every release since the last sweep (the packages, the Unity SDK, the plugin, the toolkit,
 *            schema-dist's serials) against the changelog.
 *   MOVED    what changed in the sources since the last sweep (SWEEP.md's "Last swept"): commit
 *            subjects from keel, schema-dist, the SDK, the Python package, Atlas, the Unity SDK and
 *            the Obsidian plugin. These are for reading against the pages that state them; no script
 *            can judge a sentence.
 *
 * The procedure (what to read, what to stamp) is SWEEP.md. Exit 1 when a CHECK is STALE. A run
 * reports its verdict to the command in sweep.local.json, if one is set (--no-deck skips it).
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { namesSerial } from './serial-names.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OW = resolve(ROOT, '..');
// Per-machine settings, gitignored: checkouts that are not siblings of this folder, and a command each
// run reports its verdict to. sweep.local.json: {"repos": {"Atlas": "<dir>", "Unity SDK": "<dir>"},
// "report": ["<program>", "<arg>", ...]}; the run appends --exit <code> --line <verdict> to "report".
const LOCAL = (() => { try { return JSON.parse(readFileSync(join(ROOT, 'sweep.local.json'), 'utf8')); } catch { return {}; } })();
const argv = process.argv.slice(2);
const flag = (f) => argv.includes(f);
const arg = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const OPENAPI = 'https://www.onlyworlds.com/api/v2/openapi.json';

const stale = [];
let deckLine = 'crashed before a verdict';
process.on('exit', (code) => {
  if (flag('--no-deck') || deckLine === null || !Array.isArray(LOCAL.report) || !LOCAL.report.length) return;
  try {
    const [cmd, ...rest] = LOCAL.report;
    execFileSync(cmd, [...rest, '--exit', String(code), '--line', deckLine], { stdio: 'ignore', timeout: 10000 });
  } catch { /* the report mirrors the verdict; never a reason to fail */ }
});
const pass = (m) => console.log(`  PASS   ${m}`);
const bad = (m) => { stale.push(m); console.log(`  STALE  ${m}`); };
const note = (m) => console.log(`  note   ${m}`);
// A check that could not see is BLIND: never a pass, so a sweep with one ends INCOMPLETE (exit 2).
const unseen = [];
const blind = (m) => { unseen.push(m); console.log(`  BLIND  ${m}`); };

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const pages = walk(join(ROOT, 'src', 'content')).filter((f) => /\.mdx?$/.test(f));
// The LLM guide is no page (it is served as it stands from public/), but an agent reads it first: checks 4 and 5 read it too.
const GUIDE = join(ROOT, 'public', 'assets', 'ow_llm_guide.txt');
const read = [...pages, GUIDE];
// The docs' address, and the one before it, which GitHub redirects to it once the address is set in the Pages settings.
const DOCS_HOST = 'docs.onlyworlds.com';
const OLD_DOCS_HOST = 'onlyworlds.github.io';
const OWN_DOCS = /^https:\/\/(docs\.onlyworlds\.com|onlyworlds\.github\.io)\//;
const rel = (f) => (f === GUIDE ? 'public/assets/ow_llm_guide.txt' : relative(join(ROOT, 'src', 'content', 'docs'), f).replace(/\\/g, '/'));
const sh = (cmd, args, cwd) => {
  try { return execFileSync(cmd, args, { cwd, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'], shell: cmd === 'npm' }).trim(); }
  catch { return null; }
};

// ---- last swept ---------------------------------------------------------------------------------
const sweepMd = existsSync(join(ROOT, 'SWEEP.md')) ? readFileSync(join(ROOT, 'SWEEP.md'), 'utf8') : '';
const stamp = (sweepMd.match(/\*\*Last swept\*\*:\s*(\d{4}-\d{2}-\d{2})/) ?? [])[1];
const SINCE = arg('--since', stamp ?? '2026-10-01');
console.log(`docs sweep, ${pages.length} pages; last swept ${stamp ?? 'never (using ' + SINCE + ')'}; reading changes since ${SINCE}`);
console.log('');
console.log('CHECKS');

// ---- 1: the SDK the reference is generated from ----------------------------------------------------
{
  const pinned = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).devDependencies?.['@onlyworlds/sdk'];
  const latest = sh('npm', ['view', '@onlyworlds/sdk', 'version'], ROOT);
  if (!latest) blind('could not ask npm for the SDK version: the pin was not checked');
  else if (pinned !== latest) bad(`the TypeScript reference is generated from @onlyworlds/sdk ${pinned}; npm's latest is ${latest} (bump the dev dependency, rebuild)`);
  else pass(`the TypeScript reference is generated from the latest SDK (${latest})`);
}

// ---- 2: keel's error list against the vendored snapshot (exit 2 from the reader is BLIND: the document
// unreadable, a 429 included, never a difference) -------------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_errors.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the error-code snapshot matches keel\'s live list');
  else if (code === 1) bad('the error-code snapshot differs from keel\'s live list (node scripts/gen_errors.mjs --refresh)');
  else blind('could not read keel\'s live error list (node scripts/gen_errors.mjs --live says why): the error-code snapshot was not checked');
}

// ---- 2b: keel's palette table against the vendored snapshot (keel is private: read from its local
// checkout's origin/main, so only a machine with keel can run this; exit 2 from the reader is BLIND) -------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_palettes.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the palettes snapshot matches keel\'s palette table on origin/main');
  else if (code === 1) bad('the palettes snapshot differs from keel\'s palette table (node scripts/gen_palettes.mjs --refresh)');
  else blind('could not read keel\'s palette table (node scripts/gen_palettes.mjs says why): the palettes were not checked');
}

// ---- 2c: the API document's security against the credentials figure's snapshot (exit 2 from the
// reader is BLIND: the document unreadable, never a pass) ---------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_callers.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the credentials snapshot matches the live API document');
  else if (code === 1) bad('the credentials snapshot differs from the live API document (node scripts/gen_callers.mjs says which routes; --refresh)');
  else blind('could not read the live API document (node scripts/gen_callers.mjs says why): the credentials snapshot was not checked');
}

// ---- 2d: the sign-in figure's snapshot against the API document, and the document's words against
// keel's code on origin/main (exit 2 from the reader is BLIND: either unreadable, never a pass) -------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_signin.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the sign-in snapshot matches the live API document, and keel\'s code says the same');
  else if (code === 1) bad('the sign-in snapshot differs from the live API document, or the document from keel\'s code (node scripts/gen_signin.mjs says which)');
  else blind('could not read the live API document or keel\'s code (node scripts/gen_signin.mjs says why): the sign-in snapshot was not checked');
}

// ---- 2e: the time figure's snapshot against schema-dist's newest tag, the API document and the demo
// world (exit 2 from the reader is BLIND: a source unreadable, never a pass) ------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_time.mjs'], { cwd: ROOT, timeout: 90000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the time snapshot matches schema-dist\'s newest tag, the API document and Moppetopia');
  else if (code === 1) bad('the time snapshot differs from schema-dist\'s newest tag, the API document or Moppetopia (node scripts/gen_time.mjs says which)');
  else blind('could not read schema-dist, the API document or Moppetopia (node scripts/gen_time.mjs says why): the time snapshot was not checked');
}

// ---- 2f: the public view figure's snapshot against keel's public reader on origin/main (exit 2 from
// the reader is BLIND: keel unreadable, never a pass) ---------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_public.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the public view snapshot matches keel\'s public reader on origin/main');
  else if (code === 1) bad('the public view snapshot differs from keel\'s public reader (node scripts/gen_public.mjs says which; --refresh)');
  else blind('could not read keel\'s code (node scripts/gen_public.mjs says why): the public view snapshot was not checked');
}

// ---- 2g: the write body figure's snapshot against the API document's write schemas (exit 2 from the
// reader is BLIND: the document unreadable, never a pass) ---------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_write.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the write body snapshot matches the live API document');
  else if (code === 1) bad('the write body snapshot differs from the live API document (node scripts/gen_write.mjs says which fields; --refresh)');
  else blind('could not read the live API document (node scripts/gen_write.mjs says why): the write body snapshot was not checked');
}

// ---- 2h: the draught figure's snapshot against the API document's context route (exit 2 from the
// reader is BLIND: the document unreadable, never a pass) ---------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_draught.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the draught snapshot matches the live API document');
  else if (code === 1) bad('the draught snapshot differs from the live API document (node scripts/gen_draught.mjs says which parameters or keys; --refresh)');
  else blind('could not read the live API document (node scripts/gen_draught.mjs says why): the draught snapshot was not checked');
}

// ---- 2i: the proposals figure's snapshot against the API document's proposal routes, queue and schemas
// (exit 2 from the reader is BLIND: the document unreadable, never a pass) --------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/gen_proposals.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the proposals snapshot matches the live API document');
  else if (code === 1) bad('the proposals snapshot differs from the live API document (node scripts/gen_proposals.mjs says which routes or schemas; --refresh)');
  else blind('could not read the live API document (node scripts/gen_proposals.mjs says why): the proposals snapshot was not checked');
}

// ---- 2j: the MCP page's snapshot against the live MCP server's tool and resource lists (exit 2 from the
// reader is BLIND: the server unreadable, never a pass) ---------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-mcp.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the MCP snapshot matches the live server\'s tools and resources');
  else if (code === 1) bad('the MCP snapshot differs from the live server (node scripts/verify-mcp.mjs --live says which tools or parameters; --refresh, then mend the page)');
  else blind('could not read the live MCP server (node scripts/verify-mcp.mjs --live says why): the MCP snapshot was not checked');
}

// ---- 2k: the CORS page's snapshot against keel's settings (keel is private: read from its local
// checkout's origin/main) and against a live preflight from sample origins (exit 2 is BLIND) -------------
{
  for (const [flag, what, gone] of [
    ['--source', 'keel\'s CORS settings', 'could not read keel\'s CORS settings (node scripts/verify-cors.mjs --source says why): the origin regexes were not checked'],
    ['--live', 'a live preflight from the sample origins', 'could not read the live preflight (node scripts/verify-cors.mjs --live says why): the CORS headers were not checked'],
  ]) {
    let code = 0;
    try { execFileSync('node', ['scripts/verify-cors.mjs', flag], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
    catch (e) { code = e.status ?? 2; }
    if (code === 0) pass(`the CORS snapshot matches ${what}`);
    else if (code === 1) bad(`the CORS snapshot differs from ${what} (node scripts/verify-cors.mjs ${flag} says which; --refresh, then mend the page)`);
    else blind(gone);
  }
}

// ---- 2l: the toolkit's snapshot against its newest release's skills and agents (exit 2 from the reader
// is BLIND: GitHub unreadable, never a pass) --------------------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-toolkit.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the toolkit snapshot names the newest release\'s skills and agents');
  else if (code === 1) bad('the toolkit\'s newest release has other skills or agents than its snapshot (node scripts/verify-toolkit.mjs --live says which; --refresh, then mend the Toolkit page and the LLM guide)');
  else blind('could not read the toolkit\'s newest release (node scripts/verify-toolkit.mjs --live says why): the toolkit snapshot was not checked');
}

// ---- 2m: the API pages' examples' snapshot against the live API document's schemas (exit 2 from the
// reader is BLIND: the document unreadable, never a pass) ------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-shapes.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the shapes snapshot matches the live API document');
  else if (code === 1) bad('the shapes snapshot differs from the live API document (node scripts/verify-shapes.mjs --live says which schemas; --refresh, then mend the examples and tables)');
  else blind('could not read the live API document (node scripts/verify-shapes.mjs --live says why): the shapes snapshot was not checked');
}

// ---- 2n: the limits snapshot against the live API document's x-ow-limits (exit 2 from the reader is
// BLIND: the document unreadable, never a pass) ------------------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-limits.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the limits snapshot matches the live API document');
  else if (code === 1) bad('the limits snapshot differs from the live API document (node scripts/verify-limits.mjs --live says which limits; --refresh, then mend the pages)');
  else blind('could not read the live API document (node scripts/verify-limits.mjs --live says why): the limits snapshot was not checked');
}

// ---- 2n2: the stability snapshot (the policy paragraph, the announced changes, the deprecated marks)
// against the live API document (exit 2 from the reader is BLIND: the document unreadable, never a pass) ---
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-stability.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the stability snapshot matches the live API document');
  else if (code === 1) bad('the stability snapshot differs from the live API document: the policy paragraph, an announced change or a deprecated mark moved (node scripts/verify-stability.mjs --live says which; --refresh, then mend the Stability and deprecation page)');
  else blind('could not read the live API document (node scripts/verify-stability.mjs --live says why): the stability snapshot was not checked');
}

// ---- 2n3: the API document's description of each element type against the type's own page (exit 2 from
// the reader is BLIND: the document unreadable, never a pass) ---
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-groups.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass("the API document describes each of the 22 element types in its page's own opening sentences");
  else if (code === 1) bad("the API document's description of an element type is not its page's opening (node scripts/verify-groups.mjs names each): a page was reworded here, or a description there; the page is the definition, so the difference goes to the server's side with both texts");
  else blind('could not read the live API document or the type pages (node scripts/verify-groups.mjs says why): the type descriptions were not checked');
}

// ---- 2o: schema-dist's counts snapshot against its newest serial (exit 2 from the reader is BLIND:
// GitHub unreadable, never a pass) ------------------------------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-sd-counts.mjs', '--live'], { cwd: ROOT, timeout: 90000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the schema-dist counts snapshot matches its newest serial');
  else if (code === 1) bad('the schema-dist counts snapshot differs from its newest serial (node scripts/verify-sd-counts.mjs --live says which; --refresh, then mend the pages)');
  else blind('could not read schema-dist (node scripts/verify-sd-counts.mjs --live says why): the counts snapshot was not checked');
}

// ---- 2p: the practice world's literals against production (exit 2 from the reader is BLIND: production
// unreadable, never a pass) ---------------------------------------------------------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-practice.mjs', '--live'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('the practice world\'s key and PIN on the pages answer on production');
  else if (code === 1) bad('the practice world\'s literals differ from the pages or from production (node scripts/verify-practice.mjs --live says which; copy keel\'s contract/practice.json, then mend the pages)');
  else blind('could not read production (node scripts/verify-practice.mjs --live says why): the practice world\'s literals were not checked');
}

// ---- 2q: the newest nightly run of the Write sections against the practice world (practice.yml). Its red
// sits in GitHub Actions, where nothing else here reads it -----------------------------------------------
{
  const out = sh('gh', ['run', 'list', '-R', 'OnlyWorlds/onlyworlds.github.io', '--workflow', 'practice.yml', '--limit', '1', '--json', 'conclusion,status,createdAt,headSha']);
  const run = out === null ? undefined : JSON.parse(out)[0];
  if (out === null) blind('could not read the practice-world runs (gh): the Write sections\' nightly run was not checked');
  else if (!run) bad('the Write sections\' nightly run (practice.yml) has never run');
  else if (run.status !== 'completed') note(`the Write sections' nightly run of ${run.createdAt.slice(0, 16)}Z is still running`);
  // A green run that old means a night with no run: GitHub drops scheduled runs under load (the first
  // night's 04:30 never fired, 2026-11-03), and an old pass must not stand in for tonight's.
  else if (Date.now() - Date.parse(run.createdAt) > 30 * 3600 * 1000) bad(`the Write sections' newest run is of ${run.createdAt.slice(0, 16)}Z, over 30 hours ago: the nightly schedule did not fire since (gh workflow run practice.yml -R OnlyWorlds/onlyworlds.github.io runs it now)`);
  else if (run.conclusion === 'success') pass(`the Write sections ran as written against the practice world (${run.createdAt.slice(0, 16)}Z)`);
  else bad(`the Write sections' nightly run of ${run.createdAt.slice(0, 16)}Z ended ${run.conclusion} (gh run list --workflow practice.yml says which; node scripts/run-practice.mjs runs it here)`);
}

// ---- 3: the API reference against keel's OpenAPI ---------------------------------------------------------
let openapi = null;
try {
  openapi = await (await fetch(OPENAPI, { signal: AbortSignal.timeout(20000) })).json();
} catch (e) { blind(`could not read keel's OpenAPI (${e.message}): the routes were not checked`); }
if (openapi?.paths) {
  const TYPES = 'ability character collective construct creature event family institution language law location map marker narrative object phenomenon pin relation species title trait zone'.split(' ');
  // /api/v2/<type>[/<id>[/links/<field>]] all become {type} routes, ids and params become {}
  const norm = (p) => p.replace(/^\/api\/v2\/\{[^}]+\}/, '/api/v2/{type}').replace(/\{[^}]+\}/g, (m) => (m === '{type}' ? m : '{}')).replace(/\/+$/, '')
    .replace(new RegExp(`^/api/v2/(${TYPES.join('|')})(?=/|$)`), '/api/v2/{type}');
  const apiPaths = new Set(Object.keys(openapi.paths).map(norm));
  const refText = ['docs/development/api-reference.mdx','docs/development/api/reads.md', 'docs/development/api/writes.md']
    .map((f) => join(ROOT, 'src/content/docs', f)).filter(existsSync).map((f) => readFileSync(f, 'utf8')).join('\n')
    + pages.filter((f) => /docs\/development\/api\//.test(f.replace(/\\/g, '/'))).map((f) => readFileSync(f, 'utf8')).join('\n');
  const mentioned = new Set([...refText.matchAll(/\/api\/v2\/([a-z_{}/-]+)/g)].map((m) => norm('/api/v2/' + m[1].replace(/\/(\{[^}]+\}|[0-9a-f-]{8,})(?=\/|$)/g, '/{}'))));
  const allText = pages.map((f) => readFileSync(f, 'utf8')).join('\n');
  const everyMention = new Set([...allText.matchAll(/\/api\/v2\/([A-Za-z0-9_{}/-]+)/g)].map((m) => norm('/api/v2/' + m[1].replace(/\/(\{[^}]+\}|[0-9a-f-]{8,})(?=\/|$)/g, '/{}'))));
  const missing = [...apiPaths].filter((p) => p !== '/api/v2/health/deep' /* internal: Boss's deep check */ && !mentioned.has(p) && !everyMention.has(p) && !allText.includes(p.replace(/\/\{\}/g, '/{id}')));
  if (missing.length) bad(`routes in keel's OpenAPI that the API pages never mention: ${missing.slice(0, 8).join(', ')}${missing.length > 8 ? ` (+${missing.length - 8})` : ''}`);
  else pass('every top-level route in keel\'s OpenAPI is mentioned in the API pages');
}

// ---- 4: words the docs must not use ----------------------------------------------------------------------------
{
  const rules = [
    [/\bfactions?\b/i, 'a faction is not an OnlyWorlds element (use Family, Collective or Institution)'],
    [/\bopen schema\b/i, 'the term rule: the standard names the thing; "schema" only the files'],
    [/git\+https:\/\/github\.com\/OnlyWorlds\/python-sdk/i, 'the Python package is on PyPI since 2026-10-11: pip install onlyworlds'],
    [/api\/worldapi/i, null], // legacy v1 path: allowed only on the legacy pages, reported below
  ];
  let found = 0;
  for (const f of read) {
    // table rows map a game's own words to elements ("Rules of a faction | Law"): the left side is theirs, not ours;
    // so does the first line of each of the guide's mappings ("- Factions -> institution ...")
    const text = readFileSync(f, 'utf8').split('\n').filter((l) => !l.trimStart().startsWith('|') && !(f === GUIDE && /^- [^>]+ -> [a-z]/.test(l))).join('\n');
    for (const [re, why] of rules) {
      if (!why) continue;
      const m = text.match(re);
      if (m) { found++; bad(`${rel(f)}: "${m[0]}": ${why}`); }
    }
  }
  if (!found) pass('no page uses a word on the do-not-use list');
  // not a failure, a reading list: the definition and the 22 types restated
  const restated = pages.filter((f) => /22 (element )?(categories|types)|typed (and linked )?across 22/i.test(readFileSync(f, 'utf8'))).map(rel);
  note(`${restated.length} pages restate the 22 categories (read for repeats of what OnlyWorlds is): ${restated.slice(0, 12).join(', ')}${restated.length > 12 ? ', ...' : ''}`);
}

// ---- 5: every external link ---------------------------------------------------------------------------------------
if (!flag('--no-links')) {
  const urls = new Map();
  for (const f of read) {
    const text = readFileSync(f, 'utf8');
    const found = [...text.matchAll(/https?:\/\/[^\s)<>"'`\]]+/g)].map((m) => m[0]);
    // The guide writes its links bare (onlyworlds.com/develop): read those as https, the site's own host as www, and its links into
    // these docs too (either host, bare or not), which no other check reads in a file the build does not render.
    if (f === GUIDE) {
      for (const m of text.matchAll(/(?<![\w./@:*-])((?:[a-z0-9-]+\.)+(?:com|io|gg|org|dev|app|net)(?:\/[^\s)<>"'`\]]*)?)/g)) {
        const bare = m[1].replace(/[.,;:]+$/, '');
        const u = 'https://' + bare.replace(/^onlyworlds\.com(?=\/|$)/, 'www.onlyworlds.com');
        if (OWN_DOCS.test(u) && !urls.has(u)) urls.set(u, rel(f));
        else found.push(u);
      }
    }
    for (const m of found) {
      const u = m.replace(/[.,;:]+$/, '');
      if (f === GUIDE && OWN_DOCS.test(u)) { if (!urls.has(u)) urls.set(u, rel(f)); continue; }
      // API addresses need a key or a method (401, 405 by design): the routes check covers them; so does a wildcard or a placeholder.
      // The image edge's bare root is a prefix in the text (a key follows it), and the edge serves no root page: 404 by design.
      // A join link, the sign-in handoff's pages and the account's pages answer 400 or 404 without their code, parameters or session (by design;
      // the text shows their shape with a placeholder the URL scan stops at, `<world_id>`): Boss's signin-host gate and the live walks cover them.
      if (u === 'https://media.onlyworlds.com/') continue;
      // The same for the public page's root: an element's address follows it (`/w/<world>/character/<id>`), and `/w/` alone is the 404 page.
      if (u === 'https://www.onlyworlds.com/w/') continue;
      // A `…` anywhere (`https://…`, `/w/moppetopia/character/…`) is a page showing the shape of a link, not an address.
      if (!/^https?:\/\/(…|localhost|127\.|example\.|docs\.onlyworlds\.com|onlyworlds\.github\.io|upload\.onlyworlds\.com)/.test(u)
        && !/^https:\/\/www\.onlyworlds\.com\/(api\/|mcp|join\/|signin\/|account\/)/.test(u) && !/^https:\/\/atlas\.onlyworlds\.com\/signin\//.test(u) && !/[*{[…]/.test(u) && !urls.has(u)) urls.set(u, rel(f));
    }
  }
  const list = [...urls.entries()];
  const failures = [];
  const ALLOW = new Set([403, 429, 999]); // hosts that refuse scripts, not dead links
  let i = 0;
  const worker = async () => {
    while (i < list.length) {
      const [u, f] = list[i++];
      const ask = async (url) => { // any refusal is confirmed by a whole request: a host can answer HEAD with 404 for a page it serves
        let r = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: AbortSignal.timeout(15000) });
        if (r.status >= 400) r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
        return r;
      };
      let why = null;
      for (let turn = 0; turn < 2; turn++) { // no answer at all is asked for once more: a timeout says little about the page
        why = null;
        try {
          const r = await ask(u);
          if (r.status >= 400 && !ALLOW.has(r.status)) why = String(r.status);
          break;
        } catch (e) { why = e.cause?.code ?? e.name; }
      }
      // Until the docs' address is set in the repository's Pages settings, docs.onlyworlds.com does not serve and the old host
      // does; after it, the old host redirects there. The same path on the old host, redirects followed, answers in both states.
      if (why && u.startsWith(`https://${DOCS_HOST}/`)) {
        const old = `https://${OLD_DOCS_HOST}/` + u.slice(`https://${DOCS_HOST}/`.length);
        try {
          const r = await ask(old);
          if (r.status < 400) { note(`${u} did not answer (${why}); the same path on ${OLD_DOCS_HOST} did (${r.url})`); why = null; }
        } catch { /* keep the first answer */ }
      }
      if (why) failures.push(`${u} (${why}) in ${f}`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  if (failures.length) { for (const x of failures) bad(`link: ${x}`); }
  else pass(`${list.length} external links answer`);
} else note('external links skipped (--no-links)');

// ---- 5a: every docs address the platform's llms.txt links is a contract row (it builds them from a variable, so
// the repository scan never sees them; exit 2 from the reader is BLIND, never a pass) --------------------------------
{
  let code = 0;
  try { execFileSync('node', ['scripts/verify-llms-links.mjs'], { cwd: ROOT, timeout: 60000, stdio: 'ignore' }); }
  catch (e) { code = e.status ?? 2; }
  if (code === 0) pass('every docs address www.onlyworlds.com/llms.txt links is a contract row');
  else if (code === 1) bad('www.onlyworlds.com/llms.txt links a docs address with no contract row (node scripts/verify-llms-links.mjs says which; add each as load-bearing)');
  else blind('could not read www.onlyworlds.com/llms.txt (node scripts/verify-llms-links.mjs says why): its docs links were not checked');
}

// ---- 5b: the old address answers every contract path with one redirect to the same path on the new host --------------
// The docs moved from onlyworlds.github.io to docs.onlyworlds.com on 2026-12-03, and the old address stays printed where no
// commit reaches it (published packages, logged error links, other people's pages): each path must answer 301 (or 308) with
// Location exactly https://docs.onlyworlds.com<path>. GitHub Pages does this for a site with a custom domain, but does not
// document it, so it is read here, redirects not followed (check 5 follows them, so it cannot see this). The paths: every
// row of contract/urls.tsv but the template rows, its fragment dropped, and every old address of contract/old-urls.tsv,
// once each, one request at a time with a pause between. --old-host-sample N reads N of them spread evenly over the list
// (0 skips the step). --no-links reads 12: the likely breaks (the domain unset, the repository renamed, GitHub's redirect
// changed) show on any path, and a quick sweep should still see them.
{
  const rows = (file) => readFileSync(join(ROOT, 'contract', file), 'utf8').split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split('\t'));
  const paths = [...new Set([
    ...rows('urls.tsv').filter(([, , status]) => (status ?? '').trim() !== 'template').map(([u]) => u.replace(/#.*$/, '')),
    ...rows('old-urls.tsv').map(([old]) => old),
  ])].filter((p) => p.startsWith('/'));
  const asked = arg('--old-host-sample', flag('--no-links') ? '12' : null);
  if (asked !== null && !/^\d+$/.test(asked)) blind(`old address: --old-host-sample wants a whole number, not "${asked}": not checked`);
  else if (asked === '0') note('old address skipped (--old-host-sample 0)');
  else {
    const n = asked === null ? paths.length : Math.min(paths.length, Number(asked));
    const pick = n === paths.length ? paths : Array.from({ length: n }, (_, i) => paths[Math.floor((i * paths.length) / n)]);
    const what = `${pick.length}${pick.length < paths.length ? ` of ${paths.length}` : ''} paths`;
    const findings = [];
    const unread = [];
    const moved = { 301: 0, 308: 0 };
    const t0 = Date.now();
    for (const [k, p] of pick.entries()) {
      if (k) await new Promise((r) => setTimeout(r, 250));
      const from = new URL(`https://${OLD_DOCS_HOST}${p}`);
      const want = `https://${DOCS_HOST}${from.pathname}${from.search}`;
      let r;
      try {
        r = await fetch(from, { redirect: 'manual', headers: { 'User-Agent': 'onlyworlds-docs sweep' }, signal: AbortSignal.timeout(15000) });
        await r.body?.cancel();
      } catch (e) { unread.push(`${p} (${e.cause?.code ?? e.name})`); continue; }
      // GitHub turning us away: stop asking, and every path not yet read is unseen
      if (r.status === 429) { unread.push(`${p} (429)`, ...pick.slice(k + 1).map((q) => `${q} (not asked after a 429)`)); break; }
      if (r.status >= 500) { unread.push(`${p} (${r.status})`); continue; }
      const loc = r.headers.get('location');
      if ((r.status === 301 || r.status === 308) && loc === want) moved[r.status]++;
      else findings.push(`${from.href} answered ${r.status}, Location ${loc ?? 'none'}; the promise is 301 to ${want}`);
    }
    const secs = Math.round((Date.now() - t0) / 1000);
    const why = 'the old address no longer redirects as promised: act on it today, and tell the owner of the hosting';
    if (findings.length || unread.length) note(`old address: ${what} read in ${secs}s: ${moved[301] + moved[308]} redirect as promised, ${findings.length} do not, ${unread.length} could not be read`);
    for (const f of findings.slice(0, 20)) bad(`old address: ${f} (${why})`);
    if (findings.length > 20) bad(`old address: ${findings.length - 20} more paths do not redirect as promised (${why})`);
    if (unread.length) blind(`old address: ${unread.length} of ${what} could not be read (${unread.slice(0, 5).join(', ')}${unread.length > 5 ? ', ...' : ''}): not checked`);
    if (!findings.length && !unread.length) pass(`old address: ${what} on ${OLD_DOCS_HOST} each answer one redirect to the same path on ${DOCS_HOST} (${moved[301]} 301, ${moved[308]} 308; ${pick.length} requests, ${secs}s)`);
  }
}

// ---- 6: every release since the last sweep has its changelog line ---------------------------------------
// A tag ships without a commit the MOVED list makes stand out (Unity 0.21.0 and 0.23.0 were missed that way,
// 2026-10-27). Read from each repository's published releases, never a checkout. A release is followed when a
// changelog line links its page and names its version, or a marker says it moved no claim:
// <!-- <repo> <tag>: no docs change -->, or the same with its reason in brackets before the close,
// <!-- <repo> <tag>: no docs change (why) -->. Schema-dist serials are named by number ("serial 78").
{
  const changelog = readFileSync(join(ROOT, 'src', 'content', 'docs', 'docs', 'changelog.md'), 'utf8');
  const lines = changelog.split(/\r?\n/);
  const marked = (what) => changelog.includes(`<!-- ${what}: no docs change -->`) || changelog.includes(`<!-- ${what}: no docs change (`);
  const released = [
    ['sdk', '/docs/development/typescript'],
    ['python-sdk', '/docs/development/python'],
    ['unity-sdk', '/docs/development/unity'],
    ['obsidian-plugin', '/docs/tools/obsidian-plugin'],
    ['toolkit', '/docs/development/toolkit'],
    ['schema-dist', null],
  ];
  let read = 0;
  for (const [repo, page] of released) {
    const out = sh('gh', ['release', 'list', '-R', `OnlyWorlds/${repo}`, '--limit', '40', '--json', 'tagName,publishedAt']);
    if (out === null) { blind(`releases: could not read OnlyWorlds/${repo}'s releases (gh): not checked`); continue; }
    for (const { tagName, publishedAt } of JSON.parse(out)) {
      if (!publishedAt || publishedAt.slice(0, 10) < SINCE) continue;
      read++;
      const version = tagName.replace(/^v/, '');
      const serial = repo === 'schema-dist' ? tagName.match(/dist\.(\d+)$/)?.[1] : undefined;
      const lined = serial
        ? lines.some((l) => namesSerial(l, Number(serial)))
        : lines.some((l) => l.includes(page) && l.includes(version));
      if (!lined && !marked(`${repo} ${tagName}`)) {
        bad(`releases: ${repo} ${tagName} (${publishedAt.slice(0, 16)}Z) has no changelog line ${serial ? `naming serial ${serial}` : `linking ${page} with ${version}`}, and no marker`);
      }
    }
  }
  // Atlas publishes no GitHub releases: its releases are the entries of its own changelog data, each a version and
  // the date it shipped (1.118.0 to 1.120.2 went unread this way, 2026-11-02). master runs ahead of the site (a drop
  // is committed, then deployed), and a page describes the released tool: a drop counts only once the live
  // changelog page names it (1.121.0 was followed from master an hour before it went live, docs 2b268a0).
  {
    const get = async (url) => {
      try {
        const r = await fetch(url, { headers: { 'User-Agent': 'onlyworlds-docs sweep' }, signal: AbortSignal.timeout(20000) });
        return r.ok ? await r.text() : null;
      } catch { return null; }
    };
    const data = await get('https://raw.githubusercontent.com/OnlyWorlds/atlas/master/src/changelog/changelog.data.ts');
    const live = await get('https://atlas.onlyworlds.com/changelog');
    const drops = data === null ? [] : [...data.matchAll(/version:\s*'(\d+\.\d+(?:\.\d+)?)',\s*date:\s*'(\d{4}-\d{2}-\d{2})'/g)];
    if (data === null || !drops.length) blind('releases: could not read Atlas\'s release data (src/changelog/changelog.data.ts at master): not checked');
    else if (live === null || !drops.some(([, v]) => live.includes(v))) blind('releases: could not read Atlas\'s live changelog (atlas.onlyworlds.com/changelog), or it names none of the drops: not checked');
    else for (const [, v, date] of drops) if (date >= SINCE && !live.includes(v)) note(`releases: atlas ${v} is on master, not live yet: followed once it is`);
    // A line may follow several drops at once, "Atlas 1.120.0 to 1.120.2": the range covers every drop between.
    const num = (v) => v.split('.').map(Number).reduce((a, n, i) => a + n * 1000 ** (2 - i), 0);
    const ranges = lines.filter((l) => l.includes('/docs/tools/atlas'))
      .flatMap((l) => [...l.matchAll(/(\d+\.\d+\.\d+) to (\d+\.\d+\.\d+)/g)].map((m) => [num(m[1]), num(m[2])]));
    for (const [, version, date] of drops) {
      if (date < SINCE || live === null || !live.includes(version)) continue;
      read++;
      // A line about Atlas may link the page the change is on instead: it then opens with Atlas's name.
      const lined = lines.some((l) => (l.includes('/docs/tools/atlas') || l.startsWith('- **[Atlas](')) && l.includes(version))
        || ranges.some(([a, b]) => a <= num(version) && num(version) <= b);
      if (!lined && !marked(`atlas ${version}`)) {
        bad(`releases: atlas ${version} (${date}) has no changelog line linking /docs/tools/atlas with ${version}, and no marker`);
      }
    }
  }
  if (!stale.some((m) => m.startsWith('releases:'))) pass(`releases: ${read} since ${SINCE}, each with its changelog line or marker`);
}

// ---- what moved ----------------------------------------------------------------------------------------------------------
console.log('');
console.log(`MOVED since ${SINCE} (read each against the page that states it; SWEEP.md says which)`);
const repos = [
  ['keel (API, MCP, web)', `${OW}/keel`, ['--', 'elements', 'core', 'mcp_server', 'docs/spec', 'accounts']],
  ['schema-dist', `${OW}/schema-dist`, []],
  ['@onlyworlds/sdk', `${OW}/sdk`, []],
  ['python package', `${OW}/onlyworlds-python`, []],
  ['Atlas', LOCAL.repos?.['Atlas'] ?? `${OW}/atlas`, ['--', 'src/changelog']],
  ['Unity SDK', LOCAL.repos?.['Unity SDK'] ?? `${OW}/unity-sdk`, ['--', 'Packages']],
  ['Obsidian plugin', `${OW}/obsidian-plugin`, []],
];
for (const [name, dir, extra] of repos) {
  // What shipped is the remote's default branch, never the checkout's HEAD: keel's checkout sat on 2026-11-20 and printed
  // 0 of keel's 25 commits since the last sweep, and Atlas's sat on a working branch and printed three commits master lacks (2026-12-01).
  const ref = existsSync(dir) ? ['origin/main', 'origin/master'].find((r) => sh('git', ['rev-parse', '-q', '--verify', `${r}^{commit}`], dir)) : null;
  if (!ref) { blind(`MOVED: no origin/main or origin/master to read for ${name} at ${dir}`); continue; }
  const args = ['log', ref, `--since=${SINCE}`, '--no-merges', '--format=%h %ad %s', '--date=short', ...extra];
  const out = sh('git', args, dir);
  if (out === null) { blind(`MOVED: could not read ${name} at ${dir}`); continue; }
  const lines = out.split('\n').filter(Boolean);
  console.log(`  ${name}: ${lines.length} commit(s)`);
  for (const l of lines.slice(0, 12)) console.log(`      ${l.slice(0, 150)}`);
  if (lines.length > 12) console.log(`      ... +${lines.length - 12} more (git log in ${dir})`);
}

console.log('');
if (stale.length) { console.log(`STALE — ${stale.length} check(s) failed. Fix them, then read the MOVED list against the pages (SWEEP.md).`); deckLine = `STALE — ${stale.length} check(s) failed`; process.exit(1); }
if (unseen.length) { console.log(`INCOMPLETE — ${unseen.length} check(s) could not see (BLIND above); every other check holds. Run each again until it reads, then stamp "Last swept".`); deckLine = `INCOMPLETE — ${unseen.length} check(s) could not see`; process.exit(2); }
console.log('PASS — every check holds. The MOVED list is still yours to read (SWEEP.md), then stamp "Last swept".');
deckLine = 'PASS — every check holds';
process.exit(0);
