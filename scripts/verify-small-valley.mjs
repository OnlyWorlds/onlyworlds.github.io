/**
 * The example tool at /small-valley, run as a browser runs it but with no page: its valleys are made
 * for many numbers, each is written with the plain script of the pinned @onlyworlds/sdk, and the world is read back
 * with the package's own reader. Every link must name an element of the type its field asks for, every point must
 * lie on the Map, and a second export must be the same bytes. The part shown on "Add an export to your tool" must
 * be the file's own words (`--write` copies it there).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { FIELD_SCHEMA, OwV2Client, readWorldFile } from '@onlyworlds/sdk';
import { folderFetch } from '@onlyworlds/sdk/folder';

const FILE = 'public/small-valley.html', PAGE = 'src/content/docs/docs/development/add-an-export.md';
const VALLEYS = 60;
const problems = [];
const text = (p) => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const file = text(FILE);
const { version } = JSON.parse(readFileSync('node_modules/@onlyworlds/sdk/package.json', 'utf8'));

const asked = /@onlyworlds\/sdk@([^/]+)\/dist\/world-file\.global\.js/.exec(file)?.[1];
if (!/^\d+\.\d+\.\d+$/.test(asked ?? '')) problems.push(`the script it loads names no exact version: ${asked}`);
else if (asked.split('.')[0] !== version.split('.')[0]) problems.push(`it loads SDK ${asked}, and these docs pin ${version}: another major version`);

const start = file.indexOf('/** Every list below is one type of element.'), end = file.indexOf('\nfunction toWorldFile(v)');
const part = start < 0 || end < start ? null : file.slice(start, end).trim();
if (!part) problems.push('CANNOT SEE: the part that makes the world is not found in the file');
const shown = /```js\n\/\*\* Every list below is one type of element\.[\s\S]*?\n```/;
if (part && process.argv.includes('--write')) {
  if (!shown.test(text(PAGE))) { console.log(`verify-small-valley: CANNOT SEE: ${PAGE} has no block to write`); process.exit(2); }
  writeFileSync(PAGE, text(PAGE).replace(shown, () => '```js\n' + part + '\n```'));
}
if (part && !text(PAGE).includes('```js\n' + part + '\n```')) problems.push(`${PAGE} does not show the file's own toWorld: copy it again`);

const script = [...file.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
const cut = script.indexOf('// ============================================================ 3. The page');
if (cut < 0) { console.log('verify-small-valley: CANNOT SEE: the file has no part 3'); process.exit(2); }
// A plain script's own functions are the window's: one of these names would take the browser's away (`open` did).
for (const [, name] of script.matchAll(/^(?:async )?function (\w+)/gm)) if (['open', 'close', 'stop', 'print', 'find', 'focus', 'blur', 'scroll', 'alert', 'confirm', 'prompt', 'fetch', 'name', 'status'].includes(name)) problems.push(`function ${name} takes the window's own ${name}`);
const box = vm.createContext({ TextEncoder, TextDecoder, Uint8Array, crypto: globalThis.crypto });
vm.runInContext(text('node_modules/@onlyworlds/sdk/dist/world-file.global.js'), box);
vm.runInContext(script.slice(0, cut), box);

const BASE = new Set(['id', 'name', 'description', 'supertype', 'subtype', 'image_url', 'type', 'created_at', 'updated_at', 'world', 'element_type', 'element_id']);
let elements = 0, links = 0; const met = new Set();
for (let seed = 1; seed <= VALLEYS; seed++) {
  const say = (what) => problems.push(`valley ${seed}: ${what}`);
  try {
    const write = () => vm.runInContext(`toWorldFile({ ...makeValley(${seed}), worldId: '0695db52-5433-7332-8000-db7fe10da375' })`, box);
    const bytes = write();
    if (!Buffer.from(bytes).equals(Buffer.from(write()))) say('a second export is not the same file');
    const { files } = readWorldFile(new Uint8Array(bytes));
    // As written, before a reader passes over what it does not know.
    for (const f of files) {
      const type = /^elements\/(\w+)\//.exec(f.path)?.[1];
      if (type) for (const field of Object.keys(JSON.parse(new TextDecoder().decode(f.data)))) if (!FIELD_SCHEMA[type][field] && !BASE.has(field) && !/^(x|atlas)_/.test(field)) say(`${type} has no field ${field}`);
    }
    const client = new OwV2Client({ fetch: folderFetch(files) });
    const types = ['map', 'location', 'pin', 'zone', 'marker', 'institution', 'character', 'relation'], all = new Map();
    for (const type of types) { const rows = await client.list(type, { limit: 1000 }); for (const el of rows.data) all.set(el.id, { type, el }); }
    const board = [...all.values()].find((x) => x.type === 'map')?.el;
    if (!board) { say('no Map'); continue; }
    for (const { type, el } of all.values()) {
      met.add(type); elements++;
      if (!el.name || /undefined|NaN|\{\w\}/.test(JSON.stringify(el))) say(`${type} ${JSON.stringify(el.name)} holds a gap: ${JSON.stringify(el).slice(0, 160)}`);
      if (type === 'pin' || type === 'marker') if (!(el.x >= 0 && el.y >= 0 && el.x <= board.width && el.y <= board.height)) say(`${type} ${el.name} lies off the Map at ${el.x}, ${el.y}`);
      if (type === 'pin' && all.get(el.element_id)?.type !== 'location') say(`the Pin ${el.name} stands for no Location`);
      for (const [field, value] of Object.entries(el)) {
        const target = FIELD_SCHEMA[type][field]?.target;
        if (target) for (const id of [value ?? []].flat()) { links++; if (target === 'any' ? !all.has(id) : all.get(id)?.type !== target) say(`${type}.${field} names ${id}, which is no ${target}`); }
      }
    }
    if ([...all.values()].filter((x) => x.type === 'location').length < 4) say('fewer than four villages');
  } catch (e) { say(e.message); }
}
if (!links) problems.push('CANNOT SEE: no link was read');
if (problems.length) { for (const p of problems.slice(0, 20)) console.log(`  FAIL ${p}`); console.log(`verify-small-valley: FAIL: ${problems.length}`); process.exit(1); }
console.log(`verify-small-valley: PASS: ${VALLEYS} valleys, ${elements} elements of ${met.size} types, written with @onlyworlds/sdk ${version} and read back, ${links} links each to its own type; the page shows the file's own words`);
