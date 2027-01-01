---
title: "Grimoire: headless Rust DAW engine over JSON-RPC"
description: "Grimoire assembles the Rust audio building blocks into a headless DAW engine that any UI, script or agent drives over JSON-RPC. MIT-licensed."
---

# Grimoire

**The assembled DAW engine, with a headless JSON-RPC protocol any UI can drive.**

<HearComponents/>

<ComponentHero repo="grimoire-daw-engine"/>

Grimoire is the headless engine that brings the components together. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="grimoire-daw-engine"/>

## Start here

Grimoire is the primary GitHub entry point for exploring the Signals & Sorcery engine. The [public Rust workspace](https://github.com/signalsandsorcery/grimoire-daw-engine) contains the engine core, RPC layer, Tapestry bridge, a version for the browser and a local HTTP server for development.

- [Engine core](https://github.com/signalsandsorcery/grimoire-daw-engine/tree/main/crates/grimoire-core) for the Rust implementation and internal tests.
- [JSON-RPC implementation](https://github.com/signalsandsorcery/grimoire-daw-engine/blob/main/crates/grimoire-rpc/src/lib.rs) for request handling and supported methods.
- [Browser version](https://github.com/signalsandsorcery/grimoire-daw-engine/tree/main/crates/grimoire-web) for the WebAssembly and AudioWorklet paths.
- [Local server entry point](https://github.com/signalsandsorcery/grimoire-daw-engine/blob/main/crates/grimoire-saas-server/src/main.rs) for the HTTP developer server.

The repository has public source (`grimoire-core 0.2.0` is published on crates.io) and no tagged GitHub release yet. For the downloadable desktop DAW, see [Lab](/app/) and its [installers](/downloads/).

## How it fits in the ecosystem

Grimoire is **the engine** row. Dependencies point down, never up.

**Below it:** the related engine building blocks. Check the current Grimoire workspace for its actual dependency pins:

- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) and [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) for musical structure;
- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) for signal flow;
- [Cantrips](/components/cantrips-audio-dsp/) ([repo](https://github.com/signalsandsorcery/cantrips-audio-dsp)), [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)), [Aethergate](/components/aethergate-audio-platform/) ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform)) and [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) for sound and devices;
- [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) and [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for the floor.

**Above it:** only applications, [Familiar](/components/familiar-plugin-sdk/) ([repo](https://github.com/signalsandsorcery/familiar-plugin-sdk)) extensions, and user interfaces built with [Glyphwork](/components/glyphwork-audio-ui/) ([repo](https://github.com/signalsandsorcery/glyphwork-audio-ui)).

**Headless first.** The protocol is the entry point for scripts, tests and external clients. Use the checked-in RPC implementation to see what is currently exposed.

The workspace includes a browser version for development. An application that only needs a graph and a device can start with Leyline and Aethergate directly.

<LayerStack current="grimoire-daw-engine"/>

<ComponentTable current="grimoire-daw-engine"/>

## Status

<ComponentStatus repo="grimoire-daw-engine"/>

## Links

- Repository: [github.com/signalsandsorcery/grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine) ([README](https://github.com/signalsandsorcery/grimoire-daw-engine#readme), [LICENSE](https://github.com/signalsandsorcery/grimoire-daw-engine/blob/main/LICENSE))
- Depends on: [tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model), [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine), [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp), [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media), [aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform), [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host), [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core), [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time)
- Used by: [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk), [glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui)
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
