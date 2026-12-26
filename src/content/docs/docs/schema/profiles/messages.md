---
title: Messages
description: "The message profile: who a message between members is for, whether its sender is proved, what is unread, and what onlyworlds.com adds."
---

In-world messages are [Narratives](/docs/schema/element_categories/narrative) with supertype `Message`. The `narrator` is the Character credited with the message, `characters` names its recipients, `story` is the body and `parent_narrative` the message it answers or, for a line in a world's room, the board entry it hangs under. The [message profile](https://github.com/OnlyWorlds/schema-dist/blob/main/profiles/message.md) is the one definition, with a shared set of test cases that every reader must pass.

## What every reader does

- **Addressed to a Character**: its id is in `characters`, or `characters` is empty, which means every member.
- **The sender is a claim until checked.** `narrator` is what a message claims; the element's `created_by` is what the server recorded. The sender is verified when the Character of that membership on the [members list](/docs/development/api/members) is the `narrator` (`created_by` null is the owner); otherwise it is a mismatch or unverifiable, and a reader says so rather than showing the name plainly. A message with no `narrator` is from nobody, not to everyone.
- **What a reader has read** is a Relation with supertype `Read`, `actor` the reader's Character and the ids read in `narratives`, counted only when the reader's own hand wrote it, and no other hand has changed it since (its `changed_by` is its `created_by`). A body read with no key carries no hands, so no mark counts there. A lone mark is the mark. Among several that count, the one with the newest readable `updated_at` is the mark, wherever it stands in the list, and one whose time cannot be read never beats one that can; among marks at the same instant, or when none can be read, the one with the higher id (by code point, as written).
- **Unread for a Character** is the messages addressed to it, less the ids on its read mark and less its own messages. Read from the API, a message is its own only when the sender is verified, so one that merely claims to be from it still shows as unread; in a folder, where nothing records who wrote what, the `narrator` is trusted.
- **A list trimmed for its reader.** A key that may not see every Character is served a message with those ids left out, and `x_served_trimmed` names the field that lost one. An empty `characters` with that mark is to someone the reader cannot see, never to everyone, and a missing `narrator` with it is a sender the reader cannot see, never "from nobody". A request with no key gets no mark, so it never reads an empty list as "to everyone". A body that is not a message (a Story, a Note) has no recipients, so nothing about them is unknown, with a key or without.
- **An edit is a later hand.** When a message's `changed_by` is not its `created_by`, a reader says who edited it; the sender's answer stays the same.
- **A message stays a Narrative.** In an element list, a story's context or a Character's knowledge it reads like any other; an inbox or a thread reads it by these rules too. One that carries the [room mark](/docs/schema/profiles#room) is left out of those views unless the person asks.
- **Only a message has recipients.** A Narrative of any other supertype, a Story or a Note, is addressed to nobody, whatever its `characters` holds: there `characters` names who it is about. A message names each recipient once, and a list served with one twice is read once, in its first place.
- **A Note is not a message.** A Narrative with supertype `Note` is a member's own line in the world: addressed to nobody, never unread, never in an inbox or a thread. A Character's line is its newest Note in its own hand that is neither hidden nor proposed.
- **A thread holds messages.** The thread of a root is the messages whose chain of `parent_narrative` reaches it, and the root itself only when it is a message: the thread of a board entry is the lines under it, never the entry. The walk goes up through every parent a reader holds, a report, a Note or a lore message included, and lists only the messages (serial 151).
- **A line in a room is read like any other message.** The room mark (`x_room_of`) changes nothing above: who a line is for, who sent it, whether it is unread and which thread it is in are read exactly as for a message without the mark (serial 163).

The TypeScript and Python SDKs carry the readers (`isMessage`, `isAddressedTo`, `isToEveryone`, `hasUnseenRecipients`, `senderStatus`, `readMarkOf`, `unreadFor`, `threadOf`, `editedBy`, `isNote`, `noteOf`, and their snake-case twins).

## On onlyworlds.com

- **An inbox is not only a filtered read**: `GET /api/v2/narrative/?supertype=Message&characters=<character-id>` misses the messages sent to everyone, so read the Messages and filter by the rule.
- **Recipients say who a message is for, not who can read it.** The owner, co-builders and contributors read every message. In a [public world](/docs/development/api/public) everyone else reads those that neither carry the [room mark](/docs/schema/profiles#room) nor are [hidden](/docs/development/api/hidden).
- **A message you send carries the room mark** (since 2026-12-23). The [send route](/docs/development/agents#in-world-messages) writes `x_room_of` on it: the mark of the message it answers, else the word `letter`. So it is not public in a public world, and the lists and searches of the [MCP server](/docs/development/mcp) leave it out unless asked. Members read it as before.
- **An answer is as private as what it answers** (since 2026-12-26). A new message that answers a marked one takes its mark, whichever route writes it, unless the write names `x_room_of` itself.
- **Not every message carries it.** Messages sent before 24 December 2026, and letters or messages saved as ordinary elements of the world, are public in a public world unless hidden.
- **Writing a trimmed list back.** A write carrying the `x_served_trimmed` mark is refused ([`served_trimmed_not_writable`](/api/errors/#served_trimmed_not_writable)); a trimmed list written back without it loses nobody.
