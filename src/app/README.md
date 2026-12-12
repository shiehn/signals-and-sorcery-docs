---
title: Signals & Sorcery Studio
description: "Signals & Sorcery Studio, the desktop DAW for Mac and Windows: download it, then read the user guide, the automation and CLI reference, and the plugin SDK."
---

![Glyphwork audio UI illustration for Signals & Sorcery Studio](/images/components/audio-ui-md.webp)

# Signals & Sorcery Studio

Signals & Sorcery Studio is a desktop music workstation (a DAW) for Mac and Windows. You define a musical contract (key, chords, tempo, bars), generate MIDI and audio layers within it, preview and refine them, arrange your scenes into a song, then export a mix, a master or stems.

Studio is separate from the open-source [Rust audio building blocks](/components/). It is its own download, with its own [terms](/terms-of-service/) and license (see the [release notes](/release-notes/6.0.0.html)). Studio 6.0 introduced its Rust audio engine. See the component repositories for their current APIs and supported platforms.

## Download

The **Mac Silicon** and **Win 64** buttons on the [home page](/) download the latest Studio. Every platform, with its version, is listed in [Getting Started](/getting-started/#installation), which also covers first launch and setup.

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
| [Ableton Live Integration](/ableton/) | Sending scenes and songs to Ableton Live |
| [Release notes 6.0.1](/release-notes/6.0.1.html) | Release notes for the current public Apple Silicon installer |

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

[About Signals & Sorcery](/guild/) · [Privacy Policy](/privacy-policy/) · [Terms of Service](/terms-of-service/) · [Discord](https://discord.gg/UcHCjfpRkV)
