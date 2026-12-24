---
title: "Example audio apps in Rust"
description: "Small, complete audio apps built from the published Signals & Sorcery Rust crates. Play them in the browser and read their source."
---

# Example audio apps

A blueprint is a complete small app built only from the published Signals & Sorcery Rust crates, so you can read it, copy it and start your own from it.

**Click and play:** [drum machine](/examples/drum-machine/) · [music theory explorer](/examples/music-theory-explorer/) · [media player](/examples/media-player/) · [wave editor](/examples/wave-editor/) · [adaptive soundtrack](/examples/adaptive-soundtrack/) · [build your own synth](/examples/build-your-own-synth/) · [sampler](/examples/sampler/) · [sound check](/examples/sound-check/)

## In your browser

Nothing to install and no account. Each app is one page, and each has its source and a tutorial.

### Drum machine

<a href="/examples/drum-machine/"><img src="/examples/drum-machine/drum-machine.jpg" width="1200" height="630" style="height:auto" alt="The drum machine playing a beat: eight drums by sixteen steps, with tempo, swing and volume"></a>

Eight drums, sixteen steps, swing, 4/4 or 7/8. Four kits, three of them made of our own drum samples. Shuffle gives one drum, or all of them, another sound while the beat goes on, and Undo brings the last one back. Tempo, pattern and sounds can change while it plays. The engine is Rust, compiled to WebAssembly, and runs in the page. The whole app is one file that loads nothing else and sends nothing.

<div class="music-actions"><a class="music-button primary" href="/examples/drum-machine/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Source:** [the drum machine on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/05-all-platform-drum-machine). It also runs in a terminal.
- **Tutorial:** [build it in nine steps](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/05-all-platform-drum-machine/TUTORIAL.md), one component at a time, each with something to hear or see.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Reading the drum samples | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Playing the drum sounds, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Steps, and changes on the right frame | [Procession](/components/procession-timeline-engine/) (`procession`) |
| Tempo, swing and meter | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Messages between the controls and the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The terminal version adds `aethergate-cpal` for the sound device and `runecraft-rt` to guard its audio thread. It can also write the beat to a WAV file, with Scriptorium.

### Music theory explorer

<a href="/examples/music-theory-explorer/"><img src="/examples/music-theory-explorer/music-theory-explorer.jpg" width="1200" height="630" style="height:auto" alt="The music theory explorer: the seven chords of C major, a piano, and G leading home to C"></a>

Press a chord, hear it, and see which chords it leads to and why. Twelve keys, five scales, chords of three or four notes. Put up to eight bars in a loop, each with its own chord and meter, and share it by link. The tone is made from plain arithmetic, so there are no sound files.

<div class="music-actions"><a class="music-button primary" href="/examples/music-theory-explorer/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Source:** [the music theory explorer on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/12-music-theory-explorer). It also runs in a terminal.
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/12-music-theory-explorer/TUTORIAL.md), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| The bars in a loop, and changes while they play | [Procession](/components/procession-timeline-engine/) (`procession`) |
| Tempo, and a meter for every bar | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Playing the tones, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Messages between the controls and the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The chords, their names and what leads where are the app's own part: plain Rust that you can read and change.

### Media player

<a href="/examples/media-player/"><img src="/examples/media-player/media-player.jpg" width="1200" height="630" style="height:auto" alt="The media player: the wave of a file with a stretch marked to repeat, and a list of three files"></a>

Open some WAV or AIFF files and play them: no gap between them, no click when you jump, and any stretch repeats. Your files stay on your device. Three small pieces are in the list to begin with.

<div class="music-actions"><a class="music-button primary" href="/examples/media-player/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** MP3, FLAC and `.sasplay` songs, and files longer than 20 minutes.
- **Source:** [the media player on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/03-media-player). It also runs in a terminal.
- **Tutorial:** [build it in seven steps](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/03-media-player/TUTORIAL.md), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Playing a file from any frame, sample rates, and the loudness meter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading WAV and AIFF | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Files and orders to the audio thread | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

What plays next, and on which frame, is the app's own part.

### Wave editor

<a href="/examples/wave-editor/"><img src="/examples/wave-editor/wave-editor.jpg" width="1200" height="630" style="height:auto" alt="The wave editor: a guitar take with a noise marked to be deleted"></a>

Cut, copy, paste, fade and repair a recording, down to the single sample. Every step can be undone exactly, and your files stay on your device. A take with things to repair is open to begin with.

<div class="music-actions"><a class="music-button primary" href="/examples/wave-editor/">Try it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** MP3 and FLAC, and files longer than about ten minutes.
- **Source:** [the wave editor on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/01-wave-editor). It also runs in a terminal.
- **Tutorial:** [build it in seven steps](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/01-wave-editor/TUTORIAL.md), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Reading WAV and AIFF, saving WAV | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Sample rates, and the largest sample for Normalize | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Each new edit to the audio thread | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The list of pieces that makes up an edit, and Undo, are the app's own part.

### Adaptive soundtrack

<a href="/examples/adaptive-soundtrack/"><img src="/examples/adaptive-soundtrack/adaptive-soundtrack.jpg" width="1200" height="630" style="height:auto" alt="The adaptive soundtrack: a map with a camp, a forest, a ravine and a keep, and a wolf coming near"></a>

Walk across a small map. Each place has its own music, and the music follows you: it changes on the bar, over a bridge written for the place you enter. Wake the wolf, and a layer of danger fades in as it comes near. This is how music can follow a game.

<div class="music-actions"><a class="music-button primary" href="/examples/adaptive-soundtrack/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** `.sasplay` songs from Studio. The page plays the app's own song; in a terminal it can also play a folder with sounds of your own.
- **Source:** [the adaptive soundtrack on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/13-adaptive-soundtrack). It also runs in a terminal.
- **Tutorial:** [build it in eleven steps](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/13-adaptive-soundtrack/TUTORIAL.md), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| The song as a file: places, layers and bridges | [Runepact](https://github.com/signalsandsorcery/runepact-contract) (`runepact`) |
| When a place is left, and over which bridge | [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) (`wayfinder-music`) |
| On which frame a bar begins | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Twenty layers, filters and echoes in the right order | [Leyline](/components/leyline-audio-graph/) (`leyline-audio-graph`) |
| Playing the layers, the filter, the echo and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading and writing the sounds | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The map, the walking, the wolf and the music itself are the app's own part.

### Build your own synth

<a href="/examples/build-your-own-synth/"><img src="/examples/build-your-own-synth/build-your-own-synth.jpg" width="1200" height="630" style="height:auto" alt="The synth: knobs for oscillator, filter, envelope, LFO and voices, the wave and the filter's curve, and piano keys"></a>

A classic synthesizer to play and to change: an oscillator with four waves, noise, a filter with cutoff and resonance, an envelope and an LFO. Play chords, or one voice that glides. You write one voice, about fifty lines of Rust, and the synth kit makes it an instrument: sixteen notes at once, knobs that never click, and every note on its exact frame.

<div class="music-actions"><a class="music-button primary" href="/examples/build-your-own-synth/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** effects, a second oscillator, a MIDI keyboard, and saving a sound.
- **Source:** [the synth on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/32-build-your-own-synth). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in eleven steps](https://github.com/signalsandsorcery/blueprints/blob/main/next/32-build-your-own-synth/TUTORIAL.md): first the voice, then the app around it.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Oscillator, noise, filter, envelope, LFO, and the frame that makes one voice an instrument | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| Knobs, piano keys and the two drawings | [Glyphwork](/components/glyphwork-audio-ui/) |
| Keys and knobs on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

How the parts are joined to one voice, and the table of knobs, are the app's own part. Change them and you have a synth of your own.

### Sampler

<a href="/examples/sampler/"><img src="/examples/sampler/sampler.jpg" width="1200" height="630" style="height:auto" alt="The sampler: the wave of a reed with a green stretch that repeats, the join drawn large, sliders for fades and tuning, and piano keys"></a>

Drop a sound onto the page and play it over the keys. Set where it starts and ends, and let a part of it repeat while a key is held. "Find a smooth loop" moves the end to where the join is heard least, and the page draws the join so that you can see it. Three sounds come with it, and your own WAV and AIFF files stay on your device.

<div class="music-actions"><a class="music-button primary" href="/examples/sampler/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** more than one sound at a time, FLAC and MP3 files, a MIDI keyboard, and saving what you made.
- **Source:** [the sampler on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/27-sampler). It also runs in a terminal.
- **Tutorial:** [build it in seven steps](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/27-sampler/TUTORIAL.md), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| A pitch, a loop and fades for each key, 48 notes at once, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading WAV and AIFF files, a quarter of a second at a time | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Keys, sounds and settings on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| The sliders | [Glyphwork](/components/glyphwork-audio-ui/) |

Finding a smooth loop, the tune and the three sounds are the app's own part.

### Sound check

<a href="/examples/sound-check/"><img src="/examples/sound-check/sound-check.jpg" width="1200" height="630" style="height:auto" alt="The sound check counting down, with a quiet tone and no late call so far"></a>

How steady is the audio of this phone or computer? Press one button. A quiet tone plays for half a minute, and then you read whether there was a gap, whether the audio was ever late, and how long the sound takes to the loudspeaker. The result is a text that you can copy, and nothing is sent anywhere.

<div class="music-actions"><a class="music-button primary" href="/examples/sound-check/">Check it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **What it cannot do:** it does not listen, so it does not notice a loudspeaker that is turned off.
- **Source:** [the sound check on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/17-sound-check). It also runs in a terminal.
- **Tutorial:** [build it in five steps](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/17-sound-check/TUTORIAL.md).

#### How it is made

| Part of the app | Component |
| --- | --- |
| The audio callback, and its count of late calls | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| A tone that comes and goes with no click | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |

What the figures mean, as a sentence and as a text, is the app's own part.

## On your computer

You build these with Rust and run them in a terminal, on macOS, Windows or Linux. The apps above run there too.

### Count-in recorder

A metronome counts in, the input is recorded from the downbeat and lined up with what was heard. Every missing frame is counted and named. It runs in a terminal and has no web page.

- **Built with:** [Orrery](/components/orrery-musical-time/), [Aethergate](/components/aethergate-audio-platform/), [Runecraft](/components/runecraft-audio-core/), [Cantrips](/components/cantrips-audio-dsp/) and [Scriptorium](/components/scriptorium-audio-media/).
- **Source:** [the count-in recorder on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/06-count-in-recorder).
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/06-count-in-recorder/TUTORIAL.md).

### Mastering command line

Give it a folder of songs, and you get the same songs at one loudness, with no peak above the level you choose. It also writes a page on which you switch between before and after while a song plays, both equally loud, so that you hear what the limiter did. Your own files are only read.

- **Reads:** WAV and AIFF, mono and stereo. MP3 and FLAC files in the folder are passed over.
- **Built with:** [Scriptorium](/components/scriptorium-audio-media/) and [Cantrips](/components/cantrips-audio-dsp/).
- **Source:** [the mastering command line on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/15-mastering-command-line).
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/15-mastering-command-line/TUTORIAL.md).

### Plug-in host

Open one instrument or effect that you own, a VST3 plug-in or on a Mac an Audio Unit, play it from the computer keyboard, see its window, and keep its sound in a file. The plug-in runs in a program of its own: when it crashes, the app says so, goes on, and brings the plug-in back with its sound. It runs in a terminal and has no web page.

- **Checked with:** Summoner's own test plug-ins, VST3 on Windows and macOS and Audio Units on macOS, and the self-test on macOS, Windows and Linux. Plug-ins by other makers have not been tried yet.
- **Before you start:** the program that holds the plug-in has to be built once. The README says how.
- **Built with:** [Summoner](/components/summoner-plugin-host/), [Aethergate](/components/aethergate-audio-platform/), [Runecraft](/components/runecraft-audio-core/), [Cantrips](/components/cantrips-audio-dsp/) and [Scriptorium](/components/scriptorium-audio-media/).
- **Source:** [the plug-in host on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/09-plugin-host). It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/next/09-plugin-host/TUTORIAL.md).

## Make your own

Every example is in the [blueprints repository](https://github.com/signalsandsorcery/blueprints), and each has a self-test that needs no sound card. To choose libraries for your own app, see [Build custom audio apps with Rust](/build-audio-apps/).
