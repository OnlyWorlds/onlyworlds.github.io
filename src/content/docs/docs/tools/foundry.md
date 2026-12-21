---
title: Foundry VTT
description: Bring an OnlyWorlds world into Foundry VTT as linked journals, or take a Foundry campaign out as a world.
---

The OnlyWorlds module for Foundry works both ways. It brings your world in as a set of journals: one page for each element, sorted by type, with links you can press from one page to the next. And it takes a campaign out: your journals and actors become a world.

## Install it

1. In Foundry's setup screen, open **Add-on Modules → Install Module**, paste this address and install:

```
https://github.com/OnlyWorlds/foundry-converter/releases/latest/download/onlyworlds.json
```

2. Open your game world as the GM. In the sidebar on the right, open the **Settings** tab, press **Module Management**, tick **OnlyWorlds** and save. Say yes when Foundry asks to reload.

It is made for Foundry 14. If you have the older **OnlyWorlds Export** module, remove it: this one replaces it.

## Bring a world in

1. Save your world as a file. On [onlyworlds.com](https://www.onlyworlds.com), open your world's page and press **Download world file** under **Access**. In [Atlas](/docs/tools/atlas), press **Download the whole world**.
2. In your game, open the Journal sidebar and press **Import OnlyWorlds**.
3. Choose the file, read what will happen, and press **Import**.

Your world now stands under **Compendium Packs**.

**Your players cannot open it** until you let them, since a world can hold what they must not know. To show it, right-click it, choose **Configure Ownership** and set **Player** to **Observer**. That opens every page, hidden elements included. A file from onlyworlds.com does not say which elements you hid, so the module cannot warn you about them.

**Your world changed?** Press the same button and choose the new file. Pages that changed are rewritten, and lose anything you wrote on them. Everything else stays as it is, your own pages always, and nothing is removed unless you tick it.

### What comes along

- Each element's description, its text and numbers, and its links.
- Your Maps and Pins as pages of text, not as Foundry scenes.
- No pictures: a picture's address shows as text. Markdown in a description shows as you typed it.
- No character sheets or items, since those depend on the game you play.

## Take a campaign out

As the GM, press **Export OnlyWorlds** at the top of the Journal sidebar and choose what to include. You get two files: one for you, and one you can share, without what your players cannot read. Open either in Atlas.

Your journals and actors stay as they are, and nothing is sent anywhere.

## A module of your own to hand out

A command-line version turns a world folder into a Foundry module of its own, for a world you want to share with other tables. It needs Node.js: see [its steps on GitHub](https://github.com/OnlyWorlds/foundry-converter#make-a-module-of-your-own).
