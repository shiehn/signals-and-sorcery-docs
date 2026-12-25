---
title: Signals & Sorcery Studio
description: "Signals & Sorcery Studio, the desktop DAW for Apple silicon Mac, Windows x64 and Linux x86_64: download it, then read the user guide, the automation and CLI reference, and the plugin SDK."
---

![Glyphwork audio UI illustration for Signals & Sorcery Studio](/images/components/audio-ui-md.webp)

# Signals & Sorcery Studio

Signals & Sorcery Studio is a desktop music workstation (a DAW) for Apple silicon Mac, Windows x64 (beta) and 64-bit Linux (beta). You define a musical contract (key, chords, tempo, bars), generate MIDI and audio layers within it, preview and refine them, arrange your scenes into a song, then export a mix, a master or stems.

The [Studio contributor source](https://github.com/signalsandsorcery/studio) is available under [GPL-3.0-only](https://github.com/signalsandsorcery/studio/blob/main/LICENSE). The [Rust audio building blocks](/components/) have their own MIT-licensed repositories and release schedules. Studio 6.0 introduced its Rust audio engine. The [Grimoire engine prototype](/components/grimoire-daw-engine/) is a separate project.

## From Studio to Lab

Lab is the planned name for the authoring app. The current installers export a fixed performance or individual stems. A coming version also lets you make transitions between your scenes and export the song as one `.sasplay` file, which players such as Minstrel can play in more than one order. You can already read that part in the [source](https://github.com/signalsandsorcery/studio), and the file in the [song format](/contract/interactive/). The [arrangement export contract](/contract/arrangement-export/) describes the fixed export Studio writes today.

[Trace a route through a song](/#interactive-music) or [compare the components behind both products](/components/).

## Download

The [downloads page](/downloads/) lists the current public installer for each platform. [Getting Started](/getting-started/#installation) covers installation and first launch.

## User guide

| Page | What it covers |
|---|---|
| [Overview](/prologue/) | What Studio is, who it is for, and how it works |
| [Getting Started](/getting-started/) | Download, install, sign in and the core workflow |
| [Video Tutorials](/tutorials/) | Demos of the main features |
| [Core Features](/api-server/) | Every feature in one place |
| [Audio Output](/api-server/audio-routing.html) | Choosing the output device and channels |
| [Arrange Mode](/arrange/) | Turning scenes into a full song, and exporting it |
| [Custom Sounds](/custom-sounds/) | Your own sample libraries and VST3 or AU instruments |
| [Ableton Live Integration](/ableton/) | Sending scenes and songs to Ableton Live (not available in the current version: export audio instead) |
| Release notes: [macOS 6.0.1](/release-notes/6.0.1.html), [Linux 6.0.4](/release-notes/6.0.4.html), [Windows 6.0.5](/release-notes/6.0.5.html) | What the current installer for your system does, and what it does not do yet |

## Automation and the CLI

Anything Studio can do, a script or an agent can drive through the `sas` CLI and the local HTTP API.

| Page | What it covers |
|---|---|
| [Automating Studio](/automation/) | How automation works and the quick start |
| [`sas` CLI reference](/automation/cli-reference.html) | Every command and option |
| [For agents](/automation/for-agents.html) | The guide written for agents driving the app |
| [Worked examples](/automation/examples.html) | End-to-end scripts |
| [The plan-as-artifact loop](/automation/plan-loop.html) | Planning, applying and undoing a whole change |
| [Status and async jobs](/automation/status-and-jobs.html) | Job ids, polling and errors |
| [Capability tools](/automation/capability-tools.html) | Filesystem and shell tools |

## Plugin SDK and formats

| Page | What it covers |
|---|---|
| [Plugin SDK](/plugin-sdk/) | Building panels for Studio |
| [Install a Plugin](/plugin-sdk/install-a-plugin.html) | Adding a third-party panel |
| [SDK Getting Started](/plugin-sdk/getting-started.html) | Your first plugin |
| [Tutorial: Euclidean Rhythm Generator](/plugin-sdk/tutorial.html) | A complete plugin, step by step |
| [API Reference](/plugin-sdk/api-reference.html) | The full `PluginHost` API |
| [Arrangement export format](/contract/arrangement-export/) | The open JSON format the arranger exports, with schemas |
| [Component source](/components/) | Browse the open-source building blocks |

## Related components

Some Studio features use the same ideas the open-source components package for everyone:

- **Plugins run out of process.** Studio loads VST3 and AU instruments in a helper process, an approach also implemented by [Summoner](/components/summoner-plugin-host/) ([source](https://github.com/signalsandsorcery/summoner-plugin-host)).
- **Everything is scriptable.** Studio's automation surface follows the headless-first rule that [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) is designed around.
- **Panels extend Studio.** Studio's [Plugin SDK](/plugin-sdk/) is its own; [Familiar](/components/familiar-plugin-sdk/) ([repo](https://github.com/signalsandsorcery/familiar-plugin-sdk)) is the SDK project for engines built from the components.

## About

[About Signals & Sorcery](/guild/) · [Privacy Policy](/privacy-policy/) · [Terms of Service](/terms-of-service/) · [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions)
