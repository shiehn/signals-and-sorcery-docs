---
title: "Glyphwork: audio UI helpers in TypeScript"
description: "Glyphwork is a set of TypeScript helpers for audio user interfaces: meter scaling, transport text and waveform peaks, and the first widgets: a slider, a knob, piano keys and a line view. More are planned. MIT-licensed."
---

<ComponentHero repo="glyphwork-audio-ui"/>

# Glyphwork

**Audio UI helpers in TypeScript, and the first widgets: a slider, a knob, piano keys and a line view. More are planned.**

Glyphwork is the component for the familiar controls and displays of an audio application. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="glyphwork-audio-ui"/>

## What it is

Every audio application redraws the same controls: a level meter that doesn't flicker, a fader with a sensible taper, a waveform that zooms smoothly. Glyphwork is meant to be a set of these, done once and done carefully.

**What exists today** is TypeScript types and small functions with no dependencies, for a browser, Electron or Tauri:

- **Meters:** turn a linear level into decibels and into how full a meter bar is.
- **Transport:** format bar, beat and tempo as text.
- **Waveforms:** reduce samples to the lowest and highest value per column.
- **Stems and trigger pads:** work out which stems are heard under mute and solo, and whether a pad is active, waiting or idle.
- **A slider:** the browser's own range input with its value and unit beside it. It works with keys and touch, screen readers speak its value, and a double-click or double-tap goes back to a first value.
- **A knob:** the same input drawn round and turned by dragging up and down, finely with Shift. Both take a scale on which every octave is as wide as the others.
- **Piano keys:** for a mouse, several fingers and the computer's keyboard, with how hard a key was struck. Keys light up when something else plays.
- **A line view:** a wave or a filter's curve, sharp on dense screens.

The knob, the keys and the line view are in the [build your own synth](/examples/build-your-own-synth/) example, and the slider is in most of the [others](/examples/). They were tried there in Chrome and in WebKit (Safari's engine), not yet in Firefox or on a real phone.

**A piano roll** is in the repository too: notes on a grid that a person draws, moves, lengthens and shapes, with a mouse, with fingers and with the keyboard. **A fader and a level meter** as on a mixing desk are there as well: the fader is fine around 0 dB, the meter shows average, peak and overload. Examples with both are on their way.

**Planned:** waveform views.

## Usage example

::: tip Runs as shown
Checked against [src/index.ts](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/src/index.ts) at commit `bcb0cdd`. The API may still change.
:::

```ts
import {
  downsamplePeaks,
  formatTransport,
  isStemAudiblyActive,
  linearToDbfs,
  meterFillRatio,
} from "@signalsandsorcery/glyphwork";

// A meter for a peak of 0.5: about -6 dBFS, so the bar is 90 % full.
console.log(linearToDbfs(0.5).toFixed(1), meterFillRatio(0.5).toFixed(2)); // -6.0 0.90

// The transport as text.
console.log(formatTransport({ playing: true, bar: 9, beat: 1, bpm: 120 })); // 9.1 @ 120.0 BPM

// One second of a 440 Hz tone as 200 columns of a waveform.
const tone = Float32Array.from({ length: 48_000 }, (_, i) => Math.sin((2 * Math.PI * 440 * i) / 48_000));
console.log(downsamplePeaks(tone, 200).length); // 200

// With one stem soloed, the others are silent.
const drums = { muted: false, soloed: true };
const bass = { muted: false, soloed: false };
console.log(isStemAudiblyActive(bass, [drums, bass])); // false
```

The slider binds to elements of your page, here `<output id="tempoText" for="tempo"></output> <input id="tempo" type="range" min="30" max="300">`:

```ts
import { bindSlider } from "@signalsandsorcery/glyphwork";

const tempo = bindSlider(document.querySelector("#tempo"), document.querySelector("#tempoText"), {
  unit: "bpm",
  home: 120, // where a double-click goes back to
  onInput: (value) => console.log("the person chose", value),
});
tempo.show(98); // from your application: onInput does not hear of it
```

Helpers take display data in. Editing goes the other way: a control reports what the user did as a `GlyphworkIntent`, and your application decides what that edit means.

## How it fits in the ecosystem

Glyphwork is in the **extend and display** row, beside [Familiar](/components/familiar-plugin-sdk/). It needs no other component to run. Dependencies point down, never up.

**Below it:** nothing. One connection is planned: edits that go through [Grimoire](/components/grimoire-daw-engine/)'s protocol. For levels, an application passes in the numbers of a meter such as those in [Cantrips](/components/cantrips-audio-dsp/).

**Beside it:** [Familiar](/components/familiar-plugin-sdk/) ([repo](https://github.com/signalsandsorcery/familiar-plugin-sdk)) panels are meant to use it for their controls.

**Above it:** your user interface.

**What it deliberately doesn't do:** no audio, no application framework (no layout system or state manager), and no engine logic (it reports what the user did; it doesn't decide what an edit means).

<LayerStack current="glyphwork-audio-ui"/>

<ComponentTable current="glyphwork-audio-ui"/>

## Status

<ComponentStatus repo="glyphwork-audio-ui"/>

## Links

- Repository: [github.com/signalsandsorcery/glyphwork-audio-ui](https://github.com/signalsandsorcery/glyphwork-audio-ui) ([README](https://github.com/signalsandsorcery/glyphwork-audio-ui#readme), [LICENSE](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/LICENSE))
- Depends on: no other component
- Beside it: [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
