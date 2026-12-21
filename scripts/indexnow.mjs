#!/usr/bin/env node
// indexnow.mjs: tells the search engines that take IndexNow (Bing, Yandex, Seznam, Naver, Yep and others,
// indexnow.org/searchengines.json) that pages of this site were added or changed. Why: on 2026-12-21, 18 days
// after the docs moved to docs.onlyworlds.com, a web search still gave only their old address.
//
//   node scripts/indexnow.mjs --range A..B   the pages whose source those commits touched (the deploy's step)
//   node scripts/indexnow.mjs --all          every page in the live sitemap (once after a move, never each deploy)
//   add --dry to print what would be sent
//
// Only an address in the live sitemap is ever sent. The key is no credential: the engines read it at
// https://docs.onlyworlds.com/<key>.txt (public/<key>.txt here) to know the site is ours, and all it lets anyone
// do is name this site's own addresses. To change it, rename that file, its text and KEY together. A 200 or 202
// says the addresses were received, not that a page is indexed.
//
// Exit 0 sent, or nothing to send; 1 refused by the service; 2 could not see (no key file, no sitemap, no such commits).
import { execFileSync } from 'node:child_process';

const HOST = 'docs.onlyworlds.com';
const KEY = 'b4a625b21f4935191fa773a5f01ed55f';
const SITEMAP = `https://${HOST}/sitemap-0.xml`;
const args = process.argv.slice(2);
const dry = args.includes('--dry');
const all = args.includes('--all');
const range = args.includes('--range') ? args[args.indexOf('--range') + 1] : null;
const stop = (code, line) => { console.log(line); process.exit(code); };
if (all === Boolean(range)) stop(2, 'indexnow: give --all or --range A..B');

// /docs/x and /docs/x/ are one page: compared without the last slash, sent as the sitemap writes it.
const bare = (path) => path.replace(/\/+$/, '') || '/';
// The path a source file under src/content/docs is served at, or null when it is no page.
const pathOf = (file) => {
  const m = file.match(/^src\/content\/docs\/(.+)\.mdx?$/);
  return m ? bare(`/${m[1].replace(/(^|\/)index$/, '$1')}`.toLowerCase()) : null;
};

const res = await fetch(SITEMAP).catch((e) => ({ ok: false, status: e.message }));
if (!res.ok) stop(2, `indexnow: CANNOT SEE the sitemap (${res.status})`);
const live = new Map([...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => [bare(new URL(u).pathname), u]));
if (!live.size) stop(2, 'indexnow: CANNOT SEE: the sitemap lists no page');

let urls = [...live.values()];
if (range) {
  let files;
  try { files = execFileSync('git', ['diff', '--name-only', range], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean); }
  catch { stop(2, `indexnow: CANNOT SEE the commits ${range}`); }
  const pages = files.map(pathOf).filter(Boolean);
  urls = [...new Set(pages.map((p) => live.get(p)).filter(Boolean))];
  const unlisted = pages.filter((p) => !live.has(p));
  if (unlisted.length) console.log(`not in the live sitemap, not sent: ${unlisted.join(', ')}`);
}
if (!urls.length) stop(0, 'indexnow: no page to send');
if (dry) stop(0, `indexnow: would send ${urls.length} of ${live.size} page(s):\n${urls.join('\n')}`);

const file = await fetch(`https://${HOST}/${KEY}.txt`).then((r) => (r.ok ? r.text() : null), () => null);
if (file?.trim() !== KEY) stop(2, 'indexnow: CANNOT SEE the key file on the live site, so nothing was sent');
const sent = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, urlList: urls }),
}).catch((e) => ({ status: e.message }));
if (sent.status !== 200 && sent.status !== 202) stop(1, `indexnow: refused, ${sent.status}`);
console.log(`indexnow: ${urls.length} of ${live.size} page(s) received (${sent.status})`);
