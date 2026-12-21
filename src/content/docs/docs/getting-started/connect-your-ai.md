---
title: Connect your AI
description: Let Claude, ChatGPT or another AI assistant read your world on onlyworlds.com, and add to it if you say so.
---

Once your AI is connected to your world, you can ask it about the world and it looks the answer up there. If you let it write, it can also add what you tell it.

Your world needs to be on onlyworlds.com, in your account. If you have no world there yet, [sign up](https://www.onlyworlds.com/accounts/signup/) and start one.

## Connect Claude

1. Open [OnlyWorlds in Claude's directory](https://claude.ai/plugins/id/plugin_01UFHAnabJZgP3yqMB94ULC8) and press **Connect**.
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

- **Which worlds it sees**: every world in your account, or only the ones you tick. You can also let it into one world as an [AI seat](/docs/development/agents#making-a-seat), so what it writes there carries its own name and not yours.
- **Read only, or Read and write.** With Read only it can look things up and change nothing. Read and write asks for your account PIN, the 4 digits set in your [account settings](https://www.onlyworlds.com/account/settings#pin).

If you are not sure, start with Read only. You can connect it again later and choose Read and write.

What the AI reads goes to the app you connected, under that app's own terms.

## Things to ask

- "Who is connected to the harbour, and how?"
- "Read these notes and tell me what in them doesn't fit my world."
- With Read and write: "Here is what happened last session. Add the new people and places, and link them to what is already there."

It has no way to delete an element. It can change one, so tell it when it should only suggest.

## Stop it

On your [account page](https://www.onlyworlds.com/account/settings#tools), under **Tools you signed in to**, each app has a row:

- **Stop writing** ends the writing you allowed and leaves it reading.
- **Disconnect** ends its access. What it already wrote stays in your world.

For Claude Code, for an app that takes a key, or for an agent of your own, see [MCP server](/docs/development/mcp).
