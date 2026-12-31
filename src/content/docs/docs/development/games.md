---
title: "Games"
description: "Building a game on an OnlyWorlds world, your own or the one a player brings: carry it in the build, read it live, or write back into it, from Unity or any other engine."
---

A game on OnlyWorlds can stand on two kinds of world. It can ship with a world its makers wrote. Or it can take the world the player brings: their own characters, places and ties, as the game's cast and ground. The second is what a shared format is for. The player's world was written in some other tool, and your game reads it without knowing which.

To a game, either kind of world is content: characters, creatures, locations, objects, institutions, events and more, with links between them. It stays editable outside the game, on [onlyworlds.com](/docs/tools/onlyworlds-com), in [Atlas](/docs/tools/atlas) or in any tool built on the standard. So writers and designers can shape it without opening the engine, and the game picks up their work.

## The player brings the world

Three ways a player's world reaches your game:

- **Sign in with OnlyWorlds.** A registered tool sends the player to onlyworlds.com and gets an account token back, without ever seeing a password. The player then picks one of their worlds. See [Sign in with OnlyWorlds](/docs/development/api/signin).
- **A key they paste.** A key for a world of theirs. A read key (`ow_r_`) reads, cannot write, and needs no PIN. See [Keys and PINs](/docs/getting-started/keys).
- **A world file.** The player picks a world folder or a single `.owworld` file, and the game reads it from disk with no key, no account and no network. The [Unity](/docs/development/unity), [Godot](/docs/development/godot) and [Unreal](/docs/development/unreal) SDKs read either. A world's owner gets the file with **Download world file** on the world's page on onlyworlds.com. See [World folders](/docs/schema/folders).

A stranger's world is small and uneven. It may hold thirty elements and no economy. So ask little of it: say what your game needs, check that on load, and name what is missing in words the player can act on. Subs asks for one Character in a world the player owns. A game that needs a whole setting accepts few worlds.

If the game writes into a player's world, the rules under [Write back](#write-back) apply: it is their work you are writing into.

## A world you may use: Moppetopia

You need a cast for a game jam, and no time to write one? Take [Moppetopia](https://www.onlyworlds.com/w/moppetopia), the example world of these docs: felt sailors, a space station with a bar in it, an old war its people tell in different ways. **You may use it in your own game, story or tool, change it, publish it and sell it.** It is under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): name it where your players can find it, "Moppetopia, by OnlyWorlds", with a link to that licence, and say so if you changed it.

Its demo key `0000000001` reads it with no account ([an example](/docs/schema/example)). It gives you Characters, Locations, friendships and secrets. The puzzle, the rules and the ending are yours to write.

This is about Moppetopia only. A world that anyone can read is still its owner's: ask them before you publish what they wrote. Hyperion, the other demo world, is made from the opening of Dan Simmons's novel and is there to try the API on, not to publish.

## Three ways to hold a world

### Bake it in

Fetch the world at build time and ship it inside the game. It works offline, needs no key at runtime, and changes only when you rebuild. This fits a world that is written first and then played.

- **Unity**: fill a [cache asset](/docs/development/unity#ship-a-world-with-your-game) in the Editor and reference it from your scripts.
- **Any engine**: read a world folder (one JSON file per element, the format Atlas, the [Python package](/docs/development/python) and the Unity SDK use), or take a [full export](/docs/development/api/changes#full-export) from the API, and convert it into the engine's own data.

### Read it live

The game reads the world from the API while it runs, so a new character or a rewritten place reaches players without a patch. Fetch the world once, then ask the [changes feed](/docs/development/api/changes) for what changed since your cursor, rather than fetching everything again.

If the world is [public](/docs/development/api/public), the game needs no key: it reads the world by its id, as the public sees it, without the [hidden elements](/docs/development/api/hidden). If a game does ship a key, it is a read key (`ow_r_`), which cannot write and needs no PIN. A key inside a shipped game can be extracted, so assume your players can read all that it reads: with one you made, [the whole world](/docs/getting-started/keys#keeping-credentials-safe), hidden elements and members' usernames included. See [Keys and PINs](/docs/getting-started/keys).

What a live read can count on:

- **It's free**, with no fee and no account tiers.
- **300 requests a minute per key**, reads and writes together. Every copy of a game that ships the same key shares that key's 300; each reply's `RateLimit-Remaining` header says what is left, and over the budget the server answers `429` [`too_many_requests`](/api/errors/#too_many_requests) with a `Retry-After` header. See [Limits](/docs/development/api-reference#limits). <!-- limit: requests_per_minute -->
- **300 requests a minute per address with no key**, so each player's connection has its own. <!-- limit: requests_per_minute_keyless -->
- **Under load the server answers `503`** [`server_busy`](/api/errors/#server_busy) with a `Retry-After` header. Wait that long, then retry.
- **Image uploads have a daily cap** per world.
- **The API can be briefly unavailable**, and there is no uptime guarantee.

So a game that must never break should bake its world in, and read live only the content that may change.

### Write back

The game writes its outcomes into the world: who died, which town burned, what was found. The world becomes the record of play, and every other tool on it sees the result. Writing needs a write key and the PIN, so keep it on a server or in a tool you control, not in a game you ship to players.

Four rules keep a write from damaging work done elsewhere:

- **Send only the fields that changed.** A `PATCH` replaces every field it carries, so sending back an element fetched earlier undoes edits made since.
- **Change link lists with editLinks**, which adds and removes ids on the server. A `PATCH` with a link list replaces the whole list. See [Links](/docs/development/api/links).
- **Check every bulk response.** A bulk write answers HTTP 200 even when some items failed. See [Writes](/docs/development/api/writes).
- **Keep game-only state in extension fields** (`x_yourgame_*`), which the server stores and returns verbatim, up to 64 KB per element. A well-behaved client carries other tools' extensions through untouched. See [Extension fields](/docs/schema/fields#extension-fields). <!-- limit: extensions_bytes -->

## Engines

| Engine | The path today |
|---|---|
| **Unity** | The [Unity SDK](/docs/development/unity): typed C# models, a v2 client, a world cache that ships as an asset, and a world browser in the Editor. |
| **Browser games** (JavaScript, TypeScript) | The [TypeScript SDK](/docs/development/typescript). |
| **Godot** | The [Godot SDK](/docs/development/godot), a GDScript addon on the standard build, in Godot's Asset Library: a class for each element type, the API client, and world folders and `.owworld` files on disk. Its first run reads Moppetopia with no account. Since 0.18.0 a player [signs in](/docs/development/godot#a-players-sign-in) with OnlyWorlds to read their own worlds, and since 0.27.0 a call in flight can be stopped (`OWClient.stop()`, or when a node leaves the tree). No share yet. |
| **Unreal** | The [Unreal SDK](/docs/development/unreal), a C++ source plugin: a world on disk gives a Blueprint struct for each element, with no server; over the API its Blueprint nodes answer JSON text, which C++ turns into structs. Since 0.8.0 Blueprints also read a world's maps (each Map's frame, its Zones and Pins, which Pins a reader knows) and lay out its graph by kind, around one element or by links in 3D. Since 0.9.0 they read how an element is shown, from the schema's views: its one sentence, its banners and the order of its fields. Since 0.10.0 a game holds a world and keeps it current from the change feed (`UOWWorldCache` with `SyncWorld`, `BaselineWorld` and `HasWorldChanges`), as the Unity and Godot SDKs do, and a poll of an unchanged world is answered `304`. Since 0.11.0 an error names the [size limit](/docs/development/api/writes#field-rules) a write passed: `OWApiError::Limit()`, with `IsElementTooLarge()`, `IsElementTooManyLinks()` and `IsExtensionsTooLarge()`, in C++, and `Limit` on Blueprints' `FOWApiError`, empty when the refusal named none. Since 0.12.0 a body the client cannot send whole is refused before anything goes, kind `Refused`: a NaN or an infinity, named with its place, and a body nested more than 256 levels from its top; since 0.12.1 a standard field's value of the wrong kind too, and since 0.13.0 a NaN or an infinity there is named by its own name. Since 0.13.0 a game works with [proposed changes](/docs/development/api/proposals), in C++ (`OWClient::Propose`, `WorldProposals`, `AcceptProposal`, `DeclineProposal`) and on Blueprints (`ProposeChange`, `ListWorldProposals`, `AcceptNewElement`), and a poll of an unchanged queue passes back its `ETag` and is answered `304` with no rows. Since 0.13.1 an answer whose connection dropped while its body was read fails as kind `Transport` in its own words, with its status: `the answer was lost while it was read (status 200, Other)`. Since 0.14.0 a game sets an element's [image](/docs/development/api/images) and attaches [files](/docs/development/api/files), in C++ (`OWClient::UploadImage`, `UploadFile`, `ListFiles`, `RemoveFile`) and on Blueprints (`UploadImageFromDisk` and `UploadElementFileFromDisk` take a file's path, so a screenshot the engine wrote can go as it is); a Blueprint node's request times out after 30 seconds, which can cut off a large upload. Since 0.15.0 a player joins a world by an [invite link](/docs/development/api/members#invite-links) on Blueprints: **Parse Join Link** reads the code, **PreviewJoin** shows what it opens, **RedeemJoin** turns it into a key of the player's own, and **AcceptJoin** takes a person's link on an account token. Since 0.16.0 a game opens the [export file](/docs/development/api/changes#the-export-file) an owner downloads from their world's page, as it opens a world folder (**Open World Export** on Blueprints, `OWWorldExport::ReadFile` in C++), and a world folder write refuses, before writing anything, an element id that cannot be one file name inside the folder. Since 0.18.0 the id is checked as `<id>.json` whatever the element's name, so an element named Bob with the id `con` is refused (`con.json` is a Windows device name), and a folder is stamped `format_version` 0.3.26 (schema-dist serial 150). Since 0.17.0 a game writes an onlyworlds.com world as a world folder, with GET requests only (the `ExportWorldToFolder` node on Blueprints, `OWFolderExport::Export` in C++), the folder the Python package's `export_world` writes, to ship as an offline copy or open later; a folder write refuses two ids that differ only in case, and names a file from the id's last eight code points. Since 0.19.0 a player signs in with OnlyWorlds (the `SignInWithOnlyWorlds` node, `UOWClientSignIn` in C++) for a token that reads their worlds, and `UOWLinkListener` hands an `ow://` link clicked outside the game to the running game. Since 0.24.0 the [calendar](/docs/schema/profiles#calendar) whole (`ParseDate`, `FormatDuration`, `MonthStartSteps` and the rest), `OWEdit`, an edit session that sends only the fields changed since the read, `OWClient::Draught`, what one Character knows, and `OWClient::Request`, any route on the client's own rules, each with its Blueprint nodes since 0.25.0 (`BeginEdit` and `CommitEdit`, ten calendar nodes on `UOWCalendars`, `ReadDraught`, `SendRequest`). Since 0.25.0 `OWClient::PatchWorld`, a world's own settings, `OWClient::CreateAccountWorld`, a new world on a token that reaches the whole account, and `OWWorld::Remove` and `OWWorld::DeleteElement`, an element out of a held world and a world folder, each with its Blueprint node since 0.26.0 (`PatchWorld`, `CreateAccountWorld`, `RemoveElement`, `DeleteElementFromFolder`). Since 0.27.0 Blueprints also read a world's best first view and its most linked (`UOWLanding`), names found in prose (`UOWNameFinder`), a Character's recorded game runs (`UOWRecords`) and a type's group and icon (`UOWPresentation`). Since 0.28.0 a call in flight can be stopped (`OWClient::Stop` in C++, Stop on every async node), answering once with the kind `Stopped`, though a request already sent may still land; and Blueprints also change a held world (`UpsertElement`, `RemoveElement`) and read a strand (`UOWStrand`), reports (`UOWReports`), a Charter's parts (`UOWCharter`) and a lens's fields (`UOWLens`). Since 0.29.0 every reader of the C++ core a game calls has a Blueprint node, among them an API error's cases as one node (`UOWApiErrors::IsApiError`), a link resolved in a held world (`ResolveLink`) and the held world started over (`ClearCache`). No share yet. |
| **Other engines** | A [world folder or `.owworld` file](/docs/schema/folders) read straight from disk, with no key and no network: one JSON file per element. Or the [REST API](/docs/development/api-reference) directly: HTTPS and JSON, with the key in a header (the call below). Generate a client from the [OpenAPI document](https://www.onlyworlds.com/api/v2/openapi.json), and a class per element type from [schema-dist](https://github.com/OnlyWorlds/schema-dist) (its decoder, the walk, is Python today). A reader of the archive of your own is graded by schema-dist's `fixtures/owworld/`. |
| **Build pipelines and tools** | The [Python package](/docs/development/python) reads and writes world folders and talks to the API. |

Every path ends in the same call. This one finds Admiral Fluffington in Moppetopia, a public sample world, with its
demo key, the same first run the SDKs start with:

```bash
curl -H "API-Key: 0000000001" \
  "https://www.onlyworlds.com/api/v2/character/?fields=id,name&name__icontains=fluffington"
```

Unity, Godot and Unreal each have an SDK of their own; any other engine's path is the folder or the API. In Claude Code, the [toolkit](/docs/development/toolkit)'s `develop` skill carries these paths for a game, the map's coordinates included.

## Game content in the standard

The element types cover most of what a game holds. A starting point:

| In your game | Element type |
|---|---|
| Player characters, NPCs | Character |
| Races and peoples | Species |
| Monster and animal types (goblin, frost wyrm, the stat block) | Species |
| Individual monsters (the goblin chief, a named dragon) | Creature, linked to its Species |
| Items, gear, loot | Object |
| Skills, spells, actions | Ability |
| Passive perks, qualities | Trait |
| Guilds, kingdoms, orders | Institution (organized) or Collective (no formal structure) |
| Magic systems, currencies, crafting rules | Construct |
| Rules of a faction or realm | Law |
| Ranks and offices | Title |
| Languages, including those spoken in dialogue | Language |
| Quests and storylines | Narrative |
| Battles and happenings | Event |
| Weather, curses, magic storms | Phenomenon |
| Reputation, rivalries, alliances | Relation |
| Towns, dungeons, levels | Location |
| Territories and regions | Zone |
| Maps and what is placed on them | Map, Pin, Marker |

The line between Character and Creature is agency, not species: an intelligent monster with goals of its own can be a Character. `supertype` and `subtype` hold your game's own kinds (a Creature with supertype `Boss`), so you don't need new element types for them. Where two types are close, [Conventions](/docs/schema/conventions) draws the line between them. Each type's fields are listed under [Schema](/docs/schema/).

## On OnlyWorlds today

[Tactical Tangle](https://tangle.onlyworlds.com) is a hoplite battle game in which your OnlyWorlds characters fight in the ranks of a phalanx. [Subs](https://subs.onlyworlds.com) is a convoy-escort game of the Second World War, in which a Character captains the lead escort: a link to a public world asks who takes the helm, one to a Character of it seats them at once, both with no account, and in a world you own, signed in or connected with its key, you can save the crossing as a record: the save asks for your account's PIN. Everything else built on OnlyWorlds is listed under [Tools](/docs/tools/).
