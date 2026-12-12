---
title: "Leyline: realtime audio graph in Rust"
description: "Leyline (planned) is a realtime audio graph in Rust with plugin delay compensation, incremental recompile and lock-free publish. Rust, MIT-licensed."
---

<ComponentHero repo="leyline-audio-graph"/>

# Leyline

**A realtime audio graph with delay compensation, and a compiler from an edit model to a graph.**

Leyline is the component that routes and processes audio through a graph of nodes in realtime. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="leyline-audio-graph"/>

## What it is

A graph describes nodes (a sampler, a plugin chain, a fader, a bus) and the connections between them. Leyline turns that description into something the audio thread can run every block, then keeps it running while the description changes.

- **Compile.** A description becomes a schedule: nodes in an order that respects every connection, buffers assigned to slots so memory is reused, and parallel levels where nodes don't depend on each other.
- **Plugin delay compensation.** Each node reports its latency, and Leyline adds the delays that keep every path to a mixing point aligned.
- **Incremental recompile.** Nodes are matched by a stable identity you give them, so a reverb's tail, a compressor's envelope or a sampler's voices survive a change.
- **Lock-free publish.** The new schedule reaches the audio thread through a mailbox and is swapped in at a block boundary. The old one is retired on a control thread.
- **Parameter commands** travel on a ring and land at a sample offset.
- **One code path for live and offline**, so a bounce matches what you heard.
- **The edit-model compiler.** A separate, swappable, pure function turns a mixer description (channels, folders, sends, plugin chains) into a graph description. Leyline defines that description, so [Tapestry](/components/tapestry-session-model/) or any other model can produce one.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/leyline-audio-graph#readme) for current interfaces.
:::

```rust
use leyline::{GraphDesc, Node, NodeId, PrepareCfg, ProcessIo, BlockCtx};

// A custom node: prepared on a control thread, processed on the audio thread.
struct Tremolo { phase: f32, rate: f32 }

impl Node for Tremolo {
    fn prepare(&mut self, cfg: &PrepareCfg) { /* may allocate here */ }
    fn latency(&self) -> u32 { 0 }
    fn process(&mut self, io: &mut ProcessIo<'_>, ctx: &BlockCtx) {
        // audio thread: no allocation, no lock, no system call
    }
}

let mut desc = GraphDesc::new();
let player = desc.add(NodeId::from("track-1/player"), sampler_node);
let trem = desc.add(NodeId::from("track-1/tremolo"), Box::new(Tremolo::new()));
desc.connect(player, trem);
desc.connect(trem, desc.output());

let mut graph = leyline::Graph::new(48_000.0, 256);
graph.publish(&desc)?;              // compile, diff against the running schedule, hand it over

// Later, offline, with the same description:
let wav = graph.render_offline(&desc, 0..total_frames)?;
```

## How it fits in the ecosystem

Leyline is the **signal flow** row. Dependencies point down, never up.

**Below it:** its core depends only on the floor: [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for the handoffs and arena, and [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for transports. Its built-in mixer nodes wrap [Cantrips](/components/cantrips-audio-dsp/) ([repo](https://github.com/signalsandsorcery/cantrips-audio-dsp)), and an optional adapter turns a [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) chain into a plugin node, so the graph's own code names neither. It runs inside a device callback such as [Aethergate](/components/aethergate-audio-platform/)'s ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform)).

**Above it:**

- [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) feeds it what plays.
- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) produces the mixer description its compiler reads.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) owns its life.
- [Familiar](/components/familiar-plugin-sdk/) processors are written against its `Node` trait.

**What it deliberately doesn't do:** no tracks or clips (those are Tapestry's, and the compiler between them is replaceable), no scheduling of musical events (Procession's job), no devices, and no large DSP library (fundsp, dasp and others are welcome as custom nodes).

<LayerStack current="leyline-audio-graph"/>

<ComponentTable current="leyline-audio-graph"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/leyline-audio-graph#readme) for the implementation, supported targets and current build instructions.

Target platforms: macOS, Windows and Linux. Running a graph inside a Web Audio worklet through WebAssembly is a later exploration.

## Links

- Repository: [github.com/signalsandsorcery/leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph) ([README](https://github.com/signalsandsorcery/leyline-audio-graph#readme), [LICENSE](https://github.com/signalsandsorcery/leyline-audio-graph/blob/main/LICENSE))
- Depends on: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core), [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time); wraps [cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp) and, through an adapter, [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host)
- Used by: [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine), [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
