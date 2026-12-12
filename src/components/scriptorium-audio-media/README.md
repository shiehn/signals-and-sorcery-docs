---
title: "Scriptorium: audio file streaming and recording, Rust"
description: "Scriptorium (planned) gets audio in and out of a Rust engine: WAV, RF64 and AIFF codecs, a sample store, streaming voices and crash-safe recording. MIT."
---

<ComponentHero repo="scriptorium-audio-media"/>

# Scriptorium

**Decode and encode, a sample store, streaming voices, crash-safe recording.**

Scriptorium is the component that gets audio from files into an engine and from an engine back onto disk. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="scriptorium-audio-media"/>

## What it is

Media answers one question: "give me this range of this source, in time". Scriptorium answers it for files of any size, under a memory budget, without the audio thread ever touching the disk.

- **Codecs.** A `Codec` trait. Built in: a small, dependency-free, fuzzed WAV, RF64 and AIFF decoder and a WAV and RF64 encoder (16-bit, 24-bit and 32-bit float). Optional adapters for symphonia (more formats) and rubato (sample-rate conversion).
- **A resident sample store.** Short samples are decoded once and shared between every voice that plays them, under a memory budget with clear eviction rules.
- **Streaming voices.** Long files are read ahead on a background thread into a ring a realtime voice reads from. A seek is a request, not a wait. An underrun is reported, never hidden.
- **Waveform peaks** at several zoom levels, computed off the audio thread.
- **Crash-safe recording.** A take writer streams input to disk from a non-realtime thread, with a sidecar journal. After a crash, the take is recovered up to the last journal point and its header fixed. Large takes become RF64 automatically.
- **Missing media reports** with a reason, so an application can show it or offer to relink.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/scriptorium-audio-media#readme) for current interfaces.
:::

```rust
use scriptorium::{SampleStore, StoreBudget, Stream, TakeWriter, TakeFormat};

// Load short samples into a shared store.
let store = SampleStore::new(StoreBudget::megabytes(512));
let kick = store.load("samples/kick.wav")?;          // decoded once, shared

// Stream a long file into a realtime voice.
let (mut feeder, mut voice) = Stream::open("stems/vocals.wav", 48_000.0)?;
std::thread::spawn(move || feeder.run());             // reads ahead off the audio thread
// audio thread: voice.read(&mut out) never blocks; a miss is counted and reported

// Record a take.
let mut take = TakeWriter::create("takes/take-01.wav", TakeFormat::f32(2, 48_000))?;
take.write_from(&capture_ring)?;                      // on a writer thread
take.finish()?;

// After a crash:
let recovered = scriptorium::recover("takes/take-01.wav")?;
```

## How it fits in the ecosystem

Scriptorium is in the **sound and devices** row. Dependencies point down, never up.

**Below it:** [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for rings and thread rules.

**Above it:**

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph))'s players read its voices.
- [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)) decides when a region plays and asks for that range.
- [Tapestry](/components/tapestry-session-model/) ([repo](https://github.com/signalsandsorcery/tapestry-session-model)) refers to media by content.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) runs recording and bounces through it.
- [Glyphwork](/components/glyphwork-audio-ui/) waveform views draw its peaks.

**What it deliberately doesn't do:** no scheduling, no device input (capturing from hardware is [Aethergate](/components/aethergate-audio-platform/)'s job; Scriptorium writes what it is given), no competing codecs beyond the small built-in formats, and no time-stretch of its own.

<LayerStack current="scriptorium-audio-media"/>

<ComponentTable current="scriptorium-audio-media"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/scriptorium-audio-media#readme) for the implementation, supported targets and current build instructions.

Target platforms: macOS, Windows and Linux. A WebAssembly build that decodes into Web Audio buffers is a later exploration.

## Links

- Repository: [github.com/signalsandsorcery/scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media) ([README](https://github.com/signalsandsorcery/scriptorium-audio-media#readme), [LICENSE](https://github.com/signalsandsorcery/scriptorium-audio-media/blob/main/LICENSE))
- Depends on: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core)
- Used by: [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine), [tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine), [glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
