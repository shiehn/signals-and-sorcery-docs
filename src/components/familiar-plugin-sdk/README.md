---
title: Familiar, the engine plugin SDK
description: Familiar lets developers extend a Signals & Sorcery engine with their own processors (Rust) and user interface panels (TypeScript), with manifests, a checked host contract and test tools. Planned, MIT-licensed.
---

<ComponentHero repo="familiar-plugin-sdk"/>

# Familiar

**An SDK for building plugins and panels that run in a Signals & Sorcery engine.**

Familiar is the component that lets developers extend an engine with their own processors and user interface panels. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="familiar-plugin-sdk"/>

## What it is

An engine becomes a platform when other people can add to it without forking it. Familiar is the contract for those additions. It covers two kinds:

- **Processors**: custom audio and MIDI nodes that run inside the engine's graph, written in Rust against [Leyline](/components/leyline-audio-graph/)'s `Node` trait, with parameters, state and latency declared up front.
- **Panels**: user interface extensions that sit beside the engine, read its state and change it through [Grimoire](/components/grimoire-daw-engine/)'s protocol. A drum editor, a sample browser, a mixing assistant or a controller mapping page.

For both, Familiar provides a **manifest** (what the extension needs and which protocol versions it supports), a **host contract** the engine checks on every call, namespaced **storage** in [Tapestry](/components/tapestry-session-model/)'s app data (saved, versioned and undoable with everything else), **testing tools** (a fake engine that answers the host contract), and **templates and examples**, including a headless panel driven entirely from a script.

## Usage example

::: warning Illustrative sketch
Planned, not final. Taken from the [README](https://github.com/shiehn/familiar-plugin-sdk#how-it-will-be-used).
:::

A processor:

```rust
use familiar::{processor, Params, Node, ProcessIo, BlockCtx};

#[processor(name = "Bit Crusher", id = "example.bitcrusher")]
struct BitCrusher { #[param(range = 1.0..=16.0, default = 8.0)] bits: f32 }

impl Node for BitCrusher {
    fn process(&mut self, io: &mut ProcessIo<'_>, _ctx: &BlockCtx) { /* audio thread rules apply */ }
}
```

A panel, in TypeScript against the protocol client:

```ts
import { definePanel } from "familiar";

export default definePanel({
  id: "example.track-colours",
  needs: { methods: ["track.list", "intent.apply"], events: ["event.trackChanged"] },
  async activate(host) {
    const tracks = await host.call("track.list");
    await host.call("intent.apply", { name: "app.setColour", params: { track: tracks[0].id, colour: "#7a5cff" } });
  },
});
```

## How it fits in the ecosystem

Familiar is in the **extend and display** row, beside [Glyphwork](/components/glyphwork-audio-ui/). Dependencies point down, never up.

**Below it:**

- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/shiehn/grimoire-daw-engine))'s protocol, for panels;
- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/shiehn/leyline-audio-graph))'s `Node` trait, for processors;
- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/shiehn/tapestry-session-model))'s app data, for storage.

**Beside it:** [Glyphwork](/components/glyphwork-audio-ui/) ([repo](https://github.com/shiehn/glyphwork-audio-ui)). Panels can use its widgets.

**Above it:** your extensions and the applications that load them.

**What it deliberately doesn't do:** no VST3, AU or CLAP authoring (for plugins that run in any DAW, use crates such as nih-plug or clack; to host those, use [Summoner](/components/summoner-plugin-host/)), no engine internals (extensions use published contracts only), and no widget library of its own (that is Glyphwork).

::: tip Not the same as the app's plugin SDK
The [Signals & Sorcery app](/app/) has its own TypeScript [Plugin SDK](/plugin-sdk/) for panels inside the app, available today. Familiar is the planned, engine-level SDK for anything built on the components.
:::

<LayerStack current="familiar-plugin-sdk"/>

<ComponentTable current="familiar-plugin-sdk"/>

## Status

**Planned.** No code yet. The [repository](https://github.com/shiehn/familiar-plugin-sdk) holds the design.

Processors will build wherever Rust and the engine build (macOS, Windows, Linux). Panels are web technology and run wherever the user interface does. Running processors in WebAssembly is a later exploration.

## Links

- Repository: [github.com/shiehn/familiar-plugin-sdk](https://github.com/shiehn/familiar-plugin-sdk) ([README](https://github.com/shiehn/familiar-plugin-sdk#readme), [LICENSE](https://github.com/shiehn/familiar-plugin-sdk/blob/main/LICENSE))
- Depends on: [grimoire-daw-engine](https://github.com/shiehn/grimoire-daw-engine), [leyline-audio-graph](https://github.com/shiehn/leyline-audio-graph), [tapestry-session-model](https://github.com/shiehn/tapestry-session-model)
- Beside it: [glyphwork-audio-ui](https://github.com/shiehn/glyphwork-audio-ui)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
