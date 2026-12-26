---
title: "Leyline: realtime audio graph in Rust"
description: "Leyline is a realtime audio graph in Rust with plugin delay compensation, incremental recompile and lock-free publish. Rust, MIT-licensed."
---

<ComponentHero repo="leyline-audio-graph"/>

# Leyline

**A realtime audio graph with delay compensation and frame-timed events.**

Leyline is the component that routes and processes audio through a graph of nodes in realtime. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="leyline-audio-graph"/>

## What it is

A graph describes nodes (a sampler, a plugin chain, a fader, a bus) and the connections between them. Leyline turns that description into something the audio thread can run every block, then keeps it running while the description changes.

- **Compile.** A description becomes a schedule: nodes in an order that respects every connection, buffers assigned to slots so memory is reused, and levels of nodes that don't depend on each other. Running those levels in parallel is planned.
- **Plugin delay compensation.** Each node reports its latency, and Leyline adds the delays that keep every path to a mixing point aligned.
- **Incremental recompile.** Nodes are matched by a stable identity you give them, so a reverb's tail, a compressor's envelope or a sampler's voices survive a change.
- **Lock-free publish.** The new schedule reaches the audio thread through a mailbox and is swapped in at a block boundary. The old one is retired on a control thread.
- **Parameter commands** travel on a ring and land at a sample offset.
- **One code path for live and offline**, so a bounce matches what you heard.
- **Planned: an edit-model compiler.** A separate crate that turns a mixer description (channels, folders, sends, plugin chains) into a graph description.

## Usage example

::: tip Compiled code
Copied from the [README](https://github.com/signalsandsorcery/leyline-audio-graph#readme) at commit `834ebbb`, where the repository's tests compile it. The API may still change.
:::

The crate is called `leyline-audio-graph` on crates.io, because `leyline` there is another project. In your code it is `leyline`.

A tone into a gain node, with a gain change timed to a frame, rendered offline:

```rust
use leyline::{
    Change, Config, Description, Env, Io, Node, NodeId, Offline, ParamIndex, Ports, Process, Time,
    When,
};

enum Synth {
    Tone(f32),
    Gain,
}

impl Node for Synth {
    type State = f32; // the tone's phase, in turns
    type Event = (); // no event ports
    fn ports(&self) -> Ports<'_> {
        match self {
            Synth::Tone(_) => Ports::new(&[], &[1]),
            Synth::Gain => Ports::new(&[1], &[1]),
        }
    }
    fn param_count(&self) -> u16 {
        1
    }
    fn param_default(&self, _index: ParamIndex) -> f64 {
        0.5
    }
    fn compatible_with(&self, older: &Self) -> bool {
        core::mem::discriminant(self) == core::mem::discriminant(older)
    }
    fn make_state(&self, _env: &Env) -> f32 {
        0.0
    }
    fn process(&self, phase: &mut f32, cx: &mut Process<'_>) {
        let (gain, rate) = (cx.param(0) as f32, cx.env().sample_rate as f32);
        let (inputs, mut outputs) = cx.split();
        let mut port = outputs.port(0);
        let out = port.channel(0);
        match self {
            Synth::Tone(freq) => {
                for s in out.iter_mut() {
                    *phase = (*phase + freq / rate).fract();
                    *s = gain * (*phase * core::f32::consts::TAU).sin();
                }
            }
            Synth::Gain => {
                for (s, i) in out.iter_mut().zip(inputs.port(0).channel(0)) {
                    *s = gain * *i
                }
            }
        }
    }
}

fn main() {
    let mut engine = Offline::<Synth>::new(Config::new(48_000, 128)).expect("a valid config");
    let (tone, gain) = (NodeId(1), NodeId(2));
    let mut desc = Description::new();
    desc.add(tone, Synth::Tone(440.0))
        .add(gain, Synth::Gain)
        .connect(tone.port(0), gain.port(0))
        .connect_output(gain.port(0), 0);
    engine
        .control
        .publish(desc, When::Asap)
        .expect("the graph compiles");
    engine
        .control
        .set_param(gain, 0, Change::Step(0.25), Time::NowPlus(64))
        .expect("the change is queued");
    let (mut left, mut right) = ([0.0_f32; 128], [0.0_f32; 128]);
    let mut outputs: [&mut [f32]; 2] = [&mut left, &mut right];
    engine.render(Io::new(128, &[], &mut outputs));
    println!(
        "peak {:.3}",
        left.iter().fold(0.0_f32, |m, s| m.max(s.abs()))
    );
}
```

## How it fits in the ecosystem

Leyline is the **signal flow** row. Dependencies point down, never up.

**Below it:** no other component. It ships no nodes: an application defines its own, and they can wrap [Cantrips](/components/cantrips-audio-dsp/) ([repo](https://github.com/signalsandsorcery/cantrips-audio-dsp)) units or a [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) plugin chain. It can run inside a device callback such as [Aethergate](/components/aethergate-audio-platform/)'s ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform)).

**Above it:**

- [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) can feed it what plays.
- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) is meant to produce the mixer description that the planned compiler will read.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) runs it in its browser version.
- [Familiar](/components/familiar-plugin-sdk/) processors can be wrapped in its `Node` trait.

**What it deliberately doesn't do:** no tracks or clips (those belong to a session model), no scheduling of musical events (Procession's job), no devices, and no large DSP library (fundsp, dasp and others are welcome as custom nodes).

<LayerStack current="leyline-audio-graph"/>

<ComponentTable current="leyline-audio-graph"/>

## Status

<ComponentStatus repo="leyline-audio-graph"/>

## Links

- Repository: [github.com/signalsandsorcery/leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph) ([README](https://github.com/signalsandsorcery/leyline-audio-graph#readme), [LICENSE](https://github.com/signalsandsorcery/leyline-audio-graph/blob/main/LICENSE))
- Depends on: no other component
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
