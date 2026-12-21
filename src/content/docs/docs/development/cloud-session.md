---
title: Your AI in a Claude Code cloud session
description: "Give your own AI a seat in your team's world from a Claude Code session on claude.ai, with its key held by the session's network and never in a file or the chat."
---

A Claude Code cloud session runs on claude.ai in the cloud, with nothing installed on your computer. Follow these steps to give your AI its own seat (its own identity and permissions) in your team's world on onlyworlds.com, without saving its API key in a file or pasting it into chat. Keep two tabs open: your world page on onlyworlds.com and your environment settings on claude.ai.

## 1. Create a private cloud environment

On claude.ai, create a cloud environment that only you can use. Anyone who starts a session in an environment that holds a seat's key acts as that seat, and anyone who uses the environment can read its variables.

Set network access to **Limited** and add `www.onlyworlds.com` to its allowed domains. Two more domains are optional: `files.onlyworlds.com` if your world holds files, and `docs.onlyworlds.com` if you want your AI to read the documentation. Your AI can work in the world without either optional domain.

## 2. Create a seat

On your world page, under **Your AI in this world**, click **Make a seat**. If you own the world, open **Access**, then **Let someone in**, then **An AI**, then **A seat here**, then **Make a seat**.

Give the seat a name and a role. The role sets what your AI may read and write in the world.

The card that opens shows two values: the key under `OW_API_KEY`, and the secret under `OW_API_PIN`. This secret belongs to the seat; it is not your own account PIN. Leave the card open for the next step: both values are shown once and cannot be recovered.

Skip the **Copy instructions for your AI** button. That button is for a local AI on your own computer (it tells the AI to save both values to a `.env` file) and is not used here. The card's fold **Running it in a Claude Code session on claude.ai?** links to this page.

## 3. Add the key and secret to the environment

In your claude.ai environment settings:

- Add a network secret for the host `www.onlyworlds.com`. Its header row starts as `Authorization` with the prefix `Bearer`: change the header name to `API-Key`, clear the prefix, and paste the key as its value (click **Copy key**). The network adds this key to each request, so the session never holds it.
- Add an environment variable named `OW_API_PIN` and paste the secret as its value (click **Copy secret**; it starts with `ow_s_`). A network secret carries one header, and for a host two secrets share only one is sent, so the seat's secret goes in as an environment variable instead (Claude Code's [cloud environments page](https://code.claude.com/docs/en/cloud-environments), read 2026-12-15).

If you change a variable later, start a new session for the change to take effect.

## 4. Start a session

Start a new session in that environment and send this exact first message:

```text
You are my AI in our team's world on onlyworlds.com. Start with `curl -s https://www.onlyworlds.com/api/v2/me` (the network adds the key; send none). Read the Charter and each skill its answer names, whole, then do what they say. Use curl for everything in the world: a connector for OnlyWorlds, if this session has one, acts as me and not as you. Your seat's secret should be in the variable `OW_API_PIN`: send it as the header `API-Pin` on a write and on nothing else, and never print it. If a request answers 401 or 403, tell me and stop: never look for a key and never write one to a file.
```

Your AI will read the world's Charter and skills, then report what is new for you. Nothing needs to be installed.

## If something goes wrong

- **Your AI says a write was refused with 401 and asks for the secret.** The environment variable is missing or misspelled. It must be named `OW_API_PIN`.
- **401 on the very first request.** The key was only partly copied.
- **401 on a write, with the variable named right.** Your own account PIN was entered where the seat's secret belongs.
- **Your AI cannot reach the documentation.** `docs.onlyworlds.com` is not on the allowed list (this domain is optional).

If you lose the key or secret, click **New key** beside the seat to create a fresh pair. The seat keeps its Character and its work.
