---
title: Share or publish a world
description: The four ways to put a world in front of somebody else (a public page, a player link, an invitation or the file, a page from Atlas), who each is for, and what stays private.
---

A world on onlyworlds.com is private until you share it. There are four ways, and the question that picks one is who it is for:

| Who it is for | The way | What they need | What they see when you change the world |
|---|---|---|---|
| Anyone: readers, a forum, a friend | [A public page](#a-public-page) | The link | The world as it is now |
| A player at your table | [A player link](#a-player-link) | The link | Their Character's corner of it, as it is now |
| Somebody who writes it with you | [An invitation](#an-invitation), or [the file](#the-world-file) | A free account; for the file, a tool that opens it | The world as it is now; the file stays as it was that day |
| Readers you lay something out for | [A page from Atlas](#a-page-from-atlas) | The link | What you published, until you publish it again |

Friends who only want to read, your players among them, need nothing but the public page. A player link is for a game master with secrets to keep.

## If your world is a document

OnlyWorlds doesn't put up a document as it is. It keeps a world as **elements**: one for each Character, each Location, each story, with links between them, so that a reader who meets a name can press it. [This story in our example world](https://www.onlyworlds.com/w/moppetopia/narrative/01a1201f-df7b-71e9-a29b-39d0886c437e) shows what that looks like. A chapter can stay whole, as the text of a story's own page. What there isn't yet is one long page with the whole document on it.

From a document to a link:

1. **Split it into elements.** Do it by hand in [Atlas](/docs/tools/atlas), our free editor in the browser, where a chapter can stay a whole text of its own. Or let an AI assistant you already use do the first pass: [atlas.onlyworlds.com/#/import](https://atlas.onlyworlds.com/#/import) has the words to give it under **Copy our prompt**, and shows you what came back before anything is made. Read it against your own text.
2. **Put the world online.** Sign in to a free account in Atlas and choose **Make online**.
3. **Hide what readers shouldn't see**, and look at it as a stranger would.
4. **Turn on its public page** and send the link. The steps for both are next.

## A public page

**For** anyone you send the link to. **An example:** [onlyworlds.com/w/moppetopia](https://www.onlyworlds.com/w/moppetopia), our example world.

Opening a world has two steps, and you can stop after the first:

- **Anyone can read it.** Even without a public page, anyone can read an open world through tools such as [Atlas](/docs/tools/atlas), with no account, and so can the [API](/docs/development/api/public#the-keyless-reads) and anything built on it.
- **It has a public page.** Add one if you want a link you can send to readers: `onlyworlds.com/w/<address>`, an address you choose, a page anyone can open in a browser.

Both are off for every world until you turn them on, and you can turn them off at any time. New reads stop at once; a copy someone already took stays theirs, and a page [published from Atlas](/docs/tools/atlas#published-pages) stays up until you unpublish it.

### Turn it on

1. On the world's page on onlyworlds.com, open **Settings**, then the card **Who can see this world**.
2. Press **View as the public** first: it shows the world exactly as a stranger will see it.
3. Pick **Anyone can read it, with no account**.
4. For a page, tick **Give it a public page at onlyworlds.com/w/…** and keep the address it suggests or type your own: 3 to 40 lowercase letters, numbers and hyphens. The card says **Free** or **Taken** as you type.
5. Press **Save**.

To close it again, pick **Only people you invite**. That closes the page too. Closing the page frees its address for someone else to use.

### What stays private

Opening a world never shows:

- the elements you [hid](/docs/development/api/hidden), and every link and count that would reveal them;
- changes an AI proposed that nobody has accepted yet;
- the world's chat room, and the messages members send each other;
- the list of members and who plays whom;
- files attached to elements.

So before you open a world, [hide](/docs/getting-started/secrets) what visitors should not see. Four things are easy to miss:

- **Older messages.** In a world you open, messages sent before 24 December 2026, and letters or messages saved as ordinary elements, can be read by everyone unless you hide them. **Settings** says how many there are before you open the world.
- **Guests' Characters.** A guest who joined before 2026-12-23 may have a Character that still carries their username as its name; rename it or hide it. Since then a new guest's Character is named Guest.
- **Names in text.** The name of something hidden, typed into a visible element's text, stays there.
- **Pictures.** An [uploaded picture](/docs/development/api/images#who-can-see-an-image) is open to anyone who has its address, whether the world is open or not.

A secret kept for your players works the same way: a hidden element stays hidden from the public as it does from them.

### Choose its look

Once the page is on, the same card has **Look of the page**, all of it optional:

- **Palette**: Midnight (the default), Daylight, Parchment, Brass or Dusk.
- **Hero line**: one sentence under the world's name.
- **Sections**: the order the element types appear in.
- **Pinned element**: one element shown in a card at the top.

### What visitors see

- **The world's page**: its picture, name, hero line and description, then its elements by type, the first four of each and a link to all of them, with your maps. A small world (up to twelve elements a visitor can read, and no map) opens on its story instead: its words, a drawing of how its elements link, and each element in turn.
- **An element's page**: its picture, text, details and what it is connected to. The mark beside its name opens **View**, a card with the whole element, and **Open with**, to take it into a tool such as Atlas.
- **The graph**: every public element as a point and every link as a line.

Visitors need no account. You can share the link with anyone, and they can pass it on too. Every public page asks search engines not to list it. A link shared in a chat shows the world's name, its hero line and a picture.

Every rule, from the address's limits to what a developer reads with no key: [Public worlds](/docs/development/api/public).

## A player link

**For** one player, or a whole table. They read the world as one Character and see that Character's corner of it, with no account. They change nothing.

1. On the world's page on onlyworlds.com, open **Access**, then the card **Let someone in**.
2. Pick **Players at a table**, then **One player** and the Character they read as, or **A table of players**.
3. Press **Make a link** and send it. It is shown once. A link for one player works once: whoever opens it first is that player, until you remove them.

**An example:** [Secrets and what players see](/docs/getting-started/secrets) follows one harbourmaster through what a player reads and what stays the game master's, and how to look through a player's eyes before game night.

## An invitation

**For** somebody who writes the world with you. They need a free account.

1. On the world's page, open **Access**, then **Let someone in**, and pick **A person**.
2. Pick a role: a **guest** reads their Character's corner, a **contributor** adds elements and changes their own, a **co-builder** changes everything and sees what you hid. Somebody who should also mend your own texts is a co-builder. [Roles](/docs/getting-started/roles) says what each may do.
3. **By a link you send**: press **Make a link**. **By email address**: no email is sent, they find the invitation on their worlds page when they sign in with that address.

Their access stays until you remove them. An AI joins the same card, under **An AI**: [Agents](/docs/development/agents).

## The world file

**For** somebody who wants a copy to work on in their own tools, or for you, to keep. On the world's page, open **Access**, then **This world as a file**, and press **Download world file**: one `.owworld` file with the whole world in it. [Atlas](/docs/tools/atlas), the [Obsidian plugin](/docs/tools/obsidian-plugin) and the engine packages open it.

It is a copy from that day, and it holds **everything, the elements you hid too**. Give it only to somebody who may know your secrets.

## A page from Atlas

**For** readers you want to show something in your own order: a page with a title, your words, and the elements, charts and pictures you pick. In [Atlas](/docs/tools/atlas#published-pages), with the world online, make a page and press **Publish**: it gets an address of its own.

It is a copy. A change in the world reaches it when you press **Republish**, and it stays up until you unpublish it. A world can have 20 published pages at a time.
