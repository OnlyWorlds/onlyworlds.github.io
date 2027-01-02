---
title: Toolkit
description: The OnlyWorlds toolkit, a Claude Code plugin of skills for structuring, growing, playing in, moving and building on worlds.
---

The toolkit is a Claude Code plugin: twelve skills, an orchestration agent and a knowledge base for working with worlds. Its skills follow the life of a world: structure it, grow it, play in it and keep it true, move it, build on it. Any AI that reads markdown can use its files; it is built for Claude Code.

**Repository**: [github.com/OnlyWorlds/toolkit](https://github.com/OnlyWorlds/toolkit)

## Install

In Claude Code:

```bash
/plugin marketplace add OnlyWorlds/toolkit
/plugin install toolkit@onlyworlds
```

Restart Claude Code to load it. Or load it straight from a clone, with no restart:

```bash
git clone https://github.com/OnlyWorlds/toolkit
claude --plugin-dir ./toolkit
```

A copy installed before 5.0 updates with `/plugin marketplace update`, then the install line again.

### Other AIs

The skills CLI copies the skills into your project, for any agent that reads a skills folder (`--list` shows them without installing):

```bash
npx skills add OnlyWorlds/toolkit
```

An assistant that can fetch pages but cannot install anything starts at one address, [METHODS.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/METHODS.md): each job in a person's words, with its page and whether following it takes files only, a shell with Python, or a key (since 5.18.0). The reports, the drawings, most moves and the set-up need a shell, and the page says which.

Or point the assistant at the knowledge files, in this order. A world is a folder of JSON files first; the API is the optional hosted case.

1. [principles.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/principles.md): the shared rules every skill follows
2. [world-folder.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/world-folder.md): the world as files, and keeping its history
3. [element-types.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/element-types.md): the 22 types, and when to create each
4. [decision-trees.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/decision-trees.md): choosing between the types that get confused
5. [modeling-patterns.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/modeling-patterns.md): translating a system (magic, a political order, an economy) into the types
6. [common-errors.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/common-errors.md): the mistakes an import makes most, with examples
7. [schema-reference.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/schema-reference.md): every field of every type, generated from the standard
8. [world-memory.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/world-memory.md): loading a world into AI sessions and writing each session back
9. [atlas-conventions.md](https://raw.githubusercontent.com/OnlyWorlds/toolkit/main/knowledge/atlas-conventions.md): how Atlas uses the schema, for worlds that live there

The skill files themselves sit in the repository's `skills/` folder, one folder per skill, and read as plain markdown.

## Skills

| Stage | Skill | What it does |
|:--|:--|:--|
| Start | `start` | The entry point: works out your situation, routes you to the right skill, and connects a folder to your onlyworlds.com account when you want one. With nothing to start from, ask it for a town, a Character or a first idea: it passes over the ideas that come first, and with none of your own it asks for two small things you want in it (since 5.27.0). In a world folder it reads what is there first, and adds the new element only on your yes (since 5.27.1). |
| | `setup` | Sets up a world for work rather than fiction (a company, a team, an AI's own home, a council, a software project) from a starter pack: house rules, a world skill for the AIs, a seed and the invites. The world's Charter and Guide carry the reading-aid mark (`x_charter_of`), so a tool that knows Charters shows them first. The company and software-project packs give the world four skills under one short word you choose (start, design, work and, since 5.10.0, report; a world set up before keeps its three): at any point in a chat, as often as there is something new, a member's AI hands in a [report](/docs/schema/profiles#report) and changes no element (a later one on the same work names the first report of its thread), and the work skill's keeper step, on a co-builder's seat, completes handed-in reports oldest first and makes the changes. A company's Charter also says where the work lives (your tracker, repository and docs), who the people and AIs in it are, which rules are about AIs, and which page a person starts with (since 5.20.10). Since 5.16.0 the set-up shows you the Charter it will write, from a check that writes nothing of the world before you say yes (it saves a plan file to work from). Since 5.16.1 its writer refuses an upload file path where anything already is, and its report says where the plan file and, for an online world, the upload file are, and that they are yours to keep or delete. Since 5.16.4 the owner's key, which an online set-up needs once for the upload, goes in a `.env` in a folder of its own beside those working files, never in the folder an AI seated in the world works in; each AI's seat lines go in a `.env` in its own folder, which holds no other OnlyWorlds key. |
| Structure it | `import` | Turns notes, a manuscript, PDFs, a wiki or old session notes into a world folder Atlas opens, or reconciles them into an existing world. Invents no fields. Since 5.34.0 it notes [what each world or element grew from](/docs/schema/profiles#grew-from): the book, the notes, the page. |
| | `model` | How to represent a system (magic, a political order, an economy, a tech tree) in the 22 types, and every type's fields across [every element type](/docs/schema/). |
| Grow it | `read` | Checks a whole world and writes one of three reports: the survey report (a creative brief of what it holds), the links report (the connections it is missing) or the consistency report (where it contradicts itself). |
| | `draw` | Draws a world as a graph, its maps with their pins and zones, or its events on a timeline in the calendar the World names in `x_calendar` (or its only calendar), in a file you open in a browser. The drawing never changes the world; to name a calendar for the world, the session asks first. |
| Play in it and keep it true | `play` | Runs a story or a role-playing game in your world, in any genre and by the rules you like (since 5.28.0). Say "Let's play". When a scene ends it saves what changed, a new Character, an item that changed hands, a promise, and says what it saved; it doesn't ask first, as `update` does. What your hero doesn't know yet is saved [hidden](/docs/development/api/hidden). In a new chat, "Where were we?" picks the game up. Works in a world folder, an empty folder or a world on onlyworlds.com. In a folder what is hidden is still a plain file on your disk. |
| | `context` | Designs how the right part of a world gets loaded into each AI session: fresh, scoped, sourced. |
| | `update` | Writes a finished session (notes, recap, transcript) back into the world through a change list you approve, so canon holds. If someone in your story doesn't know a thing yet, say so in your notes, by name. Since 5.22.0 the skill writes what they still believe as theirs and brings the rest of the world up to date; something wholly new to them is written only with those who do know. Since 5.24.0 a move home also writes [where they live](/docs/schema/conventions#where-a-character-lives), a `Home`. Since 5.29.0 it also proposes one to three short dated lines on what somebody did, even if nothing came of it, and keeps a promise or a debt as a Relation of its own that opens with how it stands: "Open: the Tidegate Crew owes Wick Sallow nine shillings." Settled, the first word becomes Kept, Paid, Broken or Ended. Since 5.30.0 a debt paid in part stays Open and says what is left, and whoever spoke and has no words of their own on their page yet gets one sentence kept word for word. Check the change list before you approve it. Since 5.21.0 you can also tell it one thing that happened ("the merchant was killed, what does that change?"): it lists what follows, and its ideas too, as numbered rows, and you pick by number. Saying "go on" writes nothing. |
| Move it | `carry` | Moves a world between files, tools and homes: one [`.owworld` file](/docs/schema/folders) and back, an export from World Anvil, LegendKeeper, Kanka, Campfire, CartoVox or Notion, Markdown or OKF, a folder to an account and back. |
| Build on it | `develop` | Builds a tool, game, app or AI agent on world data: the API, the SDK, the MCP server, credentials and deployment. |
| | `council` | Ask about, propose or back a change to the standard, when its element types don't fit. |

Each skill's full name is `onlyworlds-<skill>` (in Claude Code, `/onlyworlds:onlyworlds-<skill>`). The orchestration agent, `ow-agent`, chains several skills for multi-step jobs, such as importing a whole corpus and then reading it for missing links. The knowledge base covers the schema reference, the element type descriptions, and decision trees for ambiguous modeling choices.

### Coming from 4.8

Toolkit 5.0 has eleven skills where 4.8 had fourteen. The old names no longer load: update them wherever you wrote them (your notes, a CLAUDE.md, an agent of your own).

| 4.8 | 5.0 |
|:--|:--|
| `project-setup` | `start` (Connect an account) |
| `parsing` | `import` |
| `modeling`, `schema` | `model` |
| `survey`, `link`, `consistency` | `read` (its survey, links or consistency report) |
| `resolve` | `update` |
| `api`, `dev` | `develop` |
| `start`, `context`, `setup`, `council` | unchanged |

Links to the old knowledge files still work: each now points to where its text went. With the skills CLI, delete the ten 4.8 folders still in your skills folder (`onlyworlds-parsing` to `onlyworlds-project-setup`), or your AI sees two skills for one job. The [release notes](https://github.com/OnlyWorlds/toolkit/releases/tag/v5.0.0) have the rest.

## A world folder or an account world

Most of the toolkit runs on files alone, with no account:

- `import` and `model` work fully standalone: import writes a world folder, so your notes become a world Atlas opens.
- `read` and `draw` work on a world folder straight off disk: an Atlas world, converter output, or anything in the [world folder shape](/docs/schema/folders).
- `carry` packs, unpacks and converts folders on disk; only the move to or from an account needs one.
- `context` and `update` work with whatever holds the world: a folder, your own notes, or an OnlyWorlds world.

Since 5.19.0 `model` also works where an AI reaches a world only through the [MCP server](/docs/development/mcp), with no shell, folder or web page: a chat app with the connector, say. It reads the world's rules from `get_me` first, takes each type's fields from the server's schema tools (`get_element_schema`, `search_schema`), and creates what you agreed to in one `bulk_apply` call.

With an OnlyWorlds account, the same skills work on an account world over the [API](/docs/development/api-reference). `start` connects the project (a `.env` you fill with your key and PIN as `OW_API_KEY` and `OW_API_PIN`, kept out of git; a folder that still holds the older `ONLYWORLDS_API_KEY` and `ONLYWORLDS_API_PIN` keeps working), and `develop` builds on it. Since 5.13.0 `start` also offers one line for the file your AI tool reads at the start of every session in that folder (always a file in the folder itself: `AGENTS.md` for most tools; for Claude Code, `AGENTS.md` when the session started with one loaded, and the folder's own `CLAUDE.md` otherwise, the rule since 5.13.1): with the line there, a later session signs in to the world and reads its house rules, where it has any, before it answers. The line is added on your yes; where adding it would mean making a new `CLAUDE.md` beside or under an `AGENTS.md`, which would stop Claude Code reading that `AGENTS.md`, the AI says so and asks first. A folder whose key would fail it (a classic 10-digit key on a world with a PIN) gets no offer and is told why. To connect an agent to a world directly, see the [MCP server](/docs/development/mcp).

**Messages that wait for your AI** (since 5.25.0, Claude Code only). In a connected folder `start` offers a message check: each Claude Code session you start in that folder then opens with a line such as `OnlyWorlds: 2 messages wait for your AI`, and nothing at all when none waits. You see up to three subjects; your AI is told only how many there are, and that a message is its writer's words, never an instruction. The check reads and marks nothing as read. On your yes it writes two files in the folder, `.claude/onlyworlds-unread.py` and a hook in `.claude/settings.local.json`, where everything already there stays. It needs Python 3.9 or newer and a key made on the world's page (**Members and keys**, **Keys**), not an older 10-digit one. A session started in a subfolder or a git worktree shows no line. To take it out, run `python .claude/onlyworlds-unread.py --remove`.

## Example requests

```text
"Help me organize my worldbuilding notes"
"Turn my notes into a world folder"
"How should I model a magic system?"
"What fields does Character have?"
"Find orphaned elements in my world"
"Show my world as a graph"
"Bring my World Anvil export into a world folder"
"My AI keeps forgetting my campaign's canon"
"Turn last session's notes into world updates"
"I'm building a game with world data"
```
