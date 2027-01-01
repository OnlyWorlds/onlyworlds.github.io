---
title: Atlas
description: Atlas is the main OnlyWorlds workspace, a local-first web app where a world lives as a folder of plain JSON files, on your drive or in your browser.
---

Atlas reads and writes your world as plain JSON files, in a folder on your own machine or in your browser's own storage. The folder is the world, and nothing is locked away.

| | |
|---|---|
| **URL** | [atlas.onlyworlds.com](https://atlas.onlyworlds.com) |
| **Type** | Local-first web application (any modern browser; a folder on your drive needs desktop Chrome, Edge or Brave) |
| **Changelog** | [atlas.onlyworlds.com/changelog](https://atlas.onlyworlds.com/changelog) |

## Getting started

No signup is needed to start. The first screen leads with **Create a world**, and under it **Explore**, which opens Moppetopia, the public demo world, as an editable copy in your browser that never syncs back. Later, Settings → **Explore Moppetopia** opens it again.

Below them, **Watch how it works** is the guided tour, and **Open or bring in a world** opens a world folder you have, downloads a world from OnlyWorlds, views a shared world, opens a world file or brings in notes or JSON.

**When you pick a folder, your browser asks a question of its own**: whether atlas.onlyworlds.com may edit the files in it. Say yes (the button reads **Allow** or **Save changes**): that is how Atlas saves your world, and without it the folder does not open. It may ask again on a later visit. A browser does not hand out the top of Desktop, Documents or Downloads: pick a folder inside one of them.

### Create a world

If you have notes or a file already, press **Bring them in** under the name: the name you typed comes along (since 1.138.0).

On desktop Chrome, Edge and Brave, a new world asks whether it goes in a folder on your drive, where your AI and other tools can work on it, or in this browser. A browser world can be moved to a folder later. A world whose folder can't be found one day stays on your list, with a line that says why and **Try again** beside it (since 1.128.1). If you moved the folder, open it from where it is now: Atlas asks once, and the world comes back with its key and its settings.

On Firefox and Safari a world lives in the browser, and that is a full home. Either way the world is plain JSON files you own, and Atlas works offline.

On Windows and Linux, Atlas also runs as a desktop app: [OnlyWorlds for Windows and Linux](https://atlas.onlyworlds.com/desktop), an early beta since 1.125.70, keeps your worlds as plain folders on your computer with no account. On 64-bit Windows it installs for your user alone. On 64-bit Linux it comes as a .deb for Ubuntu 22.04 or newer, or as an AppImage, which needs FUSE. It is not yet code-signed, so on Windows Microsoft Edge may stop the installer's download and Windows may warn the first time you open it; the app's page says how to get past each.

On Windows, [Little Lens](/docs/tools/little-lens) has a tab beside Atlas in the app (since 1.127.0). It opens the folder world you have open in Atlas, read from your disk, with no account and nothing uploaded, and it works with the network off. What you typed in Atlas is saved first.

<a id="your-first-story"></a>

### Your first three

A new world's Home asks **What do you want to start with?** and offers three: a Character, **A story, or something that happened**, and a Location (since 1.153.0). Press one and its card opens. Change your mind as often as you like: each card keeps what you typed on it. For an Object, a Creature or anything else, press **+ New** under the three. Behind the second is a large empty box under **What happened?**: write, and press **Create**. What you write is kept as a story, a Narrative, word for word, and called by its first line unless you give it a name (since 1.169.0; before, Atlas asked whether it was a story or an Event).

With each new one Atlas asks how it belongs to the others, one line for each way: the Character takes the lead, is at the Location now, was born there. You tick what fits, only that is written, and a press on the box changes it later. In a small world the page of a new Object, Creature or Phenomenon asks the same: where it is, whose it is, what it was in (since 1.157.0). A step can wait (**Skip for now**).

While the world is small, the first Character's box lists the others, and **Add another Character** makes the next one there, with who they are to somebody already in it, in your own words (since 1.151.0). With two or more Characters, the card for a story or an Event also asks **Who else was in it?**, a tick for each, and a scene you have already written is offered by its name under **Use one you have?** (since 1.155.0).

These first three are the world's strand. A small world that has none, with one Character, one Location and one story or Event in it, is offered them as its strand.

Then Home asks **Where is it all?** (since 1.158.0) and offers two ways to a first map: **Draw its map**, a shore with your finger or the mouse, or **Bring a picture** of a map you have. One more press puts your Location on it, and whoever is there stands beside it.

A story that began outside Atlas, on onlyworlds.com or in a world file, may have no supertype, so no room in Atlas holds it yet. Its line then offers **Write it** in the writing room (since 1.125.100): a press sets the story's supertype to your first writing label, Book unless you renamed it, and opens it there. A story that has a supertype keeps it.

Once the world holds more than this first story and its parts, Home shows **Picture** and **Strand** as tabs. On Picture the story and its parts stand first, in the same places every time. The word of a Relation between two Characters stands on its line where there is room to tell whose it is (since 1.152.0). Press a square and what it is linked to stays lit, with the lines between them; a ring marks where it can still go. Press a square twice in a row and it opens (since 1.138.0).

## Keeping your world

A world kept only in this browser asks for a copy once its first story is whole, or once you have written about what is between two Characters (since 1.151.0): **Download the whole world**, **Move to a folder** or **Make online**. If the browser clears its storage, a world kept only there goes with it.

**In a private window** of Firefox or Safari Atlas can keep nothing. The link to a public world still opens it there, to read (since 1.167.0): its pages, its maps and its Web. Nothing of it stays when you close the tab, and a reload asks again. To keep it, download it as one file in Settings, under **This world**.

### One file

**Download the whole world** saves the world as a single .zip: elements, pages, notes, charts and images. It leaves out the OnlyWorlds link and its key, and the record of which member and which tool last wrote each element, which a JSON export leaves out too. Hidden elements are in the file, marked hidden: whoever opens it can read them. Atlas says how many there are and asks before it makes this file, a saved JSON or a copied one (since 1.126.1). Atlas opens the file in any browser as a world of its own.

Atlas also opens a world file another tool saved as `.owworld`. Under any other name but `.json`, a file opens by what it holds.

A page that made a world can hand it to Atlas in a link (since 1.125.86): `https://atlas.onlyworlds.com/#/take/` followed by the `.owworld` file's bytes in base64url without padding, at most 512,000 characters. The part after `#` is never sent to a server, and Atlas takes it out of the address bar before it reads it, so a reload never takes the world twice. Atlas reads at most 16 MiB unpacked and 5,000 files, and asks before it keeps the world. It opens as a new world every time, so make the ids anew for each link: element ids are unique across all of onlyworlds.com, and of two worlds that share theirs only the first can be made online as it is. A world with exactly one Map opens with that Map beside it (since 1.148.3). A private window in Safari or Firefox lets Atlas keep no world: there it says so and offers **Copy the link**, to open it in a normal window.

A world file of a world already in Atlas can open beside it as a copy to read, never changed and never online. It is named in your list with the day the file was made, when the file says one, so last week's world sits next to today's.

A world folder or file whose `world.json` says `writable: false`, as a [snapshot](/docs/schema/folders#snapshots) does, opens view only.

### Import and export

Atlas imports and exports the same world file onlyworlds.com exports.

A world folder written by another tool opens in place. An element file in it that is damaged, has no id or nests more than 200 levels deep is left on disk as it is, and the element list says how many cannot be read and names them, so fixing one brings its element back. A world folder or world file whose `world.json` nests that deep is refused, and so is a folder that holds `world.json`, `elements/` or `spatial/` only in other capitals, such as `Elements/`: Atlas says which name to change. A world file with a damaged entry is refused, never half read.

When the browser or your disk will not list a world's files, Atlas leaves that world closed and says so, with a button to try again (since 1.125.102). Before that it could open empty, as if the world held nothing.

Before you have a world, Open or bring in a world → **Bring in a file, notes or JSON** opens the Data room, and so does the link [atlas.onlyworlds.com/#/import](https://atlas.onlyworlds.com/#/import). **Copy our prompt** there gives you the words that have an AI assistant turn your notes into JSON Atlas reads. A world file opens as it is. OnlyWorlds JSON, such as the JSON an AI assistant makes from your notes, is reviewed first: each type's count opens into its names (since 1.128.0). Then **Create world** makes a world from it, or a press on a name under **Or add it to a world you have** opens that world with the same import ready (since 1.129.0). An import with no world name and one Narrative gives the world that Narrative's name (since 1.128.0). For a second batch, into a world you already have, see [Bring in your notes](/docs/tools/#bring-in-your-notes).

## Features

- **Build and browse.** Every element type in an editor driven by the standard. Link fields are pickers, and every element lists what links to it. A Location's page begins with who and what is there (since 1.139.0), and says who lives there, who holds it and who works there, read from [Relations](/docs/schema/conventions#who-owns-runs-or-works-in-a-location) (since 1.142.0). A description or other text field written in Markdown reads as headings, lists and tables (since 1.125.90), and so does a story (1.125.92); the editor shows the text as you wrote it. A new element opens on a short page: what it holds, its Description ready to write in, and **Show all fields** at the foot. The Description is saved when you pause, and the line beside it says where: **Saved in this browser**, **Saved in its folder**, or **Saved** in a world on OnlyWorlds, which gets the text when you leave the box (since 1.152.0). In a small world the page of a Character, Location, Event or story also lists ways it can belong to what is there, one tick for each link (since 1.149.0). A Character's says there who they are to another, in a word of yours or a whole sentence, and saves it as a Relation of the two (since 1.150.0).
- **Home.** A world's charter, its guide and its domains come first, each a link. They stay out of the element list, the counts, Search and Charts, so the world reads as its story. A world's charter is the newest one marked as its charter, and its owner or a co-builder sees **Mark as this world's charter** on an unmarked one's page.
- **Write.** Books, chapters and scenes (you set the tier names). Names in your prose become links with a click, and the find bar's **Link to element…** links every match at once. A name you keep writing that has no element yet stands beside the story under **Potentials**, with how often you wrote it, and **Create** makes the element (since 1.145.0). Atlas only counts, no AI reads your text. Beside the word count Atlas says that your text was saved, and where (since 1.152.0). A scene you have open that somebody else, or another program, changed meanwhile is not written over: with nothing unsaved you see the new text, and otherwise you choose between theirs and yours when you like (since 1.152.1). The words stay yours.
- **Web.** Any element's connections as a small graph, including everything that links to it. An element waiting for review or hidden on OnlyWorlds gets a dotted ring and the word beside its name. A Relation that says one thing about two Characters is a line between them with its word on it, and an arrow where it is said of one of them; press the word to open it. Any other Relation is a dot (since 1.150.0). Press somebody and they come to the middle, and stay there while you go on writing (since 1.157.0).
- **Family.** A Character's family tree, beside the Web (since 1.126.0): parents above, brothers and sisters beside, and each marriage with its own children. Press anyone and the tree moves to them while your page stays. It reads the [family ties](/docs/schema/conventions#family-ties) in your world and never guesses one: a couple with no marriage written down says so. Adding a parent, a marriage or a child finds somebody you have or makes a new Character by the name you typed, and writes the tie with it (since 1.132.0).
- **Lenses.** The **Lens** button above the Web's graph reads the Web through any lens in your world: it shows what the lens keeps, and says how many it keeps and why the rest were left out. **Keep a lens on** (an element's name), in the same menu, saves one of that element and what links to it or from it.
- **Map.** Your own map images, nested maps, pins for any element, and zones drawn as areas or lines. A press on a pin or on its name opens the element it stands for, and a press on a zone's name opens the zone (since 1.136.0), or the Location it is the shore of (since 1.159.0). **Put a Location here**, above the map, lays Locations out one after another: press the map where one stands, find it or type a new name, and go on until **Done** (since 1.132.0). When a single Location is not on the map yet, the line names it and one press puts it there; **Another one** asks which, as before (since 1.160.0). A press beside the map puts nothing there, and a map without a picture can be made larger from the same line, upwards and to the right, with everything on it staying where it is (since 1.135.0). Zones can be coloured by kind (rivers blue, roads dashed), and the style is saved with the world. On a touch screen one finger draws and two move and zoom; with a mouse, **Trace** on the drawing strip turns a drag into a few points. The map asks the shape's name and suggests what it could be, an island, a wood or a road (since 1.160.0), and after **Keep** you stay on the map (since 1.158.0). A map laid out by a method, its pins placed by a rule, shows its recipe as a short card on its page: the method, the map it stands on, and that Atlas draws it flat. The recipe as written is one press away, and Atlas never rewrites it. A pin you place, create or drag on such a map is marked as placed by hand, so the next layout leaves it where you put it; the pin's page shows the mark as a card, and removing the mark lets the layout place that pin again. When a laid-out map has no picture of its own, Atlas draws the map it stands on under its pins: that map's picture, and its rivers, roads and regions as faint lines and areas. A map with its own picture keeps it.
- **Who is where.** A Location's page begins with **Who is here?** (since 1.170.0): type a name and press Enter, and that Character is made and is there. While you type, Atlas shows up to three Characters whose name begins that way, and a press brings one of them here. Whoever is at a Location stands on the map beside its Pin, by name, with no Pin made for them (since 1.156.0): in a small world every Character and Creature, in a larger one whoever you put somewhere while the map is open. Right-click a Location's Pin to see everybody there; somebody only proposed is shown nowhere else, and with that word beside the name (since 1.157.0). A Location drawn as an area needs no Pin: when its `zone` is a Zone on the map, it counts as on that map, and whoever is there stands in the middle of the Zone (since 1.157.0). Once a Location's Pin lies inside an area you drew, Atlas asks once what the area is: somewhere one can go becomes a Location too, with the first one in it, and only an area changes nothing (since 1.159.0).
- **Maps in time.** A map shows its zones and pins as of any date in the world's calendar: a zone by its own dates, a pin by its element's (a Character from its birth on, an Event from its start to its end). Anything undated always shows. When the date hides somebody who would stand there, the date bar shows, and **All dates** brings them back (since 1.157.0).
- **Chart.** Place elements on a time axis by their dates, on your world's own calendar. Charts can be saved and added to published pages.
- **Knowledge.** Track who knows what, per character or circle, and see the world as one of them knows it. An entry you have open that somebody else changed meanwhile is not written over, as with a scene (since 1.154.0).
- **Calendars.** Custom calendars as a display layer over world time. Atlas reads the calendar profile's version 2, so Gregorian leap years (every 4, not every 100, yet every 400) and calendars with no year 0 read exact, and the calendar builder keeps the keys it does not draw.
- **On a phone.** Built for a bigger screen, Atlas holds together on a phone: a top bar with Home and Writing and the other rooms under ⋯, finger-sized buttons, each field's name above its value. On a touch screen help and the tour speak in taps, Writing has a button to find in the text, the sidebar has **Hide types**, and the chart zooms with two fingers, pans with one, and re-dates a tapped dot by sliding it. On a map a swipe moves the map, wherever it begins; to move a pin, hold it until a ring shows around it, then slide it (since 1.139.0); a pin you have just placed says so itself (since 1.140.0). Keep holding without sliding, and you see who is at that Location. A map's drawing tools are finger-sized too, and inside a submap the way back up keeps its own row and the whole name of where it goes.
- **Light and dark.** Both themes across the whole app.

### Map styles

A map can be drawn from its own zones. **Map style** on the map's page (Plain, Ink on parchment, Modern atlas, Hatched) draws each zone whose subtype names a kind as that kind: coasts with their shore, ranges hatched, rivers cut at the coast, names along the lines.

The kinds are Landmass, Sea, Lake, Range, Forest, Marsh, Desert, Territory, River, Road (or Route, Path), Wall, Border and Coast, in any case. A subtype written `Class: kind` (`Border: treaty line`) is tried by its halves, the part before the colon first.

Your zones are never changed, and Plain brings the usual look back. Over a map's picture the zones take the style's lines and names but cover nothing. The style is saved on the Map as `atlas_map_style` and syncs.

## Sync with onlyworlds.com

Link a world to onlyworlds.com to push and pull. The folder stays the source of truth. For accounts and keys, see [onlyworlds.com](/docs/tools/onlyworlds-com).

### Signing in

Settings → OnlyWorlds → **Sign in with OnlyWorlds**: onlyworlds.com asks once whether Atlas may sign in as you, and you come back where you were, signed in. Your email or username and password still work, and an account token can be pasted in under **I have an account token**.

Signed in, your worlds on onlyworlds.com, your own and those shared with you, are listed under the first screen's buttons, and one click opens one.

Atlas keeps a token for this browser, never your password. The token is listed on your account page, where you can take it back. The keys Atlas made for your worlds go on working after that: for a lost computer, [end those too](/docs/getting-started/keys#keeping-credentials-safe).

**Forget** in Settings and **Forget everything in this browser** take that token back on onlyworlds.com too, and say whether it was confirmed. A token you pasted in yourself is never revoked. Signing in again revokes the token Atlas made before, once the new one is kept.

### Linking a world

Signed out, **Make online** and **New world on OnlyWorlds** start with Sign in with OnlyWorlds, and the world is then made on your account.

**A Map's picture that is kept in the world itself goes online only if you say so** (since 1.141.0), a drawing or a photo included. **Make online** asks about it by the Map's name, and the box is empty until you tick it: anyone with its link can see an uploaded picture, even in a private world. If you leave it out, the Map arrives with its Pins and zones and nothing under them. For a world that is online already, press **Put it online** on the Map's own page, beside its local image. A Map whose picture is a web address keeps it.

**Download a world from OnlyWorlds** takes a world's API key and PIN, downloads a full copy and keeps the two in sync. A key that can only read needs no PIN, and Atlas sends none beside it: the world opens to read (since 1.124.31). A mistyped PIN is called a wrong PIN, not a wrong key.

If you bring back an older copy of a linked world, such as an old world file or a folder you had put aside, what had been deleted in that copy is no longer deleted on OnlyWorlds at its first sync (since 1.137.0). What still stands there comes back, with its pins and the links to it, and a message says so. Delete it again if you mean it.

**Open in Atlas** on a world's page on onlyworlds.com opens it here. Signed in, Atlas asks once and opens the world, or the copy you already have; signed out, it asks you to sign in first. Your own world opens without your PIN (since 1.125.0): Atlas asks for it, the [account PIN](/docs/getting-started/keys#the-pin), at your first change, where the pill at the bottom says **Add PIN**, checks it with OnlyWorlds, and until then keeps what you changed and says the world does not save to OnlyWorlds yet.

A linked world in a folder keeps its key in that folder's `world.json`, in plain text; your PIN is not there. Whoever gets the folder can read online what that key reads, for a world of your own [the whole of it](/docs/getting-started/keys#keeping-credentials-safe), so never commit or share the folder: share the [download](#one-file), which leaves the key out.

### When a key stops working

If onlyworlds.com stops taking a linked world's key, Sync says why (revoked, unknown, a read key, a wrong PIN), and Settings → This world takes a new key in place. Signed in, Atlas makes one itself for a world on your account's list, unless you are a guest there.

The web host in front of onlyworlds.com refuses some writes before they reach it, usually text holding a command between code marks, such as `python -m` ([why](/api/errors/)). Atlas says the host refused that change and why, the change waits, and every other change keeps syncing. Write the command without the code marks, or in a code block that names its language, and it goes up too. A name refused the same way (a world's, a player's, yours on an invite link) is said the same, with the one advice that fits a name: write it without the marks.

The folder and the edits waiting to sync stay.

### Who changed what

An element, a knowledge entry or a page an agent changed last carries a quiet mark after its name; point at it or tap it to read who. A person's change carries none, and your own edit takes it away.

In a world on OnlyWorlds, the foot of an element's page says where it was last changed (in Atlas, in Lantern, on onlyworlds.com, in code or with an AI) and the tools before that, each with its time. It names tools, never people.

### Working with others

When others can change a world with you (people you invited, or an agent with a seat), Atlas holds an element changed both in your copy and online, marks it ⚠ and lets you choose which version stays, instead of letting your copy replace their newer words. Several new elements sent at once never replace one already online (since 1.124.34): one that is there and differs waits in Review conflicts for you to choose. A shared world also pulls the latest changes when it opens. Settings → This world shows the rule and can turn it off. Working alone, nothing changes.

In a world someone shared with you, Atlas sends a change to the world's own details, such as its description, whole. onlyworlds.com takes those details from the owner and from a co-builder, all but the owner's Character, which Atlas never sends. When it refuses them, as it does for a contributor or a guest, Atlas sends only the world's current date (its now), keeps the rest of the change in your copy, says so once, and tries again when you change those details again. Since 1.125.67 Atlas keeps `left_out_seal`, onlyworlds.com's sealed list of up to eight links an element's copy left out, with the values it came with (in the element's file too), and sends it back with your next change of that element, so a link you could not see stays when you save that list. onlyworlds.com does not send it yet.

If the owner lets you change the Character you play, which someone else made ([Members](/docs/development/api/members#roles)), Home and a strand offer its changes (since 1.125.72), and Atlas follows when the owner takes the right back or gives it again. Deleting that Character stays with the owner.

Your copy can still hold an element that was deleted online. When you send it again and may not [put it back](/api/errors/#id_deleted), Atlas says it was deleted and who can: the owner, a co-builder or whoever deleted it (since 1.126.2). Your copy stays, and Atlas tries again only when you change it, press **Retry now** or open Atlas again.

If the owner makes you a guest, your copy keeps everything you had and Atlas says so once. What you no longer see online stays as it is and stops syncing, your changes to it stay in your copy, and a bigger role later brings those elements back into sync. Settings → This world names your role and how many elements are kept.

A page keeps its layout on the computer that built it, and OnlyWorlds holds its text. Opened anywhere else (a shared world, your own on a second device), the page shows that text, and adding to it there keeps it.

### Hidden elements

An element a world hides shows to you with the word Hidden, in a world on your disk or in this browser too. A published page leaves it out.

Making a world online sends its hidden elements hidden. When you own the world or build it with its owner, marking an element hidden after it went online hides it on OnlyWorlds as well, before your edit is sent. Taking the mark out of a file never shows it again there: unhide it on onlyworlds.com.

When the owner hides an element from you, it leaves your copy without asking, unless you changed it here. Then your change stays in your copy and stops syncing, your own elements keep their links to it, and it comes back when the owner shows it again.

### Files

In an online world, an element's page has a Files section: add a pdf, a text file, an image (png, jpg, webp or avif) or a world's own bundle, up to 25 MB each, with a label that says what it is for. The header shows how much of the world's 250 MB is used. <!-- limit: file_bytes files_world_bytes -->

Each file shows who added it and when, and an agent's is marked. Download fetches it fresh; Remove takes it off OnlyWorlds for everyone.

Files live on OnlyWorlds only, never in your copy of the world or its world file. The rules behind it: [Files](/docs/development/api/files).

## Sharing

Sharing is [forward-only](/docs/development/api/members#sharing-a-world).

### Published pages

Publish read-only pages of your world to send to anyone. Publishing needs an account and a world on onlyworlds.com: a world kept only in the browser or in a folder is made online first (Publish offers Make online). Each world can have 20 published pages at a time. A long page shows a table of contents made from its headings, and every heading in it has a link of its own, so you can send someone straight to chapter nine (since 27 December 2026, for pages published before that too).

Since 1.125.93 a published page's cards and pop-ups draw the Markdown their text holds, as Atlas's own element view does. A link there to another element on the page is a link too (since 1.125.95): it jumps to that element's card, or opens its pop-up when it has none. A link to an element that is hidden or not on the page shows as its words alone, and so does any link to an element in a page's heading, which leaves the element's address out (since 1.125.94). A scene written in the writing room is published as the lines you typed, so dialogue that opens with a dash stays dialogue (since 1.125.96). A page published before one of these takes it when you publish it again.

Before you publish, the Publish section lists each element the page sends more than a name for, with the fields and picture it sends (since 1.125.13). Since 1.125.61 an element shown whole on a page shares only its fields in the OnlyWorlds standard and your own `x_` fields; anything else its file holds, such as a note a server or another tool added, stays off the page. A page's data can be read by anyone with its address, and a page keeps what it was published with until you press **Republish**. Pages published before 1.125.14 (23 November 2026) could carry more than they drew: a map pin set to Full sent when its element was made and, in a world that syncs, the ids of the members who made and last changed it, and a card of a hidden element left that element's id in the page's data. Republish such a page to take them out.

### Inviting people

The owner of a linked world invites people from Settings → This world → **Invite someone**. Signed in to your account, Atlas makes the link, with **Copy** and a QR code. Each link works once, for 7 days, and invites one of these:

- a contributor;
- a player, who needs no account and reads in Lantern as one Character, picked or new;
- a player with an account.

Seeing and taking back links stays on the world's page on onlyworlds.com. Signed out, the button opens that page at Share, also when the site asks you to sign in first. Removing somebody's seat is on the same page, under Members and keys.

### Joining from a link

An invite link opened in Atlas joins you with your own OnlyWorlds account. A player's link opens the world to read as its Character, with no account and no PIN.

A link to open a world works once. If the download is cancelled, closed or cut off by a reload, the world stays in your list as not downloaded yet: selecting it downloads it with nothing more spent, or you can remove it.

A link to a world whose owner has made it public on OnlyWorlds works with no account. Atlas asks first, in a card in the middle of the page (Open or Not now), then brings the world into this browser as a view-only copy: what its owner made public, with hidden elements and files left out, and nothing goes back to OnlyWorlds. When the link names one element, its name and texts show while the rest of the world downloads. If the world is yours, Sign in opens it as your own instead. The same link again opens the copy you already have, and says so if the world is no longer public.

A link can also open a world straight into its writing room, on one chapter or scene or at the start, and it still lands there after you sign in on the way.

A player link for a whole table ([A table of players](/docs/development/api/members#a-table-of-players)) says how many places are left and lists the Characters you may pick, taken ones greyed. Pick one and the world opens as that Character; a link with no list asks your name and makes one.

Playing a Character, you also see what your Character points to, one step out. What you only know of shows its name, picture and description, says so, and is never changed or sent back. A message whose sender or recipient your key may not see says "someone you cannot see", never who or how many.

A link made for an AI agent asks first, and says it joins as a seat its maker answers for, not as you. If your account has no PIN yet, the world opens to read, with a line on where to set one.

### View-only worlds

A world you can only view (a read key, a player's link, or a public world's copy) offers nothing it would refuse. Element pages show their values plainly, Writing and Knowledge open as text to read, pages open as their visitors see them, maps and charts move and zoom with nothing to drag into place, and no + appears.

Search, Find, opening and your own view settings work as before.
