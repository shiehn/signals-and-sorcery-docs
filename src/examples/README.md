---
title: "Example audio apps in Rust"
description: "Small, complete audio apps built from the published Signals & Sorcery Rust crates. Play them in the browser and read their source."
---

# Example audio apps

A blueprint is a complete small app built only from the published Signals & Sorcery Rust crates, so you can read it, copy it and start your own from it.

## Drum machine

<a href="/examples/drum-machine/"><img src="/examples/drum-machine/drum-machine.jpg" width="1200" height="630" style="height:auto" alt="The drum machine playing a beat: eight drums by sixteen steps, with tempo, swing and volume"></a>

Eight drums, sixteen steps, swing, 4/4 or 7/8. Tempo and pattern can change while it plays. The engine is Rust, compiled to WebAssembly, and runs in the page. The whole app is one file that loads nothing else and sends nothing.

<div class="music-actions"><a class="music-button primary" href="/examples/drum-machine/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Source:** [the drum machine on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/05-all-platform-drum-machine). It also runs in a terminal.

### How it is made

| Part of the app | Component |
| --- | --- |
| Playing the drum sounds, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Steps, and changes on the right frame | [Procession](/components/procession-timeline-engine/) (`procession`) |
| Tempo, swing and meter | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Messages between the controls and the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The terminal version adds `aethergate-cpal` for the sound device, `runecraft-rt` for its audio thread, and [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) to write a WAV file.

## Count-in recorder

A metronome counts in, the input is recorded from the downbeat and lined up with what was heard. Every missing frame is counted and named. It runs in a terminal and has no web page.

- **Built with:** [Orrery](/components/orrery-musical-time/), [Aethergate](/components/aethergate-audio-platform/), [Runecraft](/components/runecraft-audio-core/), [Cantrips](/components/cantrips-audio-dsp/) and [Scriptorium](/components/scriptorium-audio-media/).
- **Source:** [the count-in recorder on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/06-count-in-recorder).

## Make your own

Every example is in the [blueprints repository](https://github.com/signalsandsorcery/blueprints), and each has a self-test that needs no sound card. To choose libraries for your own app, see [Build custom audio apps with Rust](/build-audio-apps/).
