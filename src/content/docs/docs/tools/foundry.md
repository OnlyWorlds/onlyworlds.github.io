---
title: Foundry VTT
description: Bring an OnlyWorlds world into Foundry VTT as linked journals, or take a Foundry campaign out as a world.
---

Your world becomes a set of journals in Foundry: one page for each element, sorted by type, with links you can press from one page to the next. It also works the other way: a campaign's journals and actors can become a world.

## Bring a world into Foundry

This part uses a terminal for now. You need [Node.js](https://nodejs.org) 18 or later and [Git](https://git-scm.com).

**1. Have your world as a folder.** Open it in [Atlas](/docs/tools/atlas) in Chrome, Edge or Brave on a computer, and keep it as a folder on your drive. The folder holds a `world.json`.

**2. Get the converter.** Open a terminal and run:

```bash
git clone https://github.com/OnlyWorlds/foundry-converter
cd foundry-converter
npm install
```

**3. Convert your world.** Put your own folder's path in the first line, in quotes. It ends by naming the folder it made, such as `ow-my-world`: use that name in the second line.

```bash
node src/cli.js "C:/Worlds/My World"
node scripts/pack.js --module ./ow-my-world
```

**4. Add it to Foundry.**

1. Copy the `ow-my-world` folder into `Data/modules`, inside Foundry's user data folder. On Windows that is usually `%LOCALAPPDATA%\FoundryVTT`.
2. Start Foundry, open your game world, and go to **Settings → Manage Modules**.
3. Switch on **My World (OnlyWorlds)** and reload.
4. Open the **My World Lore** compendium. Every element is there.

Changed your world? Run step 3 again and copy the folder over the old one. Links in your own notes keep working.

### What comes along

- Each element's description, its text and numbers, and its links.
- Your Maps and Pins as pages of text, not as Foundry scenes.
- No pictures: a picture's address shows as text. Markdown in a description shows as you typed it.
- No character sheets or items, since those depend on the game you play.

## Take a campaign out of Foundry

No terminal here. In Foundry's setup screen, open **Add-on Modules → Install Module** and paste this address:

```
https://github.com/OnlyWorlds/foundry-converter/releases/latest/download/onlyworlds-export.json
```

Switch the module on in your game world. As the GM, press **OnlyWorlds export** at the top of the Journal sidebar and choose what to include. You get two files: one for you, and one you can share, without what your players cannot read. Open either in Atlas.

Your journals and actors stay as they are, and nothing is sent anywhere.
