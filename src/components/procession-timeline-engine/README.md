---
title: "Procession: sample-accurate timeline engine in Rust"
description: "Procession decides what plays in each audio block, sample-accurately: regions, notes, automation and quantised clip launching. MIT-licensed Rust."
---

<ComponentHero repo="procession-timeline-engine"/>

# Procession

**The timeline engine: what plays in each interval, and quantised clip and scene launching.**

Procession is the component that decides which regions, notes, automation and launches fall inside each block of audio. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="procession-timeline-engine"/>

## What it is

Between "the project says this clip starts at bar 9" and "the sampler starts this voice at frame 37 of this block" there is a layer of careful timing work. Procession is that layer.

- **Regions.** Which audio regions overlap a block, and at which sample offset each starts and stops.
- **Notes.** Which MIDI notes start and end in a block, at exact offsets, including notes already sounding when playback starts or jumps.
- **Automation.** Curve values at block and sub-block resolution, delivered as timed parameter changes.
- **Loops, seeks and tempo changes.** A block that crosses one is split at the right sample, so nothing drifts.
- **Launching.** Quantised launching of clips and scenes: a launch requested now lands on the next bar, beat or grid line.
- **Follow rules.** A `Follower` plays a list of clips or scenes. Each has a length and says what comes after it: the next, the previous, the first, the last, itself again, any other, a given one, or a stop. This is in the repository and newer than the published 0.1.0.

Its input is a **compact playback description** (regions, notes, curves and launch rules), much smaller than a full project. A simple stem player, a game's music system or a sequencer can use Procession without any session model at all.

## Usage example

::: tip Compiled code
This is the repository's [`basic` example](https://github.com/signalsandsorcery/procession-timeline-engine/blob/main/crates/procession/examples/basic.rs) at commit `8e005f8`. The API may still change.
:::

```rust
//! Plays eight notes over four beats and prints each event with its block offset.
use std::sync::Arc;

use orrery_time::{MeterChange, TempoChange, TempoMap};
use procession::{
    Caps, Config, Lane, LaneId, LaneKind, Note, NoteId, PPQ, Plan, Player, PlayerCaps, Region,
    RegionId, Sequencer, Source, Timeline, Window,
};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let notes = (0..8u32)
        .map(|i| {
            Note::new(
                NoteId(i),
                i64::from(i) * PPQ / 2,
                PPQ / 4,
                60 + i as u8,
                40_000,
            )
        })
        .collect();
    let source = Source::Notes {
        notes,
        len: 4 * PPQ,
        window: Window::at(0),
    };
    let region = Region::new(RegionId(1), 0, 4 * PPQ, source);
    let lane = Lane::new(LaneId(1), LaneKind::Notes).with_region(region);
    let timeline = Timeline {
        lanes: vec![lane],
        ..Timeline::default()
    };
    let config = Config::defaults(48_000, 256, Caps::fitting(&timeline));
    // 120 bpm in 4/4, from `orrery-time`.
    let map = TempoMap::new(
        48_000,
        &[TempoChange::new(0, 120_000)],
        &[MeterChange::new(0, 4, 4)],
    )?;
    let mut seq = Sequencer::new(config, Arc::new(map))?;
    seq.set_timeline(&timeline, 0)?;
    seq.play(0)?;
    let caps = PlayerCaps {
        queued_events: 1024,
        held_notes: 64,
        lanes: 4,
    };
    let mut player = Player::new(caps);
    let mut plan = Plan::with_capacity(256);
    let mut now = 0;
    while now < 2 * 48_000 {
        // Control thread: compile ahead and hand the events over.
        loop {
            plan.clear();
            let compiled = seq.compile(seq.horizon(now), &mut plan)?;
            for e in plan.events() {
                player.push(*e)?;
            }
            if compiled.complete {
                break;
            }
        }
        // Audio thread: one block.
        player.render(now, 256, &mut |offset, e| {
            println!("{:>6} +{offset:<3} {:?}", e.frame, e.body)
        });
        now += 256;
    }
    Ok(())
}
```

## How it fits in the ecosystem

Procession is in the **musical structure** row, beside [Tapestry](/components/tapestry-session-model/). Dependencies point down, never up.

**Below it:** [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for tempo maps. Its events can drive the players in [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph))'s graph and the sources in [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)).

**Beside it:** [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)). The two don't depend on each other.

**Above it:** [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) uses it in its browser version.

**What it deliberately doesn't do:** no editing (that is Tapestry's job), no audio processing (Leyline and [Cantrips](/components/cantrips-audio-dsp/) make the sound), no file reading (your application reads the audio), and no time-stretch algorithm.

<LayerStack current="procession-timeline-engine"/>

<ComponentTable current="procession-timeline-engine"/>

## Status

<ComponentStatus repo="procession-timeline-engine"/>

## Links

- Repository: [github.com/signalsandsorcery/procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine) ([README](https://github.com/signalsandsorcery/procession-timeline-engine#readme), [LICENSE](https://github.com/signalsandsorcery/procession-timeline-engine/blob/main/LICENSE))
- Depends on: [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time)
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- In use: [the drum machine](/examples/), a small app you can play and copy
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
