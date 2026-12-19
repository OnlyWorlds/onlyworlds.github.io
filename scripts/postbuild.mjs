#!/usr/bin/env node
// postbuild.mjs: put folder pages back at folder paths.
//
// build.format 'file' writes every page as <slug>.html. The old site served its section pages
// (docs/x/index.md(x), and /api/errors/) as folders: /docs/x 301s to /docs/x/ on the same host.
// This step moves each <dir>.html written for a src/content/docs/<dir>/index.md(x) to
// <dir>/index.html, so the old forms keep answering. It never leaves both forms: if a page
// exists at both paths it stops, since which one GitHub Pages serves is not something we rely on.
import { readdirSync, statSync, existsSync, renameSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FIELD_SCHEMA, ELEMENT_TYPES, ELEMENT_LABELS, ELEMENT_GROUPS, GROUP_ORDER } from '@onlyworlds/sdk';
import { categoryLinksMarkdown } from '../src/components/figures/links.mjs';
import { categoryFieldsMarkdown } from '../src/components/figures/fields.mjs';
import { fourNounsMarkdown } from '../src/components/figures/four-nouns.mjs';
import { errorFamiliesMarkdown } from '../src/components/figures/errors.mjs';
import { pagePalettesMarkdown } from '../src/components/figures/palettes.mjs';
import { folderExampleMarkdown } from '../src/components/figures/folders.mjs';
import { apiCallersMarkdown } from '../src/components/figures/callers.mjs';
import { signinMarkdown } from '../src/components/figures/signin.mjs';
import { timeMarkdown } from '../src/components/figures/time.mjs';
import { publicMarkdown } from '../src/components/figures/public.mjs';
import { writeMarkdown } from '../src/components/figures/write.mjs';
import { draughtMarkdown } from '../src/components/figures/draught.mjs';
import { proposalsMarkdown } from '../src/components/figures/proposals.mjs';
import { rolesMarkdown } from '../src/components/figures/roles.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src', 'content', 'docs');
const DIST = join(ROOT, 'dist');
// The docs' address, astro.config.mjs's `site`: the canonical, og:url and sitemap rules below match
// it. scripts/verify-urls.mjs holds the built pages to the same address, so a `site` that moves
// without this line fails the gate.
const SITE_RE = 'https://docs\\.onlyworlds\\.com';

if (!existsSync(DIST)) { console.error('postbuild: no dist/ (run astro build first)'); process.exit(2); }

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

let moved = 0;
const movedDirs = [];
for (const file of walk(CONTENT)) {
  const rel = relative(CONTENT, file).replace(/\\/g, '/');
  const m = rel.match(/^(.+)\/index\.mdx?$/);
  if (!m) continue;
  const dir = m[1].toLowerCase();
  const from = join(DIST, `${dir}.html`);
  const to = join(DIST, dir, 'index.html');
  if (existsSync(to)) {
    console.error(`postbuild: ${dir}/index.html already exists; refusing to keep two forms of one page`);
    process.exit(1);
  }
  if (!existsSync(from)) {
    console.error(`postbuild: expected ${dir}.html for ${rel}, found none`);
    process.exit(1);
  }
  mkdirSync(join(DIST, dir), { recursive: true });
  renameSync(from, to);
  movedDirs.push(dir);
  moved++;
}

// Starlight writes its own links (sidebar, pagination, breadcrumbs) as /<dir>.html under
// build.format 'file'. For the pages just moved, that file no longer exists: point those links
// at /<dir>/ instead (verify-urls.mjs resolves every internal link the way Pages does).
// starlight-page-actions links each page's Markdown twin as <page url>.md, which under 'file'
// gives /x.html.md; the twin is written at /x.md. Its "Open in Claude/ChatGPT" links carry the page
// URL encoded in ?q=, so a moved page's /<dir>.html needs rewriting there too.
let rewrites = 0;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const count = (fn) => (...a) => { rewrites++; return fn(...a); };
const rules = [[/(href=["'][^"']*?)\.html\.md(?=[#?"'])/g, count((_, pre) => `${pre}.md`)]];
if (movedDirs.length) {
  const dirs = movedDirs.map(esc).join('|');
  rules.push([new RegExp(`(href=["'])/(${dirs})\\.html(?=[#?"'])`, 'g'), count((_, pre, d) => `${pre}/${d}/`)]);
  const enc = movedDirs.map((d) => esc(encodeURIComponent('/' + d))).join('|');
  rules.push([new RegExp(`(${enc})\\.html(?=%20|&|"|')`, 'g'), count((_, d) => `${d}${encodeURIComponent('/')}`)]);
  // canonical and og:url carry the absolute form; the sitemap lists section pages without the slash
  rules.push([new RegExp(`(${SITE_RE}/)(${dirs})\\.html(?=["'#?])`, 'g'), count((_, h, d) => `${h}${d}/`)]);
  rules.push([new RegExp(`(<loc>${SITE_RE}/)(${dirs})(?=</loc>)`, 'g'), count((_, h, d) => `${h}${d}/`)]);
}
// A page's canonical and og:url take the sitemap's bare form (/x, not /x.html), so every page has
// one address across the sitemap, llms.txt and its own head. Runs after the
// moved-page rule above, which has already turned those into /<dir>/.
// (index.html first: the home page's canonical is /, not /index)
rules.push([new RegExp(`((?:<link rel="canonical" href|<meta property="og:url" content)="${SITE_RE}/(?:[^"]*/)?)index\\.html"`, 'g'), count((_, a) => `${a}"`)]);
rules.push([new RegExp(`(<link rel="canonical" href="${SITE_RE}/[^"]*?)\\.html"`, 'g'), count((_, a) => `${a}"`)]);
rules.push([new RegExp(`(<meta property="og:url" content="${SITE_RE}/[^"]*?)\\.html"`, 'g'), count((_, a) => `${a}"`)]);
for (const file of walk(DIST)) {
  if (!file.endsWith('.html') && !/sitemap.*\.xml$/.test(file)) continue;
  const html = readFileSync(file, 'utf8');
  let next = html;
  for (const [re, fn] of rules) next = next.replace(re, fn);
  if (next !== html) writeFileSync(file, next);
}
// Each page names its Markdown twin in <head>, so an agent that fetched the HTML can find the lean
// copy without guessing the path (the AI-agent reader, round 1). Twins are written by page-actions:
// /x.html -> /x.md, /dir/index.html -> /dir.md, /index.html -> /index.md.
let alternates = 0;
for (const file of walk(DIST)) {
  if (!file.endsWith('.html')) continue;
  const rel = relative(DIST, file).replace(/\\/g, '/');
  const twin = rel === 'index.html' ? 'index.md' : rel.endsWith('/index.html') ? rel.slice(0, -'/index.html'.length) + '.md' : rel.slice(0, -5) + '.md';
  if (!existsSync(join(DIST, twin))) continue;
  const html = readFileSync(file, 'utf8');
  if (html.includes('type="text/markdown"')) continue;
  const next = html.replace('</head>', `<link rel="alternate" type="text/markdown" href="/${twin}"></head>`);
  if (next !== html) { writeFileSync(file, next); alternates++; }
}
// A figure is a component in the page's MDX, and page-actions writes the twin from the source, so
// the twin would carry the bare tag (<CategoryLinks />). Each tag becomes the figure's text, from
// the same module the figure draws from. A component tag with no text here fails the build.
const FIGURE_TEXT = {
  CategoryLinks: () => categoryLinksMarkdown(FIELD_SCHEMA, ELEMENT_TYPES, ELEMENT_LABELS),
  CategoryFields: () => categoryFieldsMarkdown(FIELD_SCHEMA, ELEMENT_TYPES, ELEMENT_GROUPS, GROUP_ORDER),
  FourNouns: fourNounsMarkdown,
  ErrorFamilies: () => errorFamiliesMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'error-codes.json'), 'utf8'))),
  PagePalettes: () => pagePalettesMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'palettes.json'), 'utf8'))),
  FolderExample: () => folderExampleMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'folder-example.json'), 'utf8'))),
  ApiCallers: () => apiCallersMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'callers.json'), 'utf8')), ELEMENT_TYPES),
  SigninSteps: () => signinMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'signin.json'), 'utf8'))),
  TimeLadder: () => timeMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'time.json'), 'utf8'))),
  PublicView: () => publicMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'public.json'), 'utf8')), JSON.parse(readFileSync(join(ROOT, 'contract', 'callers.json'), 'utf8')), ELEMENT_TYPES, ELEMENT_LABELS),
  WriteBody: () => writeMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'write.json'), 'utf8')), ELEMENT_LABELS),
  DraughtRead: () => draughtMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'draught.json'), 'utf8'))),
  ProposalLife: () => proposalsMarkdown(JSON.parse(readFileSync(join(ROOT, 'contract', 'proposals.json'), 'utf8'))),
  RolesView: () => rolesMarkdown(...['members.mdx', 'hidden.md', 'public.mdx'].map((f) => readFileSync(join(CONTENT, 'docs', 'development', 'api', f), 'utf8'))),
};
// page-actions writes each twin through tidymd 0.2.0's cleanStarlightMarkdown, whose MDX import
// stripper is not anchored to a line: a prose "import" (an "import that makes its ids from a
// source") is taken for an import statement and everything up to the next `from '…'` or `from "…"`
// is dropped from the twin (2,311 characters of the folders page, live until 2026-12-05). A page
// whose source holds such a prose "import" gets its twin written again here, from the same source
// through the same function, the prose word shielded so only a real import line at a line's start
// is stripped. A twin that is not where the plugin writes it fails the build.
const { cleanStarlightMarkdown } = await import('tidymd');
const TIDY_IMPORT = /(```[\s\S]*?```)|import\s+[\s\S]*?from\s+['"].*?['"];?\s*/g;
const REAL_IMPORT = /^import\s+[^\n]*\sfrom\s+['"][^'"\n]+['"];?[ \t]*$/;
const SHIELD = '';
let twinsRepaired = 0;
for (const file of walk(CONTENT)) {
  const ext = file.match(/\.(mdx?)$/)?.[1];
  if (!ext) continue;
  const src = readFileSync(file, 'utf8');
  const eaten = [...src.matchAll(TIDY_IMPORT)].some((m) => {
    if (m[1]) return false;
    const atLineStart = m.index === 0 || src[m.index - 1] === '\n';
    return !(atLineStart && REAL_IMPORT.test(m[0].trimEnd()));
  });
  if (!eaten) continue;
  if (/^slug:/m.test(src.split(/\r?\n---/)[0])) { console.error(`postbuild: ${relative(CONTENT, file)} sets a slug; the twin repair reads only the source path`); process.exit(1); }
  const rel = relative(CONTENT, file).replace(/\\/g, '/').replace(/\.mdx?$/, '');
  const twin = join(DIST, rel === 'index' ? 'index.md' : rel.endsWith('/index') ? rel.slice(0, -'/index'.length) + '.md' : rel + '.md');
  if (!existsSync(twin)) { console.error(`postbuild: ${relative(CONTENT, file)}'s twin is not at ${relative(DIST, twin)}, where the repair writes it`); process.exit(1); }
  // Shield every "import" that is not a real import line, outside fenced code as well (tidymd skips
  // a fence only when its match starts at the fence), then lift the shield from the result.
  const shielded = src.split('\n').map((line) => (REAL_IMPORT.test(line) ? line : line.replace(/import/g, `imp${SHIELD}ort`))).join('\n');
  const text = cleanStarlightMarkdown(shielded, { frontmatter: 'title-as-heading', internalLinks: { mode: 'preserve' } }).split(SHIELD).join('');
  writeFileSync(twin, text);
  twinsRepaired++;
}
console.log(`postbuild: ${twinsRepaired} twin(s) written again past tidymd's unanchored import stripper`);
let figureTexts = 0;
for (const file of walk(DIST)) {
  if (!file.endsWith('.md')) continue;
  const md = readFileSync(file, 'utf8');
  const next = md.replace(/^<([A-Z][A-Za-z]*) \/>$/gm, (tag, name) => {
    if (!FIGURE_TEXT[name]) {
      console.error(`postbuild: ${relative(DIST, file)} carries ${tag}, and FIGURE_TEXT has no text for it`);
      process.exit(1);
    }
    figureTexts++;
    return FIGURE_TEXT[name]();
  })
    // An MDX page's own comments ({/* … */} on a line of their own, the errors table's markers)
    // and its escaped braces (\{world_id\}, which MDX needs and Markdown does not) are source,
    // not text: the twin drops the one and unescapes the other. A limit marker sits inside a line
    // (verify-limits.mjs), in either page form: the twin drops it and the space before it. A run
    // marker (src/run/marker.mjs) is a line of its own under a sample: the twin drops the line.
    // A doors marker (verify-limits.mjs) sits inside a line as a limit marker does.
    .replace(/^\{\/\*.*\*\/\}\n/gm, '')
    .replace(/ ?(\{\/\*\s*(?:limit|doors):[^*]*\*\/\}|<!--\s*(?:limit|doors):[^>]*-->)/g, '')
    .replace(/^<!--\s*run:.*-->[ \t]*\r?\n/gm, '')
    // Any other comment on a line of its own (the changelog's "no docs change" notes the sweep
    // reads in the source) is hidden on the page, so the twin drops it too.
    .replace(/^<!--[^\n]*-->[ \t]*\r?\n/gm, '')
    .replace(/\\([{}])/g, '$1');
  // A search-weight wrapper (the changelog's, so it stops leading the site's search) tells the
  // search index how much a page counts; it is no text, so the twin drops its opening line and
  // the closing tag at the file's end, in that file only.
  const WEIGHT = /^<div data-pagefind-weight="[0-9.]+">[ \t]*\r?\n(?:\r?\n)?/m;
  const unwrapped = WEIGHT.test(next) ? next.replace(WEIGHT, '').replace(/\r?\n<\/div>[ \t]*\r?\n?$/, '\n') : next;
  if (unwrapped !== md) writeFileSync(file, unwrapped);
}
// A code block's lines are block <div class="ec-line"> with no newline between them, so a reader
// that takes the page's text (an agent's fetch, a tag-stripper) gets each block as one line.
// A hidden newline between lines keeps the breaks in the text. It stays hidden only through
// ow.css's `.expressive-code span[hidden]` rule: Expressive Code's display: revert reset shows a
// bare [hidden] span, and every code line got a blank line under it (2026-10-09 to 10-28).
let codeBreaks = 0;
const lineGap = '</div></div><div class="ec-line">';
for (const file of walk(DIST)) {
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(file, 'utf8');
  if (!html.includes(lineGap)) continue;
  const next = html.split(lineGap).join(`</div></div><span hidden>\n</span><div class="ec-line">`);
  codeBreaks += html.split(lineGap).length - 1;
  writeFileSync(file, next);
}
const hidesBreaks = /\.expressive-code span\[hidden\]\{display:none\}/;
if (codeBreaks && !walk(DIST).some((f) => f.endsWith('.css') && hidesBreaks.test(readFileSync(f, 'utf8')))) {
  console.error(`postbuild: ${codeBreaks} hidden code line break(s) written, and no built stylesheet hides them (${hidesBreaks}): every code line would show a blank line under it`);
  process.exit(1);
}
// GitHub Pages answers /x for a directory x with a 301 to /x/, and /x/ needs x/index.html. A
// directory that holds pages but no index of its own (a namespace, such as /docs) would 301 to a
// 404. Each one serves a copy of the page that stands for it; the copy keeps that page's canonical,
// so the page still has one address. A new such directory fails the build until it is named here.
// A directory with a page of its own name beside it (x.html) needs none: Pages serves x.html for /x
// (production, 2026-10-17: /docs/schema/element_categories answers 200).
const DIR_INDEX = {
  docs: 'index.html',
  api: 'docs/development/api-reference.html',
  'docs/development/api': 'docs/development/api-reference.html',
};
const holdsPages = (d) => readdirSync(d).some((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? holdsPages(p) : f.endsWith('.html');
});
const dirs = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? [p, ...dirs(p)] : [];
});
let dirIndexes = 0;
for (const d of dirs(DIST)) {
  if (existsSync(join(d, 'index.html')) || existsSync(`${d}.html`) || !holdsPages(d)) continue;
  const rel = relative(DIST, d).replace(/\\/g, '/');
  const from = DIR_INDEX[rel];
  if (!from) {
    console.error(`postbuild: ${rel}/ holds pages but no index.html, so /${rel} would answer 404: name the page it serves in DIR_INDEX`);
    process.exit(1);
  }
  if (!existsSync(join(DIST, from))) {
    console.error(`postbuild: DIR_INDEX names ${from} for ${rel}/, and the build has no such page`);
    process.exit(1);
  }
  writeFileSync(join(d, 'index.html'), readFileSync(join(DIST, from)));
  dirIndexes++;
}
// Every other page is a file, x.html, so /x/ (a trailing slash someone typed or linked) answers the
// 404 page. In a browser that page sends /x/ on to /x, once (a second visit to the same /x stays,
// so a path that is truly missing cannot loop).
const slashFix = '<script data-ow-slash>(function(){var p=location.pathname;if(p.length<2||p.slice(-1)!=="/")return;' +
  'var t=p.replace(/\\/+$/,"");try{if(sessionStorage.getItem("ow-slash")===t)return;sessionStorage.setItem("ow-slash",t)}catch(e){}' +
  'location.replace(t+location.search+location.hash)})();</script>';
const page404 = join(DIST, '404.html');
const html404 = readFileSync(page404, 'utf8');
if (!html404.includes('data-ow-slash')) {
  const next = html404.replace('</head>', `${slashFix}</head>`);
  if (next === html404) { console.error('postbuild: 404.html has no </head> for the trailing-slash script'); process.exit(1); }
  writeFileSync(page404, next);
}
// starlight-llms-txt opens llms-full.txt, llms-small.txt and each _llms-txt/<set>.txt with a line
// <SYSTEM>…</SYSTEM> (its generator.ts). Agent harnesses read a SYSTEM tag in fetched text as an
// injection attempt, so that first line becomes the plain sentence inside it, with a full stop. A
// .txt in dist/ that still holds <SYSTEM> afterwards (a new file, a moved line) fails the build.
let systemLines = 0;
for (const file of walk(DIST)) {
  if (!file.endsWith('.txt')) continue;
  const text = readFileSync(file, 'utf8');
  const next = text.replace(/^<SYSTEM>([^\n]*?)<\/SYSTEM>/, (_, s) => {
    systemLines++;
    const t = s.trim();
    return /[.!?]$/.test(t) ? t : `${t}.`;
  });
  if (next !== text) writeFileSync(file, next);
}
const stillSystem = walk(DIST).filter((f) => f.endsWith('.txt') && readFileSync(f, 'utf8').includes('<SYSTEM>'));
if (stillSystem.length) {
  console.error(`postbuild: ${stillSystem.map((f) => relative(DIST, f).replace(/\\/g, '/')).join(', ')} still hold(s) <SYSTEM>, which an agent reads as an injection attempt: write it as plain text`);
  process.exit(1);
}
// llms.txt lists the documentation sets, and an agent that fetches the sensible-sounding one can get
// megabytes that its fetch tool then cuts without saying where (2.06 MB complete, 1.42 MB abridged on
// 2026-12-03). Each set's size goes beside its link, read from the built file, so it is never stale.
// A set line whose file is not in dist/, or a llms.txt with no set line at all, fails the build.
const llmsPath = join(DIST, 'llms.txt');
const llms = readFileSync(llmsPath, 'utf8');
const setsAt = llms.indexOf('\n## Documentation Sets\n');
if (setsAt < 0) { console.error('postbuild: llms.txt has no "## Documentation Sets" section to size'); process.exit(1); }
const sizeOf = (bytes) => (bytes >= 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
let sized = 0;
const missingSets = [];
// A size already there (postbuild run twice on one build) is replaced, never doubled.
const setsPart = llms.slice(setsAt).replace(/^(- \[[^\]]+\]\(https:\/\/docs\.onlyworlds\.com\/([^)\s]+\.txt)\))(?: \([0-9.]+ [KM]B\))?/gm, (line, link, path) => {
  const file = join(DIST, path);
  if (!existsSync(file)) { missingSets.push(path); return line; }
  sized++;
  return `${link} (${sizeOf(statSync(file).size)})`;
});
if (missingSets.length) { console.error(`postbuild: llms.txt lists set(s) not in the build: ${missingSets.join(', ')}`); process.exit(1); }
if (!sized) { console.error('postbuild: llms.txt\'s Documentation Sets held no set line to size'); process.exit(1); }
writeFileSync(llmsPath, llms.slice(0, setsAt) + setsPart);
console.log(`postbuild: ${sized} documentation set(s) in llms.txt carry their size`);
console.log(`postbuild: ${moved} folder page(s) moved to <dir>/index.html; ${rewrites} link(s) to them rewritten to <dir>/; ${alternates} page(s) name their Markdown twin; ${figureTexts} figure(s) written into their twin as text; ${codeBreaks} code line break(s) kept in the text; ${dirIndexes} directory index(es) copied; 404.html sends a trailing slash on; ${systemLines} llms text(s) open with a plain sentence, not a SYSTEM tag`);
