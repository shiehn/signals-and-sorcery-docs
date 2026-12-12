---
title: "The twelve Rust audio building blocks"
description: "All twelve Rust audio building blocks: plugin host, musical time, devices, audio graph, DSP, media, session model, timeline and a headless DAW engine. MIT."
---

# The Rust audio building blocks

Signals & Sorcery is twelve Rust audio components. The libraries can be used independently. Grimoire is the prototype that brings them together as a headless engine. They meet at small published interfaces (traits, plain data types, a wire protocol and documented file formats), never at each other's internals, so you can replace any one of them with another crate or your own code.

Every component is [MIT-licensed](/#true-open-source): free to use in commercial and closed-source products.

<ComponentGrid/>

## How they stack

Dependencies point down, never up. A component may depend on components in the rows below it, never on one above it, and most need far less than everything below them. Click a name to open its page.

<LayerStack/>

## All components at a glance

<ComponentTable/>

**Status.** All twelve repositories contain public source. The status of each component reflects its current implementation. See the component pages for supported features and platform limitations.

## Where to start

The [audio app development guide](/build-audio-apps/) maps common projects to a starting component and includes a working Rust example.

- **Building a whole DAW or a headless engine?** Start with [Grimoire](/components/grimoire-daw-engine/), which assembles everything below it.
- **Hosting third-party VST3 or AU plugins safely?** [Summoner](/components/summoner-plugin-host/) works on its own.
- **Writing your own realtime audio code?** [Runecraft](/components/runecraft-audio-core/) and [Orrery](/components/orrery-musical-time/) are the floor.
- **Building a player, a looper or a game's music system?** [Procession](/components/procession-timeline-engine/), [Leyline](/components/leyline-audio-graph/) and [Aethergate](/components/aethergate-audio-platform/) without a session model.
- **Using a coding agent?** See [For agents](/#for-agents) and [llms.txt](/llms.txt).
