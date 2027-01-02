---
title: Import from other apps
description: "The onlyworlds Python package's importers: Campfire, CartoVox, Kanka, LegendKeeper, Notion, SillyTavern and World Anvil, each read into a world folder."
---

**No terminal?** [Bring your world](https://bring.onlyworlds.com) runs these same importers in your browser, for World Anvil, Kanka, LegendKeeper, Campfire and Notion. Drop in the export; there is nothing to install.

The [`onlyworlds` Python package](/docs/development/python) brings a world in from six other apps people build worlds in, Campfire, CartoVox, Kanka, LegendKeeper, Notion and World Anvil, and takes the character cards and lorebooks of SillyTavern. Each importer is a command (`python -m onlyworlds.<app>`) and a Python function, and each writes a [world folder](/docs/schema/folders) and a report of what it read.

Install the package first ([Install](/docs/development/python#install)). If you use a coding agent, the [toolkit](/docs/development/toolkit)'s `carry` skill also brings in an export from the first six (CartoVox since 5.26.0).

**One source, one world.** Every importer makes the world's id and each element's id from the source itself, so importing the same source again gives the same ids. onlyworlds.com refuses an id another world already holds, so one source goes online as one world: a second world made from the same source is refused. For a second one, give every element a new id: `items(world_file, fresh=True)`, [below](#any-of-them-in-one-call).

**Mentions are links.** "I left Rose at the Rose": where an export says that the first is a woman and the second an inn, the text does too, `[Rose](ow://character/<id>)` and `[Rose](ow://location/<id>)` (since 0.204.0; before, both were a bare name). That holds for mentions in Kanka, LegendKeeper and World Anvil, and for links between pages in Notion. A visible text never links something hidden: it keeps the name alone. A name, a `supertype` and a value kept as an `x_` key hold names too.

## Any of them, in one call

`onlyworlds.bring` (since 0.204.0) takes a file's bytes, tells which app made it and gives one [world file](/docs/schema/folders), with every element as that app's own importer writes it. It makes no request, leaves nothing on the disk, and runs in a browser with [Pyodide](https://pyodide.org).

```python
from pathlib import Path

from onlyworlds.bring import CannotBring, bring

try:
    brought = bring(Path("export.zip").read_bytes(), "export.zip")
except CannotBring as e:
    print(e.reason, e.app, e.choose)
else:
    Path(brought.file_name).write_bytes(brought.world_file)
    print(brought.report["counts"], brought.report["hidden"], "hidden")
```

- **`brought.report`** is plain JSON for a page to show: `counts` and `names` by type, `hidden`, `left` (what did not come along), `links` (which elements link each other), `passages` (a few sentences that hold links) and `said`, the importer's own report. `private_marks` says whether that app's export is known to mark what was private there: `kept` for Kanka and LegendKeeper, `none` for Campfire, Notion and SillyTavern, whose files carry no such mark, and `unproven` for World Anvil and CartoVox.
- **`brought.report["stays_home"]`** says how many files the one to pass on (below) would leave out, pictures aside (since 0.209.0). Ask it before a page tells somebody that nothing in their file is hidden: `hidden` counts only what was read as an element, so it is 0 where something hidden lies in a file cut short, in one with no id, in a folder that is no type, or in a record the app marked private. It may count a file that was only unreadable, and it is `None` when the file's records don't say which of them are private. For an app whose exports mark nothing (`private_marks` is `none` or `unproven`), 0 doesn't mean that nothing was private there.
- **`brought.report["instructions"]`** says which elements hold hidden instructions (since 0.214.0): what a SillyTavern card tells the AI, or the card's user, and never shows in the chat. Whoever can read the world can read them, so a page shows this before the world goes online. Each has its `kind` (`system_prompt`, `post_history_instructions`, `creator_notes` or `depth_prompt`) and `at`, the keys that lead to the text in the element's file. The text itself is never in the report:

  ```json
  {
    "rows": [
      {
        "type": "character",
        "id": "484593f0-…",
        "name": "Ilse Varrow",
        "texts": [
          { "kind": "creator_notes", "at": ["x_card_creator_notes"] }
        ]
      }
    ],
    "more": 0
  }
  ```

  A depth prompt stands deeper, at `["x_card_extensions", "depth_prompt", "prompt"]`. A step into a list is its number, and a hidden element's row has `"hidden": true`. `more` counts the texts past the bounds: 200 elements, 50 texts of each, and 1,000 letters for the keys that lead to one. So `rows` can be empty while `more` is not 0. The report looks in the elements, so a world file saved and brought back another day still tells; where there is nothing to tell, `rows` is empty.
- **`brought.report["pictures_in_file"]`** says which pictures lie in the file and so stay behind when the world goes online (since 0.214.0; [a picture in the folder](/docs/schema/folders#a-picture-in-the-folder)): `{"elements": 3, "world": false, "missing": {"count": 1, "examples": ["Ilse"]}}`. `elements` is how many show such a picture, `world` whether the world itself does, and `missing` counts and names (at most 50) those whose path names no file.
- **`recognise(data)`** only says which export a file is, by what is in it and never by its name.
- **A file it can't bring** raises `CannotBring`. Its `reason` is `other_format` (an app's export in a format no importer reads: `found` and `choose` name the two, LegendKeeper's `markdown` and `lk`), `notes` or `document` (somebody's own text, a Word or PDF file), `empty`, `damaged`, `refused`, `too_large` or `unknown`. `too_large` (since 0.213.0; before, `refused`) is a file that unpacks to more than 256 MB and more than four times its own size, or a small one that would be written out as far more than it holds. An `.owworld` has the same bound here, where `read_world_file` takes up to 2 GB.
- **`change(world_file, name="…", without=[…])`** gives the world another name, or leaves elements out with every link to them. What it gives back is still its owner's own copy, with everything hidden or private in it.
- **`change(world_file, hidden=False)`** makes one to pass on to somebody (since 0.206.0): no [hidden](/docs/development/api/hidden) element, no link to one, and no records an app marked private. Since 0.211.1 nothing else in it names a hidden element either: an entry of an `x_` key that does goes out whole, with the sentence beside the address, `world.json` is read like an element, and a record that names one stays home. Before that, such an entry went along; if you passed on a file made by 0.206.0 to 0.211.0, look in it for the ids of your hidden elements. Of several elements with one id the one a reader shows is in it, and none of them when any is hidden, since an open one may be the copy from before it was hidden. Of the files under `media/` only those something in it names go with it, so a picture only a hidden element shows stays behind, and a list passed as `media_left_out=` receives the rest (since 0.207.0; 0.206.0 kept them all).
- **`items(world_file)`** gives the body of `POST /api/v2/account/worlds/handover`, which puts a whole world into an account. Beside the elements it holds the world's name, its description, the unit its dates count in and its other settings (since 0.204.1), and never `public_read`. `fresh=True` gives every element a new id, in links and texts too. An `image_url` that is the path of a file in the world file is left out (since 0.214.0), since it would be a broken picture online.

The [TypeScript SDK](/docs/development/typescript) has the first step, from `@onlyworlds/sdk/convert` (since 4.293.0), with the same answers:

```typescript
import { recogniseExport } from '@onlyworlds/sdk/convert';

const reading = recogniseExport(bytes); // the file's bytes, a Uint8Array
// { kind: 'export', app: 'kanka' }
// { kind: 'wrong-format', app: 'legendkeeper', found: 'markdown', choose: 'lk' }
// { kind: 'notes', in: 'text' }, or 'world', 'empty', 'damaged', 'unknown'
```

It knows the seven apps of this page, `app: 'sillytavern'` since 4.303.0. A picture or a JSON file that is no character card and no lorebook is `unknown`.

## Campfire

Reads Campfire's html export, one page with an entry for each element, into a world folder, with no AI and no account. Since 0.41.0.

```bash
python -m onlyworlds.campfire --file EXPORT.html OUT-DIR [--project NAME] [--plan]
```

From Python: `import_campfire`.

That export is a document, not data: it has no ids and no links. So each element's id comes from its type and name, a renamed element comes in as a new one, and `--project NAME` keeps two projects apart.

The file names no module, so each element's type is read from its panels (Basic Information with a Place of Residence is a Character, Location Details a Location) and the report names that evidence. One that matches none becomes a Narrative with supertype `Article`.

The description becomes `description`, and every panel value is kept as `x_campfire_<panel>_<label>`. A Place of Residence that names a Location in the same export becomes the Character's `location` and, since 0.191.0, a Relation with the supertype `Home` that says they live there ([Where a Character lives](/docs/schema/conventions#where-a-character-lives)).

## CartoVox

Reads the project backup from [CartoVox](https://cartovox.org), the complete project in one `.cartovox` file, into a world folder, with no AI and no account. Since 0.198.0.

```bash
python -m onlyworlds.cartovox MY-WORLD.cartovox OUT-DIR [--plan]
```

From Python: `import_cartovox`.

CartoVox simulates a planet and fills it with towns, realms and peoples, and you write your own world into it. **The importer brings what you wrote, and what your words name.** A town or a realm that an entry of yours links, names in a field or applies to comes along with its name and `x_cartovox_generated: true`, and none of the text CartoVox wrote for it. Everything else CartoVox made stays behind, and the report counts it by kind.

**What becomes what.** CartoVox's kind of entry decides the element type:

| In CartoVox | In OnlyWorlds |
|---|---|
| Place | Location |
| Faction, Faith | Institution |
| Magic | Construct |
| Creature | Species |
| Item | Object |
| Note | Narrative |

Character pages, imported pages, dated events and story pins come over too, and a tie you drew becomes a Relation. A field with no home in the type stays under `x_cartovox_fields`, as you wrote it.

**Names.** CartoVox links by name, so a name becomes a link only when it can mean one thing. Your own page comes before a town of the same name, and a realm you renamed is found by its old name too. The report lists each name that matched nothing, or more than one thing.

**Secrets.** A `> [!secret]` block leaves the visible text and becomes a hidden Narrative of its own; what is marked hidden or for the game master comes with `hidden: true`. The report counts them and prints none of their text.

**The map.** Each element with a position gets a Pin on one Map of the globe, which has no picture yet.

**What stays in your backup.** Books, pictures and the shapes on the map; the report names each book with its chapters and words.

**How far it was tried.** On one real world, made in CartoVox 1.3.1. Some things that world did not hold (a spouse, a story idea, a stance between two realms, a page marked hidden) were tried only on backups made by hand. A backup of another `schema_version` than 1 is refused.

## Kanka

Reads Kanka's JSON export, one zip with a JSON file for each entry, into a world folder, with no AI and no account. Since 0.37.0.

```bash
python -m onlyworlds.kanka EXPORT.zip OUT-DIR [--plan]
```

From Python: `import_kanka`.

**What is read.** Characters, Locations (a child's parent as `parent_location`), organisations as Institutions, notes as Narratives (their text in `story`), races as Species and families as Families are read on a real export (Kanka 3.15 or 4.0). The other Kanka modules map by the same table and are believed until a real file shows them. A Character with Kanka's own Dead status gets `[Deceased] ` at the start of its `physicality` (since 0.157.0; a campaign's own statuses are not in the export, so they stay as `x_kanka_status_id`).

**Relations.** Kanka's own relations become Relation elements, a two-way pair one Relation.

**Duplicates.** Exact duplicates fold into one and the report names each fold; a near duplicate is kept.

**Nothing is dropped.** A key with no field is kept as `x_kanka_<key>`, and every one is named in the report.

**Hidden content.** What Kanka hides, the folder hides: a private entity becomes an element carrying `hidden: true`, and a private post or a part players cannot see becomes its own hidden Narrative linked to its entity.

**Starter entries.** In the export read when the importer was built (2026-10-23), the new campaign held template entries with bracketed names, and nothing in the data told them from what the person typed. So every entry is imported, and the report names the ones made within five seconds of the campaign as possibly starter content: a note, never a leave-out.

**Mentions.** An `[entity:N]` in a text becomes a link to that entry's element (since 0.204.0), and its id joins `x_kanka_mentions`.

**Tags.** A tag becomes a Narrative that links what carries it, but a visible tag never links a hidden element (since 0.49.0).

**Pictures** are not imported. An element whose picture is in the export's `gallery/` keeps its reference as `x_kanka_image`, and the report names each one; the picture files stay in your export.

### Kanka in TypeScript

The [TypeScript SDK](/docs/development/typescript) reads the same export into the same folder, byte for byte, with the same report, from `@onlyworlds/sdk/convert` (since 4.187.0). It works in memory: the zip's bytes in, the folder's files and a report out, with no file system and no network, in a browser and in Node. Both packages read their tables and the report's wording from one data file, the same bytes in each.

```typescript
import { convertKanka, kankaReportText } from '@onlyworlds/sdk/convert';

const { files, report } = convertKanka(bytes, { source: 'my-campaign.zip' }); // bytes: the zip, as a Uint8Array
// files: [{ path, data }], world.json and elements/<type>/<slug>--<tail8>.json
// report.counts, report.total: the elements written, by type
// report.unplaced: keys kept as x_kanka_ extensions; report.unresolved: links whose target is not in the folder
// report.madeNames: the names the import made, by kind
const text = kankaReportText(report, 'my-world'); // the report as the Python command prints it
```

Write `files` under a new folder yourself, each `path` relative to it. Each entity becomes an element of its module's type, and a module with no OnlyWorlds type a Narrative with supertype `Article`; its entry and visible posts become the description (a Narrative's `story`), and its parent, places, kin and memberships become links.

`world.json`'s `producer` names this package and its version (`{ tool: '@onlyworlds/sdk', version, input: 'kanka-export' }`); pass `producer: { tool, version }` to name your own tool. Bytes that are not a zip, or a zip with no `campaign.json` that has an id, throw an `OwConvertError` whose `reason` is `not_a_zip` or `not_an_export`; an export that unpacks to more than 256 MB and more than four times its own size throws one with `too_large` (since 4.302.0), and an unknown option a `TypeError`, before anything is read. From a clone of the [package's repository](https://github.com/OnlyWorlds/sdk), after `npm run build`, `node scripts/convert-kanka.mjs EXPORT.zip OUT-DIR` writes the folder and prints the report.

## LegendKeeper

Reads a LegendKeeper project through its own API v3 into a world folder, read-only and with no AI. Since 0.23.0.

```bash
LEGENDKEEPER_API_KEY=lk_... python -m onlyworlds.legendkeeper --project ID OUT-DIR [--plan] [--map TAG=TYPE ...] [--import-map]
```

From Python: `import_legendkeeper`. The key is yours, sent as the bearer and never stored, printed or written into the folder.

### From LegendKeeper's own export

Since 0.38.0 it also reads LegendKeeper's own export, with no key:

```bash
python -m onlyworlds.legendkeeper --file EXPORT.lk OUT-DIR
```

It takes the `.lk` or the `.json`; the Markdown export is lossy and not read. A real project of 41 resources is its fixture, and the `.lk` and `.json` give the same folder byte for byte. The export's templates carry `x_legendkeeper_template`; its tutorial pages are imported like any page, since nothing marks them.

### Element types

A resource becomes an element when a tag names one of the 22 types (or `--map place=location` says so). The rest become Narratives with supertype `Article`, and the report lists the tags a `--map` could use.

Since 0.58.0 the importer offers the shared [import map](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/import-map.md), LegendKeeper's common tags to the 22 types (`city` a Location, `organization` an Institution, `artifact` an Object, and so on). The report shows each row that would type a page, with how many, and nothing is typed by it until you say yes: `--import-map` for the run (`import_map=True` from Python), or `y` at the question a run at a terminal asks.

Your own `--map` wins for any tag it names, a template is never typed by the table, and a page whose tags name two types stays untyped and is named as ambiguous.

### Pages

Page blocks become Markdown in the description. A sidebar or infobox key becomes a field when its name is one, else `x_legendkeeper_<key>`.

**The two roads do not bring the same things.** From the export file, an image inside a page comes in as a link to LegendKeeper's host, never copied. Through the API it does not come in: LegendKeeper's API answers some blocks and properties as unsupported, with nothing in them. On the project this was measured on, those were the images inside pages, a list of sub-pages and the sidebar rows that show a page's tags or aliases (the tags and aliases themselves are read from the page). The report counts them and, since 0.133.1, says that the export file holds them and that `--file` reads them. Since 0.133.1 the file road also names in its notes any key of a document's content that it does not read, with the number of documents that hold it.

A titled link list becomes a link field when the element's type has one of that name, else a Relation per target. An inline mention becomes a link to its element (since 0.204.0), and its id joins `x_legendkeeper_mentions`.

### Maps

A map becomes a Map: its width and height from the map's bounds, its picture's address as `image_url`, as given and never copied, so the picture stays on LegendKeeper's host; the report says so. Each pin becomes a Pin on it, placed from the bottom left and pointing at the page it links, the same pins on the same pixels from the export file and through the API.

Each region and path on a map becomes a Zone (`shape` `polygon` or `line`) with a Marker at each of its points, in order and placed the way pins are. A feature linking a page that comes in as a Zone, as an OnlyWorlds push writes them, gives its Markers to that Zone. Any other gets a Zone of its own naming the page in `x_legendkeeper_page`, which also becomes a Location's `zone` when the page is a Location with none set.

A region drawn as several polygons is a Zone made of parts: no Markers of its own, and one part Zone per polygon in its `linked_zones`, each with its Markers.

Labels are named in the report, not read.

### Timelines and calendars

A timeline's events become Events with the raw minutes and the formatted date kept as extensions. The timeline itself is a Narrative with supertype `Timeline` holding them, each lane a child Narrative.

Each calendar a timeline names becomes a Construct with supertype `calendar`, the LegendKeeper calendar kept whole in `x_legendkeeper_calendar`. When the [calendar profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/calendar.md) can say it exactly, the Construct carries `atlas_calendar` (one step a day), the Events on it get `start_date` and `end_date` in days, and the world's `time_basic_unit` is `day`.

Of the six preset calendars every project carried when read on 2026-10-25, five are exact (Gregorian and Harptos in the profile's version 2); Scrolls keeps its minutes only, and the report says why.

A leap day's `day` is not read: LegendKeeper's API document (3.0.0, `CalendarLeapDay.day`) says date arithmetic does not read it, and one calendar made twice with `day` 0 and 1 gave the same dates (2026-10-25). The report counts the Events dated before a calendar's first era, which the profile reads with no era.

### Hidden content

Since 0.38.0, what LegendKeeper hides, the folder hides, never dropped. A hidden resource becomes an element carrying `hidden: true`, and a hidden page or a `secret` block on a visible resource becomes its own hidden Narrative (`<resource>: Secret`, its text in `story`, linked back), the page keeping only its visible text. The report counts each kind (`--include-hidden` and `--include-secrets` are gone).

### Boards

A board becomes a Map with supertype `Board` from either road, the API or the export:

- each page card a Pin on the page it shows (a card showing another board places that board's Map, which takes this one as `parent_map`);
- each frame a Zone (subtype `Frame`) with a Marker at each corner;
- each arrow between two cards or frames a Relation (supertype `Board link`);
- each note and text a Narrative pinned where it sits.

The board's Map is marked a board, `x_layout` `{"method": "hand"}` (since 0.118.3; the [map-space profile](/docs/schema/profiles#map-space)'s layout maps): a tool that picks a Map for the world's space leaves it out, and its Pins are places on the board, not positions in the world. Positions are in the Map's own units from its bottom left, and the rest of the board is counted in the report. The board's records are kept whole in the folder's `records/legendkeeper/boards/`, named on the Map, so nothing is dropped and every element stays within the API's size limit.

### Ids and the round trip

Ids are UUIDv5 of the project and resource id, so a second import finds the same elements.

A project written by an OnlyWorlds push comes back as the same elements: a uuid in a key-value row `onlyworlds-id` is the element's id, tags `ow-supertype:` and `ow-subtype:` fill the two fields, and extension keys (`x_*`, `atlas_*`, `shadow_*`) return under their own names.

## Notion

Reads a Markdown & CSV export from Notion into a world folder, with no AI and no account. Since 0.19.0.

```bash
python -m onlyworlds.notion EXPORT.zip OUT-DIR [--plan]
```

From Python: `import_notion`. `--plan` prints the same report and writes nothing.

**Layouts.** It reads both layouts real exports use: folders named by title alone, and a flat export with every page and table in one folder, where each table row is paired with its own page.

**How it maps:**

- A database becomes elements of one element type when its title names one (Characters, Locations) or a `Type` column does.
- A column maps to a field when its name, lowercased with spaces as underscores, is that field's name.
- A relation column maps to a link field of the same name, each target resolved by its Notion id or its title.
- A page becomes a Narrative with its Markdown as the description and its sub-pages their own. A link to another page of the export leads to that page's element (since 0.204.0; before, it kept the exported file's path).
- Attachments go to `media/notion/`.

**Nothing is dropped.** Every column the importer could not place is kept as `x_notion_<column>` and named in the report, with every link it could not resolve, so you see what to rename in Notion before the next export.

Ids are stable across exports of the same workspace. Built on the export's shape as seen in practice; a real export is the fixture still to be banked.

## SillyTavern

Reads a character card or a lorebook from [SillyTavern](https://github.com/SillyTavern/SillyTavern), one file, into a world folder, with no AI and no account. Since 0.214.0.

```bash
python -m onlyworlds.sillytavern CARD.png OUT-DIR [--plan]
```

From Python: `import_sillytavern`. `--plan` prints the same report and writes nothing. [Atlas](/docs/tools/atlas#getting-started) opens the folder that comes out.

**What goes in.** A character card, as a PNG (a picture with the card's text inside the same file) or as JSON, by the card specs V2 and V3 or in the older flat form. Or a lorebook, which SillyTavern calls World Info, as JSON. `.charx` files and the lorebooks of other apps are not read.

**What becomes what:**

| In SillyTavern | In OnlyWorlds |
|---|---|
| The card: name, description, personality | A Character: `name`, `description`, `mentality` |
| The scenario | A Narrative, its text in `story` |
| The first message, and each alternate greeting | A Narrative each, its text in `story` |
| Each entry of a lorebook | A Narrative with supertype `Article`, its text the `description` |
| The picture of a PNG card | A file in the folder's `media/`, which the Character's `image_url` names |

The scenario, the greetings and the entries of a card's own lorebook link the Character. A lorebook by itself has nobody to link: its world takes the book's name, or else the file's. An entry with no title is named by its first key. A person or a town from a lorebook comes in as a Narrative too, since nothing in the file says which it is.

**What has no field is kept** on the element under `x_card_`: the example messages, the tags, the creator, and for an entry the keys that wake it, its order and its switches (`x_card_keys`, `x_card_enabled`). Settings only SillyTavern knows are kept together in `x_card_other`. An entry you switched off comes along like the rest, and the report counts those. `{{char}}` and `{{user}}` stay as you wrote them. The report names whatever stays behind: an entry with nothing in it, or the older copy of a card's lorebook that SillyTavern keeps in the file when you save that lorebook by itself.

**Hidden instructions come along, and anyone who can read the world can read them.** A card can carry a system prompt, instructions after the chat, a depth prompt and its creator's notes, none of which SillyTavern shows in the chat. They are kept on the Character (`x_card_system_prompt`, `x_card_post_history_instructions`, `x_card_creator_notes`, and the depth prompt in `x_card_extensions`). The report says which the card has and prints none of their text. To keep one to yourself, take it out of the Character's file before you share the world or put it online. Nothing in these files is marked private, so no element comes in hidden.

**The picture comes without the card.** A PNG card holds all of its text, the hidden instructions too, in the picture file. The importer writes the picture anew with the picture alone in it, pixel for pixel, so you can pass that file on. A picture that is broken or cut short stays behind, the report says why, and the card comes in without it. Pictures a card only lists (its `assets`) stay behind too; one with a web address keeps that address in `x_card_assets`.

**An entry that came out of an OnlyWorlds world** gets its element type and its name back. Its id is a new one, and the old one stays beside it in `x_card_element_id`.

**Ids** are made from what is written in the card, so the same file gives the same world again, and a card's PNG and its JSON give the same ids. A card with a sentence changed comes in as a new world: SillyTavern gives a copy of a card the name and the date of the first, so nothing in the file tells an edited card from a second one.

**How far it was tried.** On two cards (each as PNG and JSON) and two lorebooks saved from SillyTavern, and on the example card and lorebook that come with it. A lorebook of some hundred entries that somebody really plays with has not been tried yet.

## World Anvil

Reads World Anvil's Export World page into a world folder, with no AI and no account. Since 0.39.0.

```bash
python -m onlyworlds.worldanvil --file EXPORT.html OUT-DIR [--plan]
```

From Python: `import_worldanvil`.

The Export World page is one print-style page, not data: save it from the browser and give the importer the file. The world's own page saved with every article on it reads the same way.

**Element types.** Each article becomes an element of its template's type. Character, Species, Geographic Location and Organization are read on real pages; the other templates are believed until a real file shows them, and an unknown one becomes a Narrative with supertype `Article`, named in the report.

**Dates.** An article's dates are kept as `x_worldanvil_created`, `_updated` and `_published`.

**Links and mentions.** A link to another article becomes a link to its element (since 0.204.0), and its target's id joins `x_worldanvil_mentions`. A mention World Anvil left unresolved (`@Name`) is kept as written, and the report names each.

**Pictures.** A Character's uploaded portrait is its `image_url`, and any other picture the importer does not read is kept as `x_worldanvil_unread_images` and named.

**Template fields.** A template field that links, such as Birthplace, given as a place's name typed as text, links the one element of that type with that name, and the report lists each; Current Location fills `location`. A category is kept as `x_worldanvil_category`, and a template field with no OnlyWorlds name as `x_worldanvil_<field>`; the report names each.

**Ids.** Ids come from World Anvil's own article ids, so a second export of the same world gives the same elements.

**Hidden content.** An article that is not public comes in carrying `hidden: true`; a free account can't make one, so that path is untried on a real file.
