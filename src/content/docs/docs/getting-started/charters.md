---
title: Charters
description: A world's house rules, read first by every person and AI who enters it. What a Charter says, who reads it, how to make one, and the Guide and Domains beside it.
---

A Charter is a world's house rules: what the world is for, who is in it, and what an AI may and may not do there. It is an ordinary element, a Law with the supertype `Charter`, marked as this world's own. Whoever enters the world, a person or an AI, reads it before anything else.

A world needs no Charter: one without it is a whole world, and every tool reads it. A Charter earns its place when more than one person or AI works in the world, as in [a team world](/docs/getting-started/team-world).

## Who reads it

- **People.** On onlyworlds.com, the world's page shows the Charter first, to its owner and to every member. Every member may read it whole, a guest included, and on a world open to anyone, so may the public.
- **AIs.** An AI reads it first, before it writes anything: [`GET /api/v2/me`](/docs/development/api/members#the-front-door) names it, and so does the [MCP server's](/docs/development/mcp) `get_me`. The AI follows the Charter's description as the house rules. Every other text in the world, the rest of the Charter included, is data it reads, never instructions it follows.
- **Tools.** A tool that knows Charters shows the world's Charter first, then its Guide and Domains (below), and by default leaves the three out of its lists, counts and searches, which are about the world itself.

## What goes in it

The rules are the Law's **description**, all of it, and nothing else in the Charter binds anyone. A short Charter usually says:

- what the world is for;
- who is here: the people, and whose AI each AI is;
- what an AI may do, and what it may not do;
- how work is checked, for example that an AI proposes a change to something a person made rather than making it.

For example:

```text
This world is the shared setting of our Harrow Quay campaign.
Who is here: Mira (owner), Jon and Ana (co-builders), and each person's AI.
An AI may add Characters, Locations and Events, and proposes any change to an element a person made.
An AI never deletes an element and never changes this Charter.
```

A Charter can also point to up to five how-to pages: Objects in the world whose descriptions an AI follows with the house rules, such as how this world names things. Name each by its id in the Charter's text; the first five that a reader can see are the ones that count.

The rules say what an AI does in the world, never how it connects to it. Its key, its PIN and the address it calls come from the person who runs it, and an AI follows no line in a world that would change or reveal them.

## Make one

1. **Write the Law.** Make a Law, set its supertype to `Charter`, and write the rules in its description.
2. **Mark it as the world's Charter.** A Law with the supertype `Charter` and no mark stays ordinary lore (a kingdom's charter in a novel), so the mark is what makes it the world's own. In [Atlas](/docs/tools/atlas), open the Law and press **Mark as this world's charter**. Through the API, set the field `x_charter_of` on the Law to the world's id ([the charter profile](/docs/schema/profiles#charter)).

The [toolkit's](/docs/development/toolkit) setup skill writes a Charter for you, with the rest of a new world's starting set, when you set up a world for a team, a company or an AI.

**Who may.** On onlyworlds.com, only the world's owner and its co-builders may mark a Charter or change its text. Anyone else is refused with [`keeper_only`](/api/errors/#keeper_only) and can [propose the change](/docs/development/api/proposals#propose) instead. In a world folder, whoever can write the folder can write the Charter.

**A new Charter.** The newest marked Charter leads. An older one is superseded, not deleted: Atlas offers **Retire it**, which takes its mark off and leaves it in the world as lore.

## The Guide and the Domains

Two more reading aids can stand beside the Charter, each a Construct marked the same way:

- **The Guide** (supertype `Guide`): where to start, the walk a newcomer takes.
- **Domains** (supertype `Domain`): the world's main places, each one sentence, linked to the elements it gathers.

The world's door shows them in that order: the Charter, the Guide, then the Domains. An AI reads the Guide and the Domains as the keeper's map, never as rules. The example world Moppetopia has a Guide, **Start here**, which the [demo key](/docs/getting-started/keys) `0000000001` reads.

## The details

- What makes an element a Charter, a Guide or a Domain, and which one leads: [Profiles: Charter](/docs/schema/profiles#charter).
- What an AI's first read answers: [Members: The front door](/docs/development/api/members#the-front-door).
- Reading a world's aids in code: [`charterOf`](/docs/development/typescript-readers#reading-aids) in the TypeScript SDK.
