---
title: "Orrery: tempo, meter and musical time in Rust"
description: "Orrery turns sample frames into bars and beats: tempo and meter, transports, note chasing and timed MIDI. A dependency-free, MIT-licensed Rust audio library."
---

<ComponentHero repo="orrery-musical-time"/>

# Orrery

**Musical time: tempo and meter, transports, bar, beat and sample maths, timed MIDI.**

Orrery is the component that turns sample frames into musical time and back. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="orrery-musical-time"/>

## What it is

An audio callback counts samples. Musicians count bars and beats. Almost every audio application translates between the two, and almost every one writes its own version: what quarter note is this frame, where did the bar start, what should a plugin be told about the loop, when does this MIDI event land in this block. Orrery is that arithmetic as a small, dependency-free crate that a sequencer, a plugin host, a game's music system and a full DAW engine can share.

**What exists today:**

- **`Tempo`**: beats per minute, time signature, and the musical position where the current meter's bar grid starts, so bars count from where a new meter began.
- **`Transport`**: everything a block needs to know about musical time: playing or looping, position in quarter notes, seconds and samples, tempo, time signature, loop points and current bar start. A looping clock wraps the way a DAW's play head jumps back at the loop end, and its flags let a plugin host fill a plugin's transport information.
- **`bar_start`**: the last whole bar at or before a position.
- **Note chasing offsets**: when playback starts or loops mid-note, the offsets that make a chased note start cleanly and skip notes about to end.
- **`TimedMidi`**: a short MIDI message at a frame relative to the loop start.

- **`TempoMap`** converts between musical ticks and audio frames across tempo and meter changes. Build the map off the audio thread because construction allocates memory.

**In the repository, newer than the published 0.4.0:** a tempo that ramps to the next one (a ritardando, an accelerando), and **`Position`**, the bar, beat and tick for a ruler or position display.

## Usage example

A sequencer can use the transport to locate the current block within a loop. At 120 BPM, two bars of 4/4 last four seconds. The block below starts halfway through the loop.

```rust
use orrery_time::{Tempo, Transport, BF_PLAYING};

fn main() {
    let tempo = Tempo::new(120.0, 4, 4, 0.0);
    let transport = Transport::at(96_000, 192_000, 48_000.0, tempo, true);
    assert_ne!(transport.flags & BF_PLAYING, 0);
}
```

[Run the tempo-map example](/build-audio-apps/#run-a-small-rust-audio-example) to check the frame positions at a tempo change. The [Orrery repository](https://github.com/signalsandsorcery/orrery-musical-time) documents the current crate layout and tests.

## How it fits in the ecosystem

Orrery is in the bottom row, **the floor**, beside [Runecraft](/components/runecraft-audio-core/). Dependencies point down, never up.

**Below it:** nothing. It depends on no other crate at all, so it is cheap to add to anything, including a plugin or a game.

**Above it:**

- [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) uses `Tempo`, `Transport` and the chase offsets today, to give hosted plugins the transport and to chase notes.
- [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) uses the tempo and meter map today, to decide what falls in each block.
- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) will store a project's tempo and meter maps in Orrery's types.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) builds its tempo map with it today.

**What it deliberately doesn't do:** no scheduling (deciding what plays is [Procession](/components/procession-timeline-engine/)'s job; Orrery answers "what time is it"), no clocks or threads of its own, no MIDI I/O (crates such as midir do that), and no project data.

<LayerStack current="orrery-musical-time"/>

<ComponentTable current="orrery-musical-time"/>

## Status

<ComponentStatus repo="orrery-musical-time"/>

## Links

- Repository: [github.com/signalsandsorcery/orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time) ([README](https://github.com/signalsandsorcery/orrery-musical-time#readme), [LICENSE](https://github.com/signalsandsorcery/orrery-musical-time/blob/main/LICENSE))
- Beside it on the floor: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core)
- Used by: [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host), [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine), [tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model), [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- In use: [the drum machine and the count-in recorder](/examples/), small apps you can copy
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
