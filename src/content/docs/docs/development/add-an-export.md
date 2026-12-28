---
title: Add an export to your tool
description: An "Export to OnlyWorlds" button for a tool you already have, in one page of code, with no server, no account and no build step.
---

You made a map editor, a name generator, a family tree drawer. Its users ask how to take what they made somewhere else. This page gives your tool a button that writes a **world file** (`.owworld`): one file that [Atlas](/docs/tools/atlas) (our editor, in the browser), the Obsidian plugin and the Unity, Godot and Unreal SDKs open. It runs in the page. Nothing is sent to a server, and neither you nor your users need an account.

## The whole thing

Save this as `index.html` and open it with a double click. It is a tool with two Locations on a map, an export, a button that opens the same world in Atlas, and an import.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>My map maker</title>
<button id="export">Export to OnlyWorlds</button>
<button id="atlas">Open in Atlas</button>
<label>Import from OnlyWorlds <input type="file" id="import" accept=".owworld,.zip"></label>
<pre id="out"></pre>

<script src="https://cdn.jsdelivr.net/npm/@onlyworlds/sdk@4/dist/world-file.global.js"></script>
<script>
  // Your tool's own data: a map drawn 800 by 600, y counted from the top.
  let map = { title: 'The Teld Valley', width: 800, height: 600, places: [
    { key: 1, name: 'Oste', kind: 'Village', notes: 'Sheep, and a bell that rings by itself.', x: 237, y: 158 },
    { key: 2, name: 'Vessen', kind: 'Town', notes: 'River town. Market on fifth days.', x: 424, y: 266 },
  ] };

  function toWorldFile(map) {
    map.worldId ??= crypto.randomUUID(); // keep it in your own save file: the next export is then the same world
    const id = key => OnlyWorlds.elementIdFor(map.worldId, key);
    const world = { id: map.worldId, name: map.title };
    const elements = {
      map: [{ id: id('map'), name: map.title, width: map.width, height: map.height }],
      location: map.places.map(p => ({ id: id(`place:${p.key}`), name: p.name, supertype: p.kind ?? '', description: p.notes ?? '' })),
      pin: map.places.map(p => ({
        id: id(`pin:${p.key}`), name: p.name, map: id('map'),
        element_type: 'location', element_id: id(`place:${p.key}`),
        x: Math.round(p.x), y: Math.round(map.height - p.y), // OnlyWorlds counts y from the bottom
      })),
    };
    return OnlyWorlds.writeWorldFile(OnlyWorlds.worldFolderFiles(world, elements), 'my-map'); // the name of the folder inside the file
  }

  function fromWorldFile(bytes) {
    const { world, files } = OnlyWorlds.readWorldFile(bytes); // throws, with a reason, when it isn't a world file
    const all = type => files.filter(f => f.path.startsWith(`elements/${type}/`) && f.path.endsWith('.json'))
      .map(f => JSON.parse(new TextDecoder().decode(f.data)));
    const board = all('map')[0], locations = new Map(all('location').map(l => [l.id, l]));
    if (!board) throw new Error('This world has no Map.');
    const places = all('pin').filter(p => p.map === board.id && locations.has(p.element_id)).map((p, i) => {
      const l = locations.get(p.element_id);
      return { key: i + 1, name: l.name, kind: l.supertype ?? '', notes: l.description ?? '', x: p.x, y: board.height - p.y };
    });
    return { title: board.name || world.name, width: board.width, height: board.height, places };
  }

  document.getElementById('export').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([toWorldFile(map)], { type: 'application/octet-stream' }));
    a.download = `${map.title}.owworld`;
    a.click();
  };
  document.getElementById('atlas').onclick = () => { // the world travels in the link itself, to no server
    // Atlas opens a link as a new world each time, so each gets an id of its own: of two with one id, only the first can go online
    const binary = Array.from(toWorldFile({ ...map, worldId: crypto.randomUUID() }), b => String.fromCharCode(b)).join('');
    const text = btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
    if (text.length > 512000) return alert('This map is too big for a link: export the file, and open it in Atlas.');
    window.open('https://atlas.onlyworlds.com/#/take/' + text);
  };
  document.getElementById('import').onchange = async e => {
    map = fromWorldFile(new Uint8Array(await e.target.files[0].arrayBuffer()));
    document.getElementById('out').textContent = JSON.stringify(map, null, 2);
  };
</script>
</html>
```

The script puts one name on your page, `OnlyWorlds`, and needs nothing else (since SDK 4.279.0). To work with no network, [download the file](https://cdn.jsdelivr.net/npm/@onlyworlds/sdk@4/dist/world-file.global.js), put it beside your page and change the `src`. In a page you publish, write the exact version (`@4.279.2`) instead of `@4`, so the script changes only when you say so. If you pass a copy on with your tool, leave the comment at its top in: it holds the licences of what others made in it.

With a build step, `npm install @onlyworlds/sdk` gives the same functions: `writeWorldFile` and `readWorldFile` from `@onlyworlds/sdk`, `worldFolderFiles` from `@onlyworlds/sdk/convert`, `elementIdFor` from `@onlyworlds/sdk/folder` ([World files](/docs/development/typescript#world-files)). In Python: `write_folder` and `write_world_file` ([Python](/docs/development/python#what-it-covers)).

## What your things become

An element is an object with an `id`, a `name` and the [fields of its type](/docs/schema/fields). Give `worldFolderFiles` a list for each type you have:

| In your tool | In the world |
|---|---|
| a town, a mountain, a room | a [Location](/docs/schema/element_categories/location); its kind goes in `supertype`, your notes in `description` |
| where it stands on the map | a [Pin](/docs/schema/element_categories/pin) on a [Map](/docs/schema/element_categories/map). `x` and `y` are whole numbers from the **bottom** left |
| a road, a river, a border | a [Zone](/docs/schema/element_categories/zone) with `shape` `line` or `polygon`, and one [Marker](/docs/schema/element_categories/marker) for each point, numbered from 0 in its field `order`, its `zone` and `map` set. Its kind goes in `subtype`: `road`, `river`, `border` |
| a forest, a sea, a range of hills | the same kind of Zone, closed (`polygon`), with its kind in `subtype`: `sea`, `lake`, `forest`, `marsh`, `desert` or `range`. Any tool can read that. If your own colour matters, add `atlas_color: '#8fb58a'`, which Atlas draws |
| a person | a [Character](/docs/schema/element_categories/character). Its `location` says where they are now; that they live there is a Relation of its own ([Where a Character lives](/docs/schema/conventions#where-a-character-lives)) |
| a guild, a kingdom, a company | an [Institution](/docs/schema/element_categories/institution); a crowd or a band with no offices is a [Collective](/docs/schema/element_categories/collective). Who belongs is said on the Character, in `institutions`; since when, in a Relation ([Who held what, and when](/docs/schema/conventions#who-held-what-and-when)) |
| who owns a building, runs it or works in it | a [Relation](/docs/schema/element_categories/relation) with the person as `actor` and the Location in `locations`. Its `supertype` is `Holding` for an owner and `Staff` for anyone who runs it or works there; your own word goes in `subtype`: `Owner`, `Caretaker`, `Jailer` ([the form](/docs/schema/conventions#who-owns-runs-or-works-in-a-location)) |
| who is whose parent, who married whom | a Relation too, in the form other tools draw a family tree from ([family ties](/docs/schema/conventions#family-ties)) |
| something only your tool knows | a key of your own that starts with `x_`, such as `x_hexwright: { terrain: 'hill' }`. Every tool keeps it, so it is there when the file comes back ([extension fields](/docs/schema/fields#extension-fields)) |

A Location's kind stands in `supertype` and a Zone's in `subtype`, because `subtype` is where Atlas's map styles look for what a Zone is.

Without `atlas_color`, Atlas draws every area in one colour. Write it when you first make the Zone and leave it alone after: the person may have picked another in Atlas since. With the kind in `subtype` they can also give the map a [style](/docs/tools/atlas#map-styles) there. In a style, Atlas draws the ground as water unless the Map has a `background_color` of its own.

A link is the other element's `id`, or a list of them. For anything else, the [22 types](/docs/schema) each have a page.

Texts are Markdown. If yours hold HTML, take the tags out first. The world itself can say more than its name: its units and its calendar are fields of `world`, beside `id` and `name` ([Worlds](/docs/schema/worlds)).

A picture goes in `image_url`, as an address on the web. A picture that lives only in your page has no place in the format yet.

## All of it in one small tool

[Small valley](https://docs.onlyworlds.com/small-valley) makes a new valley at every press: hills, a river, a road, a wood, some villages, the people in them and one trouble between two of them. Rename somebody, drag a village, then press **Open in Atlas**: the whole valley stands there, with its links. It is one HTML file with no build step, under the MIT licence, so you can start your own tool from it.

This is the part that turns the valley into a world. `v` is the tool's own data: its lists of villages, shapes and people, each with a `key` that never changes.

```js
/** Every list below is one type of element. A link is the other element's id. */
function toWorld(v) {
  // The same key gives the same id at every export, so a second export is the same world and not a new one.
  const id = key => OnlyWorlds.elementIdFor(v.worldId, key);
  const world = { id: v.worldId, name: v.title, description: `${v.trouble.title}. ${v.trouble.story}` };

  const map = [{
    id: id('map'), name: v.title, width: v.width, height: v.height,
    background_color: '#f3ead4', atlas_map_style: 'ink', // Atlas draws the map in ink; other tools pass the key by
    x_small_valley: { seed: v.seed },                    // a key of our own: every tool keeps it
  }];

  // A village is a Location, and a Pin says where it stands. y is counted from the bottom.
  const location = v.places.map(p => ({ id: id(p.key), name: p.name, supertype: p.kind, description: p.notes }));
  const pin = v.places.map(p => ({
    id: id(`pin:${p.key}`), name: p.name, map: id('map'), element_type: 'location', element_id: id(p.key),
    x: Math.round(p.x), y: Math.round(v.height - p.y),
  }));

  // A river, a road, hills and a wood are Zones: a line or a closed shape, its kind in `subtype`.
  // Each point of one is a Marker, numbered in `order`.
  const shapes = [...v.areas, v.river, roadOf(v)];
  const zone = shapes.map(s => ({
    id: id(s.key), name: s.name, shape: s.kind === 'river' || s.kind === 'road' ? 'line' : 'polygon', subtype: s.kind, description: s.notes ?? '',
  }));
  const marker = shapes.flatMap(s => s.points.map(([x, y], order) => ({
    id: id(`${s.key}:${order}`), name: `${s.name} ${order + 1}`, map: id('map'), zone: id(s.key), order,
    x: Math.round(x), y: Math.round(v.height - y),
  })));

  // Where somebody is now and what they belong to are links on the Character.
  const institution = [{ id: id(v.group.key), name: v.group.name, description: v.group.notes }];
  const character = v.people.map(p => ({
    id: id(p.key), name: p.name, supertype: p.work, description: p.notes, location: id(p.home),
    institutions: v.group.members.includes(p.key) ? [id(v.group.key)] : [],
  }));

  // What stands between two people is a Relation. Family ties have one written form, and family trees read it.
  const name = key => v.people.find(p => p.key === key).name;
  const relation = v.ties.map(t => t.kind === 'parent'
    ? { id: id(t.key), name: `${name(t.from)}, parent of ${name(t.to[0])}`, supertype: 'Kinship', subtype: 'Parent', actor: id(t.from), characters: t.to.map(id) }
    : { id: id(t.key), name: `${name(t.to[0])} and ${name(t.to[1])}`, supertype: 'Kinship', subtype: 'Marriage', characters: t.to.map(id) });
  relation.push({
    id: id('trouble'), name: v.trouble.title, supertype: 'Trouble', background: v.trouble.story,
    actor: id(v.trouble.from), characters: v.trouble.to.map(id), locations: v.trouble.at.map(id),
  });

  return { world, elements: { map, location, pin, zone, marker, institution, character, relation } };
}
```

## Keep one id

`elementIdFor(worldId, key)` makes an element's id from a key of yours: the same key gives the same id every time. So your tool stores one thing, the world's id. Without it a second export is a new world, and a tool that has the first one takes everybody for somebody new. Choose keys that stay when a name changes: a row's number, never the name.

What goes wrong in real tools:

- **Make the world's id when the map is made, not at the export,** if your tool saves as it goes: an id made at the export can miss the save.
- **Never take it from your generator's own random numbers.** One seed can give the same id to different maps, and two worlds with one id are one world to every tool. `crypto.randomUUID()` takes no seed.
- **`crypto.randomUUID()` needs https,** localhost or a page opened from disk. On a page served over plain http it is missing; `crypto.getRandomValues()` is there, to make one from.

And two that have nothing to do with ids:

- **A field with no value.** Leave the key out, or write `''`. `worldFolderFiles` refuses `undefined`, and the error names the element and the field.
- **The script did not load,** because the reader is offline or something blocks the CDN. Ask `typeof OnlyWorlds === 'undefined'` before you use it, and say so instead of doing nothing.

## Reading a file back

`readWorldFile` refuses a file that isn't a world file, with the `reason` on the error. A world from another tool holds more than yours can show: Characters, Events, other maps. Say what you left out, and treat what you read as a map of your own. The example does: it takes no `worldId` from the file, so exporting again makes a new world and never writes a thinner copy over the one it came from.

## Check it

Press **Open in Atlas**: Atlas asks where the world should live and draws it. For every rule at once, unzip the file and run the checker on the folder in it:

```bash
pip install onlyworlds
python -m onlyworlds.lint PATH/TO/WORLD-FOLDER
```

`0 problems` means the world follows the [folder format](/docs/schema/folders). When your button is live, [list your tool](/docs/development/list-your-tool): people look there for what their world opens in.
