/**
 * The page at /drawn-map, run with no browser: its own reader of an AI's answer, its reader of a table's answers and
 * its maker of world files, on the sample it serves and on answers written to break them. Each world is written with the
 * plain script of the pinned @onlyworlds/sdk and read back with the package's own reader: every spot must stand on the
 * Map where the photo has it (y turned over), every link must name an element of the type its field asks for, every
 * answer must be there letter for letter, and the photo byte for byte. What it can't see: how the page looks, a press, a share.
 *
 *   node scripts/verify-drawn-map.mjs [another copy of the page, for a planted fault]
 */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { FIELD_SCHEMA, OwV2Client, readWorldFile } from '@onlyworlds/sdk';
import { folderFetch } from '@onlyworlds/sdk/folder';

const FILE = process.argv[2] ?? 'public/drawn-map.html';
const problems = [];
const text = (p) => readFileSync(p, 'utf8').replaceAll('\r\n', '\n');
const blind = (why) => { console.log(`verify-drawn-map: CANNOT SEE: ${why}`); process.exit(2); };
const file = text(FILE);
const { version } = JSON.parse(text('node_modules/@onlyworlds/sdk/package.json'));

const asked = /@onlyworlds\/sdk@([^/]+)\/dist\/world-file\.global\.js/.exec(file)?.[1];
if (!/^\d+\.\d+\.\d+$/.test(asked ?? '')) problems.push(`the script it loads names no exact version: ${asked}`);
else if (asked.split('.')[0] !== version.split('.')[0]) problems.push(`it loads SDK ${asked}, and these docs pin ${version}: another major version`);

const script = [...file.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
const from = script.indexOf('const LANDS ='), to = script.indexOf('// ============================================================ 4. The page');
if (from < 0 || to < from) blind('the page has no part 2 and 3 where this looks for them');
// A plain script's own functions are the window's: one of these names would take the browser's away.
for (const [, name] of script.matchAll(/^(?:async )?function (\w+)/gm)) if (name in { open: 1, close: 1, stop: 1, print: 1, find: 1, focus: 1, blur: 1, scroll: 1, alert: 1, confirm: 1, prompt: 1, fetch: 1, name: 1, status: 1 }) problems.push(`its function ${name} replaces the browser's own`);
const ids = new Set([...file.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
for (const [, id] of script.matchAll(/\$\('(\w+)'\)/g)) if (!ids.has(id)) problems.push(`it asks for #${id}, which is not on the page`);

const box = vm.createContext({ TextEncoder, TextDecoder, Uint8Array, Date });
vm.runInContext(text('node_modules/@onlyworlds/sdk/dist/world-file.global.js'), box);
vm.runInContext(`${script.slice(from, to)}\nglobalThis.page = { readAnswer, readAnswers, readKept, toWorldFile };`, box);
const { readAnswer, readAnswers, readKept, toWorldFile } = box.page;

const ID = '0192a000-aaaa-4bbb-8ccc-000000000001', W = 1600, H = 1200;
const picture = new Uint8Array(readFileSync('public/drawn-map-sample.jpg'));
const TABLE = [
  { x: 0.4, y: 0.5, title: 'Who lives here?', text: 'a bear called toast. he has a "hat"' }, { x: 0.41, y: 0.5, title: 'And next door?', text: 'nobody 🌧' },
  { x: 0.9, y: 0.05, title: 'What swims out there?', text: 'the drownd\npeople' }, { x: 0.2, y: 0.2, title: 'Not answered', text: '  ' },
];
const TITLE = JSON.stringify({ title: 'Titled', places: [{ name: 'Harbour', x: 0.1, y: 0.4 }], regions: [{ name: '', what: 'land', points: [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]] }, { name: '', what: 'lake', points: [[0.35, 0.45], [0.45, 0.45], [0.45, 0.55], [0.35, 0.55]] }], lines: [] });
const ISLANDS = JSON.stringify({ title: '', places: [{ name: 'Pell', x: 0.5, y: 0.5 }], regions: [{ name: 'Big', what: 'island', points: [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9]] }, { name: 'Small', what: 'island', points: [[0, 0.9], [0.05, 0.9], [0.05, 0.95]] }], lines: [] });
const WORLDS = [['the sample', text('public/drawn-map-sample.json')], ['a title for a land with no name', TITLE], ['every coast an island', ISLANDS], ['one spot', '{"places":[{"name":"<b>Low</b> Ferry","x":0,"y":1}]}']];

let elements = 0, links = 0;
for (const [what, answer] of WORLDS) {
  const say = (p) => problems.push(`${what}: ${p}`);
  try {
    const read = readAnswer(answer), told = readAnswers(JSON.stringify(TABLE));
    if (told.rows.length !== 3 || told.open !== 1) say(`of four answers, one empty, it kept ${told.rows.length} and counted ${told.open} open`);
    const { files } = readWorldFile(new Uint8Array(toWorldFile(ID, read, W, H, picture, told.rows)));
    const photo = files.find((f) => f.path.endsWith('/map.jpg'));
    if (!photo || !Buffer.from(photo.data).equals(Buffer.from(picture))) say('the photo is not in the file as it was');
    const client = new OwV2Client({ fetch: folderFetch(files) }), all = new Map();
    for (const type of ['map', 'location', 'pin', 'zone', 'marker', 'narrative']) for (const el of (await client.list(type, { limit: 1000 })).data) all.set(el.id, { type, el });
    const of = (type) => [...all.values()].filter((x) => x.type === type).map((x) => x.el), [board] = of('map');
    if (board?.width !== W || board?.height !== H) { say('the Map is not the photo\'s size'); continue; }
    if (!board.name || /undefined|null/.test(board.name)) say(`the Map is called ${board.name}`);
    for (const p of read.places) if (!of('pin').some((pin) => pin.name === p.name && pin.x === Math.round(p.x * W) && pin.y === H - Math.round(p.y * H))) say(`${p.name} has no Pin where the photo has it`);
    const drawn = [...read.regions, ...read.lines];
    if (of('zone').length !== drawn.length || of('marker').length !== drawn.reduce((n, r) => n + r.points.length, 0)) say('an outline or a point of one is missing');
    for (const t of TABLE.filter((x) => x.text.trim())) if (!of('narrative').some((n) => n.name === t.title && n.story === t.text && [n.locations].flat().length === 1)) say(`the answer ${JSON.stringify(t.text)} is not there letter for letter at one Location`);
    for (const { type, el } of all.values()) {
      elements++;
      if (!el.name || /undefined|NaN/.test(JSON.stringify(el))) say(`${type} ${JSON.stringify(el.name)} holds a gap`);
      if ((type === 'pin' || type === 'marker') && !(el.x >= 0 && el.y >= 0 && el.x <= W && el.y <= H)) say(`${type} ${el.name} lies off the Map`);
      for (const [field, value] of Object.entries(el)) {
        const target = FIELD_SCHEMA[type][field]?.target;
        if (target) for (const id of [value ?? []].flat()) { links++; if (target === 'any' ? !all.has(id) : all.get(id)?.type !== target) say(`${type}.${field} names ${id}, which is no ${target}`); }
      }
    }
    const harbour = of('location').find((l) => l.name === read.places[0].name), isle = board.location && all.get(board.location)?.el;
    if (what !== 'one spot' && (!isle || harbour.parent_location !== isle.id)) say('the land is no Location with the first town in it');
    if (what.startsWith('a title') && isle?.name !== 'Titled') say(`the land is called ${isle?.name}`);
    if (what.startsWith('every') && isle?.name !== 'Big') say(`the land is ${isle?.name}`);
  } catch (e) { say(e.message); }
}
// Saved again after something is taken out, everything else keeps its id: the world somebody already opened is the same one.
{
  const ids = (read, told) => { const client = new OwV2Client({ fetch: folderFetch(readWorldFile(new Uint8Array(toWorldFile(ID, read, W, H, picture, told))).files) }); return Promise.all(['location', 'pin', 'zone', 'marker', 'narrative'].map(async (t) => (await client.list(t, { limit: 1000 })).data.map((el) => `${t} ${el.id} ${el.name}`))).then((x) => x.flat()); };
  const read = readAnswer(text('public/drawn-map-sample.json')), told = [...readKept(JSON.stringify({ title: '', w: 10, h: 10, photo: 'data:image/jpeg;base64,AA==', notes: [{ x: 1, y: 9, title: 'One kept', text: 'x' }] })).notes, ...readAnswers(JSON.stringify(TABLE)).rows];
  const before = new Set(await ids(read, told));
  if (before.size !== new Set([...before].map((s) => s.split(' ')[1])).size) problems.push('two elements share an id');
  const rest = { ...read, places: read.places.slice(1), regions: read.regions.filter((r) => r.what === 'land' || r !== read.regions.find((x) => x.what !== 'land')), lines: read.lines.slice(1) };
  const moved = (await ids(rest, told.slice(1))).filter((s) => !before.has(s) && !/ Not far from | A spot on the map$/.test(s));
  if (moved.length) problems.push(`after something is taken out, ${moved.length} others change their id: ${moved[0]}`);
}
const kept = readKept(JSON.stringify({ title: ' Fox Island ', w: 1400, h: 1050, photo: 'data:image/jpeg;base64,AA==', pen: 1, notes: [{ x: 700, y: 105, title: '', text: 'a <b>fox</b> ' }, { x: 9000, y: 1, title: 'off', text: 'x' }, { x: 1, y: 1, title: 'empty', text: ' ' }] }));
if (JSON.stringify([kept.title, kept.notes]) !== JSON.stringify(['Fox Island', [{ nr: 0, kept: true, x: 0.5, y: 0.1, title: 'A note', text: 'a <b>fox</b> ' }]])) problems.push(`a kept island is read as ${JSON.stringify([kept.title, kept.notes])}`);
const REFUSED = [
  [readKept, '', /not an island/], [readKept, '{"w":10,"h":10,"photo":"https://example.com/a.jpg","notes":[]}', /not an island/],
  [readAnswer, 'I can see a lovely map!', /block of code/], [readAnswer, '{"places":[{"na', /cut short/], [readAnswer, '{"places":[{"name":"A","x":512,"y":300}]}', /from 0 to 1/], [readAnswer, '{"title":"x"}', /Nothing/],
  [readAnswers, 'Done!', /no answers/], [readAnswers, '[{"x":0.1,', /cut short/], [readAnswers, '[{"x":4,"y":0.1,"title":"q","text":"a"}]', /None/],
];
for (const [reader, answer, why] of REFUSED) try { reader(answer); problems.push(`${reader.name} takes ${JSON.stringify(answer)}`); } catch (e) { if (!why.test(e.message)) problems.push(`${reader.name} says of ${JSON.stringify(answer)}: ${e.message}`); }
if (!links) blind('no link was read');
if (problems.length) { for (const p of problems.slice(0, 20)) console.log(`  FAIL ${p}`); console.log(`verify-drawn-map: FAIL: ${problems.length}`); process.exit(1); }
console.log(`verify-drawn-map: PASS: ${WORLDS.length} worlds, ${elements} elements and ${links} links written with @onlyworlds/sdk ${version} and read back, ${REFUSED.length} bad answers refused in words. Not checked: how it looks, a press, a share`);
