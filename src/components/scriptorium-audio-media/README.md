---
title: "Scriptorium: audio file streaming and recording, Rust"
description: "Scriptorium gets audio in and out of a Rust app: WAV, AIFF, FLAC and MIDI files, a sample store, streaming from disk and crash-safe recording. MIT."
---

<ComponentHero repo="scriptorium-audio-media"/>

# Scriptorium

**WAV, AIFF, FLAC and MIDI files, crash-safe recording, streaming from disk and a sample store.**

Scriptorium is the component that gets audio from files into an engine and from an engine back onto disk. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="scriptorium-audio-media"/>

## What it is

Media answers one question: "give me this range of this source, in time". Scriptorium answers it for files of any size, under a memory limit, without the audio thread ever touching the disk.

- **Codecs.** A small, dependency-free, fuzzed WAV, RF64 and AIFF decoder and a WAV and RF64 encoder, in `scriptorium-codec`.
- **A resident sample store.** Short samples are decoded once and shared between every voice that plays them. Over the memory limit, sounds nobody holds are dropped, least recently used first.
- **Streaming voices.** Long files are read ahead on a background thread into a ring a realtime voice reads from. A seek is a request, not a wait. An underrun is reported, never hidden.
- **Crash-safe recording.** A writer streams a take to disk from a non-realtime thread. After a crash, `recover` finishes the take the next time the app starts. Large takes become RF64 automatically.

**In the repository, newer than the published crate:**

- **The outline of a file.** `extend_outline` in `scriptorium-codec` gives the lowest and highest sample of each stretch, for drawing a waveform.
- **FLAC.** `scriptorium-flac` reads and writes 16 and 24-bit stereo FLAC. It has no published crate yet, and doesn't take mono or more than two channels.

## Usage example

::: tip Compiled code
Copied from the [README](https://github.com/signalsandsorcery/scriptorium-audio-media#readme) at commit `07888ff`, where the repository's tests compile it. The API may still change.
:::

Write one second of a tone to a WAV file:

```rust
use scriptorium_codec::{SampleFormat, encode_wav};
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    // One second of a 440 Hz tone, the same on both sides.
    let tone: Vec<f32> = (0..48_000)
        .map(|n| 0.5 * (n as f32 * 440.0 / 48_000.0 * std::f32::consts::TAU).sin())
        .collect();
    let file = encode_wav(&[&tone, &tone], 48_000, SampleFormat::I24)?;
    std::fs::write("tone.wav", file)?;
    Ok(())
}
```

Decode it once and share it in memory. `scriptorium-store` is not on crates.io yet, so take it from the repository with `cargo add scriptorium-store --git https://github.com/signalsandsorcery/scriptorium-audio-media`:

```rust
use scriptorium_store::Store;
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let store = Store::new(Some(64 * 1024 * 1024)); // at most 64 MB of samples

    // Reads and decodes the file only if it is not in the store yet.
    let tone = store.get_or_decode(&"tone", 2, || std::fs::read("tone.wav"))?;
    let same = store.get(&"tone").ok_or("not stored")?;

    println!("{} frames, {} sound stored", tone.frames(), store.stats().sounds);
    drop((tone, same)); // allowed on the audio thread
    Ok(())
}
```

The README also shows how to stream a long file and how to record a take that survives a crash.

## How it fits in the ecosystem

Scriptorium is in the **sound and devices** row. Dependencies point down, never up.

**Below it:** no other component.

**Above it:**

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) nodes can read its voices.
- [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) decides when a region plays; your application reads that range.
- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) stores media by content.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) uses its codecs in its browser version.

**What it deliberately doesn't do:** no scheduling, no device input (capturing from hardware is [Aethergate](/components/aethergate-audio-platform/)'s job; Scriptorium writes what it is given), no competing codecs beyond the small built-in formats, and no time-stretch of its own.

<LayerStack current="scriptorium-audio-media"/>

<ComponentTable current="scriptorium-audio-media"/>

## Status

<ComponentStatus repo="scriptorium-audio-media"/>

## Links

- Repository: [github.com/signalsandsorcery/scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media) ([README](https://github.com/signalsandsorcery/scriptorium-audio-media#readme), [LICENSE](https://github.com/signalsandsorcery/scriptorium-audio-media/blob/main/LICENSE))
- Depends on: no other component
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- In use: [the drum machine and the count-in recorder](/examples/), small apps you can copy
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
