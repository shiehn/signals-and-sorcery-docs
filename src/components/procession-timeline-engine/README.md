---
title: "Procession: sample-accurate timeline engine in Rust"
description: "Procession (planned) decides what plays in each audio block, sample-accurately: regions, notes, automation and quantised clip launching. MIT-licensed Rust."
---

<ComponentHero repo="procession-timeline-engine"/>

# Procession

**The timeline engine: what plays in each interval, and a conductor for clip and scene launching.**

Procession is the component that decides which regions, notes, automation and launches fall inside each block of audio. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="procession-timeline-engine"/>

## What it is

Between "the project says this clip starts at bar 9" and "the sampler starts this voice at frame 37 of this block" there is a layer of careful timing work. Procession is that layer.

- **Regions.** Which audio regions overlap a block, at which sample offset each starts and stops, and where its fades fall.
- **Notes.** Which MIDI notes start and end in a block, at exact offsets, including notes already sounding when playback starts or jumps.
- **Automation.** Curve values at block and sub-block resolution, delivered as timed parameter changes.
- **Loops, seeks and tempo changes.** A block that crosses one is split at the right sample, so nothing drifts.
- **The conductor.** Quantised launching of clips and scenes: a launch requested now lands on the next bar, beat or grid line, with follow rules for what plays after.

Its input is a **compact playback description** (regions, notes, curves and launch rules), much smaller than a full project. A simple stem player, a game's music system or a sequencer can use Procession without any session model at all.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/procession-timeline-engine#readme) for current interfaces.
:::

```rust
use procession::{Playback, Region, Conductor, LaunchQuantum, BlockEvents};

let mut play = Playback::new(tempo_map, 48_000.0);
play.add_region(Region::audio(source_id, Bars(1)..Bars(9)).fade_in_ms(5.0));
play.add_notes(track_id, notes);
play.add_curve(param_id, volume_curve);

let mut conductor = Conductor::new(LaunchQuantum::Bar);
conductor.launch_scene(scene_b);                   // lands on the next bar

// Per block (allocation-free once prepared):
let events: BlockEvents = play.block(position, 256, &mut conductor);
for e in events.iter() {
    // start a voice at e.offset, set a parameter at e.offset, stop a note at e.offset ...
}
```

## How it fits in the ecosystem

Procession is in the **musical structure** row, beside [Tapestry](/components/tapestry-session-model/). Dependencies point down, never up.

**Below it:** [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for tempo maps and transports, and [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for the handoffs that bring a new description to the audio thread. Its events drive the players in [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph))'s graph and the sources in [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)).

**Beside it:** [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)). The two don't depend on each other.

**Above it:** [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) builds the playback description from a Tapestry project and runs one playback per transport.

**What it deliberately doesn't do:** no editing (that is Tapestry's job), no audio processing (Leyline and [Cantrips](/components/cantrips-audio-dsp/) make the sound), no file reading (it asks Scriptorium for ranges), and no time-stretch algorithm.

<LayerStack current="procession-timeline-engine"/>

<ComponentTable current="procession-timeline-engine"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/procession-timeline-engine#readme) for the implementation, supported targets and current build instructions.

Pure Rust: macOS, Windows and Linux. WebAssembly is a natural fit for web and mobile players and is a planned exploration.

## Links

- Repository: [github.com/signalsandsorcery/procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine) ([README](https://github.com/signalsandsorcery/procession-timeline-engine#readme), [LICENSE](https://github.com/signalsandsorcery/procession-timeline-engine/blob/main/LICENSE))
- Depends on: [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time), [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core); drives [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph) and [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media)
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
