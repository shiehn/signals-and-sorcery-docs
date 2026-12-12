---
title: "Aethergate: Rust audio device layer over cpal"
description: "Aethergate (planned) is a Rust audio device layer: one callback trait over cpal, CoreAudio and a fake device for tests, plus shared-memory meters. MIT license."
---

<ComponentHero repo="aethergate-audio-platform"/>

# Aethergate

**The audio device layer, plus meters other processes can read.**

Aethergate is the component that connects an engine to real audio hardware, and to a fake device for tests. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="aethergate-audio-platform"/>

## What it is

An engine needs a callback that runs once per hardware block, with input and output buffers and an accurate idea of when that block will be heard. Aethergate gives every component above it one trait for that, with several backends behind it:

- **A cpal backend**, the default on every platform.
- **A CoreAudio backend** for macOS, optional, for direct control: realtime thread policy, paired input and output devices, and the device's own timing.
- **A fake device** that runs the callback from a plain thread, or step by step from a test, with no hardware.
- **No device at all**, for offline render: the engine drives the callback as fast as it can.

It also holds **shared-memory meters**. An engine whose user interface runs in another process (a web view, an Electron shell, a Python notebook) needs levels at display rate without a round trip per frame. The meter layout is a block of shared memory described by a descriptor, written by the audio side with a sequence lock and read by any process that maps it. Ballistics (peak hold, decay) are part of the contract, so every reader shows the same thing. A small C header lets non-Rust readers join in.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/aethergate-audio-platform#readme) for current interfaces.
:::

```rust
use aethergate::{AudioDevice, CpalBackend, DeviceConfig, IoCallback, IoTime};

struct Player { /* your engine */ }

impl IoCallback for Player {
    // Called on the device's realtime thread: no allocation, no lock, no blocking.
    fn process(&mut self, input: &[&[f32]], output: &mut [&mut [f32]], time: &IoTime) {
        self.render(output, time.sample_position);
    }
}

let mut device = CpalBackend::default_output()?;
let running = device.open(&DeviceConfig { sample_rate: 48_000, block: 256, ..Default::default() },
                          Box::new(Player::new()))?;
// Dropping `running` stops the device.
```

Swap `CpalBackend` for `FakeDevice` in a test and the same engine runs with no sound card, block by block, under your control.

Meters, from the reading side:

```rust
let meters = aethergate::meters::Reader::open(&shared_name, &expected_layout)?;
let level = meters.group("tracks").get(3)?;   // peak and RMS, already with ballistics
```

## How it fits in the ecosystem

Aethergate is in the **sound and devices** row. Dependencies point down, never up.

**Below it:** [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for the realtime floor (thread priority and floating-point modes are set before your callback runs), and cpal behind a feature.

**Above it:**

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) runs its graph inside Aethergate's callback.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) chooses and configures the device, and captures recordings through it.
- [Glyphwork](/components/glyphwork-audio-ui/) ([repo](https://github.com/signalsandsorcery/glyphwork-audio-ui)) meter widgets, and any other user interface, read the shared-memory meters.
- [Cantrips](/components/cantrips-audio-dsp/) meters feed the same layout.

**What it deliberately doesn't do:** no processing (it moves buffers; the graph fills them), no replacing cpal (cpal stays the portable backend), no MIDI hardware (crates such as midir), and no file I/O (that is [Scriptorium](/components/scriptorium-audio-media/)).

<LayerStack current="aethergate-audio-platform"/>

<ComponentTable current="aethergate-audio-platform"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/aethergate-audio-platform#readme) for the implementation, supported targets and current build instructions.

Target platforms: macOS, Windows and Linux through cpal, with the optional CoreAudio backend on macOS. Web Audio as a backend (an audio worklet calling the same trait) is a later exploration.

## Links

- Repository: [github.com/signalsandsorcery/aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform) ([README](https://github.com/signalsandsorcery/aethergate-audio-platform#readme), [LICENSE](https://github.com/signalsandsorcery/aethergate-audio-platform/blob/main/LICENSE))
- Depends on: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core)
- Used by: [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine), [glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
