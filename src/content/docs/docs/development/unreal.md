---
title: "Unreal SDK"
description: "The OnlyWorlds SDK for Unreal: a C++ source plugin with a Blueprint struct for each of the 22 element types, world folders and .owworld files on disk, and a client for the v2 API."
---

The OnlyWorlds SDK for Unreal is a plugin that brings a world into your Unreal game, in Blueprints or C++. You can ship a world with your game, as a world folder or an `.owworld` file, or read it at run time over the [onlyworlds.com API](/docs/development/api-reference). For what a world gives a game, see [Games](/docs/development/games).

The plugin is an early release (0.36.1); its [changelog](https://github.com/OnlyWorlds/unreal-sdk/blob/main/CHANGELOG.md) lists what each version changed. The source is at [OnlyWorlds/unreal-sdk](https://github.com/OnlyWorlds/unreal-sdk), and the [reference](https://github.com/OnlyWorlds/unreal-sdk/blob/main/docs/reference.md) covers every class and Blueprint node, with what each one refuses.

## Install

You need Unreal Engine 5.8 on Windows, and Visual Studio 2022 (17.14 or later) with its **Game development with C++** workload. Other engine versions and platforms are untested.

Unreal compiles the plugin with your project, so the project must be a C++ project. If yours is Blueprint-only, add one empty C++ class (**Tools → New C++ Class**) to convert it; after that you can keep working in Blueprints.

1. Download `onlyworlds-unreal-0.36.1.zip` from the repository's [Releases](https://github.com/OnlyWorlds/unreal-sdk/releases) page.
2. Unpack it into the `Plugins` folder beside your `.uproject`; make the folder if there is none. The plugin is then at `Plugins/OnlyWorlds/OnlyWorlds.uplugin`.
3. Open the project. The first open takes a while, since Unreal compiles the plugin.
4. Check that **OnlyWorlds** is enabled under **Edit → Plugins**.
5. To call the plugin from C++, add `"OnlyWorlds"` to `PrivateDependencyModuleNames` in your module's `.Build.cs`.

## First run, in Blueprints

This reads a small example world from disk. No account, no key and no connection.

1. Copy the folder [`codegen/schema-dist/example/hyperion`](https://github.com/OnlyWorlds/unreal-sdk/tree/main/codegen/schema-dist/example/hyperion) from the repository on GitHub into your project as `Worlds/hyperion`, beside your `.uproject`.
2. In the Level Blueprint, from **Event BeginPlay**, place **Open World Folder** and type `Worlds/hyperion` in its **Path**.
3. From its **Return Value**, place **Get All Characters**.
4. From Open World Folder's exec output, place a **For Each Loop** on that array. Break its **Array Element**, and print the struct's **Name** from **Loop Body**.
5. Play in the editor. The screen shows `Mr. Steinway`, `Rachmaninov` and `The Consul`.

When **Return Value** is empty, **Error** says why. There is a node like Get All Characters for each of the 22 element types.

If you already have a world as an `.owworld` file, skip step 1: put the file beside your `.uproject` and, in step 2, place **Open World File** with the file's name as its **Path**. When it opens nothing, its **Verdict** says why.

## First run, in C++

This reads Moppetopia, a public sample world, with its demo key. No account is needed.

```cpp
// A first run: Moppetopia, a public sample world, read with its demo key. Put this file in any C++ module that
// depends on "OnlyWorlds", then type OnlyWorlds.FirstRun in the editor's console (or call OWFirstRun() yourself).
#include "CoreMinimal.h"
#include "HAL/IConsoleManager.h"

#include "OWClient.h"
#include "OWConvert.h"
#include "OWHttpTransport.h"

#include <memory>

static FString NameOf(const OnlyWorlds::OWJsonValue& Body)
{
	const OnlyWorlds::OWJsonValue* Name = Body.Find("name");
	return Name ? OWConvert::Str(Name->Text()) : FString();
}

void OWFirstRun()
{
	OnlyWorlds::OWClientConfig Config;
	Config.api_key = "0000000001";  // demo key: Moppetopia, read-only
	Config.transport = FOWHttpTransport::Make();
	auto Client = std::make_shared<OnlyWorlds::OWClient>(std::move(Config));

	// Each answer comes later, on the game thread.
	Client->GetWorld([Client](OnlyWorlds::OWReply<OnlyWorlds::OWJsonValue> World)
	{
		if (!World.Ok())
		{
			// No connection, or the server said why.
			UE_LOG(LogTemp, Warning, TEXT("%s"), *OWConvert::Str(World.error->ToString()));
			return;
		}
		UE_LOG(LogTemp, Display, TEXT("%s"), *NameOf(World.value));

		OnlyWorlds::OWListOptions Options;
		Options.name_contains = "fluffington";
		Client->List("character", Options, [](OnlyWorlds::OWReply<OnlyWorlds::OWPage> Found)
		{
			if (Found.Ok() && !Found.value.data.empty())
			{
				UE_LOG(LogTemp, Display, TEXT("%s"), *NameOf(Found.value.data[0]));
			}
		});
	});
}

static FAutoConsoleCommand OWFirstRunCommand(TEXT("OnlyWorlds.FirstRun"),
	TEXT("Reads Moppetopia, a public OnlyWorlds world, and logs its name and one of its characters."),
	FConsoleCommandDelegate::CreateStatic(&OWFirstRun));
```

Type `OnlyWorlds.FirstRun` in the editor's console. The Output Log shows `Moppetopia`, then `Admiral Fluffington`.

## Your own world

**From disk.** Put the world beside your project and open it with one of three nodes:

- **Open World File** opens an `.owworld` file: the one **Download world file** on your world's page on onlyworlds.com gives you, or one you saved on the create page there.
- **Open World Folder** opens a [world folder](/docs/schema/folders). Since 0.33.0 it follows no link inside the folder (a symbolic link, or a junction on Windows) and names one in `errors`.
- **Open World Export** opens the JSON file from your world's page.

**From onlyworlds.com.** A world's keys are on its page on [onlyworlds.com](https://www.onlyworlds.com/account/) ([Keys and PINs](/docs/getting-started/keys)).

- **A [public world](/docs/development/api/public) reads with no key**: give the world's id in place of a key (`World` on Blueprints, `world` in C++). It comes as the public sees it, without what you hid. In a game, use this where you can.
- A read key (`ow_r_`) reads, with no PIN. If a game ships with a key, it is this kind, and one you made yourself shows [the whole world](/docs/getting-started/keys#keeping-credentials-safe), what you [hid](/docs/development/api/hidden) and members' usernames included. Better to make the world public and ship no key, or to ship it as a file without what you hid ([Shipping your world](#shipping-your-world)).
- A write key (`ow_w_`) reads and writes, and a write also sends your PIN.

The **ReadElement** and **ListElements** nodes give an element as JSON text. **Character From Json**, and its like for each type, turns that text into the same struct you get from disk. In C++, `OWFromJson` does.

Never ship a write key in a game. A key in an asset, a config file or a Blueprint default is cooked into the package, where anyone with the build can read it, so load write credentials at run time and keep them out of the project.

## Shipping your world

In the editor your game reads a world from anywhere in the project. A packaged game holds only what you tell Unreal to include, so do this before you package:

1. Move the world under `Content`, for example to `Content/Worlds/hyperion` or `Content/Worlds/hyperion.owworld`.
2. In **Project Settings → Packaging**, under the advanced settings, add `Worlds` to **Additional Non-Asset Directories To Copy**. The setting with nearly the same name, **... to Package**, does not work here: it puts the files where the plugin cannot read them.
3. Change the **Path** to `Content/Worlds/hyperion`. It works in the editor and in the packaged game.

A file you download from your own world holds the elements you hid, too, so anyone who has the game could read them. To leave them out, open the file with **Open World File**, call **Share To File** on the world it gives you (since 0.36.0; before, **Pack To File** with **As Share** ticked), and ship the new file. It tells you what stayed out. Start from the `.owworld` file, not the JSON download: the JSON doesn't mark [hidden elements](/docs/development/api/hidden), so a file made from it still holds them, and nothing tells you. Hidden elements go, and since 0.36.0 the pictures nothing in the file names, a tool's own folder and any file beside the world's own. A link to a hidden element keeps its id, and a text that names one still does.

**Private records stay home** in a copy and in a share, as a folder's `records/RECORDS.json` marks them ([private records](/docs/schema/folders#folders-and-onlyworldscom)), unless C++ code passes `include_private`. Since 0.36.1 a world whose list is called anything else, such as `records.json`, is not packed, and the message says which file to rename. Before, such a list counted as none, and every private record went along. **If yours was called that and you have handed on a file this plugin made, look at what is in it:** an `.owworld` is a zip.

Until 0.35.0 a share carried every picture, and **Pack To File** also carried an `.env` that lay inside an `.owworld` somebody had zipped by hand, in a copy and in a share. If you passed on such a file, look inside it with any zip tool, and change the keys if an `.env` is there.

## What else it does

- **Keeps a world current**: `UOWWorldCache` holds a world in the game, and `SyncWorld` fetches only what changed.
- **Lets a player bring their own world**: `SignInWithOnlyWorlds` opens their browser, and the game gets a [token that reads worlds only](/docs/development/api/signin#a-token-that-reads-worlds-only). A player link, which a world's owner makes for one Character, works with no account.
- **Writes back**, over the API or to disk. A world read from disk and written back unedited is the same, byte for byte.
- **Reads a world's Maps and links**: each Map with its Zones and Pins, and the world laid out as a graph. Since 0.34.0 **Down Of** says a point on a Map in the pixels of a Map below it, so a tap on a region can open the town at that spot.
- **Reads a world's strand**, what the world is about in a few elements, since 0.34.0 also as a [strand of three](/docs/schema/profiles#strand). A world can begin with a Character or a Location alone, so check every slot, not only the story, before you call a strand empty.

The [reference](https://github.com/OnlyWorlds/unreal-sdk/blob/main/docs/reference.md) has each of these in full.
