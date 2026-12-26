---
title: "Glyphwork: audio widgets in TypeScript"
description: "Glyphwork is a set of audio widgets for web pages: a knob, a fader, a slider, a pan control, a level meter, a transport display, piano keys, a piano roll, a curve lane and waveforms. No dependencies. MIT-licensed."
---

<ComponentHero repo="glyphwork-audio-ui"/>

# Glyphwork

**Knobs, faders, meters, piano keys, a piano roll and waveforms for web pages.**

Glyphwork is the component for the familiar controls and displays of an audio application. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="glyphwork-audio-ui"/>

## What it is

Every audio application redraws the same controls: a level meter that doesn't flicker, a fader with a sensible taper, a waveform that zooms smoothly. Glyphwork is a set of these, done once and done carefully.

**What you get today,** in TypeScript with no dependencies, for a browser, Electron or Tauri:

- **Meters:** turn a linear level into decibels and into how full a meter bar is.
- **Transport text:** format bar, beat and tempo as one line.
- **Waveforms:** reduce samples to the lowest and highest value per column.
- **Stems and trigger pads:** work out which stems are heard under mute and solo, and whether a pad is active, waiting or idle.
- **A slider:** the browser's own range input with its value and unit beside it. It works with keys and touch, screen readers speak its value, and a double-click or double-tap goes back to a first value.
- **A knob:** the same input drawn round and turned by dragging up and down, finely with Shift. Both take a scale on which every octave is as wide as the others.
- **Piano keys:** for a mouse, several fingers and the computer's keyboard, with how hard a key was struck. Keys light up when something else plays.
- **A line view:** a wave or a filter's curve, sharp on dense screens.
- **A piano roll:** notes on a grid that a person draws, moves, lengthens and shapes, with a mouse, with fingers and with the keyboard.
- **A fader and a level meter** as on a mixing desk: the fader is fine around 0 dB, the meter shows average, peak and overload.
- **A pan control:** a short bar that fills from its middle to the side. It is pulled sideways, finely with Shift, holds on to the middle for a moment, and says "left 30" on screen and to a screen reader.
- **A transport display:** bar, beat and time in digits that stand still while they count.
- **A curve lane:** the points of a curve over time, for automation.
- **A waveform view:** a recording at any zoom, with a stretch that a hand marks and a play head.

See them at work: the knob, the keys and the line view in [build your own synth](/examples/build-your-own-synth/), the fader and the meter in the [mixer](/examples/mixer/), the piano roll in the [piano roll](/examples/piano-roll/), the curve lane in [automation](/examples/automation/). The pan control and the transport display are new and in no example yet. The examples run in Chrome and in WebKit, Safari's engine; Firefox and real phones are next on our list.

## Usage example

It is not on npm yet, and you don't need npm to try it. Copy the widget you want from [dist/parts](https://github.com/signalsandsorcery/glyphwork-audio-ui/tree/main/dist/parts) next to your page, or take [dist/glyphwork.js](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/dist/glyphwork.js), which has them all. Save this as a page and turn the knob:

```html
<!DOCTYPE html>
<input id="cutoff" type="range" min="20" max="20000" value="1000" aria-label="Filter">
<output id="cutoffText" for="cutoff"></output>
<script src="knob.js"></script>
<script>
  Glyphwork.bindKnob(document.querySelector("#cutoff"), document.querySelector("#cutoffText"), {
    unit: "Hz",
    home: 1000, // where a double-click goes back to
    scale: Glyphwork.ratioScale(20, 20000), // every octave as wide as the others
    onInput: (value) => console.log("the filter opens to", value),
  });
</script>
```

In a TypeScript project, import from your local copy of [`src/index.ts`](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/src/index.ts) (Glyphwork is not published on npm yet, so do not use a bare `@signalsandsorcery/glyphwork` package specifier):

::: tip Checked against source
Checked against [src/index.ts](https://github.com/signalsandsorcery/glyphwork-audio-ui/blob/main/src/index.ts) at commit `fa00fe9`. The API may still change.
:::

```ts
import {
  downsamplePeaks,
  formatTransport,
  isStemAudiblyActive,
  linearToDbfs,
  meterFillRatio,
} from "./glyphwork/index.ts";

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
import { bindSlider } from "./glyphwork/index.ts";

const tempo = bindSlider(document.querySelector("#tempo"), document.querySelector("#tempoText"), {
  unit: "bpm",
  home: 120, // where a double-click goes back to
  onInput: (value) => console.log("the person chose", value),
});
tempo.show(98); // from your application: onInput does not hear of it
```

A pan control and a transport display, for `<input id="pan" type="range" min="-100" max="100" value="0" aria-label="Pan"> <output id="panText"></output>` and an empty `<div id="place"></div>`:

```ts
import { bindPan, bindTransport } from "./glyphwork/index.ts";

const pan = bindPan(document.querySelector("#pan"), document.querySelector("#panText"), {
  onInput: (place) => console.log(place), // -100 is left, 100 is right
});
pan.show(-30); // writes and speaks "left 30"

const place = bindTransport(document.querySelector("#place"));
place.show({ bar: 9, beat: 1, seconds: 16.2 }); // 9.1  0:16
```

The pan control says a place, not a level: how loud each side gets for it is your mixer's rule. Call the display's `show` for each picture of the screen; it touches the page only when a digit changes.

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
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
