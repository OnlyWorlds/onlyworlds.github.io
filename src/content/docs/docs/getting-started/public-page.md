---
title: A world's public page
description: Open a world on onlyworlds.com to everyone, give it a public page at onlyworlds.com/w/<address>, choose its look, and know what stays private.
---

A public page shows a whole world to anyone with the link: [onlyworlds.com/w/moppetopia](https://www.onlyworlds.com/w/moppetopia) is our example. The other ways to share, a page you lay out yourself among them, are on [Share or publish a world](/docs/getting-started/share).

Opening a world has two steps, and you can stop after the first:

- **Anyone can read it.** Even without a public page, anyone can read an open world through tools such as [Atlas](/docs/tools/atlas), with no account, and so can the [API](/docs/development/api/public#the-keyless-reads) and anything built on it.
- **It has a public page.** Add one if you want a link you can send to readers: `onlyworlds.com/w/<address>`, an address you choose, a page anyone can open in a browser.

Both are off for every world until you turn them on, and you can turn them off at any time. New reads stop at once; a copy someone already took stays theirs, and a page [published from Atlas](/docs/tools/atlas#published-pages) stays up until you unpublish it.

## Turn it on

1. On the world's page on onlyworlds.com, open **Share**, then **Open it to everyone** under **Everyone**.
2. Press **View as the public** first: it shows the world exactly as a stranger will see it.
3. Pick **Anyone can read it, with no account**.
4. That ticks **Give it a public page at onlyworlds.com/w/…** as well. Untick it if you want no page; otherwise keep the address it suggests or type your own: 3 to 40 lowercase letters, numbers and hyphens. The card says **Free** or **Taken** as you type.
5. Press **Save**.

To close it again, pick **Only people you invite**. That closes the page too. Closing the page frees its address for someone else to use.

## What stays private

Opening a world never shows:

- the elements you [hid](/docs/development/api/hidden), and every link and count that would reveal them;
- changes an AI proposed that nobody has accepted yet;
- the world's chat room, and the messages members send each other;
- the list of members and who plays whom;
- files attached to elements.

So before you open a world, [hide](/docs/getting-started/secrets) what visitors should not see. Four things are easy to miss:

- **Older messages.** In a world you open, messages sent before 24 December 2026, and letters or messages saved as ordinary elements, can be read by everyone unless you hide them. **Share** says how many there are before you open the world.
- **Guests' Characters.** A guest who joined before 2026-12-23 may have a Character that still carries their username as its name; rename it or hide it. Since then a new guest's Character is named Guest.
- **Names in text.** The name of something hidden, typed into a visible element's text, stays there.
- **Pictures.** An [uploaded picture](/docs/development/api/images#who-can-see-an-image) is open to anyone who has its address, whether the world is open or not.

A secret kept for your players works the same way: a hidden element stays hidden from the public as it does from them.

## Choose its look

Once the page is on, the same card has **Look of the page**, all of it optional:

- **Palette**: Midnight (the default), Daylight, Parchment, Brass or Dusk.
- **Hero line**: one sentence under the world's name.
- **Sections**: the order the element types appear in.
- **Pinned element**: one element shown in a card at the top.

## What visitors see

- **The world's page**: its picture, name, hero line and description, then its elements by type, the first four of each and a link to all of them, with your maps. A small world (up to twelve elements a visitor can read, and no map) opens on its story instead: its words, a drawing of how its elements link, and each element in turn.
- **An element's page**: its picture, text, details and what it is connected to. The mark beside its name opens **View**, a card with the whole element, and **Open with**, to take it into a tool such as Atlas.
- **The graph**: every public element as a point and every link as a line.

Visitors need no account. You can share the link with anyone, and they can pass it on too. Every public page asks search engines not to list it. A link shared in a chat shows the world's name, its hero line and a picture.

Every rule, from the address's limits to what a developer reads with no key: [Public worlds](/docs/development/api/public).
