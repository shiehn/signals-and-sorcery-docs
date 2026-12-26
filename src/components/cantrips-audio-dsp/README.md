---
title: "Cantrips: audio effects, sampler and synth kit in Rust"
description: "Cantrips is audio DSP in Rust: EQ, compressor, limiter, reverb, delay, chorus, a sampler, time-stretch, meters and a synth kit. Realtime-safe and MIT."
---

<ComponentHero repo="cantrips-audio-dsp"/>

# Cantrips

**Effects, a sampler, time-stretch, meters and a synth kit, on plain audio buffers.**

Cantrips is the component that provides the sound processors a mixer, an instrument or an effect box needs. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="cantrips-audio-dsp"/>

## What it is

A DAW doesn't need a huge DSP library to work. It needs a handful of units that are correct, cheap, click-free and predictable, on every track. Cantrips is that handful:

- **Sampler:** a pool of voices that plays recorded sounds at any pitch, with an envelope, loops, velocity, pan, choke groups and voice stealing.
- **Gain:** a level in decibels that glides, so a moving fader never zippers.
- **Pan and balance:** a constant-power pan for mono sources and a balance control for stereo ones.
- **Meters:** sample peak and RMS, true peak, and loudness.
- **Compressor:** threshold, ratio, a soft knee and a side-chain.
- **Limiter:** a peak limiter with a guaranteed ceiling.
- **Equaliser:** 1 to 8 bands (shelves, peaks and passes) whose settings glide. Published in `cantrips 0.6.0`.
- **Analysis of a recording:** where it sounds, and how strong the music is over time. Published in `cantrips 0.6.0`.
- **Reverb:** a stereo room from its size, decay, damping and pre-delay, whose settings can change while it sounds. Published in `cantrips 0.6.0`.
- **Drive:** a soft clipper from 0 to 60 dB that keeps its false tones low. Published in `cantrips 0.6.0`.
- **Delay, chorus and tremolo:** repeats that can go from side to side, two moving copies that widen a sound, and a level that pulses as a sine, a triangle or a square. Published in `cantrips 0.6.0`.
- **Time-stretch:** a recording slower or faster at the same pitch. Hear it in the [slow-downer](/examples/slow-downer/). Published in `cantrips 0.6.0`.
- **Clips:** a piece of a recording on a timeline, cut without losing a sample, faded, turned round. Published in `cantrips 0.6.0`.
- **Loops that change while a note sounds,** and a search for a good place to loop. Published in `cantrips 0.6.0`.
- **Smaller parts:** a biquad filter, a stereo send delay with feedback, and one small dual-oscillator MIDI synth, `cantrips::synth`. The synth is included in `cantrips 0.6.0`.

**To build a synth of your own** there is a second crate in the repository, `cantrips-synth`: oscillators, noise, a filter, an envelope, an LFO, and a frame that makes one voice you write an instrument with many notes. It is published on crates.io as `cantrips-synth 0.1.0`. [Play the example](/examples/build-your-own-synth/), and read how it is made.

Each unit is a plain Rust type that works on `f32` buffers you own. An application can wrap a unit in its own [Leyline](/components/leyline-audio-graph/) node.

## Usage example

::: tip Compiled code
Copied from the [README](https://github.com/signalsandsorcery/cantrips-audio-dsp#readme) at commit `a3bfe54`, where the repository's tests compile it. The API may still change.
:::

Pan a mono sound and turn it down by 6 dB:

```rust
use cantrips::gain::{Gain, GainConfig, Pan, PanConfig};
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let mono = [0.5_f32; 480];
    let (mut left, mut right) = ([0.0_f32; 480], [0.0_f32; 480]);

    let mut pan = Pan::new(48_000, PanConfig::default())?;
    pan.process(&mono, &mut left, &mut right)?;

    let mut gain = Gain::new(48_000, 2, GainConfig::default())?;
    gain.set_level_db(-6.0);
    gain.process(&mut [&mut left[..], &mut right[..]])?;

    println!("left {:.3}, right {:.3}", left[0], right[0]);
    Ok(())
}
```

Compress a stereo buffer:

```rust
use cantrips::compressor::{Compressor, CompressorConfig};
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let mut left = vec![0.8_f32; 4800];
    let mut right = vec![0.8_f32; 4800];

    let mut config = CompressorConfig::new();
    config.threshold_db = -20.0;
    config.ratio = 4.0;
    let mut compressor = Compressor::new(48_000, 2, config)?;
    compressor.process(&mut [&mut left[..], &mut right[..]])?;

    println!("turned down by {:.1} dB", compressor.gain_reduction_db());
    Ok(())
}
```

## How it fits in the ecosystem

Cantrips is in the **sound and devices** row. Dependencies point down, never up.

**Below it:** no other component. The sampler reads plain sample buffers, so it works with audio from [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)) or anywhere else without depending on it.

**Above it:**

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) ships no DSP of its own, so an application can use these units inside its nodes.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) uses them in its browser version.

**What it deliberately doesn't do:** no effects suites or large instruments (that is what plugins through [Summoner](/components/summoner-plugin-host/), and crates such as fundsp, are for), no change of pitch that keeps the speed, and no routing (where a signal goes is the graph's decision).

<LayerStack current="cantrips-audio-dsp"/>

<ComponentTable current="cantrips-audio-dsp"/>

## Status

<ComponentStatus repo="cantrips-audio-dsp"/>

## Links

- Repository: [github.com/signalsandsorcery/cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp) ([README](https://github.com/signalsandsorcery/cantrips-audio-dsp#readme), [LICENSE](https://github.com/signalsandsorcery/cantrips-audio-dsp/blob/main/LICENSE))
- Depends on: no other component
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- In use: [the drum machine and the count-in recorder](/examples/), small apps you can copy
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
