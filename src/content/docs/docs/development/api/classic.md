---
title: Classic API
description: The original OnlyWorlds API dialect at /api/worldapi/, kept unchanged for existing clients.
---

The original API remains available and unchanged at `/api/worldapi/`. It is supported for existing clients and many older tools, guides and SDK releases use it. It is frozen: it gets no new routes or fields, it has no retirement date, and any removal would be announced six months ahead, as [Stability and deprecation](/docs/development/api/stability) says. **New work should use the current API** ([API reference](/docs/development/api-reference)). The two dialects serve the same data and differ most in how link fields are named.

:::caution
The `_ids` and `_id` suffixes on this page belong to the Classic API only. In `/api/v2/` and `/bulk`, link fields are bare names in both directions (`friends`, `location`), and sending `friends_ids` there is a `422`.
:::

**Base URL**: `https://www.onlyworlds.com/api/worldapi/`

**Authentication**: the same `API-Key` and `API-Pin` headers. The owner's legacy 10-digit keys and prefixed keys both work; a member's or an AI seat's key is refused. See [Keys and PINs](/docs/getting-started/keys). The world's own record (`GET` and `PATCH` `/world/`) carries `api_key`, the world's 10-digit key, only to a call made with that key; a call with a prefixed key (`ow_r_`, `ow_w_`) reads `null` there.

## Operations

Routes use the singular element type slug (`/character/`, `/location/`).

| Method | Route | Purpose |
|:--|:--|:--|
| GET | `/{type}/` | List elements: a bare JSON array, with no envelope and no pagination |
| POST | `/{type}/` | Create |
| GET | `/{type}/{uuid}/` | Get one element |
| PATCH | `/{type}/{uuid}/` | Partial update |
| PUT | `/{type}/{uuid}/` | Full replace |
| DELETE | `/{type}/{uuid}/` | Delete |

**The trailing slash is required** on single-element routes. `GET /character/{uuid}` without it answers a `301` redirect with an empty body. curl does not follow it without `-L`; Python's `requests` follows it for `GET` by default. `GET /character/{uuid}/` answers `200` directly.

```bash
curl -s "https://www.onlyworlds.com/api/worldapi/character/{uuid}/" \
  -H "API-Key: {key}" -H "API-Pin: {pin}"
```

## Link fields

Multi-link fields use different names for reading and writing:

| Direction | Field name | Shape |
|:--|:--|:--|
| GET (read) | `characters` | The linked elements, as stub objects `{id, name, …}` |
| POST, PATCH (write) | `characters_ids` | A list of UUIDs |

Single-link fields take the `_id` suffix on write (for example `location_id`). The current API has no such asymmetry: see [Link fields](/docs/development/api/links).

## Errors

The Classic API answers errors in its own envelope, not the one on the [error reference](/api/errors/):

- Most errors: `{"detail": "…"}` (a string) or `{"detail": [ … ]}` (a list of field validation errors).
- Authentication failures add a nested object:

```json
{ "detail": "Unauthorized", "error": { "code": "unauthorized", "detail": "Authentication required." } }
```

Unknown fields, including `world` in a body, are a `422` naming the field, in the `{"detail": [ … ]}` shape. The world's own `PATCH /world/` also refuses with a `422`, where it answered `500`, a value the database cannot keep (since 2026-12-14): a NUL or an unpaired surrogate in any text of the body, in a list or an object too ("<field> holds a character that cannot be stored."), and a `name`, `image_url` or `time_basic_unit` longer than its column ("<field> must be N characters or fewer."). Nothing it stored before is refused. Since 2026-12-15, a write whose body is JSON but no object (`null`, a list, a number, a string, `true` or `false`) is a `422`, "Body must be a JSON object.", in the same shape, where a `PATCH` or `PUT` answered `500`. On `PATCH /world/`, a `null` for `description`, `image_url`, `time_basic_unit`, `time_format_names` or `time_format_equivalents` is a `422` in `/api/v2/world`'s words, as there (a `null` `name` is stored as empty); a body that names a field moves the world's `updated_at`, so `/api/v2/world`'s `ETag` moves with a rename made here; and a body that names no field writes nothing and answers the world as stored.
