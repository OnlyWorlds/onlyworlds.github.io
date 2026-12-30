---
title: "Location"
description: "A Location represents a distinct place within the world where activities occur and elements converge."
sidebar:
  order: 9
---

<img src="/icons/location.png" alt="" width="48" height="48" class="ow-type-icon" />

A Location represents a distinct place within the world where activities occur and elements converge. Locations serve as anchors for other world elements, and describe how physical spaces are used, who organizes them, and how they relate to other places.

A building can be an Object, a Location, or both. As an Object it is a thing that is built, owned and destroyed; as a Location it is a place people enter and things happen in. When it is both, make the two elements: list the Object in the Location's `buildings` and set the Object's `location` to it. Rooms inside are Locations with the building as `parent_location`. Who owns, runs or works in a Location is written in a [Relation](/docs/schema/element_categories/relation) ([the three forms](/docs/schema/conventions#who-owns-runs-or-works-in-a-location)), so a building needs no Object only to have an owner.

Locations are a structural backbone of your world. They interact with:

- **Collectives and Characters** (who inhabit or pass through them)
- **Institutions and Laws** (which govern or control them)
- **Objects and Titles** (which exist within or are tied to them)
- **Events and Narratives** (which often take place in or around them)

They are distinct from:

- **Zones** (which represent a specific marked area or path)
- **Institutions** (which organize power and policy within and towards them)

A Location is a place you can name and visit; a Zone is a region that matters because of a border, a jurisdiction or an effect, and takes its shape from Markers.

Materials and goods are Constructs: the kind of matter, not one piece of it.

`fighters` takes Constructs: the kind of force that defends a place (a militia, a garrison type). The force itself, as a group that acts, is a Collective; the command that directs it, an Institution.

<!-- generated:fields (scripts/gen_elements.py rewrites everything below this line) -->

## Fields

Drawn with the other element types: [what Location links to](/docs/schema/?kind=location#what-links-to-what).

Integers are whole numbers: the API truncates a decimal, and a range is a display hint it does not enforce ([Field types](/docs/schema/fields#field-types)).

### Setting

| Field | Type | Description |
|---|---|---|
| `form` | text | Visual and environmental aspects of the location |
| `function` | text | Main use, role, or purpose of the location within the world |
| `founding_date` | integer | Date on which the location was founded, established, or designated, in the world's time unit (World time_basic_unit) |
| `parent_location` | link to Location | Wider location that this location is part of |
| `vehicle` | link to Object | The Object this place is the inside of: a ship, a train, an airship, a walking city, a station that moves. Set it when the place moves with the thing; a place inside another place uses parent_location instead |
| `populations` | links to Collective | Distinct collective groups or communities residing within the location |

### Politics

| Field | Type | Description |
|---|---|---|
| `political_climate` | text | Political structure, stability, and dynamics of the location |
| `primary_power` | link to Institution | Institution that has the highest degree of political control over the location |
| `governing_title` | link to Title | Title of the office that governs the location, assigned by its primary power |
| `secondary_powers` | links to Institution | Institutions with significant political control |
| `zone` | link to Zone | Zone of interest that is associated with the location |
| `rival` | link to Location | Location with an active, traditional, or historical rivalry with this one |
| `partner` | link to Location | Location with active, cooperative, or historical ties to this one |

### World

| Field | Type | Description |
|---|---|---|
| `customs` | text | Cultural practices, habits, or festivals |
| `founders` | links to Character | Individual(s) who founded or named the location |
| `cults` | links to Construct | Significant religious constructs practiced or recognized at the location |
| `delicacies` | links to Species | Organisms or other species locally consumed or celebrated as specialty foods |

### Production

| Field | Type | Description |
|---|---|---|
| `extraction_methods` | links to Construct | Techniques or strategies used to gather natural resources |
| `extraction_goods` | links to Construct | Products and materials that are gathered or obtained |
| `industry_methods` | links to Construct | Techniques or workflows used to refine or manufacture goods |
| `industry_goods` | links to Construct | Products and materials that are refined or manufactured |

### Commerce

| Field | Type | Description |
|---|---|---|
| `infrastructure` | text | Roads, ports, and other physical systems that enable the movement of goods and people |
| `extraction_markets` | links to Location | Locations that receive extracted goods through trade, interchange, or seizure |
| `industry_markets` | links to Location | Locations that receive industrial goods through trade, interchange, or seizure |
| `currencies` | links to Construct | Trade media recognized or circulated at the location |

### Construction

| Field | Type | Description |
|---|---|---|
| `architecture` | text | Look, form, and materials used in the built environment and location design |
| `buildings` | links to Object | Notable structural objects at the location |
| `building_methods` | links to Construct | Techniques or systems used to construct structures at the location |

### Defense

| Field | Type | Description |
|---|---|---|
| `defensibility` | text | Qualities of natural, constructed, and implemented defenses at the location |
| `elevation` | integer | Height or elevation of the location relative to surrounding terrain, in the world's distance unit (World distance_unit) |
| `fighters` | links to Construct | Military units or forces responsible for defending the location |
| `defensive_objects` | links to Object | Objects or installations for defending the location |
