---
title: Changes and export
description: The world's ordered change feed, used to export a whole world and to keep a local copy in sync.
---

`GET /api/v2/changes` is the world's change feed: every create, update and delete, in order. Walked from the start it is a full export; walked from a stored cursor it returns what changed since.

## The feed

```bash
curl -s "https://www.onlyworlds.com/api/v2/changes?limit=1" -H "API-Key: 0000000000"
```
<!-- run: GET /api/v2/changes?limit=1 API-Key:0000000000 -->

<!-- shape: ChangesPage -->
```json
{ "cursor": "1:068e2e60-fc37-789e-8000-a64560195ff8", "has_more": true, "head": 226, "epoch": null, "epoch_reason": null, "changes": [
    { "op": "upsert", "type": "ability", "id": "068e2e60-fc37-789e-8000-a64560195ff8", "change_seq": 1,
      "updated_at": "2025-10-05T21:41:35.764549+00:00", "element": { "type": "ability", "name": "Piano Playing", "…": "…" } } ] }
```

That is Hyperion's first page. The next call sends `?since=1:068e2e60-fc37-789e-8000-a64560195ff8`. A delete in the feed reads:

<!-- shape: ChangesPage changes[] -->
```json
{ "op": "delete", "type": "location", "id": "…", "change_seq": 41, "deleted_at": "…", "deleted_by": null, "deleted_via": "api", "deleted_client": null, "reason": "deleted" }
```

<!-- shape: ChangesPage -->
| Key | Meaning |
|:--|:--|
| `changes` | The ops on this page, sorted by the world's change sequence |
| `cursor` | Pass it back as `?since=` for the next page. Its shape varies (a page's cursor such as `"1:068e…"`, or a number from `?head=true`), so store it as it came |
| `has_more` | `true` if more pages remain |
| `head` | The world's change sequence as the page began to be read. Every op on the page is at or below it, and a change made while the page was being read comes on a later read from its cursor (since 2026-11-19) |
| `epoch` | A guest's or a contributor's view epoch ([Guests' cursors](#guests-cursors)); `null` for the owner's and co-builders' keys |
| `epoch_reason` | Why `epoch` last moved, `role` or `view` ([What a reset keeps](#what-a-reset-keeps)); `null` when `epoch` is |
| `kept` | Only on a walk from the [kept place](#the-kept-place) (since 2026-12-12): where this page started |

An `upsert` carries the whole element at its latest state, in the same body a [read](/docs/development/api/reads#what-an-element-carries) returns. The upsert a hide or an unhide gives the readers who still see the element also says when, who and through which [door](/docs/development/api/reads#what-an-element-carries) (`changed_at`, `changed_by`, `changed_via`; see [Hidden elements](/docs/development/api/hidden#the-feed)); no other upsert carries them. A `delete` carries the id, `deleted_at`, who deleted it through which door and which client (`deleted_by`, `deleted_via`, `deleted_client`: see [Agent writes](/docs/development/api/writes#agent-writes)), and why, in `reason`: `deleted` for a tombstone, `hidden` for an element [hidden](/docs/development/api/hidden#the-feed) from this key (a third value, `out_of_view`, is reserved: nothing sends it yet). Remove the element from your copy either way.

An element deleted while a page is being read is left out of that page, and its `delete` comes on this page or later in the feed from the cursor the page gives (since 2026-11-19).

An element hidden while a page is being read is not served on that page to a reader the hidden mark keeps it from: a contributor, a guest or the public reader (since 2026-11-19). What that reader learns of the hide comes later in the feed, as [Full export](#full-export) and [Guests' cursors](#guests-cursors) describe; a contributor may miss its own creation on that page, and gets it back at the hide's row on its next read.

## Walking the feed

Pass the returned `cursor` back as `?since=` until `has_more` is `false`. Store the last cursor; next time, start from it.

<!-- shape: GET /api/v2/changes query -->
| Parameter | Meaning |
|:--|:--|
| `since` | The cursor to continue from. Omit it to start from the beginning. Or `kept`: start after this key's [kept place](#the-kept-place) (since 2026-12-12) |
| `limit` | Ops per page: default 500, at most 1000. A value out of range or not an integer is a `422` <!-- limit: changes_limit_default changes_limit_max --> |
| `head` | `?head=true` returns only the current tip (`head`, and a `cursor` to follow from), with no elements. The answer carries `ETag: "<head>:<epoch>"` (`-` for a null epoch) and `Cache-Control: no-store`; send that tag back exactly as received in `If-None-Match` on your next poll (the `200`'s tag may carry a `W/` prefix, a compressed body's weak tag; never strip or compare it) and an unmoved head answers `304` with no body, which is given back to your [request budget](/docs/development/api-reference#limits): up to 120 a minute per key or account token, and a `200`, or a `304` past those 120, counts. The tag covers the epoch on purpose: a guest's or contributor's view can move with `head` unchanged, and the tag moves with it. After a `409`, poll once without the tag to read `epoch_reason` (since 2026-10-22) <!-- limit: changes_head_free_per_minute --> |
| `after` | An ISO 8601 time (`2026-10-21T09:00:00Z`; no offset means UTC; send a `+` offset as `%2B`): only the changes made at or after it, an upsert by its `updated_at`, a delete by its `deleted_at`. A filter, not a position: the order, `cursor`, `has_more` and `head` are as without it, so read the whole window by passing the cursor back as `since` with the same `after` until `has_more` is false. Anything that is not a date and time is a `422` naming `after` |
| `world` | With an account token only (since 2026-12-01): the world whose feed to read, by id, as the person's own access there. A guest's or a contributor's slice is theirs, as for their key; a world they cannot read, open or not, is a `404`; no `world`, or one that is no world id, a `422` with `param` `world` |

- **With a sign-in** (since 2026-12-01): an account token, a tool's sign-in or a game's, reads one world's feed with `?world=<id>` and `Authorization: Bearer`, as the person's own access there; `head=true` and its tag work the same. Keep a cursor and a tag per world and per signed-in person, never shared across either. After a changed tag, walk from your old cursor: a reset shows there as the `409`, not on the head.
- **Treat the cursor as opaque.** Pass back exactly what you received.
- **The continuation parameter is `since`.** Any other parameter, such as `cursor=`, is a `422`, never silently ignored.
- **Apply ops in the order given.** Upserts and deletes are interleaved by sequence; applying them in that order makes the local copy converge.
- **The cursor never expires.** Tombstones are kept indefinitely, so an old cursor still replays every delete after it.
- An empty `changes` list with `has_more` false means nothing you may see changed since that cursor, and the cursor comes back unchanged. One case differs (since 2026-11-27): a read from the start (no `since`, or `since=0`) that finds nothing answers the feed's position as its cursor, the value `?head=true` gives, so a cursor kept from it never sends you back to replay the world.
- `?head=true` is the cheap way to start following a world from now, or to check whether you are behind; with the tag it gave you in `If-None-Match`, an unmoved head is a `304` that is given back to the budget, up to 120 a minute. Compare `head` with the head you last applied, not the previous poll's, so a missed tick never drops a change. <!-- limit: changes_head_free_per_minute -->

```python
import requests

BASE = "https://www.onlyworlds.com/api/v2"
HEADERS = {"API-Key": "ow_r_…"}  # any key on the world; reads need no PIN

def pull(since=None):
    """Walk the feed from `since` (None = full export). Returns the ops and the next cursor."""
    ops = []
    while True:
        params = {"limit": 1000}
        if since is not None:
            params["since"] = since
        page = requests.get(f"{BASE}/changes", headers=HEADERS, params=params).json()
        ops.extend(page["changes"])
        since = page["cursor"]
        if not page["has_more"]:
            return ops, since
```

## The kept place

Since 2026-12-12 the server can keep a key's place in the feed, for a reader that keeps nothing between visits, such as an AI chat or a script run now and then. Read with `?since=kept`: that read and the pages after it are a walk. Pass each page's `cursor` back as `since` as usual. Once you have taken in the walk's changes, send the last page's `cursor` to `POST /api/v2/me/kept`, and the next walk from `kept` starts after it.

```bash
curl -s "https://www.onlyworlds.com/api/v2/changes?since=kept" -H "API-Key: ow_r_…"
curl -s -X POST "https://www.onlyworlds.com/api/v2/me/kept" -H "API-Key: ow_r_…" \
  -H "Content-Type: application/json" -d '{"cursor": "<the last page'"'"'s cursor>"}'
```

- **Which keys keep a place.** An `ow_r_` or `ow_w_` key, the owner's or a member's. A read key is enough to move it; a write key sends its PIN, as every write does. A classic ten-digit key and an account token keep none, and the practice world's key is refused: `since=kept` and `POST /me/kept` answer them `422`.
- **Where a new key starts.** At the world's newest change when the key is made, so its first walk serves what changed since then. A key that replaces a seat's key takes that key's place.
- **One place per key.** Whoever holds the key shares its place: a reader that must see every change itself takes a key of its own.
- **A copy of the world keeps its own cursor.** A reader that keeps its own copy keeps a plain cursor and takes the feed's `409 resync_required`, as in [Guests' cursors](#guests-cursors): a walk from the kept place tells it `why` instead and never serves the whole view again.

Each page of a walk carries `kept`:

<!-- shape: ChangesPage kept -->
| Key | Meaning |
|:--|:--|
| `from` | `kept`: after the kept place. `walk`: where the cursor sent as `since` left off, or where its walk started if your view changed since. `newest`: from the world's newest change, and `why` says why |
| `why` | `null` on most pages. `nothing_kept`: the key kept no place. `past_head`: the place, or the cursor sent, was beyond the world's newest change. `view` or `role`: your view or your role changed since the place was kept or the cursor was made; rows may have come into your view that these pages do not show, so beside them read the world as it stands |
| `token` | `true` when the page's `cursor` is a walk's cursor; `false` on a read with `after`, whose cursor is an ordinary one and cannot move the place |

`POST /api/v2/me/kept` answers whether the place moved and where it stands. `moved: false` is an answer, not an error:

<!-- shape: POST /api/v2/me/kept 200 -->
| Key | Meaning |
|:--|:--|
| `moved` | Whether the place moved: to where your walk reached, or, when it reached nothing past a place kept in another view, into your view as it is now |
| `why` | `null` when it moved. Otherwise `nothing_past_kept` (the walk reached nothing past the kept place), `overtaken` (since the walk began, the place was moved past where it reached), `walk_not_from_kept` (the walk started past the kept place), `view_moved` (your view changed since the page was served: walk again), `key_revoked`, or `past_head` (the walk reached past the newest change: walk again) |
| `kept_cursor` | The kept place now, as an ordinary cursor; `null` when none is kept, or when your view changed since it was |

[`GET /api/v2/me`](/docs/development/api/members#who-am-i) also gives `kept_cursor`. The TypeScript SDK reads the place with `changes({ since: 'kept' })` and moves it with `keepMyPlace(cursor)` (since 4.251.0); the Python package with `changes(since="kept")` and `keep_my_place(cursor)` (since 0.173.0). The engine packages read and move it too: [Unity](/docs/development/unity) with `ChangesAsync(OWKept.Place)` and `KeepMyPlaceAsync` (since v0.67.0), [Godot](/docs/development/godot) with `changes({"since": OWClient.KEPT_PLACE})` and `keep_my_place` (since 0.23.0), and the [Unreal SDK](https://github.com/OnlyWorlds/unreal-sdk#first-run) with `OWKept::Place` and `OWClient::KeepMyPlace`, a Blueprint node too (since 0.23.0).

## Full export

Walking `GET /api/v2/changes` from no `since` until `has_more` is `false` gives every live element at its latest state, plus a tombstone for each delete: the whole world. Most worlds take several pages. There is no separate export route. Deletes are always explicit `delete` ops, never inferred from an element's absence.

A key that may not see an element the owner or a co-builder hid walks the feed without it, without a tombstone of its id, and with its links left out of the bodies. A contributor learns of a hide from a `delete` op with `reason` `hidden`; a guest's cursor is reset instead. The owner, a co-builder and the member who made it get an `upsert` at the hide's place, its body with `hidden: true`, and another at an unhide's place, without it. See [Hidden elements](/docs/development/api/hidden#the-feed).

World fields (`name`, the time fields and the rest of `GET /api/v2/world`) are not in the feed. Poll `GET /api/v2/world` and compare `updated_at`; element writes never change the world's `updated_at`.

## Rewinds and `head`

In normal operation a world's change sequence only moves forward. The one exception is a restore of the whole platform's database from backup after a disaster, which rewinds it. Restoring one world, an owner's [restore to a day](#restores-in-the-feed) included, arrives as ordinary writes and never rewinds. If your stored position is beyond the `head` in a response, a restore happened: treat your cursor as invalid and pull again from the start. A walk from the [kept place](#the-kept-place) needs no such check: a place beyond the `head` reads from the world's newest change, with `kept.why` `past_head`.

## Guests' cursors

For the owner's and co-builders' keys, everything above holds. A [guest](/docs/development/api/members#guests) key walks only what it can see:

- Its cursor has three parts. It is still opaque: pass back exactly what you got.
- It never receives `delete` ops.
- When the guest's view shrinks or changes wholesale (an element leaves it, an existing element enters it, the roster changes, or the guest's own role changes), the next call answers `409` [`resync_required`](/api/errors/#resync_required). Pull again from `since=0`. What happens to what your copy holds that the new walk does not name: [What a reset keeps](#what-a-reset-keeps); without a `reason`, keep it, since a reset never empties a copy.
- A guest may always start from `since=0` or with no `since`.
- `?head=true` gives a guest a cursor it passes straight back as `since`.
- `head` in a page is still the world's change sequence.
- `epoch`, on every page and on `?head=true`, is the guest's view epoch. It moves when the guest's view changes without the change sequence moving (a Character given or taken, a role). A tip whose `epoch` differs from the one you last applied means pull again; read it from this field, never out of the cursor.

A contributor carries the same three-part cursor, `epoch` and `?head=true` cursor, and the same `409` rules, but it still receives every `delete` op, save that of an element that was hidden from it when it was deleted (since 2026-12-23); a contributor's cursor stored before hidden elements arrived answers `409` once. See [The contributor's cursor](/docs/development/api/hidden#the-contributors-cursor).

A member's move to or from the guest or the contributor role resets its cursor: its next call answers `409 resync_required`. A three-part cursor from the owner or a co-builder is the same `409`.

### What a reset keeps

Sharing is [forward-only](/docs/development/api/members#sharing-a-world): what a reader has already read is theirs to keep, and a key or a role governs only what arrives next. The `409` says why in `reason`, inside `error`, and its message says what that reason means:

```json
{ "error": { "type": "invalid_request", "code": "resync_required",
    "message": "Your view of this world changed (reason view). Pull the feed again from the start (since=0); drop what you hold that the new walk does not name.",
    "param": "since", "doc_url": "https://docs.onlyworlds.com/api/errors/#resync_required", "reason": "view" } }
```

| `reason` | What moved since your cursor | What your copy holds that the new walk does not name |
|:--|:--|:--|
| `role` | Your own role or membership: a role change, a seat following its sponsor down, a removal, a reactivation | Keep it. It is out of your view now, not gone |
| `view` | What you may see: a delete, a hide, an unhide, a Character given or taken | Drop it |

When both happened since your cursor, the answer is `role`. A `delete` op with `reason` `hidden` is dropped, as for `view`. A tool never empties a copy on its own.

Every page and `?head=true` carry `epoch_reason` beside `epoch`, with the same values: why the epoch last moved (`view` for an epoch that never moved, `null` when `epoch` is `null`). It names the last move only. If your tip is more than one epoch past the one you applied, walk with your stored cursor and read the `409`'s `reason`, which covers every move since that cursor.

A `409` with no `reason` (from a server older than 2026-10-20) is kept like `role`: a reset never empties a copy.

## The export file

The world page's **Download JSON** button (**Members and keys**, **This world as JSON**; the owner's) downloads the whole world as one JSON file, separate from the API feed. **Download world file** beside it (since 2026-12-21) gives the same world as an [`.owworld` file](/docs/schema/folders#folders-and-onlyworldscom), the one tools open; it leaves out who wrote each element, and marks each hidden element with `hidden: true`, which the JSON does not. The JSON file is self-describing:

```json
{
  "format": "onlyworlds-world-export",
  "schema_version": "00.34.02",
  "exported_at": "…",
  "world": {
    "id": "…", "name": "Hyperion", "description": "…", "time_basic_unit": "Year",
    "time_range_current": 0, "length_unit": "", "public_read": false,
    "created_at": "…", "updated_at": "…",
    "source": { "server": "https://www.onlyworlds.com", "world": "…", "at": "…" },
    "exported_as": { "kind": "owner", "role": "owner", "character": null }
  },
  "elements": {
    "character": [ { "id": "…", "type": "character", "name": "The Consul" } ],
    "institution": [ { "id": "…", "type": "institution", "name": "The Hegemony" } ]
  }
}
```

- `format` is always the literal `"onlyworlds-world-export"`; a reader should reject a file without it. The envelope's shape is keyed by `format` alone: a breaking change would change it.
- The file is compact JSON on one line, with no indentation (since 2026-12-21); the example above is indented to be read.
- `elements` is keyed by lowercase element type slug, each an array ordered by `created_at`. Only element types with at least one element appear.
- Element bodies are what the API returns to the owner, extension fields included, less two keys. `doors`, the record of which tools wrote an element, is left out: the file is the world, not its trail. `hidden` is left out too: a [hidden element](/docs/development/api/hidden) is in the file like any other, with nothing to mark it.
- `world.id` is the world's identity: an importer should keep it rather than mint a new one.
- `world` is the World whole (since 2026-10-23): every key [`GET /api/v2/world`](/docs/development/api/reads#the-world) serves but `counts` (the file's own arrays are the count), its description, time settings, units, switches, `slug` and `public_page` included, beside `source` and `exported_as`. A file from before carries the id, the name, the dates and the provenance lines only.
- `schema_version` is the version of the standard the elements follow (the value `X-OW-Schema-Version` carries); it is information, not a gate. Files from before 2026-10-18 carry `0.30.00` there. Readers ignore keys they do not know.
- A group under `elements` whose key is not a type your reader knows is left out whole and named to the person, and the rest is read; its elements are never read as another type. A reader that has no way to name it refuses the file. Otherwise the day the standard gains a type, everybody with an older reader would be locked out of their whole world.
- A file whose `elements` is missing, or is not an object, is not this format: refuse it, and write nothing.
- In code, hand `world` and `elements` over as they are: `worldFolderFiles(world, elements, { onLeftOut })` in the [TypeScript SDK](/docs/development/typescript#world-files) (since 4.282.0) and `write_folder(root, world, elements)` in the [Python package](/docs/development/python) (since 0.194.0) make a world folder of them, and follow both rules. So do the readers of this file in [Unity](/docs/development/unity) (since 0.71.0), [Godot](/docs/development/godot) (0.31.0) and [Unreal](/docs/development/unreal) (0.33.0).
- `world.source` and `world.exported_as` are the [folder format's provenance lines](/docs/schema/folders#worldjson): where the file came from, and that it is the owner's whole world. A tool that writes the file out as a folder carries both into `world.json` as they are. A file without them predates 2026-10-20.

## Restores in the feed

A world's owner can [restore it to a day](/docs/tools/onlyworlds-com#features) from the world page, from the daily files onlyworlds.com keeps for 90 days. A restore reaches the API as ordinary writes, never a rewind: every element it sets back to that day's file arrives as an `upsert`, every element made since as a `delete`, each with a new `change_seq` above the head, so `head` never goes back and a stored cursor stays good. The writes carry the `site` door with `changed_by` `null`, the owner's. An element already as the file has it is not written (since 2026-12-10): it keeps its last hand, its `updated_at`, its doors and its `change_seq`, and does not appear in the feed, so a restore of a world where three elements changed moves three. A deleted element comes back under its own id; only when another world has taken that id since does it arrive under a new one, and the links to it with the new id in them (since 2026-12-26). A restore re-hides any element that was hidden on that day, or when it was last deleted (since 2026-12-23), and comes back without its mark, and moves every guest's view epoch with `reason` `view`, so a guest's next feed read answers `409 resync_required`: [walk again from `0`](#guests-cursors). Memberships, keys, seats, files and proposals are left as they are, except what a delete always takes with its element (its marks, files and proposals). World settings go back too, the World's extension keys exactly as the file has them (one added since is removed; its `origin` is never touched), which the feed never carries: poll `GET /api/v2/world`.
