---
title: Connect your AI
description: Let Claude, ChatGPT or another AI assistant read your world on onlyworlds.com, and write in it if you say so.
---

Once your AI is connected, it can look things up in your worlds and answer from what is written there. If you let it write, it can also add elements and change the ones you have.

Your world needs to be on onlyworlds.com, in your account. If you have no world there yet, [sign up](https://www.onlyworlds.com/accounts/signup/) and start one.

Use AI a lot, a little, or not at all. It's your world. Just don't leave yourself out of it: your own rambles, your scribbles and rough sketches, the odd thing you've carried around for years. And respect other people's work.

## Connect Claude

1. Open [OnlyWorlds in Claude's connector directory](https://claude.ai/plugins/id/plugin_01UFHAnabJZgP3yqMB94ULC8) and press **Connect**.
2. onlyworlds.com opens. Sign in, and choose what Claude may do ([below](#what-you-choose)).
3. Back in Claude, ask: "What is in my world?"

## Connect ChatGPT

1. Open [OnlyWorlds in ChatGPT's plugin directory](https://chatgpt.com/plugins/plugin_asdk_app_6b1d053556508191a9acff06a2e64ee7), signed in to ChatGPT, and install it. You also find it under **Plugins** in ChatGPT's sidebar, by its name.
2. onlyworlds.com opens. Sign in, and choose what ChatGPT may do ([below](#what-you-choose)).
3. Back in ChatGPT, ask: "What worlds do I have on OnlyWorlds?"

It is there since 2026-12-24, and tried that day on a Plus account. OpenAI [says](https://help.openai.com/en/articles/20001256) that using a plugin depends on your plan and your region. If you can't install it, [a chat with no connection](#a-chat-with-no-connection) works on any plan.

<a id="connect-chatgpt-or-another-ai-app"></a>

## Connect another AI app

1. In the app's settings, add a custom connector. Some apps call it an MCP server.
2. Give it exactly this address:

   ```
   https://www.onlyworlds.com/mcp
   ```

3. onlyworlds.com opens. Sign in, and choose what the app may do.

## It says connected, but your AI finds no worlds

Disconnect OnlyWorlds in the app's own settings, connect it again, and ask in a new chat. A new chat alone may not be enough. It happened in Claude on 2026-12-31: the connector said it was connected, and the chat had none of its tools until it was connected again. Nothing in your world is touched by this.

## A chat with no connection

Any chat can work from a copy of your world, with nothing to connect.

**Is there something newer in an older chat?** Bring that in first, since the copy holds only what Atlas holds. Open the world in [Atlas](https://atlas.onlyworlds.com) and go to **Data**. Under **Has a chat gone on with** your world, press **Copy the question for it** (since 1.131.0), and paste it into the older chat. The question carries your world as it stands, so that the chat can tell what is new. If you hid elements, Atlas says how many go along and asks first.

That takes room, so do it before the chat is full. For one that nearly is, press **Copy it with the names alone**: that one leaves out what you hid, and its answer may leave something out.

Paste the chat's answer in the box below, on the same page, and press **Load pasted JSON**. New people and events come in whichever choice you take. Where a text has changed, **Add to what's there** shows you both, yours and the chat's: read the chat's over, since it can have something wrong, and tick **Take the new one** where it is right ([what each choice does](/docs/tools/#bring-in-your-notes)). What you don't tick stays as you have it.

Then take a fresh copy for the new chat:

1. Open the world in [Atlas](https://atlas.onlyworlds.com), go to **Data**, then **Take out**, and press **Copy JSON**.
2. Paste it into a new chat and say what you want: "This is my world. Carry on where we stopped."

The chat reads what you pasted and nothing newer, and it writes nothing back. A large world is more than a chat can hold: under Take out you can choose which types to copy. The copy holds the elements you hid, so give it only to a chat you trust with them.

The other way round, from a chat or your notes into a world, is [Bring in your notes](/docs/tools/#bring-in-your-notes).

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

## Play in your chat

First connect your chat, [above](#connect-claude), and choose Read and write. Then say who you'd like to be, and where:

"Let's play. I'm a rider in Gelon's camp, the evening before the battle. Keep what happens in my world."

The last sentence is the one that has it saved: a knife you gave away, a promise you made. In a new chat, "Where were we?" goes on from there.

## Stopping or changing access

On your [account page](https://www.onlyworlds.com/account/settings#tools), under **Tools you signed in to**, each app has a row:

- **Stop writing**, there if you let it write, ends that. The app can still read.
- **Change worlds** takes a world away from it, or adds one.
- **Disconnect** ends its access. What it already wrote stays in your world.

For Claude Code, for an app that takes a key, or for an agent of your own, see [MCP server](/docs/development/mcp).
