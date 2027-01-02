---
title: "Godot SDK"
description: "The OnlyWorlds SDK for Godot: a GDScript addon with a class for each of the 22 element types, a client for the v2 API, and world folders and .owworld files on disk."
---

The OnlyWorlds SDK for Godot is a GDScript addon that brings a world into a Godot game: read at run time over the [onlyworlds.com API](/docs/development/api-reference), or shipped with the game as a folder. It runs on the standard Godot build, with no .NET. For what a world gives a game, see [Games](/docs/development/games).

It is at its first releases (0.35.0). Before 1.0 a minor version may change a call's name, and its [changelog](https://github.com/OnlyWorlds/godot-sdk/blob/main/CHANGELOG.md) says so when it does. The repository is [OnlyWorlds/godot-sdk](https://github.com/OnlyWorlds/godot-sdk); every call, with what it answers and what it refuses, is in its [reference](https://github.com/OnlyWorlds/godot-sdk/blob/main/docs/reference.md).

## Install

Godot 4.7 or 4.8, the standard build. Earlier 4.x versions are untested, and so are exports other than Windows desktop, the web and mobile among them.

- **Godot's Asset Library**: [OnlyWorlds SDK](https://godotengine.org/asset-library/asset/5621), or the editor's **AssetLib** tab, searching for OnlyWorlds. Install with the installer's defaults and it lands at `addons/onlyworlds/`. The Library carries a release, so it can be a step behind the repository.
- **The release zip** (`onlyworlds-godot-0.35.0.zip`), from the repository's [Releases](https://github.com/OnlyWorlds/godot-sdk/releases) page: unpack it into your project folder, where its `addons/onlyworlds/` joins your project's `addons/`.

Then open the project in the editor once, or with no editor run `godot --headless --path . --import` once, so Godot registers the `OW…` classes. Enabling the plugin under **Project Settings → Plugins** is optional: the classes work without it.

## First run

This reads Moppetopia, a public sample world, with its demo key. No account is needed.

```gdscript
extends Node

func _ready() -> void:
	var client := OWClient.new({"api_key": "0000000001"})   # demo key: Moppetopia, read-only
	var world := await client.get_world()
	if not world.ok:
		print(world.error)   # no connection, or the server said why
		return
	print(world.value["name"])

	var found := await client.list("character", {"name_contains": "fluffington"})
	print(found.value.data[0].name)
```

Attach it to any node and run the scene. The Output panel shows `Moppetopia`, then `Admiral Fluffington`. With no editor, save the node as a scene, end `_ready` with `get_tree().quit()`, and run `godot --headless --path . res://first_run.tscn`: `--script` runs only a script that extends `SceneTree` or `MainLoop`, and this one extends `Node`. `await client.list_all("character")` pages through every Character.

## Your own world

A world's keys are on its page on [onlyworlds.com](https://www.onlyworlds.com/account/) ([Keys and PINs](/docs/getting-started/keys)).

- **A [public world](/docs/development/api/public) reads with no key**: give the world's id in place of a key, `OWClient.new({"world": world_id})`. It comes as the public sees it, without what you hid. In a game, use this where you can.
- A read key (`ow_r_`) reads, with no PIN. If a game ships with a key, it is this kind, and one you made yourself shows [the whole world](/docs/getting-started/keys#keeping-credentials-safe), what you [hid](/docs/development/api/hidden) and members' usernames included. Better to make the world public and ship no key, or to ship it as a file without what you hid ([A world on disk](#a-world-on-disk)).
- A write key (`ow_w_`) reads and writes, and a write also sends your PIN, as `api_pin`.

```gdscript
var client := OWClient.new({"api_key": world_key, "api_pin": pin})   # ow_w_…, your PIN
var made := await client.create("character", {"name": "The Brine Cartographer"})
await client.patch("character", made.value.id, {"description": "Maps the tide lines."})
```

`patch` sends only the fields you pass, and `delete("character", id)` removes one. To save an element you read without undoing what others wrote since, `OWEdit.begin(element)` keeps the read, and `commit(client)` patches only the fields you changed, carrying the read's `left_out_seal` back (since 0.24.0; since 0.25.0 a change made while a commit is in flight goes in the next one). Every call answers a reply with `value` on success, else `error`, an `OWApiError` that says why. A write the server would refuse for its size names the limit it passed: `limit()` reads its key, and `is_element_too_large()`, `is_element_too_many_links()` and `is_extensions_too_large()` ask it directly (since 0.10.0). A body the client cannot send whole is refused before anything goes, kind `refused`: a NaN or an infinity, named with its place, and a body nested past 256 levels (since 0.10.1). So is a standard field's value of the wrong kind, which the server would store as another value, named with its field: `2.5`, `"7"` or `true` in an integer field, a number or a list in a text field, in `create`, `upsert`, `patch`, `bulk` and `propose`; an extension, a link field and a type outside the standard are not checked (since 0.10.2). An answer whose connection dropped while its body was read is kind `transport`, never a value read from half a body, and a DELETE whose answer never came is no longer reported as done (since 0.11.1). A refused link names the element it points at: on an [`invalid_link`](/api/errors/#invalid_link), `link_target()` gives an `OWApiError.LinkTarget` with its `type` and `id`, on a bulk slot's error too, and null for any other error; the server answers alike for an element the world does not hold and one you may not link to, so it never says which (since 0.20.0). A game can end a call in flight (since 0.27.0): `client.stop()` answers everything that client has in flight at once with the error kind `OWApiError.STOPPED`; a paged list asks for no next page, an upload sends no bytes, a sync leaves its cache as a failed sync does, and a folder export writes nothing. With `"owner": self` in its config, the client stops when that node leaves the tree, as at a scene change. A stop is no rollback: a write already sent may still land, and the client stays usable.

Keep write keys out of a game you ship. A key written in a script, a scene or an exported variable is packed into the export, where anyone with the build can read it, so read write credentials at run time. An AI agent that writes to your world takes an [agent seat](/docs/development/agents) of its own.

## A world kept current

Since 0.8.0 `OWWorldCache` holds a world in the game and `OWSync` keeps it current from the world's [change feed](/docs/development/api/changes): the first call reads every element, each later one only what changed, with the server's resets, rewinds and deletes applied. The cache keeps itself between launches in one file.

```gdscript
var client := OWClient.new({"api_key": "ow_r_..."})
var world := OWWorldCache.read_file("user://world.owcache")   # empty the first time
var r := await OWSync.incremental(client, world)             # the first call walks the whole world, later ones the changes
if r.ok: world.write_file("user://world.owcache")
for c: OWCharacter in world.of_type("character"): print(c.name)
```

`read_file` answers `null` for a file of another format or a newer version. `await OWSync.has_changes(client, world)` asks with one cheap request whether a sync would do anything, so a game can poll it on a timer. One sync runs on a cache at a time: a second asked while one is in flight answers `REFUSED`, nothing sent, and `OWWorldCache.syncing` says when one is (since 0.26.0). The same sync runs in the [Unity SDK](/docs/development/unity), which this one ports with its tests.

## A world on disk

`OWWorld.read_folder(path)` reads a [world folder](/docs/schema/folders) and `OWWorldArchive.read_file(path)` an `.owworld` file, with no server at all, and both give the same typed elements. A world you never edited is written back byte for byte. Since 0.25.0 `OWWorld.remove_element(id)` takes an element out of a world held in memory, and `OWWorld.delete_element(path, id)` removes the files in a folder that hold its id, whichever type folder they sit in. Since 0.31.0 a folder is read through no link (a symbolic link, or a junction on Windows): reading names one in `errors`, and packing, writing and removing refuse one.

An exported game takes the JSON files of a world folder with it and leaves an `.owworld` file behind, though the file opens in the editor. To ship an `.owworld`, add `*.owworld` to **Filters to export non-resource files/folders** in the export preset's **Resources** tab. A file you download from your own world holds the elements you hid, too, so anyone who has the game could read them. To leave them out, make a second file and ship that one:

```gdscript
var world := OWWorldArchive.read_file("res://worlds/my-world.owworld").to_world()
var packed := world.pack("my-world", false, false)   # the last false leaves hidden elements out
FileAccess.open("res://worlds/for-players.owworld", FileAccess.WRITE).store_buffer(packed.bytes)
```

Start from the `.owworld` file, not the JSON download: the JSON doesn't mark [hidden elements](/docs/development/api/hidden), so a file made from it still holds them, and nothing tells you.

Only the elements go: a link to one keeps its id, and a text that names one still does.

On Windows, Godot itself cannot open a file named for a device, and its list is longer than the folder format's: `com0`, `lpt0`, and `com` or `lpt` with ¹, ² or ³ are allowed in a world and other tools write them. Since 0.21.0 `write_folder` refuses such a world whole, before its first write, instead of leaving half a folder, and `read_folder` names each file it could not open in `errors`. `OWWorld.engine_name_fault(path)` tells you in advance; on other systems these names are written.

A pack (`OWWorldArchive.pack`, `OWWorld.pack`) is a copy: it carries every element, hidden ones included. Since 0.2.0 it leaves out who wrote each element (`created_by`, `changed_by`, `changed_via`, `changed_client`, `doors`) unless you pass `include_author_fields`. Since 0.3.0 a pack can be a share: with `include_hidden` false it leaves out every element marked hidden and every file the folder reader would not serve as an element, and both lists come back so a game can tell the player what stayed behind. `include_hidden` is true by default, a full copy as before.

Since 0.34.0 a share also leaves out the pictures nothing in it names, a tool's own folder (`.atlas/`), records marked private and `world.json`'s `api` block; the result names every file that stayed behind. And `OWWorld.pack` writes no `.env` any more, into a copy or a share: until then one that lay inside an `.owworld` somebody had zipped by hand went along. If you passed on a file packed before, list what it holds (`OWWorldArchive.read_file(path).files`), and change the key if an `.env` is among them. `OWWorldArchive.pack_files` still writes exactly the files you hand it.

**Private records stay home, in a copy too** (since 0.35.0). A folder's `records/RECORDS.json` can mark some of its records private ([private records](/docs/schema/folders#folders-and-onlyworldscom)), and `OWWorld.pack` leaves those out unless you pass its last argument, `include_private`. Before, every copy carried them, and a list under another spelling, such as `records.json`, counted as no list at all. Such a world is not packed now, and the message says which file to rename. **If you keep private records and have handed on a file this addon made, list what it holds.**

## A player's sign-in

Since 0.18.0 a player signs in with their OnlyWorlds account from your game: `OWSignIn.sign_in()` opens their browser on onlyworlds.com, they press Continue, and the game gets a [token that reads worlds only](/docs/development/api/signin#a-token-that-reads-worlds-only) for 30 days and writes nothing. It listens on `127.0.0.1` only, on a port the system picks; the web, Android and iOS answer `no_listener`. `OWClient.list_account_worlds()` lists the player's worlds, `revoke_account_token()` signs out, and `OWApiError.needs_sign_in()` says the token is over. A client built with that token and a `world` reads the world's change feed, as a world key does. The SDK keeps no token: saving it is the game's choice. `demo/sign_in.gd` walks the whole sign-in from the command line.

## A player's link

A player link (`https://www.onlyworlds.com/join#ow_j_…`, made by a world's owner for one Character) needs no account. Redeem it once for that player's read key; the server then shows the key only what that Character may see.

```gdscript
var code := OWJoin.parse_link(pasted)           # "" when the text holds no code
var joined := await OWJoin.redeem(code)         # the code is spent: keep joined.value.key
var client := OWClient.new({"api_key": joined.value.key})
```

`OWJoin.preview(code)` says who invites, to which world, without spending the code. On a link made for an AI it also says what its maker called the AI, in `agent_name` (since 0.33.0, null when they gave no name): send it as the agent's name when you redeem.

## What is in it

| Part | Classes | What it does |
|---|---|---|
| **Client** | `OWClient`, `OWJoin`, `OWProposal` | The API: read a world, list and page through its elements, the change feed, writes (create, upsert, patch, delete, link edits, bulk), [proposed changes](/docs/development/api/proposals) (propose, the world's queue, accept, decline, withdraw, review a new element written as proposed; since 0.9.0; since 0.11.0 `list_proposals` and `world_proposals` take `if_none_match`, a page's `etag`, and answer `unchanged` with no rows while nothing moved), joining by invite link. Since 0.12.0 an element's [image](/docs/development/api/images) and [files](/docs/development/api/files): `upload_image` and `remove_image`, `upload_file`, `list_files`, `world_files`, `file_download_link` and `remove_file`, each upload a ticket from the API and then the bytes, a `PackedByteArray`, to the host it names; not yet tested in a web export. Since 0.19.0 `backlinks(type, id, options)`, [what links to an element](/docs/development/api/links#what-links-here), one page with a count by type on the first. Since 0.24.0 `draught(character_id, policy)`, [what one Character knows](/docs/development/api/draught), and `request(method, path, options)`, any route the server serves on the client's own key, PIN and header rules. Since 0.25.0 `patch_world(partial)`, a world's own settings (its current time, a game's own keys on the world), and `create_account_world(name, options)`, a new world on an account token. |
| **Held world** | `OWWorldCache`, `OWSync` | A world held in the game and kept current from the change feed, kept between launches in one file (since 0.8.0). |
| **Models** | `OWCharacter`, `OWLocation` and the rest, `OWElement` | One class per element type, generated from the schema; `OWTypes.make(type, body)` builds the right one. Since 0.19.0 `OWTypes.is_own_field(type, key)` says whether a key is one of the world's [own fields](/docs/schema/folders#rules-for-tools) and not one the server adds, with `OWElement.SERVER_FIELDS` and `OWElement.EXTENSION_PREFIXES` beside it. |
| **On disk** | `OWWorld`, `OWWorldArchive`, `OWJson`, `OWWorldExport`, `OWFolderExport` | World folders and `.owworld` files, read and written in the folder format's own bytes. Since 0.13.0 also the [export file](/docs/development/api/changes#the-export-file) an owner downloads from their world's page, read only: `to_world()` opens it as a folder opens, `to_cache()` as a held world that stays as the file had it. Since 0.22.0 `OWFolderExport.export_file(path, folder)` writes that file as a world folder, by the rules `export` follows from the API and with the file's own provenance, with no key and no connection. Since 0.13.1 `write_folder` and `pack` refuse, before writing anything, an element id that cannot be one file name inside the folder (empty, a `/` or `\`, a colon, a control character, `.` or `..`, or a name the archive's own checks refuse), and `OWWorld.write_refusal` says which and why. Since 0.17.0 the id is checked as `<id>.json` whatever the element's name, so an element named Bob with the id `con` is refused (`con.json` is a Windows device name), and a folder is stamped `format_version` 0.3.26 (schema-dist serial 150). Since 0.14.0 `OWFolderExport.export(client, path)` writes the world a key reaches as a world folder, file for file as the Python package's `export_world` writes it, with GET requests only; Map images are not downloaded yet. Since 0.15.0 a write also refuses two elements of one type whose file names are one name once folded (NFC, then simple case folding: `Ab1` beside `ab1`), naming both. |
| **Readers** | `OWLens`, `OWGraph`, `OWLanding`, `OWMapSpace`, `OWCharter`, `OWStrand`, `OWRecord`, `OWReport`, `OWMessage`, `OWNames`, `OWViews` | Answers worked out from elements you already hold, with no request of their own: what one reader may see of a world, the world as nodes and edges, its maps as points and outlines, a Character's record of game runs, in-world messages and reports. Since 0.32.0 `OWStrand.strand_of` also reads a [strand of three](/docs/schema/profiles#strand), with `ties` for how the three belong together; its `narrative` can be null while other slots are filled, so check them all before you call a strand empty. Since 0.33.0 `OWMapSpace.down_of(map, from, point, maps)` takes a point on a Map and says where it lies on a Map below it, as the TypeScript SDK's [`downOf`](/docs/development/typescript-readers#a-child-map-on-its-parent) does, so a tap on a region can open the town at that spot; its `stop` says why there is no way down. |
| **Helpers** | `OWCalendar`, `OWAddress`, `OWOpeners`, `OWTools`, `OWId`, `OWUnicode`, `OWLinkListener` | A world's own calendar, and since 0.31.0 when it is in the world (`OWCalendar.world_now(world)`), `ow://` links, an Open with menu of OnlyWorlds tools, ids, name comparison. Since 0.16.0 `OWLinkListener` hands a running game each `ow://` link another program on the same machine sends it (127.0.0.1 only, polled with the game's frames), and the Windows handler in `addons/onlyworlds/ow-link/` forwards a click on an `ow:` link to the game or starts it; registering it is the game maker's to do. |

The 22 classes are generated from one pinned release of [schema-dist](https://github.com/OnlyWorlds/schema-dist), the standard's published form, and `OWSchemaPin` names it at run time. By the repository's own account, each reader gives the same answers as the TypeScript, Python and Unity SDKs on a shared set of test cases, and every request the client makes is checked against the API's own description of itself.
