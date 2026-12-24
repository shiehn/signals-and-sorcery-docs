---
title: "Aethergate: Rust audio device layer over cpal"
description: "Aethergate is a Rust audio device layer: one callback trait over cpal, CoreAudio and WASAPI, plus a simulated device for tests. MIT license."
---

<ComponentHero repo="aethergate-audio-platform"/>

# Aethergate

**The audio device layer: one callback for real devices, simulated devices and offline render.**

Aethergate is the component that connects an engine to real audio hardware, and to a fake device for tests. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="aethergate-audio-platform"/>

## What it is

An engine needs a callback that runs once per hardware block, with input and output buffers and an accurate idea of when that block will be heard. Aethergate gives every component above it one trait for that, `Process`, with several backends behind it:

- **macOS:** output and input through CoreAudio, in `aethergate-coreaudio`.
- **Windows:** output through cpal, in `aethergate-cpal`, and input through WASAPI, in `aethergate-wasapi`.
- **Linux:** output and input through cpal. The input has not been tried on a real microphone.
- **A simulated device**, `FakeHost`, for tests with no hardware.
- **No device at all**, `Offline`, for offline render: the callback runs as fast as the computer allows.

**Planned: shared-memory meters.** An engine whose user interface runs in another process (a web view, an Electron shell, a Python notebook) needs levels at display rate without a round trip per frame. The plan is a block of shared memory written by the audio side and read by any process that maps it. None of this exists yet.

## Usage example

::: tip Compiled code
Copied from the [README](https://github.com/signalsandsorcery/aethergate-audio-platform#readme) at commit `1de1095`, where the repository's tests compile it. The API may still change.
:::

Play a tone for two seconds on Linux or Windows:

```rust
use aethergate::{Direction, Granted, Host, Io, OpenRequest, Process};
use aethergate_cpal::CpalHost;
use std::{error::Error, thread, time::Duration};

struct Sine {
    phase: f32,
    step: f32,
}

impl Process for Sine {
    // Before the first call: what the device granted.
    fn prepare(&mut self, granted: &Granted) {
        self.step = 440.0 / granted.rate as f32;
    }

    // On the audio thread: no allocation, lock or system call.
    fn process(&mut self, io: &mut Io<'_>) {
        for frame in io.output.chunks_mut(io.channels) {
            frame.fill(0.1 * (self.phase * std::f32::consts::TAU).sin());
            self.phase = (self.phase + self.step).fract();
        }
    }
}

fn main() -> Result<(), Box<dyn Error>> {
    let sine = Sine {
        phase: 0.0,
        step: 0.0,
    };
    let request = OpenRequest::new(Direction::Output);
    let stream = CpalHost::new().open(&request, Box::new(sine))?;
    println!("playing at {} Hz", stream.granted().rate);
    thread::sleep(Duration::from_secs(2));
    stream.close();
    Ok(())
}
```

Swap `CpalHost` for `FakeHost` in a test, or render with `Offline`, and the same callback runs with no sound card.

## How it fits in the ecosystem

Aethergate is in the **sound and devices** row. Dependencies point down, never up.

**Below it:** [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for the realtime floor (thread priority and floating-point modes), and cpal in the `aethergate-cpal` crate.

**Above it:**

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) can run its graph inside Aethergate's callback.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) is the engine meant to choose the device and record through it. Its current code does not use Aethergate yet.
- [Glyphwork](/components/glyphwork-audio-ui/) ([repo](https://github.com/signalsandsorcery/glyphwork-audio-ui)) and other user interfaces will read the shared-memory meters once those exist.

**What it deliberately doesn't do:** no processing (it moves buffers; the graph fills them), no replacing cpal (cpal stays the portable backend), no MIDI hardware (crates such as midir), and no file I/O (that is [Scriptorium](/components/scriptorium-audio-media/)).

<LayerStack current="aethergate-audio-platform"/>

<ComponentTable current="aethergate-audio-platform"/>

## Status

<ComponentStatus repo="aethergate-audio-platform"/>

## Links

- Repository: [github.com/signalsandsorcery/aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform) ([README](https://github.com/signalsandsorcery/aethergate-audio-platform#readme), [LICENSE](https://github.com/signalsandsorcery/aethergate-audio-platform/blob/main/LICENSE))
- Depends on: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core)
- Used by: no other component yet
- In use: [the drum machine and the count-in recorder](/examples/), small apps you can copy
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
