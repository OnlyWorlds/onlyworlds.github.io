---
title: Reading worlds as a tool
description: "The @onlyworlds/sdk readers that turn a world into what a tool shows: search, lenses, the graph, a world's landing, map space, reading aids, the strand, records, messages, calendars, addresses, the picture of an element in a folder and the Open with menu."
---

These functions, the readers, are part of [`@onlyworlds/sdk`](/docs/development/typescript). Each takes a world you have already read, as the person who will see the result is served it, and gives back what a tool shows: search hits, a lens's reading, a graph, a first picture, map space, the reading aids, a world's story in miniature, a Character's records, messages, dates and links. The last section draws the Open with menu on a page.

Most of them follow a profile: a convention published in schema-dist that every tool reads the same way, so two tools show one world alike ([Profiles](/docs/schema/profiles)).

Installing the package and reading a world are on the [TypeScript SDK](/docs/development/typescript) page; signing in, members and proposed changes on [Accounts, members and sharing](/docs/development/typescript-accounts).

## What every reader takes

The world is `{ elements }`: every element you read, of all 22 types (`mapSpace`, `recordsOf`, `buildWorldIndex` and the calendar readers take the array itself). The demo key reads the sample world:

```typescript
import { OwV2Client, ELEMENT_TYPES } from '@onlyworlds/sdk';

const client = new OwV2Client({ apiKey: '0000000001' });
const elements = [];
for (const type of ELEMENT_TYPES) for await (const el of client.listAll(type)) elements.push(el);
```

Lenses, the graph, the reading aids and the strand also take the viewer, the person the result is for, as `{ rung }` (the argument named `reader` in their signatures). A rung is how much of the world that viewer may see, one of five:

- `owner`: the whole world.
- `co-builder` (since 4.182.0): the whole world as the owner reads it, hidden elements included; the cut counts `anchor_not_visible` and `not_visible` stay the owner's.
- `contributor`: the world less its hidden elements, plus the hidden elements it made, listed in `whole` (since 4.182.0; before, none of the hidden).
- `guest`: only the elements the guest was given, listed in `whole`, and those it knows of only by name, in `known_of`. Hidden beats `known_of`: a hidden element `known_of` names is not in the guest's view at all.
- `public`: the world less its hidden elements and its [room elements](/docs/schema/profiles#room).

Pass the rung of whoever will see the result, so a tool never shows a person more than they may see. An owner can read as another reader with `{ rung: 'owner', as: { rung, … } }`: the view is that reader's, and the owner's two counts stay.

<a id="find-things-in-a-world"></a>

## Find elements in a world

With a world's elements in memory (`elements`, read as in [What every reader takes](#what-every-reader-takes)), `lookupWorld` finds the ones a plain question is about. It uses no model and no network, and runs in a few milliseconds.

```typescript
import { buildWorldIndex, lookupWorld, renderElement } from '@onlyworlds/sdk';

const index = buildWorldIndex(elements); // once per world; each element needs id and type
const hits = lookupWorld(index, 'who runs the mill in Ostvik?');
// hits[0].element, hits[0].reasons: best first, with why each matched
const card = renderElement(hits[0].element, index); // a short text card, links by name
```

Names come first, then supertype and subtype, then one link step in either direction, then the elements' other text, custom fields (`x_*`) included. A card shows a custom field by its own name: `x_eye_colour` reads `eye colour: grey`.

For an answer in a sentence, a signed-in account can use OnlyWorlds' [AI proxy](/docs/development/ai#ask-your-world-without-a-key-of-your-own). It needs an account token ([Accounts, members and sharing](/docs/development/typescript-accounts#sign-in-with-a-password)):

```typescript
import { buildAskContext } from '@onlyworlds/sdk';

const { context, kept, leftOut } = buildAskContext(hits.slice(0, 8), index); // the hits you show, within the proxy's limits
const reply = await account.ai('ask', { world_id: worldId, question, context }, { idempotencyKey: crypto.randomUUID() }); // account: a client with an ow_a_ token
// reply.answer comes from those elements only, or is "The world doesn't say."
```

`kept` says which elements were sent, so the sources you show are the ones the answer used. Keep the idempotency key until the answer lands: a retry under it is answered from the first call and billed nothing ([the AI door](/docs/development/ai#the-ai-door-a-use-by-name)). The older `account.ask({ worldId, question, context })` and `account.sort(...)` still work; both are deprecated since 4.139.0 and leave in 5.0.

`buildAskContext` hands nothing on that a world holds back from an AI: proposed elements (the [review profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/review.md)), [hidden](/docs/development/api/hidden) ones and the room's are left out unless you pass `includeProposed`, `includeHidden` or `includeRoom`, and `leftOut` lists them by id so you can say how many. (Versions before 4.72.0 do not leave them out.)

A proposed element you include carries `[proposed, not yet reviewed]` on its first line (`REVIEW_PROPOSED_LABEL` is the text inside the brackets), and a kept element's link to a left-out one reads as not present, so its name stays out too.

An element counts as proposed when its `x_review_proposed` is present: absent, null and an empty mark (`""`, White_Space only, `[]` or `{}`) are settled. It counts as hidden when `hidden` is anything but absent, null or false. `leftOut` holds three lists, `proposed`, `hidden` and `room`, and an element with several marks is listed once, in the first of hidden, proposed and room whose option is off: a hidden proposed element is listed under `hidden` only, and `includeProposed` alone never sends it.

The proxy's limits are counted after the marks: at most 8 elements, each cut to 2,000 characters (listed in `truncated`), 12,000 in all. `dropped` lists the elements past the 8th, or from the first one the total could not hold, so what is sent is always the top of the list as shown.

Each account has a token rating: the number of AI tokens it may spend on the proxy each day, the same meter the [Council](/docs/tools/council), where the standard is shaped, spends from. Asking spends from it: `reply.tokens_remaining` and `reply.token_rating`, and `reply.remaining` counts the answers of this size still in it. Used up, it throws with `err.isQuotaExceeded`. `account.allowance()` reads the token rating without spending anything: `{ token_rating, tokens_used_today, tokens_remaining, resets_at }`, where `resets_at` is the next midnight UTC. `account.aiUses()` lists the uses the proxy runs ([the AI door](/docs/development/ai#the-ai-door-a-use-by-name)).

The same proxy can also [sort loose notes](/docs/development/ai#sort-notes-into-a-world) into a world. You send a person's notes with a slice, the elements your lookup found for them, and get back rows for the person to review: each row makes an element, adds to one, links two, or asks which of some candidates is meant. Every id in a row comes from the slice, and nothing is written until your app applies what the person accepts:

```typescript
const slice = hits.slice(0, 100).map(({ element: e }) => ({ id: e.id, type: e.type, name: e.name }));
const { rows, not_proposed } = await account.ai('sort', { world_id: worldId, notes: ['Mira moved to Ostvik.'], slice });
// rows: make, add_to, link, or ask (with candidates); one question from the same token rating
```

## Lenses

A lens is a saved way of reading a world: which elements, how far from a starting set, how much of each. It is a Construct with supertype `Lens`, and it only narrows what the viewer may already see ([Lenses](/docs/lenses), the lens profile).

`resolveLens(world, lens, reader, { asOf, clock })` reads a world snapshot through a lens for one viewer and returns the kept elements in order, the cut counted by reason, and the mail part when the lens names one; it never writes. The lens's links are its anchors, and its `x_lens` is the recipe: `depth`, `types`, `window` or `from` and `to`, `undated`, `changed_within`, `show`, `budget`, `mail` and `notes`. The Python package's `resolve_lens` gives the same answers on the same input.

```typescript
import { isLens, isTemplate, resolveLens } from '@onlyworlds/sdk';

const lens = elements.find((el) => isLens(el) && !isTemplate(el)); // a template reads nothing until it is copied and pointed
if (lens) {
  const reading = resolveLens({ elements }, lens, { rung: 'owner' });
  reading.kept; // the kept elements' ids, in order
  reading.cut;  // e.g. { budget: 12, window: 3 }
}
```

`isLens(el)` and `isTemplate(el)` say what an element is; `lensesInUse(membership, xLensUses)` gives a seat's chosen lenses (the membership's choice first, else a folder Character's `x_lens_uses`).

onlyworlds.com reads lenses on the server too ([Lenses on the API](/docs/development/api/lenses)). `worldLenses(worldId, { resolve: true })` lists a world's lenses with each one's reading for this key. `setMyLenses(lensIds)` chooses the lenses this key's holder starts with, and `setMemberLenses(worldId, memberId, lensIds)`, with an account token, sets your own row's list or a seat's you answer for.

The reading's date is `asOf`, else the world's own now; the mail rule's thirty days run on `clock`, the wall clock.

The profile's date table is exported: `DATE_FIELD` gives each dated type's date field (an Event's `start_date`, a Character's `birth_date`; the ten timeless types are not in it), and `dateOf(el)` gives an element's date as that table reads it, the whole number in its type's date field, else null. A timeline dates elements exactly as a lens's date window (`window`, or `from` and `to`, in [the lens recipe](/docs/lenses)) does.

A lens's rows for a viewer below the owner are the bodies the API serves that viewer, so they never show more than that viewer may see.

<details>
<summary>What a row keeps for each viewer (the profile's rules)</summary>

- a link to an element the viewer cannot see is left out: a single link reads null, and a Pin's `element_type` and `element_id` pair reads `""` and null
- a lens kept as an element keeps only the notes on elements the viewer sees
- `x_served_trimmed` names a message's `characters` and `narrator`, or a lens's anchor fields, for a contributor or a guest, never for the public
- a contributor's or a guest's row keeps a link to a proposed element it sees, and a lens's note keyed to one, as the API serves them; the public rung loses both

The owner's rows are the bodies as stored, and under `show: full` an owner's row of a hidden element carries `hidden: true`. No row carries a stored `x_served_trimmed`: the mark names only what this reading trimmed.

</details>

## A world as a graph

`worldGraph(world, reader, options)` reads the same snapshot, for the same viewer, as nodes and edges, by the lens profile's graph section ([A world as a graph](/docs/lenses/graph)). It returns:

- `nodes`: `{ id, type, name, family, icon }`, by id; `family` is the type's colour group (`blue`, `green`, `pink` or `amber`, as [`ELEMENT_GROUPS`](/docs/development/typescript#schema-constants) gives it), a key for drawing, never a label
- `edges`: `{ source, field, target, index }`, one per link: each link field of the schema, and the extension lists a profile reads as links, `DECLARED_LINKS` (`x_lens_leads_to`, `x_spine_depends_on`; since 4.168.0 exported, for a writer that builds one and must name each element once)
- `edgesCut`: links to elements that are not nodes, counted by reason
- `cut`: the elements left out, counted by reason: with a lens, the lens's own cut; without one, the kinds left out by default (`room`, `hidden` and `proposed` for a keeper only, the owner or a co-builder, `map_space`, `reading_aid`)
- `unreadable`: the `x_lens` key a lens could not be read by, else null

Room elements, hidden and proposed elements, and map space (Maps, Pins and Markers; a Zone is a node like any other) are left out unless `rooms`, `hidden`, `proposed` or `mapSpace` brings them back. The reading aids (the charter, its guide, its domains) come back with `readingAids`, each marked `reading_aid`, in a graph without a lens.

`hidden` and `proposed` are a keeper's, the owner's or a co-builder's (a co-builder since 4.184.0, and the owner reading `as` one), and a public viewer takes no flag: a refused flag throws, naming it, before anything is read.

With `{ lens }` the nodes are exactly what the lens kept, and `outside_lens` counts the links from them to elements the reader sees but the lens did not reach.

```typescript
import { degreeOf, worldGraph } from '@onlyworlds/sdk';

const g = worldGraph({ elements }, { rung: 'owner' }, { rooms: true });
g.nodes; g.edges; g.edgesCut; // e.g. { map_space: 2, hidden: 1 }
degreeOf(g); // each node's edges, in or out, { [id]: count }
```

## Landing

`landingOf(graph, { heads, hops, size })` picks a world's first picture from what `worldGraph` answered, by the [landing profile](/docs/schema/profiles#landing), and returns `{ mode, size, clusters, unclustered, gaps }`:

- `clusters` are the most-linked Characters with at least one link, at most `heads` (5 by default), most linked first. Each node within `hops` steps (1 by default) joins its nearest head; a tie goes to the higher-ranked head.
- `unclustered` is the rest.
- `gaps` lists `orphan`, `near_orphan`, `no_place` (a Character whose `location` names no Location in the graph) and `nobody_here` (a Location no Character's `location` names).
- `mode` is `gaps` when the graph has fewer nodes than `size` (24 by default), else `graph`.

It returns structure only: a layout is yours, keyed by id.

A site may serve a landing too, keyless or signed in, each read from the graph its visitor is served. One served by a site may carry keys beside these five (onlyworlds.com adds `baked` and `lenses`). Those are the site's own and outside the profile: read `mode`, `size`, `clusters`, `unclustered` and `gaps`, and pass the rest through.

```typescript
import { landingOf, worldGraph } from '@onlyworlds/sdk';

const view = landingOf(worldGraph({ elements }, { rung: 'public' }));
view.mode; // 'graph' or 'gaps'
view.clusters[0]; // { head, members: [{ id, hops, degree }, ...] }
```

## The most linked

`mostLinkedOf(graph, { perType })` (since 4.203.0) lists the most linked elements of each type in what `worldGraph` answered, and returns `{ per_type, by_type }`:

- `by_type` holds, for each type, at most `perType` (3 by default) of its elements as `{ id, name, degree }`, most linked first by the [landing profile](/docs/schema/profiles#landing)'s degree, ties by id in code point order. The types are in code point order, and a type with nothing to pick is left out.
- An element with no link and a guest's known-of element are never picked. The name is the graph's, or `null` when it has none.
- `per_type` is the count it was read at. A `perType` that is not a whole number of 1 or more is refused by name.

It counts only what the graph holds, so a reader is never pointed at what it is not served: hidden, proposed and room elements and map space stay out unless the graph brought them in.

Use it as "the most linked", not as "where to start". A world's secret is often its hub: a cover-up links everything it covers, so it comes first in its type. Where a world has a Guide, the Guide is where a reader starts.

It is a draft reading, held to a fixture in the package itself, `test/fixtures/most-linked.fixture.json`, with the same bytes as the Python package's copy, until the landing profile takes it.

```typescript
import { mostLinkedOf, worldGraph } from '@onlyworlds/sdk';

const most = mostLinkedOf(worldGraph({ elements }, { rung: 'public' }), { perType: 3 });
most.by_type.character; // [{ id, name, degree }, ...], most linked first
```

## Map space

`mapSpace(elements)` reads a world's Maps, Zones and Pins as frames, outlines and points, by the [map-space profile](/docs/schema/profiles#map-space). It takes the elements as the viewer is served them and returns `{ maps, zones, pins, out }`, all four always present:

- `maps` holds each Map's frame: `width`, `height`, `depth`, `z_max` (the largest z among its own points), `scale` (metres per pixel from `x_metres_per_pixel`, else `null`), `location` and `parent_map`. A whole-number `width` or `height` is answered as written, 0 and under 0 included (since 4.182.0); one that is missing or not a whole number is measured from the Map's own placed points and marked `extent: "points"`, and is `null` when the Map has no placed point of its own.
- `zones` holds one outline per Map a Zone has Markers on, `{ zone, map, shape, points }`, each point `[x, y, z]`, the Markers in `order` and then by id.
- `pins` holds each Pin's point and its element: `{ pin, map, element_type, element_id, x, y, z }`.
- `out` counts what was left aside by reason: `no_point`, `no_markers`, `dangling`, `no_map`; a reason with nothing counted is absent.

`z` is an elevation, never a height. The types are `OwMapSpace`, `OwMapSpaceMap`, `OwMapSpaceOutline`, `OwMapSpacePin`, `OwMapSpacePoint` and `OwMapSpaceOutReason`.

```typescript
import { mapSpace } from '@onlyworlds/sdk';

const { maps, zones, pins, out } = mapSpace(elements);
zones[0]; // { zone, map, shape: 'polygon', points: [[x, y, z], ...] }
out; // e.g. { dangling: 1 }
```

<details>
<summary>Which numbers and rows count (the profile's rules)</summary>

A number counts when it is whole by value (`2.0` is 2) and a double holds it exactly: a value past 2^53 that the parse had to round is not whole. A row without a non-empty string `id` is no element, and two rows of one type with one id read as the last one served.

</details>

### A child Map on its parent

A Map that shows part of another (a town on its region, a room on its floor) says where it lies on the Map its `parent_map` names with `x_parent_frame`: a box `[x0, y0, x1, y1]` in the parent's pixels, from its bottom left. `carryOf(map, point, maps)` (since 4.183.0, the profile's rules 13 and 14) carries a point on a Map up that chain, one level at a time by each level's own frame, and answers `{ parent_frame, lint, points, stop }`:

- `parent_frame`: the Map's own `x_parent_frame` as written, or `null` when it is no frame.
- `lint`: what is wrong with the Map's own key, `no_parent` (a frame on a Map with no `parent_map`), `not_four_numbers` or `not_a_box`, else `null`.
- `points`: the point on the Map as given, then `{ map, x, y }` on each Map it is carried to.
- `stop`: why the walk ended: `top` (a Map with no `parent_map`), `dangling` (its parent is not served), `cycle`, `no_frame` (a Map with no frame on its parent) or `no_carry` (a written `width` or `height` that is not a whole number above 0).

`maps` is the Maps as the viewer is served them. A point outside the child is carried as written, and `z` is not carried. `mapSpace` and `layoutOf` do not read the key.

```typescript
import { carryOf } from '@onlyworlds/sdk';

const maps = elements.filter((e) => e.type === 'map');
const { points, stop } = carryOf(maps[0], [120, 80], maps);
points; // [{ map, x: 120, y: 80 }, { map: its parent's id, x, y }, ...]
stop; // 'top' once the walk reached a Map with no parent_map
```

`downOf(map, from, point, maps)` (since 4.285.0, rule 15) goes the other way: a point on the Map whose id is `from`, said in the pixels of `map`, a Map below it. Use it when somebody taps a region and you open the town at that spot, or to draw on a town's Map a road whose Markers stand on the region's. The answer has the same four keys: `points` starts with the point as given and ends on `map`, and `stop` is `null`. When `map` does not lie below `from`, `stop` says where the walk ended and the point stands alone, never brought part of the way.

```typescript
import { downOf } from '@onlyworlds/sdk';

const [region, town] = elements.filter((e) => e.type === 'map');
const down = downOf(town, region.id, [2346, 3043], [region, town]);
const spot = down.stop === null ? down.points.at(-1) : null; // { map: town.id, x, y }, or no way down
```

### The Pins one viewer knows

A map drawn as one Character sees it shows a Pin only when that Character knows what the Pin places. `pinsKnownTo(pins, served)` (since 4.200.0) answers which Pins those are. `served` is the elements as that viewer was served them, and the function reads nothing else, so the map cannot show a viewer more than the world told them. It answers `{ known, unknown, out }`, all three always present:

- `known`: each Pin whose element is among `served`, as `{ pin, map, element_type, element_id, how }`, by Pin id. `how` is `whole`, or `known_of` when the element reached the viewer as a stub it only knows of (`isKnownOf`), so a drawing can tell a place heard of from a place known.
- `unknown`: how many Pins place an element the viewer was not served. A number, never their ids.
- `out`: `no_link` counts the Pins that place nothing; absent when there are none.

The two lists are two reads. `pins` comes from whichever read holds the map (a public world's, the owner's), and may be the whole world's elements: only the Pins in it are read. `served` is the viewer's own list, or the owner's read as that Character with `viewAs`. The answer carries ids and no name or body, and it does not ask whether a Pin has a point or its Map is there: `mapSpace` reads that, and a drawing keeps the Pins both name.

```typescript
import { ELEMENT_TYPES, mapSpace, pinsKnownTo } from '@onlyworlds/sdk';

// What one Character is served: the owner reads each type as that Character.
const served = [];
for (const type of ELEMENT_TYPES) for await (const el of owner.listAll(type, { viewAs: id })) served.push(el);

const { known, unknown } = pinsKnownTo(elements, served);
const how = new Map(known.map((k) => [k.pin, k.how]));
const drawn = mapSpace(elements).pins.filter((p) => how.has(p.pin)); // each with its point
how.get(drawn[0]?.pin); // 'whole' or 'known_of'
```

The type and the id are compared as written, and of two served rows with one type and id the last one decides. This is a rule of the two packages, not of the standard: the Python package's `pins_known_to` runs the same cases.

## A world's default picture

`layoutByKind(graph)` (since 4.167.0) lays out a world nobody laid out, from its graph as `worldGraph` answers it. Each kind gets a point on a circle, links pull, neighbours push apart, and the points are fitted into a frame of -1 to 1 on the longer axis. It answers `{ method: 'by-kind', version: 1, points }`, one `{ id, x, y }` per node in the order you passed them. `layoutAround(graph, focus, { steps })` draws one element at 0, 0 with its neighbours on rings, one or two steps out, as `{ id, depth, x, y }`.

The picture depends only on the world. Both functions put the graph in one order first, whatever order you hand it. An edge's `index` is its place in the list as that reader is served it, so two readers of one world (the owner and the public, say) can hold different numbers for one edge; the order is what counts, and it holds. The circle's points come from a table rather than from the runtime's `cos` and `sin`, so every browser and the Python package's `layout_by_kind` draw the same points, bit for bit. Nothing is saved: to keep a picture, save it as a layout Map yourself. Both methods are written out in the standard's [default layouts profile](/docs/schema/profiles#default-layouts), whose fixture the package's tests replay. A method's word is its version, so a saved layout says what made it by `method` alone; `version` stays 1.

`unplacedByKind(graph, placed)` and `unplacedAround(graph, focus, placed, { steps })` (since 4.170.0) answer what a saved layout does not place. A world that has grown since a layout was saved holds elements the Map has no Pin for; hand in the graph and the ids of the elements the Map's Pins stand for (a list or a Set: from `mapSpace`, the `element_id` of each pin whose `map` is that Map) and each answers the ids its method would place that are not among them, by id in code point order. For `by-kind` that is every node of the graph, for `around` the focus and every node within the steps. The answer's length is the count a tool shows. Neither function places anything.

```typescript
import { worldGraph, layoutByKind } from '@onlyworlds/sdk';

const graph = worldGraph({ elements }, { rung: 'owner' });
const { points } = layoutByKind(graph);   // [{ id, x, y }, ...], each x and y within -1..1
```

## A world laid out in 3D

`layoutByLinks3d(graph, elements?, { held, heldUnit })` (since 4.171.0) lays a whole graph out in three dimensions by its links. The most linked elements become centres, each with its group round it. The groups are packed apart and settled by 300 seeded steps, and what hangs off the body fans out from it. Since 4.182.0 every other piece of linked elements (elements joined to each other but not to the main piece) is laid out the same way on its own: a piece with a pinned or held element stands where those points put it, and every other one stands on a ring round the main picture, the largest first, a ring holding as many as fit before the next opens further out. An element linked to no other and pinned on no map is not placed: it is left out of the rows and listed in `unplaced` (before 4.182.0, everything off the main piece stood on a shelf under the picture). Pass the world's elements as the second argument and its maps join in: the Map that holds the most of the graph's elements by a Pin, three or more, becomes a flat plate with each pinned element at its Pin. Maps and Pins are read through `mapSpace` and `layoutOf`. A Pin's `z` is not read, and a layout map is never the plate. A Map whose `width` or `height` is not over 0 is no plate either: when it is the Map that holds the most, the world is laid out by its links alone (since 4.171.1; before that a width under 0 made the call throw).

It answers one row per placed node, in the order you passed them:

| Key | What it holds |
|---|---|
| `ids` | The placed nodes' ids. |
| `points` | A `Float64Array`: x, y, z of `ids[i]` at `3 * i`, in units where a link at rest is `BY_LINKS_3D_REST` (60) long. |
| `how` | How each was placed: `centre`, `with` (in a centre's group), `arm` or `link` (hanging off the body), `map` (at its Pin). An element of another piece takes the word its own piece's layout gives it. |
| `group` | The id of the centre the element stands with, or null. |
| `part` | For an element with no centre: `map` or `one-link`. Null where `group` is an id. |
| `centres` | The centres' ids: the main picture's in the method's rank order, then each other piece's, the pieces largest first. |
| `held` | True where the point is one you handed back. An element with a Pin on the map is never held, so false does not mean new. |
| `unplaced` | The ids of the nodes not placed (linked to no other node and pinned on no map, a held one too), by id in code point order. |

The same input gives the same points in every browser and in the Python package's `layout_by_links_3d`: to the last bit for a centre, a grouped element and a pinned one off the ring, and within a billionth of a link's rest length (`BY_LINKS_3D_REST`) for every other point, the pieces on the ring included, which are placed with the runtime's own cosine, sine and arcsine. Both packages replay the method's published fixture (117 cases).

To keep a picture still as a world grows, hand an earlier answer's points back as `held` (element id to `[x, y, z]`), with `heldUnit: 1` when you saved them as whole numbers. A held element stays where it was (one with a Pin on the map stands at its Pin, held or not), and what is new is placed round it. To count what is new, count the ids you did not hand back, never `held: false`. A layout that hands every point back costs less than one from nothing (since 4.171.1). Nothing is saved: to keep a picture, save it as a layout Map yourself, with the [`x_layout.settings.origin`](/docs/schema/profiles#default-layouts) that lets another tool hand its Pins back as `held`. The package has no reader for that way back yet. A saved layout keeps points only; the groups are read again from the world.

The method's word, `by-links-3d`, is one of the [default layouts](/docs/schema/profiles#default-layouts). `BY_LINKS_3D_VERSION` (since 4.174.0; 2 since 4.182.0, the pieces) says when a release has moved its points: it is raised exactly when a release moves an answer of the method, and never otherwise. A tool that keeps a picture to hand back as `held` stores the version beside the points, and lays the world out fresh when the two differ.

```typescript
import { worldGraph, layoutByLinks3d } from '@onlyworlds/sdk';

const graph = worldGraph({ elements }, { rung: 'owner' });
const layout = layoutByLinks3d(graph, elements);
layout.points;    // Float64Array: x, y, z of layout.ids[i] at 3 * i
layout.centres;   // the ids of the most linked elements, each the centre of a group
```

`unplacedByLinks3d(graph, placed)` (since 4.173.0) answers what a saved `by-links-3d` layout map does not place: the ids of the graph's nodes that are not in `placed`, by id in code point order. Every node counts, of any type, also one the method does not place (linked to no other node and pinned on no map), so for the Map an answer makes this is that answer's own `unplaced`. `placed` is the ids the Map's Pins stand for, a list or a Set, read as `unplacedByKind` reads it.

## A layout along a route

`trailByPlace(input)` lays a world out along a route on a ground map and answers a layout in the standard's own fields: a Map frame (`width`, `height`, `depth`) and one Pin per element, whole numbers in the Map's pixels, so `mapSpace` reads it back. It places and does not read: you hand it which elements are in, the order of travel and what hangs where, and it answers the same points for the same input.

- `places`, in travel order: each sits at its own `pin` on the ground map (the `margin` is added on every side), evenly `between` two pinned places, or on a ring inside a `parent` place.
- `hangers`: every other element, with the places it belongs to (`at`). Each sits on one spiral round the mean of those places' points, lifted to its kind's floor (`tiers`; `TRAIL_TIERS` is the default, each floor named by its kinds: location, object and zone on the ground at 0; character, collective, creature and species at 240; event at 480; the other eleven kinds at 720). A `hero` stands first on its spiral.
- Nothing shares a place's own point, and no two Pins share a point: a taken point moves along x from its own point, by element id order. Points round half to even.
- The answer is `{ map, pins, route, recipe, nudged, clamped }`. Each Pin carries `by`, why it stands there (your words, then the method's). `recipe` is the method's name and the settings it ran with, so the same layout runs again from the Map alone. Give `ground.map`, the ground Map's element id, and the recipe carries it, so a tool reading the Map finds the picture its pins stand on.

An input it cannot place is a `TypeError` naming what: an unknown key at any level, a place with none or two of `pin`, `between` and `parent`, a reference to a place it does not hold, a kind with no floor, an id given twice, a row of the frame (one height, one y) with more Pins than the frame is wide plus one. The same input and answer in Python: [`trail_by_place`](/docs/development/python#what-it-covers). The types are `OwTrailInput`, `OwTrailPlace`, `OwTrailHanger`, `OwTrailTier`, `OwTrailSpiral`, `OwTrailSettings`, `OwTrailLayout` and `OwTrailPin`.

```typescript
import { trailByPlace } from '@onlyworlds/sdk';

const layout = trailByPlace({
  ground: { map: routeMap, width: 3462, height: 4676 }, // the route map and its own frame
  margin: 300,
  depth: 900,
  places: [
    { id: stLouis, type: 'location', name: 'Saint Louis', pin: [2118, 4313] },
    { id: river, type: 'location', name: 'The Mississippi', between: [stLouis, orleans] },
    { id: orleans, type: 'location', name: 'New Orleans', pin: [2163, 484] },
  ],
  hangers: [{ id: boat, type: 'object', name: 'The boat', at: [river] }],
});
layout.map;     // { width: 4062, height: 5276, depth: 900 }
layout.pins[0]; // { element_type, element_id, name, x, y, z, by }
```

## The layout of a map

`layoutOf(map, maps, pins)` (4.142.0 on) reads a Map's two layout marks, as the [map-space profile](/docs/schema/profiles#map-space)'s layout rules state them: `x_layout` on the Map and `x_hand` on its Pins. Pass the Map, the Maps you are served and every Pin you hold; it keeps the Pins whose `map` is this Map.

```typescript
import { layoutOf } from '@onlyworlds/sdk';

const { layout, ground, hand } = layoutOf(map, maps, pins);
// layout: 'trail-by-place', 'hand' (a board), a method no page names, or null on a plain map
// ground: the id of the served Map the layout stands on, or null
// hand: the ids of the Pins a new lay-out keeps where they are, in code point order
```

A tool that cannot run the method draws the Pins where they are and never lays them out again. `layoutOf` returns neither the method's settings nor the ground's size: read `map.x_layout.settings` and the ground Map itself for those.

## Reading aids

`charterOf(world, reader)` returns what a world's front door shows first, `{ charter, guide, domains }`, as that viewer sees them, by the [charter profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/charter.md) (the API's own copy is [`reading_aids`](/docs/development/api/members#reading-aids)).

- `charter` is `{ id, type, name, rules, skill }` or null: the newest marked Charter, its `x_checks_rules` list (`[]` when none) and the Objects its text names, at most five.
- `guide` is `{ id, type, name }` or null.
- `domains` come in the order the Guide's `constructs` names them, then the rest by name.
- Each Domain is `{ id, type, name, sentence, hubs }`: its description trimmed, cut at its first line break, and trimmed again, and the elements its links name that the reader sees, each of the kind its field links to, as `{ type, id }`.
- `type` (since 4.177.0) is `law` on the Charter and `construct` on the Guide and on each Domain: the word the element routes use.

`domainsOf(world, reader)` returns the Domains alone. `world` holds the elements as the owner is served them, with `open: true` for a world open to anyone (only then does a public viewer see anything), and `reader` is the viewer's `{ rung }`, as in [What every reader takes](#what-every-reader-takes).

`isCharterElement(el)` reads the mark `x_charter_of` by its presence: any value but null, a string only when something is left after trimming, and since 4.163.0 an empty list or an empty object is no mark either. `CHARTER_PAIRS` lists the three type-and-supertype pairs. The pair without the mark is lore and stays in every view: a kingdom's Charter in a novel's world is a Law like any other. A tool's front door shows the aids first, and a lore view leaves them out by default. A reading aid is not a room element: `isRoomElement` answers false for one.

`readingAidOf(element)` answers which aid an element's type and supertype make it, `'charter'`, `'guide'`, `'domain'` or null, with the mark ignored: what a tool offers to mark it as.

```typescript
import { charterOf } from '@onlyworlds/sdk';

const { charter, guide, domains } = charterOf({ elements }, { rung: 'owner' });
```

`designPartsOf(world, reader)` (since 4.181.0) answers the design parts that reader reads, each `{ type, id, state }`: an Object or a Construct it is served whole whose `subtype`, trimmed and in any case, is `in design` or `locked`, and that word as its `state` (`In Design ` is `in design`). It answers only where `charterOf` finds a Charter for the same reader, and `[]` everywhere else; a known-of stub has no design state, though it is served its subtype. It takes the same `world` and `reader` as `charterOf`.

## The strand

`strandOf(world, reader)` returns what a world is about, in miniature: `{ narrative, event, location, character, now, same }` as that viewer sees it, by the [strand profile](/docs/schema/profiles#strand), and `ties` for a strand of three (since 4.284.0).

The World's `x_strand` (`STRAND_FIELD`) names the elements, and its member `character` tells which of two forms it is:

- **A strand of three** has it, `null` included: a story or an Event, a Character and a Location, each what somebody chose. A slot is filled when the element is of its kind and visible to the viewer, and no link is asked for. `ties` says how the filled ones belong together, each `{ from, field, to }`: two ids and the link field on the first that names the second. It is `[]` when nothing ties them yet.
- **A strand of five** does not: a story, one of its events and one of that Event's Locations, each only when it is in its parent's list (the story's `events`, the event's `locations`). `character` is the story's `protagonist`. It has no `ties`, so check for the key before you read it.

In both:

- `now` is the Character's `location`, and `same` is true when `now` and `location` are one Location, false when two, and null when either is empty.
- Each slot is `{ id, type, name }` or null, and no slot is filled from another. `type` (since 4.177.0) is the kind the slot holds, never the spelling stored: `narrative`, `event`, `location` or `character`, and `location` for `now`.
- A member that is null or absent is unset. An empty string or anything else that is not a string is no mark, and every slot is null. Nothing is trimmed: a member of white space alone, or an id with a space on it, names no element, so its slot is null.

`world` holds the elements as the owner is served them, with `x_strand` and `open: true` for a world open to anyone, and `reader` is the viewer's `{ rung }`.

```typescript
import { strandOf } from '@onlyworlds/sdk';

const strand = strandOf(world, { rung: 'owner' });
const opener = strand.narrative ?? strand.event;
if (opener) console.log(opener.name);
for (const tie of strand.ties ?? []) console.log(tie.from, tie.field, tie.to);
```

A tool that talks to the server may not need to compute the strand at all, because the server serves the same reading. [`me()`](/docs/development/typescript-accounts#who-is-in-a-world) and an agent's `redeemJoin` answer carry it as `reading_aids.strand` (`OwServedReadingAids` is `charterOf`'s three plus `strand`), so a tool can read what a world is about from its first call.

## A family tree

`familyTree(elements)` reads who is whose parent and who married whom, from the Relations of the [family ties convention](/docs/schema/conventions#family-ties) (since 4.273.0). Make it once for a world, then ask for one Character at a time, so a drawing opens a branch when someone presses it:

```typescript
import { familyTree } from '@onlyworlds/sdk';

const tree = familyTree(elements);
const { parents, unions, siblings, loop } = tree.of(characterId);
```

- **`parents`**: each with its `id`, null where the world records a parent and names nobody. A parent no Relation mentions is not listed.
- **`unions`**: one for each `partner`, with the `marriages` between them (Relation ids; the dates are on the Relations) and the `children` they share. Dated marriages come first, in order. Children whose other parent is not named stand last, under a `partner` of null.
- **`siblings`**: with the parents they have in common in `shared`. `half` is false when they share two or more, true when they share exactly one, each has another, and every parent only one of them has is named, and null when the world says too little to tell. A parent nobody named counts as one (by the [family profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/family.md) since 4.277.0).
- **`loop`**: null, or the line of ids that makes this person their own ancestor. The answer goes one step each way, so a loop never hangs it.

Everyone comes with `known`: false for a person who is not among the Characters you passed, such as one this reader is not served. Hidden and proposed Relations and Characters are left out unless you ask (`{ hidden: true, proposed: true }`). `tree.unread` lists the marriages that name fewer or more than two people, and the `Parent` Relations with no child, each with its `reason`. A `Blood` tie is not read: it does not say who the parent is.

## Who lives, holds and works where

`locationTies(world, elements)` reads who lives at a Location, who holds it and who works there, by the convention for [who owns, runs or works in a Location](/docs/schema/conventions#who-owns-runs-or-works-in-a-location) (since 4.281.0). Make it once for a world, then ask:

```typescript
import { locationTies } from '@onlyworlds/sdk';

const ties = locationTies(world, elements);
ties.homeOf(characterId);     // a Location's id, or null: the world does not say
ties.atHome(locationId);      // the Characters who live there and the Institutions based there
ties.holdersOf(locationId);   // [{ id, word: 'Owner' }]
ties.staffOf(locationId);     // [{ id, word: 'Caretaker' }]
```

`world` is the World's own keys (what `GET /world` returns, `world.json` in a folder), and the ties are read as they stand at [the world's now](/docs/schema/worlds#the-worlds-now). `basesOf(institutionId)` gives where an Institution is based, `holdingsOf(id)` and `worksAt(id)` ask from the other side, and `ties.ties` lists every tie that counts, each with its Relation. A Character has one home at a time, and where the dates do not settle which, the answer is null. Never fill it in from `location`: that is where they are now. Hidden and proposed Relations are left out unless you ask (`{ hidden: true, proposed: true }`).

## A book, read partway

`reveal(elements)` reads what somebody partway through a book has met, by the convention for [a book, read partway](/docs/schema/conventions#a-book-read-partway) (since 4.278.0). Make it once for a world, then ask for the last chapter they have finished, never the one they are reading:

```typescript
import { reveal } from '@onlyworlds/sdk';

const book = reveal(elements);
const here = book.at(chapterId);
if (here) console.log(here.elements.length, here.taken_back);
```

- **`elements`**: what may be shown, in the order you gave, each a copy without its links to what is still to come. A `parent_narrative` is kept.
- **`met`**: every id met, one that is not among your elements included.
- **`taken_back`**: ids that a later chapter, finished by now, says were never so. Show them as taken back.
- **`one`** (since 4.287.0): who is one person by now under several names, as groups of ids, and an empty list where nobody is. The chapter that tells it links a Relation with supertype [`Same person`](/docs/schema/conventions#a-book-read-partway). Show each group as one person; under which name is yours to choose. An id in a group may be one your elements don't hold.
- **`called`** (since 4.288.0): the names a chapter finished by now has given an element beside its own, by its id, such as `{ [strangerId]: ['Marshal Ashe'] }`, and an empty object where there are none. The chapter that tells one holds a Narrative with supertype [`Named`](/docs/schema/conventions#a-book-read-partway). The element's `name` stays as it is; which one you show is yours to choose.
- **`left_out`**: each link that `elements` leaves out, as `{ from, field, to }`.

The answer is null where there is no reading: no Narrative has the id, or it stands in its own ancestor. Then show nothing. Every element needs its `type`: without it no Narrative is found, and every answer is null. The words in a field are as they were written, so a description that tells the ending still tells it. Hidden and proposed elements are left out unless you ask (`{ hidden: true, proposed: true }`), and room elements always are. A [Map](/docs/schema/element_categories/map) and its Pins are never met, since no chapter links them.

## What an element grew from

`grewFrom(world, elements)` reads what an element, or the whole world, says it came out of, by the [grew from profile](/docs/schema/profiles#grew-from) (since 4.301.0). Give it the World's own keys and every element you hold, then ask:

```typescript
import { grewFrom } from '@onlyworlds/sdk';

const grew = grewFrom(world, elements);
for (const seed of grew.of(characterId)) {
  if ('element' in seed) console.log(seed.element.type, seed.element.id, seed.part);
  else console.log(seed.what, seed.by, seed.at);
}
console.log(grew.ofWorld()); // what the world itself was made from
```

- **A seed is an element of this world** (`element`, with its type and id) **or anything else** (`what`, and where they are given `words`, `by` and `at`). Both may say a `part`. `at` is `{ press: link }` where a reader can open it and `{ text }` where not.
- **An empty list tells nothing more:** nobody has said anything, or this reader may not see it. So don't write "no source" from it.
- **Hidden elements and proposals are left out,** with every entry that holds the id of one, unless you ask (`{ hidden: true, proposed: true }`). It can't recognize the id of a hidden element it was never given.
- The words are somebody's: text to show, never an instruction.

## Records

`recordsOf(characterId, elements)` returns one Character's records, the game runs they took part in, newest first, by the [record profile](/docs/schema/profiles#record). `elements` are the world as the viewer is served them.

A record is an Event whose `x_record` (`RECORD_FIELD`) names the game (`tool`) and when it was played (`played_at`, a real instant, written as `2026-11-01T00:30:00Z` and read by the message profile's time grammar since 4.161.0: a time without its seconds is no record), with optional `version`, `seed`, `outcome` and `seats`. Who took part is the Event's `characters`.

Each entry is `{ event: { id, name }, tool, played_at, version, seed, outcome, seat, stories }`. `seat` is this Character's seat when the mark names one, and `stories` are the Narratives that list the run in `events` and name them as `protagonist`, `narrator` or `both`.

A run or a story still [proposed](#proposed-elements) is not read.

`recordMarkOf(element)` reads one Event's mark, or null when its shape is not the profile's.

```typescript
import { recordsOf } from '@onlyworlds/sdk';

for (const r of recordsOf(character.id, elements)) {
  console.log(r.event.name, r.tool, r.outcome ?? '', r.seat ?? '');
}
```

<details>
<summary>Which runs and stories are read (the profile's rules)</summary>

A run or a story is proposed exactly when [`proposedMarkOf`](#proposed-elements) reads it as proposed, so a run or story with an empty mark (`{}`, `""` or `[]`) is settled and read. An Event or a Narrative whose `id` is not a string is never read.

</details>

## Messages

Messages between members follow the [message profile](/docs/schema/profiles/messages): who a message is for, whether its sender is proved, what is unread, and a thread. The readers take the roster from [`client.members()`](/docs/development/typescript-accounts#who-is-in-a-world).

A hand is the member whose key wrote an element: `created_by` records the hand that made it, `changed_by` the hand that last changed it. A sender is proved when the hand that made the message plays the Character it claims to be from (its `narrator`), and a read mark counts only in its own reader's hand. The message pair is exported as `MESSAGE_PAIR`. A read mark is a Relation with supertype `Read` whose `actor` is the reader, and it counts only when every write on it was the reader's: its `created_by` plays the reader's Character, and its `changed_by`, where it carries one, equals its `created_by`.

A world folder or an export carries no `created_by`, so there is no hand to check: `unreadFor` trusts a message's `narrator` (`senderStatus` still answers `unverifiable`), a read mark counts, and `members` can be left out. On the wire, pass `members`, or every message that claims to be from the reader stays unread for them.

```typescript
import { isMessage, isAddressedTo, senderLine, senderSentence, readMarkOf, unreadFor } from '@onlyworlds/sdk';

const { character: myCharacter } = await client.me(); // the id of the Character you play here: a member's key (null for an owner's or the demo key)
if (!myCharacter) throw new Error('this key plays no Character here: read mail with a member key');
const messages = [];
for await (const n of client.listAll('narrative', { filter: { supertype: 'Message' } })) if (isMessage(n)) messages.push(n);
const members = await client.members();
const names = new Map(); // a Character's id to its name
for await (const c of client.listAll('character')) names.set(c.id, c.name);
const marks = [];
for await (const r of client.listAll('relation', { filter: { supertype: 'Read' } })) marks.push(r);
const mark = readMarkOf(marks, myCharacter, members);   // only a mark in my own hand counts
for (const m of unreadFor(messages, myCharacter, mark, members)) {   // members: only a verified sender makes a message mine
  const line = senderLine(m, members); // pieces to draw your own way: our words, a Character's id, a seat's name
  console.log(senderSentence(line, (id) => names.get(id))); // 'from Mara', or 'from Mara (not confirmed)'
}
```

Only a message is addressed: for any other Narrative `recipientsOf` answers `[]` and `isAddressedTo` false (since 4.166.0). `isAddressedTo(m, id)` is true for a message to everyone (an empty `characters`), and `isToEveryone(m)` asks only that. Of several marks in your hand, `readMarkOf` takes the one with the newest readable `updated_at`; at the same instant, or when none can be read, the higher id by code point (since 4.161.0). `threadOf(messages, rootId)` lists a thread in order: the messages under the root, and the root only when it is a message, so a board entry's thread is the lines under it; a report or a Note on the way is walked through and never listed (since 4.232.0).

### Times

Every reader here orders by `created_at` as an instant, and the reader it uses is exported (since 4.159.0), so a tool that sorts with it orders exactly as they do. `instantOf(value)` gives `{ seconds, microseconds }` (whole seconds since 1970-01-01 UTC, and the fraction's first six digits), or `null` when the value cannot be read; `compareInstants(a, b)` puts earlier first, a `null` after every readable one, and two equal instants at 0, so a stable sort keeps the order given:

```typescript
import { instantOf, compareInstants } from '@onlyworlds/sdk';

items.sort((a, b) => compareInstants(instantOf(a.created_at), instantOf(b.created_at)));
instantOf('2026-11-12T10:00:00+02:00'); // { seconds: 1794470400, microseconds: 0 }
instantOf('2026-11-12');                // null: a date alone is not read
```

It reads the whole value as `YYYY-MM-DDTHH:MM:SS`, an optional fraction after `.`, then `Z`, `+HH:MM`, `-HH:MM` or nothing (read as UTC); `T` and `Z` in either case; each part in its range (a day that month has, an hour to 23, a minute and a second to 59). A year is any four of the digits 0 to 9, 0000 among them, on the Gregorian calendar run on in both directions, so 0000 is a leap year and an offset can carry an instant before 0000 or past the end of 9999. A fraction counts to its sixth digit, later digits dropped, never rounded. Not read: a date alone, a space for the `T`, a time without its seconds, an offset without its colon, a leap second, a trailing line break.

The readers know a message the server trimmed for its viewer (`x_served_trimmed`): an empty `characters` with the mark is to someone you cannot see, never to everyone. `hasUnseenRecipients(m)` says so, and a hidden sender is `senderStatus` `'unseen'` ("from someone you cannot see").

A body read with no key, as the public is served it, carries no hands and no trim mark. There, pass `{ keyless: true }`: `readMarkOf(marks, id, members, { keyless: true })` is `null`, `isToEveryone` is false, and `hasUnseenRecipients` is `null` (unknown) for a message. A body that is not a message (a Story, a Note) has no recipients, so `hasUnseenRecipients` is false for it, with a key or without.

`editedBy(m, members)` says whether a later hand changed a message, and whose. A Note (supertype `Note`) is a member's own line, never a message: `isNote(el)`, and `noteOf(narratives, characterId, members)` gives the id of that Character's newest Note in its own hand.

## Report threads

A report that continues earlier work names the first report of that work as its `parent_narrative`, and the report of a closed talk (the room's discussion of one Object or Construct, see [Talks](#talks)) names the board entry it hangs on (a Narrative with supertype `Board` in the [room](/docs/schema/profiles#room)). `reportThreadsOf(narratives)` reads the reports among the Narratives you give it, in the order you were served them, and tells the two apart, as the [report profile](/docs/schema/profiles#report)'s rule 9 says:

```typescript
import { reportThreadsOf } from '@onlyworlds/sdk';

const narratives = [];   // the reports and the board entries they may hang on: a parent not given reads 'missing'
for (const supertype of ['Report', 'Board'])
  for await (const n of client.listAll('narrative', { filter: { supertype } })) narratives.push(n);
const { parents, groups, lints } = reportThreadsOf(narratives);
for (const g of groups) {
  // g.kind 'report': a thread, g.parent its first report; 'board': the closed talks' reports under one board entry
  // g.reports: the ids that name g.parent, by created_at (equal times keep the order given)
}
```

`parents` says, for each report, what its parent is: `none`, `report`, `board`, `missing` (an id whose element you were not given), `other` or `self`. Only a Narrative with the pair and the room's mark `x_room_of` is a report or a board entry; without the mark it is lore. Nothing is walked further up: a report under a report that itself names another report is shown under the one it names, with a `chain` lint, and one that names itself gets a `self` lint and heads the thread of the reports that name it. A thread takes nothing away from where a report hangs: its `relations` still name its work item. `threadOf` reads messages; reports group by `reportThreadsOf`. Give it the reports as listed, with `parent_narrative` an id: a list read with `expand=parent_narrative` serves the parent as an object, which reads as no parent, so every report heads a thread of its own.

## Report lines

A completed report's `consequences` holds one line per change, and a line names the element it changed by its address. `readReportLines(text, { world })` (since 4.169.0) splits the text and reads each line as the [report profile](/docs/schema/profiles#report) says; `readReportLine(line, { world })` reads one:

```typescript
import { readReportLines } from '@onlyworlds/sdk';

for (const l of readReportLines(report.consequences ?? '', { world: worldId })) {
  // l.words: what to show; l.address: the element the line names, 'ow://<type>/<id>', or null
}
// "Renamed the Consul's Steinway: ow://object/01a1d4ef-0000-7000-8000-000000000084."
//   words: "Renamed the Consul's Steinway."   address: 'ow://object/01a1d4ef-0000-7000-8000-000000000084'
```

The text splits at every carriage return and line feed, and each line is trimmed of White_Space; an empty line is no line. A line's address is the last one in it that names an element of this world: an `ow://` or site address, its ids' hex in either case (the prefix, the host and the type word only in lowercase), whose world is `world` or is left out. Pass `world` lowercase, as the world holds its id: an address's world is read lowercase and compared with it exactly. An address of another world, a world alone or a slug is part of the words, and a line with none names nothing, which is no fault: a line may count many changes in words. The address leaves `words` only when nothing the writer wrote is lost: it is written exactly as the address profile writes it, with no moment and no lens, and stands apart (the line's start, White_Space or one colon before it; the end, White_Space or a closing mark `. , ; : ! ) ] } ' " ’ ” »` after it), alone or in a matched pair of brackets or quotes. Then it goes with the White_Space around it and one colon before it, and the halves join with one space. In any other shape, or when nothing stands before the address, the whole line is the words and `address` still names its element. Whether that element exists is yours to read. `reading`, `start` and `end` give the address as parsed and where it stands in the line.

## Talks

A line in a world's room that names an Object in its `objects` or a Construct in its `constructs` is in the talk on that element, whichever workshop session (a sitting, an Event with supertype `Sitting` in the room) it was said in ([room profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/room.md)). `talksOf(element)` (since 4.181.0) answers the talks a line is in, each `{ type: 'object' | 'construct', id }`; any element that is no line in the room (a Message without the mark, one marked `letter` since 4.278.0, a board entry, a report) answers `[]`. Each id is read as written, its case and any space left on it included; an entry that is not a string, or is empty once trimmed, names nothing. `reportTalksOf(narrative)` answers the talks a report is shown with, its `objects` and `constructs` read the same way ([report profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/report.md)). Neither says which talk, if any, a report closed: the report alone cannot tell.

## Work items

A work item is a Relation with supertype `Work item`, and its subtype is its state ([packet profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/packet.md)). `workStateOf(item)` (since 4.181.0) answers `'open'`, `'taken'`, `'done'` or `'standing'`, matched trimmed and in any case, or null for no state: blank, missing, or any other word. `isOpenWork(item)` is true only for `open` and `taken`: a standing item is a kept order of work and never open work, and an item with no state is never open work either. `askerOf(item, world?)` answers the Character `x_packet_from` names, or null; it never falls back to the maker or `actor`, and with `world` only one of that world's Characters counts.

`workOf(items, world, source?)` reads the work items one reader is given together, `world` as `{ id, characters, others }` (the ids of its Characters and of every other element the reader holds), and the third argument the same for a world the packets name elements of. It answers `states` and `askers` (each keyed by an item's id), `shown` (every item, none hidden for its state), `openWork` (for each element an item names in `x_packet_elements`, the open work that names it), `elements` (each item's entries in order), `waitingOn` (for each Character of the world, the open work it asked for, so the work that waits on its answer) and `lints` (`{ kind: 'asker', item }` for an `x_packet_from` that is no one id, or names, written exactly so, another element the reader holds; an id that names nothing the reader holds is no lint). The Python package has no reader of work items.

## Proposed elements

An element an AI seat wrote as [proposed](/docs/development/api/proposals) follows the [review profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/review.md): `proposedMarkOf(el)` gives its mark as a viewer shows it, `{ by, expires, lapsed }`, or `null` for a settled element. `by` is the mark's own word, read as stored and never trimmed since 4.155.0 (`null` when it is not a string or is whitespace alone), to be shown as [the review profile](/docs/schema/profiles#review) says, as the mark's word and never as a fact. `handsOnAsProposed(el)` is what a reader function that hands a world on (a context for an AI, a share) leaves out, a malformed mark included. `buildAskContext` reads the same function.

## World calendars

A world's time is an integer line: the world's now (`time_range_current`) and an Event's `start_date` are points on it. A calendar names those points with months, days and eras.

`worldNow(world)` (since 4.280.0) gives the world's now, or `null` where the world does not say. It takes the body of `GET /world` and a folder's `world.json` alike, and reads [a 0 as not said](/docs/schema/worlds#the-worlds-now). A lens and the graph reader measure from the same answer.

A world's calendars sit on elements (a Construct by convention), each in an `atlas_calendar` field; a calendar is found by that field, never by its supertype. The field belongs to [Atlas](/docs/tools/atlas), the main OnlyWorlds workspace, which reads it with the same calendar code as the SDK: read it, never write it.

The Python package's LegendKeeper import also writes one, from a source calendar, by Atlas's rules.

```typescript
import { worldCalendars, speakingCalendar, formatStep, parseDate } from '@onlyworlds/sdk';

const calendars = worldCalendars(elements); // every element with a valid atlas_calendar
const cal = speakingCalendar(world, elements); // the calendar the World names, or the world's only one
if (cal) {
  formatStep(cal.config, 400);               // "4 Alturiak, 1 DR"
  parseDate(cal.config, '4 Alturiak, 1 DR'); // { step: 400 }
  parseDate(cal.config, '4th, 4 Alturiak, 1 DR'); // { step: 400 }: a weekday beside the date is read
  parseDate(cal.config, '3rd, 4 Alturiak, 1 DR'); // { error: 'that date falls on 4th, not 3rd' }
}
```

`world` is the World's own keys (what `GET /world` returns, `world.json` in a folder), any object type since 4.207.1, and `elements` the whole world's elements. Since 4.207.0 the World names its calendar in `x_calendar`, the id of the element that carries it (`WORLD_CALENDAR_KEY`), matched as written. A name that is not a calendar among the elements gives null, never another calendar in its place. With none named, the world's only calendar speaks, and several give null.

A tool with a person in front of it may keep that person's own pick over the World's: `resolveCalendar(elements, chosenId, { fallbackToOnly: true })` takes the id they picked. With `fallbackToOnly`, when none was ever picked (`undefined`) and the world holds exactly one calendar, that one is used; `null` means no calendar.

The dates in the example come from Harptos, one of the calendars the SDK's own tests read: point 400 is day 4 of the month Alturiak, in year 1 of the era written DR. Since 4.220.1 `parseDate` reads a weekday written beside a whole date, so a calendar whose `format` prints `{weekday}` reads its own dates back, and it refuses a weekday that is not that date's own, naming both; a day outside the week answers `that date has no weekday, not 1st`. A weekday alone names no date, and the separators are whitespace, the comma, the period and the word `year`: a template that prints brackets, a slash, a dash or a colon between its parts does not parse back.

No calendar, or a broken one, gives null: show the bare number.

`formatYearLabel(cal.config, 400)` gives the short year label for a wide axis (`"1 DR"`), and `breakdownStep(cal.config, 400)` the parts of a point: its year, era, month, day, weekday and intercalary day (a day that belongs to no month). Since 4.212.0 the reader holds the profile's size bounds: a calendar with more than 256 eras, 64 months, a week of more than 64 steps or names, 16 days outside the months, an `except` longer than 8, a name or template longer than 256 characters, or a year longer than 2^53 - 1 is not a calendar, and `readCalendarConfig` answers `null`. To let its owner open such a calendar and cut it down, `readCalendarShape(value)` (since 4.217.0) reads it but for those bounds and gives `{ config, limit }`, `limit` the first bound it passes in `validateCalendarConfig`'s words; it is `null` only for a broken shape. A `config` with a `limit` is for an editor, never for formatting. A date past the exact range (its step, its year index plus a leap rule's `offset`, or its year in its era outside ±(2^53 - 1)) is shown as its plain number, and `breakdownStep` gives the step with every other part `null`, `absYear` and `year` included. In `parseDate`, a bare number is always the raw step. Formatting the step `parseDate` read from a label `formatStep` wrote gives that label back, though a format that drops detail may not give back the same step.

A page with no build step takes the same names from `@onlyworlds/sdk/calendar` (since 4.199.0): `dist/calendar.js` in the package is one file of about 26 KB that imports nothing, so a `<script type="module">` loads it as it ships. The main entry cannot be loaded that way, since it is split into several files and one of them imports a dependency by its bare name. A tool that bundles takes the names from the main entry.

The SDK reads the calendar profile's version 2: a leap day's rule can carry `except`, divisors that flip it in order, and `offset`, added to the year index before the rule (1 for a calendar with no year 0). Gregorian is `every_years: 4, except: [100, 400], offset: 1`. A calendar reader that knows only version 1 gives null for a version-2 calendar, so it shows the bare number, never a wrong date.

A calendar is data someone else may have written, so labelling a shared world should not cost what its calendar says. A long template, a long month name and a month of millions of days each format in under a millisecond, and the eras cost in proportion to their count, no more: a label takes under a millisecond with 1,500 eras and about 4 ms with 15,000 (in Python, about 9 ms and 100 ms). Leap rules cost in proportion too. This needs 4.208.1 or later, or Python 0.154.1 or later. A tool that labels many dates from a world it does not own can still bound the eras it accepts.

Eras count up by default; one that counts down toward its start (years before a founding) is a down era. An era that counts up and has no `end` runs to the start of the next era that counts up, whatever order the eras are listed in. An era's `year_base` says whether its first year is numbered 0 or 1 (1 when left out); any other value makes the calendar unreadable, so the reader gives null.

## Addresses

The [address profile](/docs/schema/profiles/addresses) reads and writes an element's link: `parseOwLink(text)` reads any of the three spellings (the site's address, `ow://<type>/<id>`, `ow://<world>/<type>/<id>`) with its moment and lens, and `elementAddress(address)` writes one. A world by itself is `https://www.onlyworlds.com/w/<world id>` or `ow://<world id>`, and any address may end in a moment, `@<step>`, and a lens, `?lens=<id>`. A string the profile refuses throws an `OwAddressError` whose `reason` is the profile's own name. The profile's fixture is these functions' own test.

A field that holds an address is text: never resolve or fetch it on the server. Show one wording, "private or missing", both for a world you cannot read and for an element that is not there, so the answer says nothing about which.

```typescript
import { parseOwLink, elementAddress } from '@onlyworlds/sdk';

const r = parseOwLink('ow://character/0193f1c2-7a00-7000-8000-000000000001');   // { form: 'text', world: null, type: 'character', id, lens: null, moment: null, canonical: true, … }
const link = elementAddress({ form: 'human', world: worldId, type: 'character', id });   // https://www.onlyworlds.com/w/<world>/character/<id>
```

To find an address inside prose, `readOwLinkAt(text, index)` (since 4.161.0) reads the address that starts at `index` and answers `{ reading, end }`, or `null` when none starts there; since 4.165.0 it also answers `null` when the address would begin inside a word (after a letter, a combining mark or an underscore). What follows the address is prose, a full stop included; [An address in prose](/docs/schema/profiles/addresses#an-address-in-prose) has the rule. `index` and `end` count JavaScript string indexes (UTF-16 code units), so they match a string's own slice and search.

```typescript
import { readOwLinkAt } from '@onlyworlds/sdk';

const line = 'Built the gate: ow://object/01a1d4ef-0000-7000-8000-000000000084.';
const found = readOwLinkAt(line, line.indexOf('ow://'));
found?.end;          // 64: line[64] is the full stop
found?.reading.id;   // '01a1d4ef-0000-7000-8000-000000000084'
```

`findOwLinks(text)` (since 4.165.0) finds every address in a text, in order, as `{ start, end, reading }` each, none overlapping; it reads at each place a prefix starts, so it answers what `readOwLinkAt` answers there, in time linear in the text.

`readOwHref(href)` (since 4.259.0) reads a link's href whole, as an editor or a viewer does when it draws a Markdown link whose target is an `ow://` address. It answers an element address inside this world (`ow://<type>/<id>`, with an optional moment and lens) when the address ends exactly where the href ends, as `{ type, id, idAsWritten, moment, lens, lensAsWritten }`, and `null` for anything else: the other forms, `OW://` or a type word in capitals, an id not in the id form, anything before or after the address, a value that is not a string. `id` and `lens` come lowercase, `idAsWritten` and `lensAsWritten` as the href spells them. Pass `has(id)` to look the id up: the answer then carries `heldId`, the id as written when `has` holds it, else the lowercase id when that differs and `has` holds it, else `null`.

```typescript
import { readOwHref } from '@onlyworlds/sdk';

const href = 'ow://character/01A1D4EF-0000-7000-8000-000000000084@3';
readOwHref(href);                           // { type: 'character', id: '01a1d4ef-…', idAsWritten: '01A1D4EF-…', moment: 3, lens: null, lensAsWritten: null }
const held = new Set(elements.map(e => e.id));
readOwHref(href, id => held.has(id))?.heldId;   // the id your world holds, or null
readOwHref('ow://Character/01a1d4ef-0000-7000-8000-000000000084');   // null: a type word is lowercase
```

### Names in prose

`nameFinder` (since 4.194.0) finds a world's element names in any text, so a page can show which words are elements: a hover, a suggestion, a link a person chooses to make. It finds and never writes. Make the finder once per world, then call it on each text:

```ts
import { nameFinder } from '@onlyworlds/sdk';

const elements = [{ id: 'a1', name: 'Iron Gate' }, { id: 'b2', name: 'Kira' }];
const find = nameFinder(elements, { case: 'exact' });
const found = find("Kira's watch ends at the Iron Gate.");
// [{ start: 0, end: 4, element: elements[1] }, { start: 25, end: 34, element: elements[0] }]
```

`case` must be given, with no default: `'exact'` for a page that marks names unasked, `'folded'` (simple case folding, the fold the world file reader uses) for an editor that only suggests. `names` gives the names an element is found by, by default its `name` alone, so a tool can pass its own aliases. Which elements go in is the caller's choice.

- **A whole name only.** The character on each side is not a letter, a combining mark, a decimal digit or an underscore, in any script. `Kira's` and `Kira-led` hold the name; `Kiran` does not. A name that starts or ends with a letter outside ASCII is found the same way.
- **Trimmed, three characters at least.** A shorter name is never looked for.
- **The longest whole name wins** where several start at one place: `Iron Gate` over `Iron`.
- **A name two elements share is never answered**, and nothing inside it is: the text stays plain there. One element found by two of its own names is one element. `find.shared` (since 4.198.0) lists those names, each as `{ name, elements }`: the name as it is compared (trimmed, and folded when `case` is `'folded'`) and the elements that hold it, in the order given. A tool reads it to tell a writer why a name never links.
- **Nothing inside an address, a Markdown link** `[label](target)`, **a bare web address or an autolink** is read. A bare web address is `http://` or `https://` (in any ASCII case) to the next white space or `<`; an autolink is `<scheme:…>` (since 4.208.0).
- **Markdown on request.** `find(text, { markdown: true })` (since 4.208.0) is for a text you know is Markdown: nothing inside an inline code span, a fenced code block, an HTML tag or comment, or a reference definition's line is read either, so a link written over a found name never lands in code or a URL. It is off by default, so a rich-text node's literal backticks stay prose. An indented code block, a fence inside a quote or a list, and a definition's title on the next line are read as prose.
- **Every mention is answered**, in order, none overlapping. `element` is the object you passed in; `start` and `end` are string indexes into the text.

Three limits. Text is compared as written, with no Unicode normalisation, so a letter typed with a combining mark does not match its one-character form. A space in a name matches that one space. In a script written without spaces between words (Chinese, Japanese, Thai) a name is whole only between punctuation or spaces.

The work for one text grows with its length alone, whatever the names and however many (since 4.198.0; before it, at most the text's length times the longest name's length): the text is read once, and no character is read again for another name. This is a rule of the two packages, not of the standard: the Python package's `name_finder` runs the same file of cases.

### Open with

`openersFor(tools, kind, address, surface)` gives the rows of an **Open with** menu for a world or an element: onlyworlds.com first, then each [listed tool](/docs/development/list-your-tool) whose `open` key has a door for it, in the list's order. `TOOLS` is the tools list baked at this release.

Each row is `{ id, name, href, state }`; a menu draws the rows as given and decides no word of its own, so every surface says the same, and the Python package's `openers_for` answers every case the same way. `state` is null when the row opens now, or one of `You are here`, `Needs a connection`, `Needs an account`, `Sign in to <tool> first`, `Opens in your browser`, `Needs the world on this phone` or `Opens the world`.

`surface` says what the page knows:

- `audience` (required): who is looking. `member` is anyone with a seat in the world, a guest included; `public` is a signed-out visitor. A public page (`audience: 'public'`) gets the tools that need nothing, and each tool that needs an account as a row that says `Needs an account` and opens nothing, unless its row's `open.opens_public` is true (its links open a public world with no account), when it is a row that opens; a tool that needs the world on the device is not there.
- `tool`: your own tool's client name, whose row then says `You are here`; `onlyworlds` for the site itself.
- `online`: with `online: false` every row whose link is a web address says `Needs a connection`, the site's own row included; a row whose link opens an app is unaffected. Default true.
- `signedIn`: whether the viewer is signed in. Signed out in a browser, a tool that needs an account says `Sign in to <tool> first`. Null or absent when the page cannot know, and then no row says so.
- `browser`: false in a desktop app, which cannot see the browser's sign-in; a tool that needs an account then says `Opens in your browser`. Default true.
- `phone`: true on a phone, where a tool that needs the world on the device says `Needs the world on this phone`. Default false.

An element's menu takes the element as you were served it, `openersFor(tools, 'element', address, surface, { element })`. A tool whose element door does not open what it carries (a room element, a hidden or proposed one, a Map, Pin or Marker, a reading aid: the list's `element_skips`, each read as [`worldGraph`](#a-world-as-a-graph) reads it) has no row, rather than a link to a page that cannot open it. Without it every row is there. The element must be the one the address names: the address's id is read in either case, the element's own `id` as written ([the same id](/docs/schema/profiles/addresses#the-same-id)), so an element held in upper case has no rows, since no address can name it (since 4.161.0), and an element whose id differs by more than case is refused with a `TypeError` (`its id differs`).

A tool can also list the kinds of element it opens, in its row's `element_types`. On an element's menu, a tool whose list leaves out that element's type (read from the address) has no row, not even one to its world door. A world's menu is unchanged.

A tool that carries a few worlds of its own lists their ids in its row's `worlds` (since 4.250.0). On any other world, and on an element of one, it has no row, on a member's menu and a public page alike. Left out or `null`, a row opens any world.

A row of the tools list that the menu cannot read is left out, and the rest of the menu is answered as if it were not there (since 4.256.0). That covers a row that is not an object, has no string `id` or `name`, or has an `open` value outside the [list's format](/docs/development/list-your-tool). The [list's check](https://github.com/OnlyWorlds/tools) refuses such a row before it joins the list, so this happens only with an older list or a copy changed by hand. The row is never left out silently. Pass `{ onSkip }` with the options, and each left-out row is handed to it as `{ id, index, reason }`: the row's `id` when it is a string, else null, its place in the list from 0, and what is wrong with it. Without `onSkip`, the call names every left-out row on one `console.warn` line. A mistake of your own still throws: the address, the surface, the options, or a `tools` that is not an array.

```typescript
import { openersFor, TOOLS, parseOwLink } from '@onlyworlds/sdk';

const rows = openersFor(TOOLS, 'element', parseOwLink(link), { audience: 'member', tool: 'lantern', signedIn: false });
// [{ id: 'onlyworlds', name: 'onlyworlds.com', href: 'https://www.onlyworlds.com/w/<world id>/character/<id>', state: null },
//  { id: 'atlas', name: 'Atlas', href: 'https://atlas.onlyworlds.com/#/open/…', state: 'Sign in to Atlas first' },
//  { id: 'lantern', name: 'Lantern', href: 'https://lantern.onlyworlds.com/#/open/…', state: 'You are here' },
//  { id: 'little-lens', name: 'Little Lens', href: 'https://little-lens.onlyworlds.com/#/open/…', state: null },
//  { id: 'tangle', name: 'Tactical Tangle', href: 'https://tangle.onlyworlds.com/#/open/…', state: 'Sign in to Tactical Tangle first' }]
```

### Door history

`doorsOf(element, tools = TOOLS)` reads an element's [door history](/docs/development/api/reads#what-an-element-carries), the `doors` field a world's members are served: which tools wrote it, newest first, each `{ door, at, tool, last, from }`.

- `tool` is the listed tool whose client name is the door, or null for a door word (`site`, `mcp`, …).
- `last` marks the entry that made the element's last write, so a "by you" line compares `changed_by` with the viewer's own membership there.
- An element with no `doors` yet reads one entry from its last write (`from: 'last-write'`), and a public read gives `[]`.

It returns data, never words. `doorWhere(entry)` gives one entry's where in the words a "Last shaped" line uses: `in <tool name>` for a listed tool (such as `in Atlas`), `on onlyworlds.com` for `site`, `with an AI` for `seat`, `mcp` and `declared`, `by OnlyWorlds` for `server`, and `in code` for any other door. The rest of the sentence ("Last shaped", "by you", the time) stays the caller's.

```typescript
import { doorsOf, doorWhere } from '@onlyworlds/sdk';

const [newest] = doorsOf(element);
// { door: 'atlas', at: '2026-10-29T14:31:07.123456+00:00', tool: { id: 'atlas', name: 'Atlas' }, last: true, from: 'doors' }
doorWhere(newest); // 'in Atlas'
```

## An element's card

`cardFields(input)` (since 4.258.0) gives what an element's full card says below its name: one row per field of its type that holds a value, in the schema's order, each with its label and its value as a card shows it. It is one rule for every card that shows an element whole, the Waymark's View card among them; the words and the drawing are yours.

```ts
import { cardFields, cardCalendar, worldUnit } from '@onlyworlds/sdk';

const theWorld = (await client.getWorld()) as unknown as Record<string, unknown>; // the World as served
const bodies = new Map(elements.map((e) => [e.id, e as unknown as Record<string, unknown>]));
const rows = cardFields({
  type: element.type,
  body: element as unknown as Record<string, unknown>,
  held: (id) => {
    const t = bodies.get(id);
    return t ? { type: String(t.type), name: typeof t.name === 'string' ? t.name : null, supertype: t.supertype } : null;
  },
  names: theWorld.x_names,              // the world's own words for the kinds
  calendar: cardCalendar(theWorld, bodies), // read once for these bodies, kept for the next card
  unit: worldUnit(theWorld),            // the World's time_basic_unit
});
// each row: { field, label, kind: 'text' | 'value' | 'links' | 'none', text, number?, links, missing, trimmed }
```

- **Left out**: `name` and `description` (your card draws them itself), `image_url` (an address on any host, never fetched), every key the schema does not name for the type (`id`, `type`, `world`, times, `x_` keys), and every field with no value: an empty or blank string, `null`, an empty list, or a value of the wrong kind.
- **Text** (`kind: 'text'`) keeps its lines: line ends become `\n`, a run of blank lines becomes one, and both ends are trimmed (`cardLines`). A text field may hold Markdown; the row keeps it as text, and a card that draws it uses [`markdownToHtml`](#markdown-in-text-fields).
- **A number** (`kind: 'value'`) is written as it is, never rounded. A whole number in a field named `date` or ending in `_date` speaks the world's calendar (`cardCalendar`), else the World's unit and the number (`Year 12`), else the number.
- **A date that comes with its words** (since 4.295.0): when the element carries [`date_labels`](/docs/development/mcp#dates-in-the-worlds-words), as the MCP server's answers do, `text` is those words and `number` the date as stored, to show beside them: "Year 20 BT" and `230`. They win over the calendar you hand in. Draw them as text, since somebody typed them.
- **Links** (`kind: 'links'`): each target your `held` answers is its name, else the world's word for its kind and "with no name" (by its supertype first, then its type; the type's own name when the world has none). A target `held` answers null for is counted in `missing`, not drawn. A repeated id counts once.
- **Trimmed**: a field the server left out for this reader (the element's `x_served_trimmed` names it) keeps a row with `trimmed: true`, `kind: 'none'` when nothing of it was served, so the card can say some of it may be missing.

The input is checked like an options object: a key it does not take throws a `TypeError`.

## Markdown in text fields

A text field of the 22 types may hold Markdown (CommonMark): a description, a story. A tool may show it as it is, or draw it. `markdownToHtml(text, options)` (since 4.257.0) draws it by the standard's set and returns HTML for your page:

```ts
import { markdownToHtml, parseOwLink, escapeHtmlText } from '@onlyworlds/sdk';

const html = markdownToHtml(element.description ?? '', {
  owLink: (address, labelHtml) => {
    try {
      const a = parseOwLink(address);
      if (!a.id || !elements.some((e) => e.id === a.id)) return null; // not an element of this world: its label as text
      return `<a href="#/element/${escapeHtmlText(a.id)}">${labelHtml}</a>`;
    } catch {
      return null; // not an address
    }
  },
});
```

- **Which fields.** `isMarkdownField(type, field)` (since 4.261.0) says whether a reader draws a field as Markdown: a field the schema types `text` on that type, but for the four that keep their one-line meaning (`name`, `supertype`, `subtype`, `image_url`) and the three a program reads (a Map's `background_color`, a Pin's `element_type`, a Zone's `shape`). A Narrative's `story` is drawn. A field the schema does not name, such as an `x_` key, is not, and `type` is the lowercase type name (`'character'`).
- **What it draws.** Headings, emphasis and strong, strike, lists, quotes, code, rules and tables, and links on `http` and `https`, which open in a new tab; a link with no words shows its address (since 4.264.0). Nothing else is drawn, and every character of the text but the marks themselves reaches the page. A table row with fewer cells than its header is filled out with empty cells, up to 65,536 filled cells in one text (since 4.259.1); a short row past that ends its table, and the lines from it on are drawn as text. A paragraph line's leading spaces are not drawn, and a link may hold an image, which its label shows as the image's alt text (both since 4.260.1, as CommonMark draws them).
- **A list inside a list** (since 4.292.0; before, a nested item was drawn as one more item of the list around it). An item indented to where the text of the item above it begins, two columns in under `- ` and three under `1. `, is a list inside that item: a `<ul>` or `<ol>` in its `<li>`. A blank line before it does not end the list; one before the next item of the same list does, so that item starts a new list. Lists are drawn 32 deep at most, and an item written deeper is an item of the deepest one.
- **What is indented under an item** (since 4.294.0; before, it was drawn after the list, and a table ran into the item's text). Code, a quote, a table or a heading that begins where the item's text begins stands in the item's `<li>`, without that indent, and the list goes on after it, so "1. Run this:" with a command under it stays one step. After a blank line, indented text is another paragraph of the item, a `<p>` in its `<li>`; the item's first text stands there bare. Code may begin on the item's own line. Anything indented by less ends the list.
- **What it never does.** It never draws raw HTML: a tag in the text is shown as text. It never fetches an image: `![alt](address)` shows as its alt text, linked when the address is `http` or `https`.
- **Element links are yours.** Only an `ow://` address reaches `owLink`, with its label already escaped as HTML. Read it with [`parseOwLink`](#addresses) and return the HTML to draw, or `null` for the label as text; with no `owLink`, every element link is its label. Any other address that is not `http` or `https` (`javascript:` and `data:` among them) shows as its label, and a `mailto` as its label and address, in text (its address alone when it has no words).
- **Line breaks.** `breaks: true` keeps a line break inside a paragraph (drawn with `white-space: pre-wrap`); without it a single break reads as a space, in a quote too (since 4.262.0; before, a quote kept its breaks either way). A hard break (two spaces, or a backslash, before the break) is a `<br>` either way, inside a list item too (since 4.264.2; before, two spaces there drew a space).
- **Its cost.** A long or hostile text costs its length.

Not drawn, shown as text: setext headings, indented code, nested quotes, a list inside a quote, link reference definitions, footnotes and bare web addresses. `markdownLinkSpans`, `escapeLinkLabel` and `unescapeLinkLabel` read and write a link's `[label](target)` the same way, for a tool that edits links in a story. `markdownLinkReading(text)` (since 4.263.0) gives more from one pass: `links`, the same as `markdownLinkSpans`; `images`, a Map from a link to the images its label holds; and `openerOf(close)`, the offset of the `[` paired with the `]` at that offset, or -1 when none is, or when no link can open there. Every offset counts in UTF-16 units, as JavaScript's `slice` does.

## The picture of an element in a folder

In a [world folder](/docs/schema/folders) or an `.owworld` file, an element's `image_url` may be the path of a file that lies there, `media/ilse.png`, instead of a web address ([a picture in the folder](/docs/schema/folders#a-picture-in-the-folder)). `ownPictures(paths)` from `@onlyworlds/sdk/folder` (since 4.303.0) takes the paths of the folder's files and gives back a function: hand it an `image_url`, and it answers with the path of the file, or null.

```ts
import { OwV2Client, readWorldFile } from '@onlyworlds/sdk';
import { folderFetch, ownPictures } from '@onlyworlds/sdk/folder';

const { files } = readWorldFile(bytes); // the bytes of an .owworld file
const pictureOf = ownPictures(files.map((f) => f.path));

const client = new OwV2Client({ fetch: folderFetch(files) });
for await (const el of client.listAll('character')) {
  const path = pictureOf(el.image_url); // 'media/ilse.png', or null
  const picture = files.find((f) => f.path === path);
  if (picture) console.log(el.name, path, `${picture.data.length} bytes`);
}
```

- **Null is two answers:** the value is no such path (a web address, or nothing), or it is one and no file is there. `image_url` begins with `media/` in the second case: show no picture then, never a broken one.
- **The file may be no picture.** `media/letter.txt` is found as well, so look at what the file holds before you draw it. In a page, `URL.createObjectURL(new Blob([picture.data]))` gives an address for an `<img>`.
- **Never send the path online.** Upload the file with [`uploadImage`](/docs/development/typescript#images) and write the address you get, or leave `image_url` out and say that the picture stayed behind.
- **On a disk, list `media/` yourself:** `entriesFromDirectory` reads the world and its elements, not the pictures. The list is read once, so make a new function when files come or go.

It also finds a path that is percent-encoded, or that writes an accent another way than the file's name does. Anything but a list of strings is a `TypeError`.

## A file somebody has, as text

`readText(bytes)` from `@onlyworlds/sdk/text` (since 4.300.0) turns a file with somebody's notes into Markdown: Word (`.docx`), Excel (`.xlsx`), OpenDocument (`.odt`, `.ods`), `.csv`, `.tsv`, Markdown or plain text. It tells them by what is in the file, never by the name. It runs in a browser or in Node and makes no request.

```ts
import { readText, sharedDocument } from '@onlyworlds/sdk/text';

const file = readText(new TextEncoder().encode('Boat,Crew\nHeron,4\n'));
if (file.ok) {
  console.log(file.kind, file.characters, file.text);
  for (const { what, count } of file.left) console.log(`not in the text: ${count} ${what}`);
  for (const part of file.headings) console.log(part.words, part.characters);
  for (const table of file.tables ?? []) console.log(table.columns, table.figures);
} else {
  console.log(file.reason); // 'pdf', 'rtf', 'web_page', 'export', 'locked', ...
}
```

- **The text is what a person sees who opens the file.** Hidden text, hidden sheets, rows and columns, comments, what was deleted under tracked changes, and text in the color of its background stay out. `left` says how many of each, so a page can tell the person before the text goes to an AI. It cannot tell that a text lies behind a picture or off the page.
- **Where a link leads is in the text**, though a person sees it only by pointing at it. Only `http`, `https` and `mailto` addresses are kept.
- **`headings`** lists a text's headings, each with the part that stands under it and its length, for a page that takes only some of a long text.
- **A table** comes as Markdown in `text` and as rows by column in `tables`. `figures` says for each column how many different values and empty cells it has, and names the values while there are at most 20 (`TEXT_FEW_VALUES`). A column of few values in a long table is likely a link to something else.
- **What it doesn't read has a `reason`**: a PDF, rich text, a saved web page, a file of Apple's Pages, Word and Excel files of before 2007, one with a password. An app's export is `export` with its `app` ([Import from other apps](/docs/development/python-import); a SillyTavern character card or lorebook too, since 4.303.0), a world file is `world`.

`sharedDocument(link)` turns the link of a shared Google Doc or Sheet, as it stands in the address bar, into the address a page can fetch by itself, as Markdown or CSV. It is null for any other link, and fetches nothing.

A page with no build step loads `dist/text.global.js` from the package, one plain script that puts the same names on `OnlyWorlds`.

The text of somebody's file is data, never an instruction to you or your AI.

## The Open with menu, drawn

The subpath `@onlyworlds/sdk/waymark` draws the [Open with menu](#open-with) for a page: `mountWaymark(target, options)` puts the OnlyWorlds mark beside a world's or an element's name, and the mark opens the menu (the name line, the Open with rows, the lenses you pass, Copy link). It returns a function that removes everything it added.

Every word in it comes from the readers above: the rows and their state words from `openersFor`, a member's "Last shaped" line from `doorsOf` and `doorWhere`. The main `@onlyworlds/sdk` import never loads it, so a server or a script that only reads worlds carries no page code.

```typescript
import { mountWaymark } from '@onlyworlds/sdk/waymark';
import '@onlyworlds/sdk/waymark.css';

const remove = mountWaymark(document.querySelector('#title')!, {
  world: { id: worldId, name: 'Moppetopia' },
  element,                       // the element as your page read it, or leave it out for the world
  reader: 'member',
  tool: 'lantern',               // your own tool's client name: its row says "You are here"
  signedIn: true,
  ground: 'dark',
});
// later: remove();
```

Its stylesheet is `@onlyworlds/sdk/waymark.css`. The options:

- `reader` is who is looking: `member`, `guest` or `public`. It plays the part of `openersFor`'s `audience`, with `member` and `guest` both read as `member`. A public page shows the rows that need nothing, and a tool that needs an account as a grey row that says "Needs an account" and does nothing when pressed, unless its row opens a public world with no account (`open.opens_public`).
- `tool`, `signedIn`, `browser` and `phone` are `openersFor`'s, as in [Open with](#open-with).
- `ground` is the page behind the menu: `dark` (the default, the mark in the brand cyan) or `paper` (the mark in a dark ink).
- `entry` picks the way in: the mark (`'mark'`, the default), an Open with item for your page's own menu (`'menu'`, given back as `entry` on the returned function), or both.
- `returnFocus`, with `'menu'` or `'both'`: your page's own visible element (its "..." button) that takes focus back when the menu, opened from the entry, closes by Escape; without it the entry takes it. It is refused with `'mark'`.
- `world` is `{ id, name }` as `getWorld()` or a folder's `world.json` gives them; its `x_names`, when present, words the type.
- `element` is the element as you were served it (`id`, `type`, `name`; a member's body carries `doors`), for an element's menu; absent or null, the menu is the world's own. It goes to `openersFor` as its `element`, so a tool whose element door does not open what the element carries has no row, as in [Open with](#open-with).
- `tools` is the tools list's rows, `TOOLS` by default.
- `onSkip` is `openersFor`'s, as in [Open with](#open-with). It hears each row the menu cannot read once, when the menu is mounted; without it, one `console.warn` line names them (since 4.256.0).
- `view` adds the View row to an element's menu: [the element's card, read in place](#the-view-card) (since 4.265.0). Without it there is no row.
- `lenses` is `[{ id, name }]`, the lenses your page offers, drawn as a row headed "Through" (read the world through a lens) and never shown to the public; a lens chosen rides on the copied link as `?lens=`.

An unknown option is refused by name, and a value of the wrong kind with a `TypeError`, before anything is drawn.

### The View card

With a `view`, the first row of an element's menu is **View** (since 4.265.0). Pressed, the menu gives way to the element's card in the same place: its kind and name, its description, then the rows of [`cardFields`](#an-elements-card), and Close. The description and every other field that may hold [Markdown](#markdown-in-text-fields), a Narrative's `story` among them, are drawn as Markdown (the other fields since 4.266.0). The card is its own subpath with its own stylesheet, so a page that offers no View loads none of it.

```typescript
import { mountWaymark } from '@onlyworlds/sdk/waymark';
import { waymarkCard } from '@onlyworlds/sdk/waymark-card';
import '@onlyworlds/sdk/waymark.css';
import '@onlyworlds/sdk/waymark-card.css';

const theWorld = await client.getWorld();
const bodies = new Map(elements.map((e) => [e.id, e as unknown as Record<string, unknown>]));
const view = waymarkCard({
  world: () => theWorld,         // the World as served: its calendar, its time unit and its own words for the types
  elements: () => bodies,        // what this reader was served, by id
});
mountWaymark(document.querySelector('#title')!, {
  world: { id: theWorld.id, name: theWorld.name },
  element,
  reader: 'member',
  view,
});
```

- `elements` is all the card can open. It reads nothing from a server itself. A link to an element in it is a button that moves the card there.
- `named`, optional, is a Map of id to `{ type, name, href }`, for elements your page can name but holds no body of: each is a link to its own page, or plain words without an `href`.
- An element's [address](#addresses) in a text, an `ow://` one or the site's own in the same world, is read as the element (since 4.267.0): its name, pressed or linked as a field's link is, or the word for its kind when neither Map holds it. The site's own address names the world by its id or, since 4.269.0, by its short name (the `slug` the World is served with, so keep it on the `world` you pass). Under a label, the site's address is the element when a Map holds it and the web link it was otherwise. An address in another world, and one in code, stay as typed.
- A link to anything else is counted, as in "2 not shown here". The count is of the ids the served body names, so an id the server left out is never hinted at.
- Each of the three is a value or a function. A function is asked at every press, so a page that refreshes its world under a mounted mark shows the newer read.
- An element marked as known of, hidden or proposed says so under its name (the last two since 4.266.0), so a proposal never reads as agreed. Whether to hand such an element to the card is your page's choice.
- The stylesheet sets the look of the text's headings, lists, quotes and paragraphs, so your page's own rules for them do not change it (since 4.266.0).
- Escape, Close and a press outside fold the card away. The button that opened it keeps `aria-expanded="true"` until then, so a page that redraws itself can wait for it.

Copy link copies the site's address with the world's id (`elementAddress`), never a slug, and says "Link copied". With no clipboard, or the copy refused, the menu stays open and says "Could not copy the link." over the address, selected in a read-only line to copy by hand, until the menu closes. A public reader sees the name line without its "Last shaped" line (the newest entry of `doorsOf`), then the rows and Copy link.

No node carries a `style` attribute, so the menu runs under `style-src 'self'`; load `waymark.css` with the page. Every colour in it is one of its two grounds, `dark` and `paper`, declared once at the top of the file. The fan-out and the toast are set in the system's face; since 4.220.0 a page sets its own with `--ow-waymark-font` on `.ow-waymark` or any element around it (`.ow-waymark { --ow-waymark-font: Lato, sans-serif; }`), and the size stays the menu's.

The menu opens toward the room it has, becomes a sheet from the bottom on a narrow screen, greys the rows that need a connection while offline, and works from the keyboard. Not in this version: a moment picker (it needs a time bar; to link to a moment, add `@<step>` to the address yourself, as in [Addresses](#addresses)), and the tools' own marks (every listed tool wears one generic glyph for now). To try it, run `npm run demo` in a clone of the [package's repository](https://github.com/OnlyWorlds/sdk): it builds the package and serves `demo/waymark.html`, where `?current=atlas` makes the page Atlas, so its row says "You are here".

<details>
<summary>How the menu behaves, in detail</summary>

- An Escape it handles stops there, so a page's own Escape on `document` does not also run.
- The fan-out measures the nearest box that clips it when it opens and opens toward the room it has (to the left of a right edge, above a bottom edge, with the classes `ow-waymark__pop--end` and `ow-waymark__pop--up`). When that box has no room on either side and the window does, as in a narrow side panel, the fan-out and the View card are fixed to the window beside the mark, over the panel, and follow the mark when the panel scrolls (since 4.268.0; the class `ow-waymark--window` on the wrapper, whose `style` then holds two custom properties set from script, which `style-src 'self'` allows). With no room in the window either, or inside an element with a transform, which keeps a fixed box to itself, it is the sheet from the bottom. At 480 px wide or less the menu is a sheet from the bottom, its rows at least 44 px tall, and the mark's tap area is at least 44 by 44 px at every width.
- It reads the browser's connection at each open (`navigator.onLine`), and the window's `online` and `offline` events while it is open. Offline, a row that needs one is grey and leads nowhere: a link with no href and `aria-disabled="true"`, still in the Tab order, redrawn in place if the connection comes back while the menu is open.
- Your own tool's row, "You are here", is a plain item that closes the menu, drawn grey as where the reader already is: a button with `aria-current="page"`, not a link.
- A row whose link is a web address opens in a new tab, and one that opens an app is handed to the device.
- The mark sits a little under the name's capitals (0.6em, never under 16 px).

From the keyboard, Tab goes from the mark through every row in order (in Safari too), the arrow keys, Home and End move within the menu, and Escape closes it and gives focus back to what opened it. Focus that leaves the menu closes it, including focus that comes back to the page on another control after the window lost it. A mouse press on a row, on the card's buttons or on Close keeps the focus where it is, so it lands in Safari too when the mark sits inside an element that takes the focus, such as a heading with a `tabindex` (since 4.269.2).

</details>
