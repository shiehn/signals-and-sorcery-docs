---
title: "Glyphwork: audio UI widgets (meters, knobs, faders)"
description: "Glyphwork (planned) is a set of audio UI widgets: level meters, knobs, faders, waveform views and a piano roll, TypeScript first. MIT-licensed."
---

<ComponentHero repo="glyphwork-audio-ui"/>

# Glyphwork

**Generic audio UI widgets: meters, knobs, faders, waveforms.**

Glyphwork is the component that provides the familiar controls and displays of an audio application. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="glyphwork-audio-ui"/>

## What it is

Every audio application redraws the same controls: a level meter that doesn't flicker, a knob that drags the right way, a fader with a sensible taper, a waveform that zooms smoothly. Glyphwork is a set of these widgets, done once and done carefully:

- **Level meters**: peak and RMS, with peak hold and clip indicators, fed by data rather than by polling.
- **Knobs and sliders**: drag, fine adjust, double-click to reset, keyboard and scroll, with value formatting from the parameter's own units.
- **Faders and pan controls**: decibel tapers that match the mixer's law.
- **Waveform views**: precomputed peaks at any zoom, with selection and a play head.
- **A piano roll**: notes on a grid, with selection, moving, resizing and velocity.
- **Transport displays**: bars, beats and time, from the engine's transport.

The first target is web technology (TypeScript, for browser and Electron user interfaces). A Rust-native widget set may follow if Rust user interfaces ask for it.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/glyphwork-audio-ui#readme) for current interfaces.
:::

```tsx
import { LevelMeter, Knob, Fader, WaveformView } from "glyphwork";

<LevelMeter source={meters.track(3)} />
<Knob param={cutoff} onChange={(v) => client.setParam(cutoff.id, v)} />
<Fader valueDb={-6} law="mixer" onChange={(db) => client.call("intent.apply", setVolume(track, db))} />
<WaveformView peaks={peaks} playhead={position} onSelect={(range) => setSelection(range)} />
```

Widgets take display data in and emit editing intentions out. A piano roll doesn't change notes itself: it says "move these notes by one beat", and your application (or an adapter over [Grimoire](/components/grimoire-daw-engine/)'s protocol) turns that into an edit.

## How it fits in the ecosystem

Glyphwork is in the **extend and display** row, beside [Familiar](/components/familiar-plugin-sdk/). It needs no other component to run. Dependencies point down, never up.

**Below it** (optional, when used with the rest of Signals & Sorcery):

- its meters read [Aethergate](/components/aethergate-audio-platform/) ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform))'s shared-memory meters;
- its waveforms draw [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media))'s peaks;
- its edits go through [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine))'s protocol.

**Beside it:** [Familiar](/components/familiar-plugin-sdk/) ([repo](https://github.com/signalsandsorcery/familiar-plugin-sdk)) panels use it for their controls.

**Above it:** your user interface.

**What it deliberately doesn't do:** no audio, no application framework (it is widgets, not a layout system or a state manager), and no engine logic (it reports what the user did; it doesn't decide what an edit means).

<LayerStack current="glyphwork-audio-ui"/>

<ComponentTable current="glyphwork-audio-ui"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/glyphwork-audio-ui#readme) for the implementation, supported targets and current build instructions.

Anywhere a modern browser engine runs: macOS, Windows, Linux and the web. Keyboard control, focus and screen reader labels are part of each widget, and colours, sizes and fonts are themeable tokens.

## Links

- Repository: [github.com/signalsandsorcery/glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui) ([README](https://github.com/signalsandsorcery/glyphwork-audio-ui#readme), [LICENSE](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/LICENSE))
- Reads from: [aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform), [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- Beside it: [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
