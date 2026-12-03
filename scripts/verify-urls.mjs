#!/usr/bin/env node
/**
 * verify-urls.mjs: does the built site still answer every URL the world links to?
 *
 * Run:  node scripts/verify-urls.mjs [--dist dist] [--contract contract/urls.tsv] [--old contract/old-urls.tsv]
 *
 * The contract (contract/urls.tsv) lists every page of the old site and every onlyworlds.github.io
 * URL found in the OnlyWorlds repos. An outside check reads the same file against the live site;
 * this gate reads it against dist/ before anything is pushed.
 *
 * It resolves each URL the way GitHub Pages does (a file; else <path>.html; else a folder with
 * index.html, reached by a same-host 301 to <path>/) and then checks:
 *   load-bearing  the final answer is 200 with real content (never a meta-refresh stub), and its
 *                 #anchor, if any, is an id in that page
 *   floor         as load-bearing; these are the error codes keel links to on /api/errors/
 *   page          200, or a stub whose target answers 200
 * A row the old site already answered 404 is reported, not failed, and may answer with a stub to the
 * page that replaced it. contract/old-urls.tsv lists the old addresses that have such a stub: each
 * must be in the build, point where its row says, and land on a real page. A 'template' row is a pattern
 * (keel builds #{code}); it is reported as a pattern and checked through the floor rows.
 * Structural: no page may exist both as <path>.html and <path>/index.html.
 *
 * Exit: 0 pass · 1 drift · 2 the gate could not see (no dist, no contract, an unreadable row).
 */
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join, dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DIST = resolvePath(ROOT, arg('--dist', 'dist'));
const CONTRACT = resolvePath(ROOT, arg('--contract', join('contract', 'urls.tsv')));

// The docs' address: what every page must call itself (canonical, og:url, the sitemap, robots.txt).
// Typed here, never read from astro.config.mjs, so a wrong `site` there fails this gate. A link to
// the old address is still a link to one of our pages (GitHub redirects it here once the address is set),
// so links to either host resolve against dist/.
const HOST = 'docs.onlyworlds.com';
const OLD_HOST = 'onlyworlds.github.io';
const OWN = new Set([HOST, OLD_HOST]);
const OWN_URL = '(?:https://(?:docs\\.onlyworlds\\.com|onlyworlds\\.github\\.io))';

const fail = [], gaps = [], notes = [];

// Paths served by another repo's GitHub Pages site under the same host (a project site). This
// build cannot answer for them; the live check does. The build must never write into them.
// From `gh api orgs/OnlyWorlds/repos` (has_pages), 2026-10-08: onlyworlds.github.io and write-tool.
// write-tool's site was turned off on 2026-12-03 and its address is a page of ours now: none left.
const PROJECT_SITES = [];
const elsewhere = (path) => PROJECT_SITES.some((p) => path === p || path.startsWith(p + '/'));
const harness = (m) => { console.error(`CANNOT SEE: ${m}`); process.exit(2); };

if (!existsSync(DIST) || !statSync(DIST).isDirectory()) harness(`no built site at ${DIST}`);
if (!existsSync(CONTRACT)) harness(`no contract at ${CONTRACT}`);

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const htmlCount = walk(DIST).filter((f) => f.endsWith('.html')).length;
if (htmlCount < 30) harness(`dist/ holds only ${htmlCount} html files; this is not a full build`);
// A built folder older than its sources answers for a site that no longer exists: refuse it.
const CONTENT = join(ROOT, 'src');
if (existsSync(CONTENT) && existsSync(join(DIST, 'index.html'))) {
  const built = statSync(join(DIST, 'index.html')).mtimeMs;
  const newer = walk(CONTENT).filter((f) => statSync(f).mtimeMs > built);
  if (newer.length) harness(`dist/ is older than ${newer.length} source file(s) (e.g. ${newer[0].slice(ROOT.length + 1)}): rebuild first`);
}

const isFile = (p) => existsSync(p) && statSync(p).isFile();
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();

// GitHub Pages resolution, same host only. Returns { status, file, location }.
function resolve(path) {
  const clean = decodeURIComponent(path).replace(/^\/+/, '');
  const disk = join(DIST, clean);
  if (path.endsWith('/')) {
    const idx = join(disk, 'index.html');
    return isFile(idx) ? { status: 200, file: idx } : { status: 404 };
  }
  if (clean === '') return isFile(join(DIST, 'index.html')) ? { status: 200, file: join(DIST, 'index.html') } : { status: 404 };
  if (isFile(disk)) return { status: 200, file: disk };
  if (isFile(disk + '.html')) return { status: 200, file: disk + '.html' };
  if (isDir(disk) && isFile(join(disk, 'index.html'))) return { status: 301, location: path + '/' };
  return { status: 404 };
}

function follow(path) {
  let hops = 0, r = resolve(path), at = path;
  while (r.status === 301 && hops++ < 3) { at = r.location; r = resolve(at); }
  return { ...r, at };
}

const stubTarget = (html) => {
  const m = html.match(/<meta\s+http-equiv=["']refresh["']\s+content=["']\d+;\s*url=([^"']+)["']/i);
  return m ? m[1] : null;
};
const ids = (html) => new Set([...html.matchAll(/\sid=["']([^"']+)["']/g)].map((m) => m[1]));

// ---- structural: nothing of ours at a project site's path ----------------------------------------
for (const p of PROJECT_SITES) {
  const d = join(DIST, p.slice(1));
  if (existsSync(d) || existsSync(d + '.html')) fail.push(`the build writes ${p}, which another repo's Pages site serves`);
}

// ---- structural: never two forms of one page --------------------------------------------------
for (const f of walk(DIST)) {
  if (!f.endsWith('.html') || f.endsWith('index.html')) continue;
  const asDir = join(f.slice(0, -5), 'index.html');
  if (isFile(asDir)) fail.push(`two forms of one page: ${f.slice(DIST.length)} and ${asDir.slice(DIST.length)}`);
}

// ---- every internal link in the built pages, resolved the way Pages resolves it ------------------
// starlight-links-validator resolves links the way Astro does (/x/ finds x.md), not the way Pages
// serves them (/x/ needs x/index.html), so it passed 51 links that 404 on Pages.
const pageUrl = (file) => {
  const rel = file.slice(DIST.length).replace(/\\/g, '/');
  if (rel.endsWith('/index.html')) return rel.slice(0, -'index.html'.length);
  return rel.endsWith('.html') ? rel.slice(0, -5) : rel;
};
const idCache = new Map();
const idsOf = (file) => { if (!idCache.has(file)) idCache.set(file, ids(readFileSync(file, 'utf8'))); return idCache.get(file); };
let hrefs = 0;
const brokenLinks = new Map(); // target -> first page linking it
for (const f of walk(DIST)) {
  if (!f.endsWith('.html')) continue;
  const html = readFileSync(f, 'utf8');
  if (stubTarget(html)) continue; // a redirect stub's target is checked as its own row
  const base = new URL(pageUrl(f), `https://${HOST}`);
  for (const m of html.matchAll(/<a\s[^>]*?href=["']([^"']+)["']/gi)) {
    const raw = m[1].replace(/&amp;/g, '&');
    if (/^(mailto:|tel:|javascript:|data:)/i.test(raw)) continue;
    let u;
    try { u = new URL(raw, base); } catch { gaps.push(`unparseable href "${raw}" on ${pageUrl(f)}`); continue; }
    if (!OWN.has(u.host)) {
      // "Open in Claude/ChatGPT" links carry our page's URL inside ?q=: the AI fetches it, so it must answer.
      const q = u.searchParams.get('q') || '';
      for (const inner of q.matchAll(new RegExp(`${OWN_URL}(/[^\\s"'<>]*)`, 'g'))) {
        const p = inner[1].replace(/[.,;:)]+$/, '');
        hrefs++;
        if (follow(p).status !== 200 && !brokenLinks.has(p)) brokenLinks.set(p, `${pageUrl(f)} (inside a ${u.host} link)`);
      }
      continue;
    }
    if (elsewhere(u.pathname)) continue;
    hrefs++;
    const r = follow(u.pathname);
    const at = pageUrl(f);
    if (r.status !== 200) {
      const key = u.pathname;
      if (!brokenLinks.has(key)) brokenLinks.set(key, at);
      continue;
    }
    const frag = decodeURIComponent(u.hash.slice(1));
    if (frag && frag !== '_top' && r.file.endsWith('.html') && !idsOf(r.file).has(frag)) {
      const key = `${u.pathname}#${frag}`;
      if (!brokenLinks.has(key)) brokenLinks.set(key, at);
    }
  }
}
// ---- the URLs a page names for itself, and the sitemap: final URLs, 200 with no redirect -----------
// Search engines and agents take these as the page's address, so a 301 or 404 here misdirects them.
const direct = (abs, where) => {
  const u = new URL(abs);
  if (u.host !== HOST) { fail.push(`${where} names another host than ${HOST}: ${abs}`); return; }
  const r = resolve(u.pathname);
  if (r.status !== 200) fail.push(`${where} is ${abs}, which answers ${r.status}${r.location ? ` (to ${r.location})` : ''}, not 200`);
};
let selfUrls = 0;
const sitemapUrls = new Set();
for (const sm of walk(DIST).filter((f) => /sitemap-\d+\.xml$/.test(f))) {
  for (const m of readFileSync(sm, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) { selfUrls++; sitemapUrls.add(m[1]); direct(m[1], 'sitemap entry'); }
}
for (const f of walk(DIST)) {
  if (!f.endsWith('.html')) continue;
  const html = readFileSync(f, 'utf8');
  if (stubTarget(html) || f.endsWith('404.html')) continue;
  for (const m of html.matchAll(/<link rel="canonical" href="([^"]+)"|<meta property="og:url" content="([^"]+)"/g)) {
    const abs = m[1] || m[2], what = m[1] ? 'canonical' : 'og:url';
    selfUrls++; direct(abs, `${pageUrl(f)}: ${what}`);
    // one address per page: what the page calls itself is what the sitemap lists
    if (sitemapUrls.size && !sitemapUrls.has(abs)) fail.push(`${pageUrl(f)}: ${what} ${abs} is not the address the sitemap lists`);
  }
}
// robots.txt names the sitemap for crawlers and agents: each Sitemap: line must answer.
{
  const rb = join(DIST, 'robots.txt');
  if (!isFile(rb)) fail.push('no robots.txt in dist (crawlers and agents look there for the sitemap)');
  else {
    const maps = [...readFileSync(rb, 'utf8').matchAll(/^Sitemap:\s*(\S+)/gim)].map((m) => m[1]);
    if (!maps.length) fail.push('robots.txt names no Sitemap:');
    for (const s of maps) { selfUrls++; direct(s, 'robots.txt Sitemap'); }
  }
}

// The llms files are what agents read first: every URL of ours in them (either host) must answer,
// and each page's <link rel="alternate" type="text/markdown"> must point at a twin that exists.
for (const lf of walk(DIST).filter((f) => /(llms[^/\\]*|_llms-txt[/\\][^/\\]+)\.txt$/.test(f))) {
  for (const m of readFileSync(lf, 'utf8').matchAll(new RegExp(`${OWN_URL}(/[^\\s)\\]"'<>]*)`, 'g'))) {
    if (elsewhere(m[1].split('#')[0])) continue;
    selfUrls++;
    const r = follow(m[1].split('#')[0]);
    if (r.status !== 200) fail.push(`${lf.slice(DIST.length)} links ${m[0]}, which answers ${r.status}`);
  }
}
for (const f of walk(DIST)) {
  if (!f.endsWith('.html')) continue;
  const m = readFileSync(f, 'utf8').match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/);
  if (m && resolve(m[1]).status !== 200) fail.push(`${pageUrl(f)}: names Markdown twin ${m[1]}, which answers ${resolve(m[1]).status}`);
}

if (!selfUrls) gaps.push('no canonical, og:url or sitemap URL found in dist: the self-URL check saw nothing');

for (const [target, from] of brokenLinks) fail.push(`internal link ${target} does not answer on Pages (linked from ${from})`);

// ---- the contract -----------------------------------------------------------------------------
const rows = readFileSync(CONTRACT, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
let checked = 0, templates = 0, already = 0;
for (const line of rows) {
  const [url, cls, today = ''] = line.split('\t');
  if (!url || !cls) { gaps.push(`unreadable row: ${line.slice(0, 80)}`); continue; }
  if (today.startsWith('template')) { templates++; continue; }
  const [path, frag] = url.split('#');
  if (elsewhere(path)) { notes.push(`${url}: served by another repo's Pages site; not checked here`); continue; }
  const r = follow(path || '/');
  const wasBroken = /^404/.test(today.replace(/^floor;\s*/, ''));
  const strict = cls === 'load-bearing';

  if (r.status !== 200) {
    if (wasBroken) { already++; notes.push(`${url}: 404, as on the old site`); continue; }
    fail.push(`${url}: ${r.status} on the built site (${cls})`);
    continue;
  }
  checked++;
  const html = r.file.endsWith('.html') ? readFileSync(r.file, 'utf8') : '';
  const stub = html && stubTarget(html);
  if (stub) {
    // A row the old site already answered 404 may answer with a stub to the page that replaced it
    // (contract/old-urls.tsv): a pointer is more than the 404 it had. Its target is held there.
    if (strict && !wasBroken) { fail.push(`${url}: a redirect stub (to ${stub}) where the contract wants the real page; agents read the stub`); continue; }
    const t = follow(stub.split('#')[0]);
    if (t.status !== 200) fail.push(`${url}: stub to ${stub}, which answers ${t.status}`);
    else if (wasBroken) { already++; notes.push(`${url}: 404 on the old site, now a stub to ${stub}`); checked--; }
    continue;
  }
  if (frag !== undefined && frag !== '') {
    if (!ids(html).has(frag)) fail.push(`${url}: the page answers, but has no id "${frag}"`);
  }
  if (path.endsWith('.txt') && !r.file.endsWith('.txt')) fail.push(`${url}: served from ${r.file}, not as a text file`);
}

// ---- the old addresses ------------------------------------------------------------------------
// contract/old-urls.tsv: an address of an older layout of this site, and the page that replaced it.
// Each row must be a stub in the build that points where the row says, at a real page (never
// another stub, never a missing anchor). A stub the list does not hold is checked as before, by
// its own contract row. An unreadable list is a gap, never a pass.
const OLD = resolvePath(ROOT, arg('--old', join('contract', 'old-urls.tsv')));
let oldRows = 0;
if (!existsSync(OLD)) gaps.push(`no list of old addresses at ${OLD}`);
else {
  const seen = new Set();
  for (const line of readFileSync(OLD, 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'))) {
    const [from, to, more] = line.split('\t');
    if (!from || !to || more !== undefined || !from.startsWith('/') || !to.startsWith('/') || /\.html$|.\/$/.test(from)) {
      gaps.push(`old address row unreadable (old, then new; old without .html or a trailing slash): ${line.slice(0, 80)}`);
      continue;
    }
    oldRows++;
    if (seen.has(from)) { fail.push(`old address ${from}: listed twice`); continue; }
    seen.add(from);
    const file = join(DIST, decodeURIComponent(from).replace(/^\/+/, '') + '.html');
    if (!isFile(file)) { fail.push(`old address ${from}: the build holds no stub for it`); continue; }
    const stub = stubTarget(readFileSync(file, 'utf8'));
    if (!stub) { fail.push(`old address ${from}: a real page answers there now; take the row out`); continue; }
    if (stub !== to) { fail.push(`old address ${from}: the stub points to ${stub}, the list says ${to}`); continue; }
    const [path, frag] = to.split('#');
    const t = follow(path);
    if (t.status !== 200) { fail.push(`old address ${from}: its new page ${to} answers ${t.status}`); continue; }
    const html = readFileSync(t.file, 'utf8');
    if (stubTarget(html)) { fail.push(`old address ${from}: its new page ${to} is itself a stub (to ${stubTarget(html)})`); continue; }
    if (frag !== undefined && !ids(html).has(frag)) fail.push(`old address ${from}: its new page ${path} has no id "${frag}"`);
  }
  if (!oldRows && !gaps.length) gaps.push(`the list of old addresses at ${OLD} holds no row`);
}

// Every page the sitemap lists has a row: a page added after the list was built had none, and
// nothing said so (24 pages, 9 of them linked from other repos, found 2026-10-28). The class is
// decided as the list was built: load-bearing when another repo's tracked file links it.
{
  const norm = (u) => u.replace(new RegExp(`^${OWN_URL}`), '').split('#')[0].replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const listed = new Set(rows.map((l) => norm(l.split('\t')[0])));
  if (!sitemapUrls.size) gaps.push('the sitemap listed no page, so pages without a contract row were not looked for');
  for (const u of sitemapUrls) {
    if (!listed.has(norm(u))) fail.push(`${norm(u)}: the sitemap lists it and contract/urls.tsv has no row (add one: load-bearing if another repo links it, else page)`);
  }
}

console.log(`verify-urls: ${hrefs} internal links resolved on Pages rules · ${rows.length} contract rows · ${checked} answered · ${templates} pattern rows (checked through the floor) · ${already} already 404 on the old site · ${oldRows} old address(es) held to their stubs`);
for (const n of notes) console.log(`  note   ${n}`);
for (const g of gaps) console.log(`  GAP    ${g}`);
for (const f of fail) console.log(`  DRIFT  ${f}`);
if (gaps.length) { console.log(`INCOMPLETE: ${gaps.length} row(s) the gate could not read`); process.exit(2); }
if (fail.length) { console.log(`FAIL: ${fail.length} URL(s) the built site no longer answers as the contract says`); process.exit(1); }
console.log('PASS: every contract URL answers on the built site as the contract says.');
