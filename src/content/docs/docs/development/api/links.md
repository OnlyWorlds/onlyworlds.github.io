---
title: Link fields
description: How links between elements read and write, and how to add or remove links without rewriting a list.
---

A **link field** points from one element to others, such as a Character's `location` or `friends`. Which fields link to which element types is in [Fields](/docs/schema/fields) and on each element type's page.

## Try it on the practice world

Run these three in order: each one fills in the ids the ones above it made.

Create a Location:

```bash
curl -s -X POST "https://www.onlyworlds.com/api/v2/location" \
  -H "API-Key: {key}" -H "API-Pin: {pin}" -H "Content-Type: application/json" \
  -d '{ "name": "Keats", "description": "The capital city of Hyperion." }'
```
<!-- run: POST /api/v2/location {"name": "Keats", "description": "The capital city of Hyperion."} -->

Create a Character whose `location` is that Location:

```bash
curl -s -X POST "https://www.onlyworlds.com/api/v2/character" \
  -H "API-Key: {key}" -H "API-Pin: {pin}" -H "Content-Type: application/json" \
  -d '{ "name": "Sad King Billy", "location": "<location-id>" }'
```
<!-- run: POST /api/v2/character {"name": "Sad King Billy", "location": "{made:location}"} -->

Add the Character to the Location's `founders` with the [link operations route](#link-operations); the answer is the whole Location, with the Character's id in `founders`:

```bash
curl -s -X POST "https://www.onlyworlds.com/api/v2/location/<location-id>/links/founders" \
  -H "API-Key: {key}" -H "API-Pin: {pin}" -H "Content-Type: application/json" \
  -d '{ "add": ["<character-id>"] }'
```
<!-- run: POST /api/v2/location/{made:location}/links/founders {"add": ["{made:character}"]} -->

## One shape, both directions

A link field has one bare name and one value shape, in reads and writes alike:

<!-- shape: Character partial -->
```json
{
  "id": "0695…",
  "name": "The Consul",
  "location": "0698…",
  "friends": ["0695…", "0698…"]
}
```

- A **single link** (`location`) is a UUID string, or `null`.
- A **multi link** (`friends`) is an array of UUID strings.
- Read and write use the same name. There is no `_ids` or `_id` suffix: sending `friends_ids` is a `422` [`invalid_request`](/api/errors/#invalid_request). (The suffixes belong to the [Classic API](/docs/development/api/classic).)
- Every id written must name an existing element of the linked element type in this world, or the write is a `400` [`invalid_link`](/api/errors/#invalid_link) naming the field in `param`. An id of an element of another element type fails the same way.

To read the linked elements' names alongside the ids, use [`?expand=`](/docs/development/api/reads#expansion-and-sparse-fields).

Which link fields join two types, and their words, come from the packages rather than a list of your own. In TypeScript, `linkFields(a, b)` gives every link field between two types, `fieldLabel(field)` a field's name as a person reads it, `fieldDescription(type, field)` the schema's own sentence for it, and `linkPhrase(type, field)` how the link reads from each of its ends, `born at` and `birthplace of` for a Character's `birthplace` ([Schema constants](/docs/development/typescript#schema-constants)). In Python they are `link_fields`, `field_label`, `field_description` and `link_phrase`, with the same answers ([What it covers](/docs/development/python#what-it-covers)).

## What links here

A link is stored on the element it points from, so a Character's `location` says where it is, and the Location's body says nothing about who is there. `GET /api/v2/{type}/{id}/backlinks` answers the other direction, on every element type (since 2026-12-06): the elements you can read that link to this one, across every type.

Moppetopia's Snack Nebula, with the demo key, asking for Characters only:

```bash
curl "https://www.onlyworlds.com/api/v2/location/0695db83-9e5d-7a42-8000-72d96ea7a86e/backlinks?source_type=character" \
  -H "API-Key: 0000000001"
```

<!-- shape: Backlinks -->
```json
{
  "counts": { "character": { "elements": 1, "fields": { "birthplace": 0, "location": 1 } } },
  "total": 1,
  "data": [
    { "id": "0698c9de-ed71-775a-8000-6aed704fca7e", "type": "character", "name": "Old Biscuit", "supertype": "Fringe", "subtype": "Pirate", "via": ["location"] }
  ],
  "has_more": false,
  "next_cursor": null
}
```

- Each row is a short head, never a whole body: `id`, `type`, `name`, `supertype`, `subtype`, and `via`, the fields of that element that carry the id (a link field's name, or `element` for a Pin's). It also carries `known_of`, `hidden` and the marks that say what an element is (`x_review_proposed`, `x_record`, `x_room_of`, `x_charter_of`) where that element has them. Read a whole element with its own route.
- Types come in the registry's order, and within a type, elements by `change_seq`, then id, as the list routes order them.
- The first page also says how many elements link from each type and through each field (`counts`: every type that can link here, or the one `source_type` names, zeros included; an element linking through two fields counts once in `elements` and once under each field), and how many link in all (`total`).
- `source_type` keeps one type; with it, `field` keeps one of that type's links, and `fields` adds keys of that type's body to each row, checked as that type's own `?fields=` checks them. A type or field that holds no link here, or `field` or `fields` without `source_type`, is a `422` [`invalid_request`](/api/errors/#invalid_request) naming it in `param`.
- Page with `limit` (default 100, clamped into 1 to 1000) and `cursor`: pass back `next_cursor` with the same `source_type` and `field`. An empty `cursor` is no cursor; one that does not decode, or names another element or a type the call does not read, is a `422`. <!-- limit: list_limit_default list_limit_max -->
- It reads the schema's link fields and a Pin's `element`. An id kept in an extension key or in text is not found, and neither is an element that names the id in a field your view of it leaves empty.
- It serves what the list routes serve you, a parlor's room lines, reading aids and proposed elements included, and reads as they read: keyless on an open world, and with a [token that reads worlds only](/docs/development/api/signin#a-token-that-reads-worlds-only). Asked about an element you cannot read, it answers as that element's own `GET` does: `404`, or `410` for one deleted.

In the packages it is `client.backlinks(type, id, opts)` in [TypeScript](/docs/development/typescript) (since 4.235.0) and `Client.backlinks(element_type, element_id, ...)` in [Python](/docs/development/python) (since 0.163.0), `OWClient.BacklinksAsync(type, id, query)` in [Unity](/docs/development/unity) (since 0.63.0) `OWClient.backlinks(type, id, options)` in [Godot](/docs/development/godot) (since 0.19.0) and `OWClient::Backlinks` in [Unreal](https://github.com/OnlyWorlds/unreal-sdk#first-run), with a Blueprint node (since 0.20.0). The [MCP server](/docs/development/mcp#tools) has the same read as the tool `get_backlinks`, which leaves room elements, reading aids and proposed elements out unless asked for.

## Setting and clearing links

On `POST`, `PUT` and `PATCH`, a link field takes the same shape it reads in. A multi-link value **replaces the whole list**. An element the list names twice is stored once, in its first place (the same id in two letter cases is one id): `[a, b, a]` is stored and served as `[a, b]`, and the answer shows the list as stored. A `null` entry inside the list is refused with a `422` naming the field, and nothing is written (since 2026-11-13). A `null` entry stored before that rule is left out of what a read serves (since 2026-11-17). To clear:

| Field | Clear with |
|:--|:--|
| Single link | `null` |
| Multi link | `[]` (`null` is treated the same) |

```bash
curl -s -X PATCH "https://www.onlyworlds.com/api/v2/character/{id}" \
  -H "API-Key: {key}" -H "API-Pin: {pin}" -H "Content-Type: application/json" \
  -d '{ "location": "{time_tombs_id}", "institutions": ["{hegemony_id}"] }'
```

## Link two elements

1. **Find the side that holds the field.** A link is stored on one element only. A Character's `institutions` points to Institutions, and an Institution has no field listing its Characters. An Event's `characters` points to Characters, and a Character has no field listing its Events. Each element type's page lists its link fields and their targets.
2. **Set it on the new element when you can.** When you create an element that links to an existing one, put the link in the create body. The existing element is not touched, so there is no read first and no chance of overwriting someone else's change.
3. **Add to an existing element with the right write.**
   - A multi link: use the [link operations route](#link-operations), which adds ids without replacing the list.
   - A single link: `PATCH` it. The new id **replaces** the old value.

```bash
# The Consul joins the Hegemony: add to the Character's multi link
curl -s -X POST "https://www.onlyworlds.com/api/v2/character/{consul_id}/links/institutions" \
  -H "API-Key: {key}" -H "API-Pin: {pin}" -H "Content-Type: application/json" \
  -d '{ "add": ["{hegemony_id}"] }'
```

A [contributor or guest](/docs/development/api/members#roles) changes only the elements it created. Linking from someone else's element, by `PATCH` or by the link operations route, is `403` [`not_author`](/api/errors/#not_author): set the link on an element you created instead.

## Link operations

`POST /api/v2/{type}/{id}/links/{field}` adds and removes ids on one multi-link field, with no read beforehand:

```bash
curl -s -X POST "https://www.onlyworlds.com/api/v2/character/{id}/links/friends" \
  -H "API-Key: {key}" -H "API-Pin: {pin}" -H "Content-Type: application/json" \
  -d '{ "add": ["{uuid_a}", "{uuid_b}"], "remove": ["{uuid_c}"] }'
```

- The server merges atomically and returns `200` with the full element.
- Adds dedupe, so repeating one is harmless. Removes tolerate ids that are not present.
- Added ids must exist in this world (`400` [`invalid_link`](/api/errors/#invalid_link)).
- `{field}` must be a multi-link field of that element type; anything else, including a single link, is a `422`. Pin has no multi-link fields, so the route always answers `422` on Pin.

## Deletes never leave dangling links

Deleting an element removes its id from every other element's links in the same transaction. A write can never create a dangling link either: a reference to a missing element fails as `invalid_link` instead of being dropped.

In [`/bulk`](/docs/development/api/writes#bulk), links are checked against the world plus the batch's surviving items, in any order, so a batch may link to its own items without sorting them first.

## Guests

A guest key sees only part of a world. Link ids it cannot see are left out of every body it reads (such a single link reads `null`), a link it writes to an element out of its view is `invalid_link`, and its writes keep the links it cannot see. See [Guests](/docs/development/api/members#guests). The same holds for every key an element is [hidden](/docs/development/api/hidden) from, and the elements that link to it do not change.
