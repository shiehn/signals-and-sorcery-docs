---
title: "What Works Today in the Rust Audio Components"
description: "Which capabilities work on macOS, Windows, Linux, the web, iOS and Android today, with the test that shows each one, and which are not built yet."
sidebar: false
---

# What works today

One row for each thing people ask about first. Checked on 2026-12-24 against the main branch of each repository.

- **Tested** links to automated tests, which the repository's CI is set up to run on that platform. Open the repository's Actions tab for the latest result.
- **Builds** means that the code compiles for that platform and no test runs there.
- **No** means that it is not there today, whether or not it is planned.

This page is about the component libraries. For the desktop app, see [Studio](/app/).

## Playing and recording

| | macOS | Windows | Linux | Web | iOS | Android |
| --- | --- | --- | --- | --- | --- | --- |
| **Audio output** ([Aethergate](/components/aethergate-audio-platform/)) | Simulated and real | Simulated and real | Simulated and real | By hand | Simulator | Emulator |
| **Audio input** (Aethergate) | Simulated | Simulated and real | No real run yet | No | No | No |
| **ASIO, WASAPI exclusive** | | Not run yet | | | | |
| **Crash-safe recording to disk** ([Scriptorium](/components/scriptorium-audio-media/)) | [Tested](https://github.com/signalsandsorcery/scriptorium-audio-media/blob/main/crates/scriptorium-record/tests/kill.rs) | Tested | Tested | Builds | Builds | Builds |
| **WAV, RF64 and AIFF** (Scriptorium) | [Tested](https://github.com/signalsandsorcery/scriptorium-audio-media/tree/main/crates/scriptorium-codec/tests) | Tested | Tested | Tested in Chrome | Builds | Builds |
| **MIDI files and MIDI devices** | No | No | No | No | No | No |

**Simulated** means automated tests on a simulated device, on Linux also with a [JACK server](https://github.com/signalsandsorcery/aethergate-audio-platform/blob/main/crates/aethergate-cpal/tests/linux_jack.rs). **Real** means that it has [run on a real device](https://github.com/signalsandsorcery/aethergate-audio-platform/blob/main/docs/real-devices.md). **By hand** means that a [metronome example](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/main/crates/aethergate-web/examples/metronome) was tried in Chrome and WebKit; no automated test plays sound in a browser.

No test has yet measured the sound that leaves a real device against a reference.

## Timing and mixing

| | macOS, Windows, Linux | Web | iOS, Android |
| --- | --- | --- | --- |
| **Plug-in delay compensation** ([Leyline](/components/leyline-audio-graph/)) | [Tested](https://github.com/signalsandsorcery/leyline-audio-graph/blob/main/crates/leyline/tests/delay.rs) | Builds | Builds |
| **Sample-accurate notes and automation** ([Procession](/components/procession-timeline-engine/)) | [Tested](https://github.com/signalsandsorcery/procession-timeline-engine/blob/main/crates/procession/tests/exact.rs) | Builds | Builds |
| **Follow rules: what plays after a clip or scene** (Procession) | [Tested](https://github.com/signalsandsorcery/procession-timeline-engine/blob/main/crates/procession/tests/follow.rs) | Builds | Builds |
| **Compressor, limiter, EQ and meters** ([Cantrips](/components/cantrips-audio-dsp/)) | [Tested](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/main/crates/cantrips/tests) | Tested in Chrome | Builds |

## Plug-ins

| | macOS (Apple silicon) | Windows (x86-64) | Linux (x86-64) |
| --- | --- | --- | --- |
| **VST3 hosting** ([Summoner](/components/summoner-plugin-host/)) | [Tested](https://github.com/signalsandsorcery/summoner-plugin-host/blob/main/crates/summoner-format-vst3/tests/lab_vst3.rs) | Tested | Tested |
| **Audio Unit hosting** (Summoner) | [Tested](https://github.com/signalsandsorcery/summoner-plugin-host/blob/main/crates/summoner-host/tests/au.rs) | | |
| **CLAP hosting** | Planned | Planned | Planned |

These tests use the repository's own small plug-ins. Try the commercial plug-ins you need before you rely on them. Summoner does not run on the web, iOS or Android.

## Projects and interface

| | Today |
| --- | --- |
| **Crash-safe project saving** ([Tapestry](/components/tapestry-session-model/)) | [Tested](https://github.com/signalsandsorcery/tapestry-session-model/blob/main/crates/tapestry-store/tests/crash_commit.rs) on macOS, Windows and Linux with simulated crashes: an interrupted save leaves the old project or the new one |
| **Tracks, clips and undo as a model** (Tapestry) | Planned |
| **Interface helpers** ([Glyphwork](/components/glyphwork-audio-ui/)) | Small TypeScript functions for meters, transport text and waveform peaks, and seven widgets: a slider, a knob, a fader, piano keys, a piano roll, a level meter and a line view |
| **Waveform views** (Glyphwork) | Planned |

Something here is wrong or out of date? Open an issue in the component's repository.
