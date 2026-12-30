---
title: "Zone"
description: "Zones represent abstract or meaningful areas or paths within the world that hold significance due to cultural, political, environmental, or narrative reasons."
sidebar:
  order: 21
---

<img src="/icons/zone.png" alt="" width="48" height="48" class="ow-type-icon" />

Zones represent abstract or meaningful areas or paths within the world that hold significance due to cultural, political, environmental, or narrative reasons. They are not defined by geometry themselves but gain spatial presence through linked map markers. Their shape says whether those markers close into an area or run as a path, such as a road or a river. Zones can be used to track boundaries, effects, or jurisdictions that extend beyond a single location.

Zones are spatial definitions within a world. They interact with:

- **Maps** (a Zone is drawn on a Map through its Markers)
- **Institutions** (which define or claim zones)
- **Creatures** (that dominate or traverse them)
- **Phenomena** (that enrich or transform the area)
- **Titles** (for roles tied to management or protection)

Some of these are links between fields; others are written in descriptions, or through a Construct or Location both link.

They are distinct from:

- **Locations** (which are specific places of interest or activity)
- **Markers** (which define the geometry of a zone on a map)

A Location is a place you can name and visit; a Zone is a region that matters because of a border, a jurisdiction or an effect, and takes its shape from Markers.

<!-- generated:fields (scripts/gen_elements.py rewrites everything below this line) -->

## Fields

Drawn with the other element types: [what Zone links to](/docs/schema/?kind=zone#what-links-to-what).

Integers are whole numbers: the API truncates a decimal, and a range is a display hint it does not enforce ([Field types](/docs/schema/fields#field-types)).

### Scope

| Field | Type | Description |
|---|---|---|
| `role` | text | The operational function or intent of the zone |
| `shape` | text | How the zone's markers are joined: polygon (a closed area: the last marker joins the first) or line (an open path, drawn in marker order). Lowercase. Empty, absent, or any other value means the shape is not stated, and a reader draws a polygon |
| `start_date` | integer | Date when the zone becomes extant or relevant, in the world's time unit (World time_basic_unit) |
| `end_date` | integer | Date when the zone ceases to be meaningful or enforced, in the world's time unit (World time_basic_unit) |
| `phenomena` | links to Phenomenon | Phenomena that affect, define, or occur within the zone |
| `linked_zones` | links to Zone | Other zones that are associated with the zone |

### World

| Field | Type | Description |
|---|---|---|
| `context` | text | Historical and key knowledge about the zone |
| `populations` | links to Collective | Distinct collective groups or communities residing within the zone |
| `titles` | links to Title | Titles assigned to represent, manage, or protect the zone |
| `principles` | links to Construct | Constructs at work within the zone, upon it, or through it |
