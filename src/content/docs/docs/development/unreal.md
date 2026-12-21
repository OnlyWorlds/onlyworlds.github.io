---
title: "Unreal SDK"
description: "The OnlyWorlds SDK for Unreal: a C++ source plugin with a Blueprint struct for each of the 22 element types, world folders and .owworld files on disk, and a client for the v2 API."
---

The OnlyWorlds SDK for Unreal is a plugin that brings a world into an Unreal game, in Blueprints or C++: shipped with the game as a folder, or read at run time over the [onlyworlds.com API](/docs/development/api-reference). For what a world gives a game, see [Games](/docs/development/games).

It is at its first releases (0.31.2). Its [changelog](https://github.com/OnlyWorlds/unreal-sdk/blob/main/CHANGELOG.md) lists what each version changed. The repository is [OnlyWorlds/unreal-sdk](https://github.com/OnlyWorlds/unreal-sdk); every class and node, with what it answers and what it refuses, is in its [reference](https://github.com/OnlyWorlds/unreal-sdk/blob/main/docs/reference.md).

## Install

Unreal Engine 5.8 on Windows, with Visual Studio 2022 (17.14 or later) and its **Game development with C++** workload. Other engine versions and platforms are untested.

Unreal compiles the plugin with your project, so the project must be a C++ project. A Blueprint-only project becomes one with its first C++ class (**Tools → New C++ Class**); you can go on working in Blueprints after that.

1. Download the release zip (`onlyworlds-unreal-0.31.2.zip`) from the repository's [Releases](https://github.com/OnlyWorlds/unreal-sdk/releases) page.
2. Unpack it into the `Plugins` folder beside your `.uproject`; make the folder if there is none. The plugin is then at `Plugins/OnlyWorlds/OnlyWorlds.uplugin`.
3. Open the project. The first open takes a while, since Unreal builds the plugin.
4. Check that **OnlyWorlds** is enabled under **Edit → Plugins**.

To call it from C++, add `"OnlyWorlds"` to `PrivateDependencyModuleNames` in your module's `.Build.cs`.

## First run, in Blueprints

This reads a small example world from disk. No account, no key and no connection.

1. Copy the folder [`codegen/schema-dist/example/hyperion`](https://github.com/OnlyWorlds/unreal-sdk/tree/main/codegen/schema-dist/example/hyperion) from the repository into your project as `Worlds/hyperion`, beside the `.uproject`.
2. In the Level Blueprint, from **Event BeginPlay**, place **Open World Folder** and type `Worlds/hyperion` in its **Path**.
3. From its **Return Value**, place **Get All Characters**.
4. From Open World Folder's exec output, place a **For Each Loop** on that array. Break its **Array Element**, and print the struct's **Name** from **Loop Body**.
5. Play in the editor. The screen shows `Mr. Steinway`, `Rachmaninov` and `The Consul`.

When **Return Value** is empty, **Error** says why. There is a node like Get All Characters for each of the 22 element types.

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

**From disk.** Keep the world as a [world folder](/docs/schema/folders) beside your project and open it with **Open World Folder**. **Open World File** opens an `.owworld` file, which **Download world file** on your world's page on onlyworlds.com gives you, and **Open World Export** the JSON file from the same page.

**From onlyworlds.com.** A world's keys are on its page on [onlyworlds.com](https://www.onlyworlds.com/account/) ([Keys and PINs](/docs/getting-started/keys)).

- A read key (`ow_r_`) reads, with no PIN. This is the key to ship in a game.
- A write key (`ow_w_`) reads and writes, and a write also sends your PIN.

The **Read Element** and **List Elements** nodes answer an element as JSON text; **Character From Json**, and its like for each type, turns that text into the same struct a folder gives. In C++, `OWFromJson` does.

Keep write keys out of a game you ship. A key in an asset, a config file or a Blueprint default is cooked into the package, where anyone with the build can read it, so read write credentials at run time.

## What else it does

- **Keeps a world current**: `UOWWorldCache` holds a world in the game, and `SyncWorld` brings in only what changed.
- **Lets a player bring their own world**: `SignInWithOnlyWorlds` opens their browser, and the game gets a [token that reads worlds only](/docs/development/api/signin#a-token-that-reads-worlds-only). A player link works with no account.
- **Writes back**, over the API and on disk. A world read from disk and written back unedited is the same, byte for byte.
- **Reads a world's maps and links**: each Map with its Zones and Pins, and the world laid out as a graph.

The [reference](https://github.com/OnlyWorlds/unreal-sdk/blob/main/docs/reference.md) has each of these in full.
