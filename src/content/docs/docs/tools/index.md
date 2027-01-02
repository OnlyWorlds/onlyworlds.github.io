---
title: Tools
description: The tools that read and write OnlyWorlds worlds, with a link to each.
---

These tools all read and write the same world format, so a world can move between them: as a folder on disk, or through the [API](/docs/development/api-reference). Each tool works with its own part of it: a field, profile or view one tool shows can be missing in another. The live directory is at [onlyworlds.com/tools](https://www.onlyworlds.com/tools). Built one yourself? [List your tool](/docs/development/list-your-tool).

## Build and view

| Tool | What it does | Where |
|---|---|---|
| [Atlas](/docs/tools/atlas) | The main workspace: build, write, map and chart a world that lives as a folder on your disk. | [atlas.onlyworlds.com](https://atlas.onlyworlds.com) |
| [Lantern](/docs/tools/lantern) | Your worlds on your phone, offline too: find, read and change them, and run a game at the table, where a player needs no account. | [lantern.onlyworlds.com](https://lantern.onlyworlds.com) |
| [Little Lens](/docs/tools/little-lens) | Look at a world as a web of its elements and links, and at each element with what links to it and what it links to. It only reads: a public world needs no account. | [little-lens.onlyworlds.com](https://little-lens.onlyworlds.com) |
| OnlyWorlds mapper | See a world's Maps in the browser: its pictured Maps with their Pins and Zones, and its layouts, where linked elements are joined by lines and a layout with a depth stands in 3D. Two public demo worlds open with no account. Signed in, or with a write key, a world's owner or co-builder can also make a plan, and on a plan or a pictured Map place Pins, add elements and, at a computer, draw regions, roads and borders. A Location with a Map of its own opens on a double press. A Map whose elements or regions have dates has a line of time under it: pull it, or play it, to see what was there when. At a computer, a picture of your own becomes a Map too: drawn on with no account, kept in the browser, and saved to a world when you say so. | [maps.onlyworlds.com](https://maps.onlyworlds.com) |
| Draw | Draw a map on paper and take a photo of it, or draw right on the screen. It is colored, you name what is on it and fly over it. On a press an AI reads the names off your photo, once a day with no account. Keep it as a picture to print or as one file, open it in Atlas as a world with the drawing as its Map, or put it in a world you have on onlyworlds.com. It keeps your last six maps in your browser. | [draw.onlyworlds.com](https://draw.onlyworlds.com) |
| Bring your world | Drop in an export from World Anvil, Kanka, LegendKeeper, Campfire or Notion, and it becomes a world. It is read in your browser, on your own device, with no account. You see what came along and what didn't, then open it in Atlas, keep it online with a free account, or save it as a file. | [bring.onlyworlds.com](https://bring.onlyworlds.com) |
| [Obsidian plugin](/docs/tools/obsidian-plugin) | Each element is a markdown note in your Obsidian vault, syncable with online worlds. | [GitHub](https://github.com/OnlyWorlds/obsidian-plugin) |
| [onlyworlds.com](/docs/tools/onlyworlds-com) | Accounts, world hosting, keys and the API. | [onlyworlds.com](https://onlyworlds.com/) |

## Work together

| Tool | What it does | Where |
|---|---|---|
| OnlyWorlds Parlor | A chat room inside your world: you and the people you invite talk beside it, and every line is kept in the world as its own element. Needs a free account, and a world of your own or an invite to someone else's. | [parlor.onlyworlds.com](https://parlor.onlyworlds.com) |

## Learn and govern

| Tool | What it does | Where |
|---|---|---|
| [Explorer](/docs/tools/explorer) | An interactive 3D introduction to the standard and the ecosystem. | [explorer.onlyworlds.com](https://explorer.onlyworlds.com) |
| [Council](/docs/tools/council) | Governance of the standard: motions, precedents, amendments and votes by characters from your worlds. | [council.onlyworlds.com](https://council.onlyworlds.com) |

## Play and showcase

| Tool | What it does | Where |
|---|---|---|
| Tactical Tangle | A hoplite battle game where your OnlyWorlds characters fight in the ranks of a phalanx. | [tangle.onlyworlds.com](https://tangle.onlyworlds.com) |
| Subs | A convoy-escort game of the Second World War: a Character of yours, or of any public world, captains the lead escort, and the crossing can be saved into a world of your own as a record. | [subs.onlyworlds.com](https://subs.onlyworlds.com) |
| Windrose | Move through a world in the browser: its maps with their Pins and Zones, a card for every element, and an Index that searches them all. It opens on Sikelia, carries Moppetopia too, and [opens a world of your own](https://windrose.onlyworlds.com/?world=own) from the file you downloaded, with no account, or by signing in. It only reads. | [windrose.onlyworlds.com](https://windrose.onlyworlds.com) |

## Integrations

| Tool | What it does | Where |
|---|---|---|
| [OnlyWorlds for Foundry](/docs/tools/foundry) | A Foundry VTT module for a GM, both ways: one button brings a world in as linked journals, another turns a campaign's journals and actors into two world files, one with everything and one to share, without what the players cannot read. Tried on Foundry 14. | [GitHub](https://github.com/OnlyWorlds/foundry-converter) |
| [Foundry Converter](/docs/tools/foundry#a-module-of-your-own-to-hand-out) | From the command line, converts a world folder into an installable Foundry VTT module, to share with other tables. | [GitHub](https://github.com/OnlyWorlds/foundry-converter#make-a-module-of-your-own) |
| Azgaar Converter | Turns an Azgaar Fantasy Map Generator export into a world, with a map and pins. | [GitHub](https://github.com/OnlyWorlds/azgaar-converter) |
| Unity SDK | Typed C# models and a client for worlds in the Unity engine. | [Unity SDK](/docs/development/unity) |

## Bring in your notes

**Is your world in another app?** An export from World Anvil, Kanka, LegendKeeper, Campfire or Notion needs none of what follows: drop it in at [Bring your world](https://bring.onlyworlds.com).

**If your notes fit on a page or two, keep them there.** Put what must never change at the top (who is dead, who knows what) and give that page to your AI at the start of each session. A folder of notes can stay a folder too, if your AI can open it, as Claude Code can. Older notes in it will say things a later one has changed, so add this to your question: *When you have an answer, check whether anything else in the folder changes it.* You then get the old answer less often. A world helps when you can no longer find things in your notes, or when other people or other tools need to read them.

Four ways to turn notes you already have into a world, none of them needing code:

- **By hand, with no AI.** In [Atlas](https://atlas.onlyworlds.com), press **Create a world** and choose where it lives. It asks what you want to start with: a Character, a story or something that happened, or a Location. The story takes a whole chapter as you wrote it, and then you name who is in it, one at a time. No OnlyWorlds account is needed, and nothing you type leaves your computer unless you put the world online yourself.
- **An AI assistant, then Atlas.** Open [atlas.onlyworlds.com/#/import](https://atlas.onlyworlds.com/#/import), which needs no OnlyWorlds account and no world yet, and press **Copy our prompt**. Paste it into any chat assistant with your notes, or into the chat that already holds your story. That assistant is the only one who sees your text: pick one you would trust with it. Paste the JSON it gives back into the same page in Atlas and press **Load pasted JSON**, then **Create world**. Atlas asks where the world should live, in a folder on your drive or in this browser, and a second **Create world** makes it. If you choose a folder, your browser asks whether the site may edit files in it: say yes, so Atlas can save. Before that, Atlas counts what it read by type. Press a count to see the names, and a name to see what the import says of it. If Atlas says the text isn't valid JSON, the chat's answer was probably cut off: ask again with fewer pages.
- **The toolkit's `import`**, if you use Claude Code or another coding agent: it reads notes, a manuscript, PDFs or a wiki and writes a world folder Atlas opens ([Toolkit](/docs/development/toolkit#skills)).
- **One note at a time, in [Lantern](/docs/tools/lantern#catch-and-unsorted)**: **Catch** keeps a note in a world, and **Sort your notes** has an AI propose the elements it makes.

**More than one batch.** A long document goes in better a few pages at a time. For the second batch, open the world you made, go to its **Data** room and paste there: **Merge into** and your world's name is chosen for you. If you paste it with no world open, the review names the worlds you opened last under **Or add it to a world you have**: press yours, and it opens with the batch ready. A batch that brings a world of its own along, under another name, stands on **Create world**, which makes a second world: then choose **Merge into** yourself.

Atlas knows somebody again by the same name and the same element type, and links from the new batch find them. Somebody under another spelling comes in as new; where the name sounds like one you have, the review says so beside it (since 1.133.0). What it does with them is one choice for the whole batch:

- **Add to what's there**, the first choice, fills the fields that are empty and adds new links to the lists. Where your world and the batch both say something else, yours stays, unless you say otherwise: the review counts those fields, and a press on the count shows both texts, yours above and the new one below (since 1.130.0). Tick **Take the new one** where the new text is right, or press **Take all the new ones** and untick what is wrong. Nothing is written before you press **Merge into**.
- **Keep yours** leaves everybody who is already there exactly as they are. Only new people and things come in, so anything the batch says about somebody already there is not added.
- **Overwrite with imported** replaces each field the batch fills, lists of links included, and leaves the others.

A text both of them have, such as a description, is never joined: you keep one or the other. To get old and new in one text, write it in Atlas yourself, or give your chat what the world already says and ask for the whole field.

Of contradictions, Atlas checks the dates: the ones worth a second look stand under **Loose threads** on the world's home. Two owners of one mill, or a man married to two sisters, come in as your notes have them, so ask your chat to list such things before it writes the JSON.

**A map drawn on paper**, on a phone or a computer: [Draw](https://draw.onlyworlds.com) takes your lines off the photo and colors them, reads the names on a press, and opens it in Atlas as a world. To read a large map with your own AI and put right what it misread, take a photo and open [From a drawing to a world](https://docs.onlyworlds.com/drawn-map). It gives you the words to send with the photo to your own AI, which reads the coast, the towns and the names; the page draws its answer over your drawing, you put right what it misread, and out comes a world with the drawing as its Map. No account. The photo goes to the AI you give it to, and nowhere else.

**A map you have as a picture**, drawn on paper or made in another program, that you want to mark yourself: drop it at [maps.onlyworlds.com](https://maps.onlyworlds.com) with **New map from a picture**, on a computer. Put names on it and draw its regions, roads and borders, with no account and no world. It stays in that browser, and a private window or a cleared browser forgets it, as Safari does after seven days without a visit. **Save to my world** puts it in a world of yours as a Map with its Pins and Zones, which Atlas opens too. From then on, anyone who has the picture's address can open the picture, even when the world is private.

Coming from another worldbuilding app? Drop an export from Campfire, Kanka, LegendKeeper, Notion or World Anvil in at [Bring your world](https://bring.onlyworlds.com). If you work with a coding agent or in Python, or your world is in CartoVox, there are two other ways in. With the [toolkit](/docs/development/toolkit#skills), ask your coding agent to import it ("import my World Anvil world"): its `carry` skill reads the export into a world folder Atlas opens. Without one, the Python package does the same with one command: [Import from other apps](/docs/development/python-import). It also turns a character card or a lorebook from [SillyTavern](/docs/development/python-import#sillytavern) into a world.

For AI tooling see [AI agents](/docs/development/ai), the [MCP server](/docs/development/mcp) and the [Toolkit](/docs/development/toolkit).

## Retired tools

Older tools, most still online but no longer developed, are on the [Legacy](/docs/tools/legacy) page.

