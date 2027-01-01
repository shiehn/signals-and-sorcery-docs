---
title: "Build custom audio apps with Rust"
description: "Choose Rust libraries for a custom DAW, audio player, sequencer or VST3 host. Compare what is implemented and try a small musical timing example."
---

# Build custom audio apps with Rust

Lab and Minstrel share Rust libraries that you can use in your own DAW, player, sequencer or plug-in host. [Compare the target platforms](/components/#component-map) to see how the pieces fit together. Use an individual Rust library for timing, DSP or audio I/O, or explore the Grimoire engine if you need several components working together.

## Install

The libraries are Rust crates. You need Rust from [rustup](https://rustup.rs/), version 1.99.1 or newer. On Windows, Rust also needs Microsoft's build tools; rustup offers to install them.

Take a published crate from [crates.io](https://crates.io/) first. For a sequencer that writes its sound to a file:

```sh
cargo add orrery-time procession cantrips scriptorium-codec
```

Each [component's page](/components/) has its own `cargo add` line, and [llms.txt](/llms.txt) lists every published crate with its version. The code in a repository can be ahead of its crate. If you need something newer, add the crate from there with `cargo add <crate> --git <repository>`.

## Choose a starting point

| I’m building | Start with | What to check |
| --- | --- | --- |
| A custom DAW or headless audio engine | [Grimoire](/components/grimoire-daw-engine/) for the engine core and JSON-RPC layer | Check the current workspace and example clients for the methods you need. Project storage is available in [Tapestry](/components/tapestry-session-model/), and the full editable session model is still in development. |
| A VST3 or Audio Unit host | [Summoner](/components/summoner-plugin-host/) for out-of-process plug-in hosting | Apple silicon has VST3 and Audio Unit host coverage. Linux and Windows x86_64 have VST3 lab plug-in coverage. See the repository for third-party plug-in compatibility. |
| A sequencer, looper or clip launcher | [Orrery](/components/orrery-musical-time/) for tempo and musical time, [Procession](/components/procession-timeline-engine/) for timeline events and quantized launches, [Cantrips](/components/cantrips-audio-dsp/) for the sound and [Scriptorium](/components/scriptorium-audio-media/) for the audio file | Get the timing right in a file first, then add a device with [Aethergate](/components/aethergate-audio-platform/). The [drum machine's tutorial](/examples/drum-machine/tutorial/) shows the whole way. |
| An interactive music player | [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) for playback and [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) for musical transitions | Review the [draft file format](https://github.com/signalsandsorcery/runepact-contract) and try the browser preview. Check device support for each target. |
| An audio player, recorder or effects app | [Scriptorium](/components/scriptorium-audio-media/) for file I/O, [Aethergate](/components/aethergate-audio-platform/) for devices, and [Cantrips](/components/cantrips-audio-dsp/) for DSP | Aethergate has desktop output across macOS, Windows and Linux. Check codec and input-device support for your target. |
| A browser audio app | [Grimoire Web](https://github.com/signalsandsorcery/grimoire-daw-engine/tree/main/crates/grimoire-web) for the engine in WebAssembly and an AudioWorklet | Start with its developer build and check the available browser features. For knobs, faders, meters and a piano roll, take [Glyphwork](/components/glyphwork-audio-ui/), and see both ideas at work in the [example apps](/examples/). |

For realtime signal routing, use [Leyline](/components/leyline-audio-graph/). Its graph supports delay compensation and frame-timed events. The [component catalog](/components/) lists all twelve projects and what is ready in each.

The [example apps](/examples/) are complete and small: play the drum machine in your browser, then read its source.

## Run a small Rust audio example

When you need a sequencer to put a note on the right sample, start with the [Orrery tempo-map example](https://github.com/signalsandsorcery/orrery-musical-time/blob/9dbffb5b2e65271396a9f7dd5f95684640b5428f/crates/orrery-time/examples/tempo_map.rs). It changes tempo and time signature and asserts the corresponding sample-frame positions at 48 kHz. It needs Git and Rust via rustup. It runs without an audio device or plug-in.

```sh
git clone https://github.com/signalsandsorcery/orrery-musical-time.git
cd orrery-musical-time
git checkout 9dbffb5b2e65271396a9f7dd5f95684640b5428f
cargo run --locked -p orrery-time --example tempo_map
```

A successful run exits after the assertions pass.

## Write an effect that follows the song

[Build a Rune Charm](/build-audio-apps/rune-charm/): a small effect that knows the beat, with tests that need no sound device.

## Using a coding agent

Give the agent the component repository links, the target operating system and the specific feature you need. Ask it to use the current public API and pin the revisions it tests. For example, “Build an offline Rust sequencer prototype using Orrery for tempo and Procession for timeline events. Add a test for the first event after a tempo change at 48 kHz.”

The [plain-text component index](/llms.txt) summarizes what is available and links to the source. The [GitHub organization](https://github.com/signalsandsorcery) has the current manifests, code and examples.

## License and release status

The audio components are MIT-licensed. Most of them are ready to use, and our own [example apps](/examples/) are made from them. Versions still start with 0, so a new one can rename things; pin the version you build with, and each changelog says what changed. [Signals & Sorcery Lab](/app/) is the separate desktop DAW, with its own release and source-publication status.
