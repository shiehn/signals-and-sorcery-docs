---
title: "Familiar: SDK for engine processors and panels"
description: "Familiar lets you extend a Signals & Sorcery engine with your own audio processors and instruments, in Rust, as WebAssembly or native code. Panels come next. MIT."
---

<ComponentHero repo="familiar-plugin-sdk"/>

# Familiar

**Extend a Signals & Sorcery engine with your own processors and instruments. Panels come next.**

Familiar is the component that lets developers extend an engine with their own processors and instruments, and later with user interface panels. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="familiar-plugin-sdk"/>

## What it is

An engine becomes a platform when other people can add to it without forking it. Familiar is the contract for those additions.

**What exists today** is five small Rust crates, used from the repository:

- **`familiar-wasm-abi`**: a versioned interface for audio processors, native or WebAssembly. A processor implements [`FamiliarProcessor`](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/main/crates/familiar-wasm-abi/src/lib.rs) and declares its channels, latency and parameters up front.
- **`familiar-panel-auth`**: permission checks for panels. [`PanelCapabilities`](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/main/crates/familiar-panel-auth/src/lib.rs) lists the methods and events a panel may use, and refuses the rest.
- **`familiar-instrument-abi`**: an interface for instruments, native or WebAssembly: create, assets, presets, MIDI and block rendering.
- **`familiar-leyline-instrument`**: any instrument with that interface as a node in a [Leyline](/components/leyline-audio-graph/) graph.
- **`familiar-charm-abi`**: an interface for Rune Charms, small effects that change a song while it plays, with the artist's rules checked first. No public player loads Charms made by others yet.

**Planned:** a TypeScript API for panels, a manifest, a host contract the engine checks on every call, storage inside the project, a fake engine for tests, and templates.

## Usage example

The crates are not on crates.io yet. Take the one you need from the repository:

```sh
cargo add familiar-wasm-abi --git https://github.com/signalsandsorcery/familiar-plugin-sdk
```

[Build a Rune Charm](/build-audio-apps/rune-charm/) is a complete small example. There is no sample for panels yet, because their API is still planned. The crates' tests show how each is called; to run them, clone the repository and type `cargo test --locked --workspace`.

## How it fits in the ecosystem

Familiar is in the **extend and display** row, beside [Glyphwork](/components/glyphwork-audio-ui/). Dependencies point down, never up.

**Below it:** [Leyline](/components/leyline-audio-graph/), for `familiar-leyline-instrument` only. The other four crates depend on no other component. The planned panel API will use [Grimoire](/components/grimoire-daw-engine/)'s protocol, and planned storage will use [Tapestry](/components/tapestry-session-model/).

**Above it:** [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) uses the processor interface in its browser version.

**What it deliberately doesn't do:** no VST3, AU or CLAP authoring (for plugins that run in any DAW, use crates such as nih-plug or clack; to host those, use [Summoner](/components/summoner-plugin-host/)), no engine internals (extensions use published contracts only), and no widget library of its own (that is Glyphwork).

::: tip Not the same as Lab's plugin SDK
[Signals & Sorcery Lab](/app/), the downloadable DAW, has its own TypeScript [Plugin SDK](/plugin-sdk/) for panels inside Lab, available today. Familiar is the engine-level SDK for anything built on the components: processors and instruments today, panels next.
:::

<LayerStack current="familiar-plugin-sdk"/>

<ComponentTable current="familiar-plugin-sdk"/>

## Status

<ComponentStatus repo="familiar-plugin-sdk"/>

## Links

- Repository: [github.com/signalsandsorcery/familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk) ([README](https://github.com/signalsandsorcery/familiar-plugin-sdk#readme), [LICENSE](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/main/LICENSE))
- Depends on: no other component
- Beside it: [glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui)
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
