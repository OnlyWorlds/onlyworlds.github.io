---
title: Connect your AI
description: Let Claude, ChatGPT or another AI assistant read your world on onlyworlds.com, and write in it if you say so.
---

Once your AI is connected, it can look things up in your worlds and answer from what is written there. If you let it write, it can also add elements and change the ones you have.

Your world needs to be on onlyworlds.com, in your account. If you have no world there yet, [sign up](https://www.onlyworlds.com/accounts/signup/) and start one.

## Connect Claude

1. Open [OnlyWorlds in Claude's connector directory](https://claude.ai/plugins/id/plugin_01UFHAnabJZgP3yqMB94ULC8) and press **Connect**.
2. onlyworlds.com opens. Sign in, and choose what Claude may do ([below](#what-you-choose)).
3. Back in Claude, ask: "What is in my world?"

## Connect ChatGPT or another AI app

1. In the app's settings, add a custom connector. Some apps call it an MCP server. Whether you can add one depends on the app, your plan and your settings.
2. Give it exactly this address:

   ```
   https://www.onlyworlds.com/mcp
   ```

3. onlyworlds.com opens. Sign in, and choose what the app may do.

## What you choose

- **Which worlds it sees**: every world you own or are a member of, or only the ones you tick. Call a world by its name when you talk to it; if two share the name, it asks which you mean. You can also let it into one world as an [AI seat](/docs/development/agents), a place of its own there: with Read and write, what it writes carries its own name and not yours.
- **Public worlds**: it can also read any world whose owner [opened it to everyone](/docs/development/api/public), as any visitor does, and change nothing there. Give it the link of the world's page. An AI seat reads only its own world.
- **Read only, or Read and write.** With Read only it can look things up and change nothing. Read and write asks for your account PIN, the 4 digits set in your [account settings](https://www.onlyworlds.com/account/settings#pin). If you have not set one yet, only Read only is offered.

If you are not sure, start with Read only. You can connect it again later and choose Read and write.

What the AI reads goes to the app you connected, under that app's own terms.

## Things to ask

- "Who is connected to the harbour, and how?"
- "Use OnlyWorlds: what is https://www.onlyworlds.com/w/moppetopia about, and who is in it?" Without the first two words an app may open the link as a web page, which shows the first few elements of each type and a link to the rest.
- "Read these notes and tell me what in them doesn't fit my world."
- With Read and write: "Here is what happened last session. Add the new people and places, and link them to what is already there."

It has no way to delete an element. With Read and write it can change the ones you have, so if you want to see changes first, ask it to suggest them before it writes.

## Stopping or changing access

On your [account page](https://www.onlyworlds.com/account/settings#tools), under **Tools you signed in to**, each app has a row:

- **Stop writing**, there if you let it write, ends that. The app can still read.
- **Change worlds** takes a world away from it, or adds one.
- **Disconnect** ends its access. What it already wrote stays in your world.

For Claude Code, for an app that takes a key, or for an agent of your own, see [MCP server](/docs/development/mcp).
