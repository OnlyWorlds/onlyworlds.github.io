/**
 * The example on "Add an export to your tool", run as its reader runs it: the page's own HTML block is read, the
 * plain script of the pinned @onlyworlds/sdk is run with no module loader, and the block's script after it. The
 * world it writes must hold what the page says, twice the same, and come back as the map it was.
 */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { folderFetch } from '@onlyworlds/sdk/folder';
import { OwV2Client, readWorldFile } from '@onlyworlds/sdk';

const PAGE = 'src/content/docs/docs/development/add-an-export.md';
const problems = [];
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) problems.push(`${what}: ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`); };

const html = /```html\n([\s\S]*?)\n```/.exec(readFileSync(PAGE, 'utf8').replaceAll('\r\n', '\n'))?.[1];
if (!html) { console.log(`verify-export-example: CANNOT SEE: ${PAGE} has no html block`); process.exit(2); }
const { version } = JSON.parse(readFileSync('node_modules/@onlyworlds/sdk/package.json', 'utf8'));
const src = /<script src="([^"]+)"><\/script>/.exec(html)?.[1];
same('the script the page loads', src, `https://cdn.jsdelivr.net/npm/@onlyworlds/sdk@${version.split('.')[0]}/dist/world-file.global.js`);

const pressed = {}; const opened = []; const files = [];
const element = (id) => (pressed[id] ??= { click() {} });
const box = vm.createContext({
  TextEncoder, TextDecoder, Uint8Array, crypto: globalThis.crypto, btoa, console,
  Blob: class { constructor(parts) { files.push(parts[0]); } }, URL: { createObjectURL: () => 'blob:' },
  document: { getElementById: element, createElement: () => ({ click() {} }) },
  window: { open: (u) => opened.push(u) }, alert: (t) => problems.push(`an alert: ${t}`),
});
vm.runInContext(readFileSync('node_modules/@onlyworlds/sdk/dist/world-file.global.js', 'utf8'), box);
const code = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
vm.runInContext(code, box);
const before = JSON.parse(vm.runInContext('JSON.stringify(map)', box));

pressed.export.onclick(); pressed.export.onclick(); pressed.atlas.onclick(); pressed.atlas.onclick();
same('files written', files.length, 2);
same('a second export', Buffer.from(files[1]).equals(Buffer.from(files[0])), true);
// A link opens as a new world each time: what each holds is the exported world, and no id is in two of them.
const linked = opened.map((u) => /^https:\/\/atlas\.onlyworlds\.com\/#\/take\/([A-Za-z0-9_-]+)$/.exec(u)?.[1]).map((p) => p && new Uint8Array(Buffer.from(p, 'base64url')));
same('links to Atlas', [linked.length, linked.every(Boolean)], [2, true]);
const told = [new Uint8Array(files[0]), ...linked].map((bytes) => {
  let text = readWorldFile(bytes).files.filter((f) => f.path.endsWith('.json')).map((f) => new TextDecoder().decode(f.data)).join('\n');
  const ids = [...new Set(text.match(/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}/g))];
  ids.forEach((id, i) => { text = text.replaceAll(id, `id ${i}`); });
  return { text: text.split('\n').sort().join('\n').replace(/id \d+/g, 'id'), ids };
});
same('what a link holds beside its ids', told.map((t) => t.text === told[0].text), [true, true, true]);
same('ids in two of the three worlds', told.flatMap((t) => t.ids).length - new Set(told.flatMap((t) => t.ids)).size, 0);

const client = new OwV2Client({ fetch: folderFetch(readWorldFile(new Uint8Array(files[0])).files) });
const all = async (type) => (await client.list(type)).data;
const [board] = await all('map'); const pins = await all('pin');
const locations = new Map((await all('location')).map((l) => [l.id, l]));
same('the Map', [board?.name, board?.width, board?.height], [before.title, before.width, before.height]);
same('each Pin on its Location', pins.map((p) => [locations.get(p.element_id)?.name, p.map === board?.id, p.x, p.y]).sort(),
  before.places.map((p) => [p.name, true, p.x, before.height - p.y]).sort());

await pressed.import.onchange({ target: { files: [{ arrayBuffer: async () => new Uint8Array(files[0]).buffer }] } });
const after = JSON.parse(vm.runInContext('JSON.stringify(map)', box));
const plain = (m) => [m.title, m.width, m.height, m.places.map(({ key, ...p }) => p).sort((a, b) => a.name.localeCompare(b.name))];
same('the map read back', plain(after), plain(before));
same('a map read back is a new world', 'worldId' in after, false);

if (problems.length) { for (const p of problems) console.log(`  FAIL ${p}`); console.log(`verify-export-example: FAIL: ${problems.length}`); process.exit(1); }
console.log(`verify-export-example: PASS: the page's example, on @onlyworlds/sdk ${version}, writes ${before.places.length} Locations on their Map, twice the same, and reads them back`);
