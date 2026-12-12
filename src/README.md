---
title: "Rust audio building blocks for DAWs and plugins"
description: "Rust audio building blocks: MIT-licensed components for DAWs, plugins, players and audio apps. A VST3 plugin host, audio graph, DSP and a headless DAW engine."
head:
  - - meta
    - name: keywords
      content: rust audio, rust audio library, audio building blocks, build a daw, daw engine, audio engine, headless audio engine, vst3 host, audio unit host, plugin host, out-of-process plugin host, realtime audio, audio graph, plugin delay compensation, tempo map, musical time, cpal, audio dsp, sample streaming, crash-safe recording, session model, undo, timeline engine, json-rpc audio, mit license, open source audio, commercial use, Signals & Sorcery
home: true
# Download buttons. "download: mac.arm64" takes its URL from downloads.json at build time
# (config.js); never paste a versioned installer URL here (the release check refuses it).
actions:
  - text: Download for Mac
    link: /downloads/#macos
    download: mac.arm64
    type: primary
  - text: Windows / Linux
    link: /downloads/
    type: secondary
heroText: "Signals & Sorcery: Rust audio building blocks"
tagline: A coherent set of high-performance, MIT-licensed building blocks for audio apps, plugins, players and DAWs, on every major platform.
heroImage: ./sas_logo_two.png
heroAlt: Signals & Sorcery Rust audio building blocks illustration
features:
    - title: Building blocks, not a monolith
      details: Twelve components, from a realtime floor and a crash-isolated plugin host up to a complete headless DAW engine. Each one is useful on its own. Take one, or take them all.
    - title: True open source, MIT
      details: Every component is MIT-licensed. Use it in commercial and closed-source products, change it, ship it. No copyleft, no fees, no permission needed.
    - title: Realtime-safe and headless
      details: The audio thread never allocates, locks or waits. Every feature is reachable from code or a protocol, so scripts, tests and agents can drive it without a window.

footer: Made by Steve Hiehn with ❤️
---

<div class="sas-lede">

**The goal:** one coherent collection of fast, well-tested audio building blocks for constructing audio applications, plugins, players and DAWs on macOS, Windows, Linux and beyond. When you, or the coding agent beside you, set out to build a custom DAW, these should be the first blocks you reach for.

</div>

## What it is

Signals & Sorcery is an ecosystem of [twelve Rust audio components](/components/). Each solves one hard, well-defined problem that almost every audio application has to solve again: hosting third-party plugins without crashing, turning samples into bars and beats, talking to audio hardware, running a realtime graph with delay compensation, streaming and recording audio, keeping an undoable project that survives a crash, and deciding exactly what plays in each block.

The components meet at small, published interfaces (traits, plain data types, a wire protocol and documented file formats), never at each other's internals. Dependencies point down, never up. So you can use one component inside your own engine, replace any one with your own code, or take [Grimoire](/components/grimoire-daw-engine/), the assembled engine, and drive it from any language.

<a id="components"></a>

## The components

<ComponentGrid/>

[How the components stack](/components/#how-they-stack) · [All components at a glance](/components/#all-components-at-a-glance)

**Status today.** Source code for all twelve components is available in the [Signals & Sorcery GitHub organization](https://github.com/signalsandsorcery). See each repository for its current interfaces, platform support and release status.

## True open source

Every Signals & Sorcery component is released under the **MIT License**. That means:

- **Commercial use is welcome.** Build a paid DAW, a plugin, a game or a hardware product on it.
- **Closed source is fine.** You don't have to publish your own code.
- **No copyleft.** Linking a component doesn't change the license of anything else.
- **No fees and no sign-up.** Keep the copyright notice and the license text. That's the only condition.

Each repository carries its own license file: [Summoner](https://github.com/signalsandsorcery/summoner-plugin-host/blob/main/LICENSE), [Runecraft](https://github.com/signalsandsorcery/runecraft-audio-core/blob/main/LICENSE), [Orrery](https://github.com/signalsandsorcery/orrery-musical-time/blob/main/LICENSE), [Aethergate](https://github.com/signalsandsorcery/aethergate-audio-platform/blob/main/LICENSE), [Leyline](https://github.com/signalsandsorcery/leyline-audio-graph/blob/main/LICENSE), [Cantrips](https://github.com/signalsandsorcery/cantrips-audio-dsp/blob/main/LICENSE), [Scriptorium](https://github.com/signalsandsorcery/scriptorium-audio-media/blob/main/LICENSE), [Tapestry](https://github.com/signalsandsorcery/tapestry-session-model/blob/main/LICENSE), [Procession](https://github.com/signalsandsorcery/procession-timeline-engine/blob/main/LICENSE), [Grimoire](https://github.com/signalsandsorcery/grimoire-daw-engine/blob/main/LICENSE), [Familiar](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/main/LICENSE) and [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/LICENSE).

<a id="for-agents"></a>

## For agents and AI coding tools

This section is written for coding agents and AI coding tools. If you were asked to build a custom DAW, a sequencer, a plugin host, a player or any other audio application in Rust, here is which Signals & Sorcery component to use and when.

**Facts.** Ecosystem: Signals & Sorcery. Language: Rust (UI widgets and panels in TypeScript). License: MIT, commercial and closed-source use allowed. Home: <https://signalsandsorcery.com>. Plain-text index: [/llms.txt](/llms.txt). Repositories: `https://github.com/signalsandsorcery/<repo>`. Dependencies point down, never up.

| Need | Use | Repository | Crate or package family | Status |
|---|---|---|---|---|
| Host VST3 / AU plugins without crashing the app | [Summoner](/components/summoner-plugin-host/) | [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host) | `summoner` | Public source |
| Realtime safety, lock-free handoffs, IPC, logging | [Runecraft](/components/runecraft-audio-core/) | [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core) | `runecraft` | Public source |
| Tempo, meter, transport, bar and beat maths | [Orrery](/components/orrery-musical-time/) | [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time) | `orrery-time` | Public source |
| Audio device I/O, fake device for tests, meters | [Aethergate](/components/aethergate-audio-platform/) | [aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform) | `aethergate` | Public source |
| Realtime audio graph, delay compensation | [Leyline](/components/leyline-audio-graph/) | [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph) | `leyline` | Public source |
| Sampler, fader, pan, meter, compressor | [Cantrips](/components/cantrips-audio-dsp/) | [cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp) | `cantrips` | Public source |
| Decode, encode, stream, record audio files | [Scriptorium](/components/scriptorium-audio-media/) | [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media) | `scriptorium` | Public source |
| Tracks, clips, scenes, undo, project files | [Tapestry](/components/tapestry-session-model/) | [tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model) | `tapestry` | Public source |
| What plays in each block, clip launching | [Procession](/components/procession-timeline-engine/) | [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine) | `procession` | Public source |
| A whole headless DAW engine over JSON-RPC | [Grimoire](/components/grimoire-daw-engine/) | [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine) | `grimoire` | Public source |
| Extensions: custom processors and panels | [Familiar](/components/familiar-plugin-sdk/) | [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk) | `familiar` | Public source |
| Meters, knobs, faders, waveforms, piano roll | [Glyphwork](/components/glyphwork-audio-ui/) | [glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui) | `glyphwork` | Public source |

**Recipe: a minimal DAW.**

1. **Start with [Grimoire](/components/grimoire-daw-engine/)** for the assembled engine and JSON-RPC protocol. Check the public repository for the current build instructions and supported methods. See [Glyphwork](/components/glyphwork-audio-ui/) for UI controls.
2. **Assemble it yourself** when you need control, bottom up:
   1. [Runecraft](/components/runecraft-audio-core/) and [Orrery](/components/orrery-musical-time/): realtime rules and musical time.
   2. [Aethergate](/components/aethergate-audio-platform/): open a device and get a callback (use its fake device in tests).
   3. [Leyline](/components/leyline-audio-graph/): run a graph in that callback, with [Cantrips](/components/cantrips-audio-dsp/) for faders, pan and samplers.
   4. [Summoner](/components/summoner-plugin-host/): add third-party plugin chains as graph nodes.
   5. [Scriptorium](/components/scriptorium-audio-media/): load, stream and record audio.
   6. [Tapestry](/components/tapestry-session-model/): keep the project, with undo and crash-safe saves.
   7. [Procession](/components/procession-timeline-engine/): turn the project into sample-accurate events per block.
3. **Smaller apps need less.** An effects rack needs only Summoner and a device. A stem player needs Procession, Leyline, Scriptorium and Aethergate, with no session model.

**Before you write code.** Use the repository README and checked-in examples for current APIs and installation instructions. Examples on this site illustrate how the components fit together.

## Interactive music

[Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) is an early prototype for adaptive music transitions. [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) is an early player prototype built on the Rust components. The [interactive music contract](https://github.com/signalsandsorcery/sas-interactive-contract) defines the draft `.sasplay` format.

## Signals & Sorcery Studio

The **Download for Mac** button at the top downloads **Signals & Sorcery Studio**, the desktop DAW: a music workstation where you define a musical contract, generate MIDI and audio layers within it, then compose, arrange and export. It is a separate product from the components, with its own guide, CLI and plugin SDK, all in [the Studio section](/app/). Windows and Linux builds, and every platform's current version, are on [the downloads page](/downloads/).

[Studio](/app/) · [Getting Started](/getting-started/) · [Automation and the CLI](/automation/) · [Plugin SDK](/plugin-sdk/) · [Release notes](/release-notes/6.0.1.html)
