---
title: "Cantrips: mixer DSP in Rust (sampler, fader, pan)"
description: "Cantrips (planned) is built-in mixer DSP in Rust: sampler voice, clip player, fader, constant-power pan, meters and a compressor. Realtime-safe and MIT."
---

<ComponentHero repo="cantrips-audio-dsp"/>

# Cantrips

**Built-in mixer DSP: sampler, fader, pan, meters, compressor.**

Cantrips is the component that provides the small set of processors every mixer needs. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="cantrips-audio-dsp"/>

## What it is

A DAW doesn't need a huge DSP library to work. It needs a handful of units that are correct, cheap, click-free and predictable, on every track. Cantrips is that handful:

- **Sampler voice**: plays a region of a sample with start offset, fades, looping and pitch, at sample-accurate positions.
- **Clip player**: plays an audio clip with fades and a short ramp on mute and stop, so nothing clicks.
- **Fader**: gain in decibels with smoothing, so automation never zippers.
- **Pan**: a documented constant-power pan law for mono and stereo sources.
- **VCA and sum**: gain groups and bus summing.
- **Meter**: peak and RMS with defined ballistics, feeding [Aethergate](/components/aethergate-audio-platform/)'s shared-memory meters.
- **Latency**: a delay line used by delay compensation.
- **Compressor**: a simple, transparent channel compressor with threshold, ratio, attack, release, knee and makeup.

Each unit is a plain Rust type with `prepare`, `process` and parameter methods, and each can also be a node in [Leyline](/components/leyline-audio-graph/)'s graph.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/cantrips-audio-dsp#readme) for current interfaces.
:::

```rust
use cantrips::{Fader, Pan, PanLaw, Compressor};

let mut fader = Fader::new(48_000.0).smoothing_ms(10.0);
let mut pan = Pan::new(PanLaw::ConstantPower);
let mut comp = Compressor::new(48_000.0);
comp.set_threshold_db(-18.0);
comp.set_ratio(3.0);

// On the audio thread, per block:
fader.set_gain_db(-6.0);          // smoothed over the next few milliseconds
comp.process(&mut left, &mut right);
fader.process(&mut left, &mut right);
pan.process(0.25, &mut left, &mut right);
```

Used standalone, these are functions on buffers. Used through Leyline, they are built-in nodes the graph compiler places for you.

## How it fits in the ecosystem

Cantrips is in the **sound and devices** row. Dependencies point down, never up.

**Below it:** only [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)), whose floating-point scopes keep denormals from costing a spike. The sampler and clip player read plain sample buffers, so they work with audio from [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)) or anywhere else without depending on it.

**Above it:**

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) uses these units as its built-in nodes.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) assembles mixer channels from them.

**What it deliberately doesn't do:** no synths, effects suites or creative DSP (that is what plugins through [Summoner](/components/summoner-plugin-host/), and crates such as fundsp, are for), no time-stretch or pitch-shift engine, and no routing (where a signal goes is the graph's decision).

<LayerStack current="cantrips-audio-dsp"/>

<ComponentTable current="cantrips-audio-dsp"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/cantrips-audio-dsp#readme) for the implementation, supported targets and current build instructions.

Pure Rust: macOS, Windows and Linux. A WebAssembly build for Web Audio worklets is a later exploration that fits this crate well. Each unit has a short written spec that its tests check, and gives the same output bit for bit, live or offline.

## Links

- Repository: [github.com/signalsandsorcery/cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp) ([README](https://github.com/signalsandsorcery/cantrips-audio-dsp#readme), [LICENSE](https://github.com/signalsandsorcery/cantrips-audio-dsp/blob/main/LICENSE))
- Depends on: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core)
- Used by: [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
