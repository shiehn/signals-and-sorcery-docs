---
title: "Grimoire: headless Rust DAW engine over JSON-RPC"
description: "Grimoire (planned) assembles the Rust audio building blocks into a headless DAW engine that any UI, script or agent drives over JSON-RPC. MIT-licensed."
---

<ComponentHero repo="grimoire-daw-engine"/>

# Grimoire

**The assembled DAW engine, with a headless JSON-RPC protocol any UI can drive.**

Grimoire is the component that wires the other components into one complete, headless audio engine. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="grimoire-daw-engine"/>

## What it is

Each component is useful alone. Grimoire is for people who want the whole thing: an engine they can start, point at a project, and drive from any language.

- **Threads and lifecycles.** A control thread, a writer thread for the project store, the audio callback and background workers, each with written rules about what it may do.
- **Projects.** Open, edit, save and close [Tapestry](/components/tapestry-session-model/) projects. Every edit goes through an intent, so undo and replay always work.
- **Playback.** One or more transports, each running a [Procession](/components/procession-timeline-engine/) playback into a [Leyline](/components/leyline-audio-graph/) graph on an [Aethergate](/components/aethergate-audio-platform/) device.
- **Plugins.** Plugin chains through a `PluginHost` trait, with [Summoner](/components/summoner-plugin-host/) as the default implementation, so a crashing plugin never takes the engine down.
- **Import, render, bounce and freeze.** Media import through [Scriptorium](/components/scriptorium-audio-media/), offline render on the same graph as live playback, and track freezing as a mechanism an application applies with its own policy.
- **Recording.** Takes captured through Aethergate and written crash-safe through Scriptorium.
- **The protocol.** Newline-delimited JSON-RPC 2.0 over TCP and local sockets, with events, limits and a JSON Schema for every method. Method groups cover projects, intents, transport, tracks, clips, plugins, render and audio.
- **Method modules.** Applications register their own namespaces of methods beside the built-in ones, so product features live in the application, not in the engine.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/grimoire-daw-engine#readme) for current interfaces.
:::

As a library:

```rust
use grimoire::{Engine, EngineConfig};

let mut engine = Engine::start(EngineConfig::default())?;
let project = engine.open("MySong.project")?;
engine.transport(0).play()?;

// Serve the protocol so a UI in another process can drive it.
engine.serve("127.0.0.1:0")?;
```

Over the protocol, from anything that can open a socket:

```json
{"jsonrpc":"2.0","id":1,"method":"project.open","params":{"path":"MySong.project"}}
{"jsonrpc":"2.0","id":2,"method":"intent.apply","params":{"name":"track.insert","params":{"kind":"audio","name":"Vox"}}}
{"jsonrpc":"2.0","id":3,"method":"transport.play","params":{"transport":0}}
{"jsonrpc":"2.0","method":"event.transport","params":{"transport":0,"playing":true}}
```

A typed TypeScript client generated from the schemas is part of the plan, so web and Electron user interfaces get autocompletion and checked calls.

## How it fits in the ecosystem

Grimoire is **the engine** row. Dependencies point down, never up.

**Below it:** every other engine component, each reached through its published interface, so any one can be replaced with your own:

- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) and [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) for musical structure;
- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) for signal flow;
- [Cantrips](/components/cantrips-audio-dsp/) ([repo](https://github.com/signalsandsorcery/cantrips-audio-dsp)), [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)), [Aethergate](/components/aethergate-audio-platform/) ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform)) and [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) for sound and devices;
- [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) and [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for the floor.

**Above it:** only applications, [Familiar](/components/familiar-plugin-sdk/) ([repo](https://github.com/signalsandsorcery/familiar-plugin-sdk)) extensions, and user interfaces built with [Glyphwork](/components/glyphwork-audio-ui/) ([repo](https://github.com/signalsandsorcery/glyphwork-audio-ui)).

**Headless first.** Everything a user interface can do, the protocol can do. Scripts, tests, command-line tools and automated agents are first-class clients.

**What it deliberately doesn't do:** no user interface, no product logic (that lives in applications, as method modules and app data), and no lock-in. An application that only needs a graph and a device should use Leyline and Aethergate directly.

<LayerStack current="grimoire-daw-engine"/>

<ComponentTable current="grimoire-daw-engine"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/grimoire-daw-engine#readme) for the implementation, supported targets and current build instructions.

macOS first, then Windows and Linux as the components below support them. Driving a native engine from a browser through the protocol works anywhere; running the engine itself in WebAssembly is a later exploration.

## Links

- Repository: [github.com/signalsandsorcery/grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine) ([README](https://github.com/signalsandsorcery/grimoire-daw-engine#readme), [LICENSE](https://github.com/signalsandsorcery/grimoire-daw-engine/blob/main/LICENSE))
- Depends on: [tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model), [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine), [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp), [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media), [aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform), [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host), [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core), [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time)
- Used by: [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk), [glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
