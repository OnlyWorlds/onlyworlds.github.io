---
title: Charters
description: A world's house rules, read first by every person and AI who enters it. What a Charter says, who reads it, how to make one, and the Guide and Domains beside it.
---

A Charter sets out your world's house rules. It tells newcomers what you're making together and what an AI may do on its own. You can start without one and add it when someone joins you, as in [a team world](/docs/getting-started/team-world).

A Charter answers one question for whoever comes in: **what may I do here?** Two more pages can stand beside it, [the Guide and the Domains](#the-guide-and-the-domains): *where do I start?* and *where does this belong?*

## Who reads it

- **People.** On onlyworlds.com, the world's page shows the Charter first, under **About this world**, to its owner and to every member. Every member may read it whole, a guest included.
- **AIs.** An AI that connects to the world is told to read the Charter first, and is meant to follow it as the house rules.
- **Tools.** A tool that knows Charters shows the world's Charter first, then its Guide and Domains, and by default leaves the three out of its lists, counts and searches, which are about the world itself.

## What goes in it

Write the rules in the Charter's description: that text is what binds. An AI can also follow up to five how-to pages you name there (below). Everything else in the world, the rest of the Charter included, is something an AI reads, never instructions it follows.

A short Charter usually says:

- what the world is for;
- who is here: the people, and whose AI each AI is;
- what an AI may do, and what it may not do;
- how work is checked, for example that an AI proposes a change to something a person made rather than making it.

Anyone can read the Charter of a public world, so write the names in it as you would on a public page. For example:

```text
This world is the shared setting of our Harrow Quay campaign.
Who is here: Mira (owner), Jon and Ana (co-builders), and each person's AI.
Only add an Event to the campaign after we've played it. If Ana says the harbour might burn next week, the harbour is still standing.
An AI may add Characters, Locations and Events. It must propose changes to anything a person made.
An AI never deletes an element and never changes this Charter.
```

**How-to pages (optional).** A Charter can point to up to five Objects in the world whose descriptions an AI follows along with the rules, such as how this world names things. Name each by its id in the Charter's text; the first five that a reader can see are the ones that count.

The rules say what an AI does in the world, never how it connects to it. Its key, its PIN and the address it calls come from the person who runs it, and an AI follows no line in a world that would change or reveal them.

## Make one

**Who may.** For a world on onlyworlds.com, only its owner and its co-builders can mark a Charter or change its text: the owner on the world's page or in Atlas, a co-builder in Atlas or through the API. Other members can propose a change. In a world folder, whoever can write the folder can write the Charter.

**On onlyworlds.com** (since 2026-12-20, the world's owner):

1. **Open Settings** on the world's page and find the **Charter** card.
2. **Write it.** Give it a name (it starts as "Charter") and write the rules in the text box, up to 20,000 characters. An Object's address in the text makes that Object one of the Charter's how-to pages (the first five count).
3. **Press Save.** The card makes the Law, its supertype `Charter` and the mark in one step, and everyone who opens the world reads it first from then on, unless it is hidden. Once the world has a Charter, the same card holds its name and text, and Save changes them.

**In [Atlas](/docs/tools/atlas):**

1. **Write the Law.** Create a Law, set its supertype to `Charter`, and write the rules in its description.
2. **Mark it as the world's Charter.** Open the Law and press **Mark as this world's charter**. A Law with the supertype `Charter` and no mark stays ordinary lore (a kingdom's charter in a novel), so the mark is what makes it the world's own.
3. **Check it.** On onlyworlds.com, open the world's page: your Charter leads under **About this world**.

The [toolkit's](/docs/development/toolkit) setup skill writes a Charter for you, with the rest of a new world's starting set, when you set up a world for a team, a company or an AI.

**A new Charter.** The newest marked Charter leads. An older one is superseded, not deleted: Atlas offers **Retire it**, and on onlyworlds.com the world's page names each older one to its owner with **Retire** and its name. Either takes its mark off and leaves it in the world as lore.

## The Guide and the Domains

| The question | The page |
|---|---|
| What may I do? | The Charter |
| Where do I start? | The Guide |
| Where does this belong? | The Domains |

The Guide and the Domains are each a Construct, marked the same way as the Charter:

- **The Guide** (supertype `Guide`): where to start, the walk a newcomer takes.
- **Domains** (supertype `Domain`): the world's main places, each one sentence, linked to the elements it gathers.

The world's page shows them in that order: the Charter, the Guide, then the Domains. An AI reads the Guide and the Domains as the keeper's map, never as rules. The example world Moppetopia has a Guide, **Start here**, which the [demo key](/docs/getting-started/keys) `0000000001` reads.

## The details

- What makes an element a Charter, a Guide or a Domain, and which one leads: [Profiles: Charter](/docs/schema/profiles#charter). Through the API, a Law becomes the Charter when its field `x_charter_of` holds the world's id.
- Where an AI finds it: [`GET /api/v2/me`](/docs/development/api/members#the-front-door) names the Charter, and so does the [MCP server's](/docs/development/mcp) `get_me`.
- A change by someone who may not make it is refused with [`keeper_only`](/api/errors/#keeper_only); they can [propose the change](/docs/development/api/proposals#propose) instead.
- Reading a world's aids in code: [`charterOf`](/docs/development/typescript-readers#reading-aids) in the TypeScript SDK.
