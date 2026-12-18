// The main site's bar kit (src/assets/bar/kit.json, vendored unchanged and held by scripts/verify-bar-kit.mjs), read
// once for the header (SiteTitle.astro) and the phone menu (MobileMenuFooter.astro).
import kit from '../../assets/bar/kit.json';
import owmark from '../../assets/bar/owmark.svg?raw';
import newWorld from '../../assets/bar/nw-d.svg?raw';
import island from '../../assets/bar/island.webp';

export { kit, island };

// kit.json's colours, and the sizes of the marks inside their rings, set as an inline style on each .ow-nav (its
// vars.selector), so a new kit needs no CSS edit.
if (kit.vars.selector !== '.ow-nav') throw new Error(`bar kit: vars.selector is ${kit.vars.selector}, this site sets .ow-nav`);
const { home, yours } = kit.px.logos;
const sizes = { '--ow-mark-home': home.size, '--ow-mark-yours': yours.size, '--ow-ring-outside-home': home.ring_outside.px };
for (const [k, v] of Object.entries(sizes)) if (!Number.isFinite(v)) throw new Error(`bar kit: ${k} is ${v}, not a number of pixels`);
export const vars = [
  ...Object.entries(kit.vars.set).map(([k, v]) => `${k}:${v}`),
  ...Object.entries(sizes).map(([k, v]) => `${k}:${v}px`),
].join(';');

// The two marks are inlined (so currentColor reaches them) and hidden from assistive tech: each link names itself.
const inline = (svg: string) =>
  svg.trim().replace(/^<svg\b([^>]*)>/, (_, a: string) => `<svg${a.replace(/\s(?:role|aria-label)="[^"]*"/g, '')} aria-hidden="true" focusable="false">`);
export const marks: Record<string, string> = { home: inline(owmark), yours: inline(newWorld) };

export const islandWidth = kit.px.logos.sikelia.width;
export const islandHeight = Math.round((island.height * islandWidth) / island.width);

export const worlds = kit.row.map((key) => ({
  key,
  href: kit.href[key as keyof typeof kit.href],
  name: kit.words.names[key as keyof typeof kit.words.names],
}));
for (const w of worlds) if (!w.href || !w.name) throw new Error(`bar kit: world ${w.key} has no href or name`);

// Below this viewport width the row leaves the header for the phone menu, as the main site moves it into its own.
export const PHONE_ROW_BELOW = 420;
