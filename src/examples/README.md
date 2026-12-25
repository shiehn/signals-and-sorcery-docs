---
title: "Example audio apps in Rust"
description: "Small, complete audio apps built from the published Signals & Sorcery Rust crates. Play them in the browser and read their source."
---

# Example audio apps

Small music apps that play in your browser, with nothing to install and no account. New here? Begin with the [drum machine](/examples/drum-machine/): choose a style and press Play.

**Click and play:** [drum machine](/examples/drum-machine/) · [music theory explorer](/examples/music-theory-explorer/) · [media player](/examples/media-player/) · [wave editor](/examples/wave-editor/) · [adaptive soundtrack](/examples/adaptive-soundtrack/) · [build your own synth](/examples/build-your-own-synth/) · [looper](/examples/looper/) · [slow-downer](/examples/slow-downer/) · [patch bay](/examples/patch-bay/) · [sampler](/examples/sampler/) · [piano roll](/examples/piano-roll/) · [play it in](/examples/play-it-in/) · [best take](/examples/best-take/) · [tracks from disk](/examples/tracks-from-disk/) · [tempo track](/examples/tempo-track/) · [song from text](/examples/song-from-text/) · [demo tape](/examples/demo-tape/) · [arranger](/examples/arranger/) · [pedalboard](/examples/pedalboard/) · [mixer](/examples/mixer/) · [automation](/examples/automation/) · [clip launcher](/examples/clip-launcher/) · [song inspector](/examples/song-inspector/) · [sound check](/examples/sound-check/)

## In your browser

Each app is one page, built only from Signals & Sorcery Rust crates, and each has its source and a tutorial. We call them blueprints: read one, copy it and start your own from it.

### Drum machine

<a href="/examples/drum-machine/"><img src="/examples/drum-machine/drum-machine.jpg" width="1200" height="630" style="height:auto" alt="The drum machine playing a hip hop beat: eight drums in rows, sixteen steps, and a light on the step that sounds"></a>

Eight drums, sixteen steps, swing, 4/4, 3/4 or 6/8. Six styles bring a beat with its own drum sounds: rock, house, hip hop, swing, a waltz and a ballad. Four sets of drum sounds, three of them made of our own samples, go with any beat. Shuffle gives one drum, or all of them, another sound while the beat goes on, and Undo brings the last one back. Tempo, pattern and sounds can change while it plays. The engine is Rust, compiled to WebAssembly, and runs in the page. The whole app is one file that loads nothing else and sends nothing.

<div class="music-actions"><a class="music-button primary" href="/examples/drum-machine/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Source:** [the drum machine on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/05-all-platform-drum-machine). It also runs in a terminal.
- **Tutorial:** [build it in nine steps](/examples/drum-machine/tutorial/), one component at a time, each with something to hear or see.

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
- **Tutorial:** [build it in nine steps](/examples/music-theory-explorer/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| The bars in a loop, and changes while they play | [Procession](/components/procession-timeline-engine/) (`procession`) |
| Tempo, and a meter for every bar | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Playing the tones, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Messages between the controls and the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The piano and the sliders | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The chords, their names and what leads where are the app's own part: plain Rust that you can read and change.

### Media player

<a href="/examples/media-player/"><img src="/examples/media-player/media-player.jpg" width="1200" height="630" style="height:auto" alt="The media player: the wave of a file with a stretch marked to repeat, and a list of three files"></a>

Open some WAV or AIFF files and play them: no gap between them, no click when you jump, and any stretch repeats. The loop has grips at both ends, wide enough for a finger. Your files stay on your device. Three small pieces are in the list to begin with.

<div class="music-actions"><a class="music-button primary" href="/examples/media-player/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** MP3, FLAC and `.sasplay` songs, and files longer than 20 minutes.
- **Source:** [the media player on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/03-media-player). It also runs in a terminal.
- **Tutorial:** [build it in seven steps](/examples/media-player/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Playing a file from any frame, sample rates, and the loudness meter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading WAV and AIFF | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Files and orders to the audio thread | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The wave on the page, and the loop's grips | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

What plays next, and on which frame, is the app's own part.

### Wave editor

<a href="/examples/wave-editor/"><img src="/examples/wave-editor/wave-editor.jpg" width="1200" height="630" style="height:auto" alt="The wave editor: a guitar take with a noise marked to be deleted"></a>

Cut, copy, paste, fade and repair a recording, down to the single sample. The selection has grips at both ends, wide enough for a finger. Shift and a press moves its end, and you can drag on from there. Every step can be undone exactly, and your files stay on your device. A take with things to repair is open to begin with.

<div class="music-actions"><a class="music-button primary" href="/examples/wave-editor/">Try it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** MP3 and FLAC, and files longer than about ten minutes.
- **Source:** [the wave editor on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/01-wave-editor). It also runs in a terminal.
- **Tutorial:** [build it in seven steps](/examples/wave-editor/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Reading WAV and AIFF, saving WAV | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Sample rates, and the largest sample for Normalize | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Each new edit to the audio thread | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The wave on the page, and the selection's grips | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The list of pieces that makes up an edit, and Undo, are the app's own part.

### Adaptive soundtrack

<a href="/examples/adaptive-soundtrack/"><img src="/examples/adaptive-soundtrack/adaptive-soundtrack.jpg" width="1200" height="630" style="height:auto" alt="The adaptive soundtrack: a map with a camp, a forest, a ravine and a keep, and a wolf coming near"></a>

Walk across a small map. Each place has its own music, and the music follows you: it changes on the bar, over a bridge written for the place you enter. Wake the wolf, and a layer of danger fades in as it comes near. This is how music can follow a game.

<div class="music-actions"><a class="music-button primary" href="/examples/adaptive-soundtrack/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** `.sasplay` songs from Studio. The page plays the app's own song; in a terminal it can also play a folder with sounds of your own.
- **Source:** [the adaptive soundtrack on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/13-adaptive-soundtrack). It also runs in a terminal.
- **Tutorial:** [build it in eleven steps](/examples/adaptive-soundtrack/tutorial/), one component at a time.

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
- **Tutorial:** [build it in eleven steps](/examples/build-your-own-synth/tutorial/): first the voice, then the app around it.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Oscillator, noise, filter, envelope, LFO, and the frame that makes one voice an instrument | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| Knobs, piano keys and the two drawings | [Glyphwork](/components/glyphwork-audio-ui/) |
| Keys and knobs on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

How the parts are joined to one voice, and the table of knobs, are the app's own part. Change them and you have a synth of your own.

### Looper

<a href="/examples/looper/"><img src="/examples/looper/looper.jpg" width="1200" height="630" style="height:auto" alt="The looper: four discs, each with a recorded layer as a wave around it and a hand that goes round, above eight pads"></a>

Press Record and play a few notes on the pads: they come round again. Play over them, layer on layer, up to four, and take the last one off while the sound goes on. The pads have only notes that fit, so nothing you play is wrong. After a thousand rounds a layer is still on the very same sample, and where its end meets its beginning you hear nothing.

<div class="music-actions"><a class="music-button primary" href="/examples/looper/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** a microphone or a guitar as the instrument, another tempo under layers that are there, and layers that are kept when you close the page.
- **Source:** [the looper on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/07-looper). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in ten steps](/examples/looper/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Tempo: on which sample every bar begins | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| The pads: drums, bass, keys and strings, and levels that glide | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| The limiter at the way out | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Pads, buttons and empty tapes to the audio thread, used tapes back | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| WAV files, in the terminal | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| The knobs and sliders on the page | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

What is recorded when, which sample comes round when, and how the end meets the beginning are the app's own part.

### Slow-downer

<a href="/examples/slow-downer/"><img src="/examples/slow-downer/slow-downer.jpg" width="1200" height="630" style="height:auto" alt="The slow-downer: the wave of a guitar solo with one bar marked, a large knob for the speed and a smaller one for the pitch"></a>

Open a song and slow it down: the notes stay where they are. Drag across the hard part and it repeats, a little faster each time, until you play it at full speed. The part that repeats has grips at both ends: pull one, or hold Shift and press where it should end. Or keep the speed and move the song up or down by semitones. Your files stay on your device. A solo to practise comes with it.

<div class="music-actions"><a class="music-button primary" href="/examples/slow-downer/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** files other than WAV and AIFF, songs longer than 20 minutes, less than half the speed, and a marked part that is kept when you close the page.
- **Source:** [the slow-downer on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/04-slow-downer). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in ten steps](/examples/slow-downer/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Another speed, another pitch, and a part that repeats without a seam | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading WAV and AIFF files | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Knobs and buttons to the audio thread, and the place in the song back | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The knobs and the wave on the page | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

When a new round begins, and how fast it is, are the app's own part.

### Patch bay

<a href="/examples/patch-bay/"><img src="/examples/patch-bay/patch-bay.jpg" width="1200" height="630" style="height:auto" alt="The patch bay: oscillators, a filter and an echo on a dark table, joined by coloured cables from socket to socket"></a>

Oscillators, filters and echoes, joined with cables. Pull a cable and put it somewhere else while it sounds: nothing clicks, nothing stops, and an echo goes on ringing after its input is gone. A cable that would lead the sound in a circle is refused, and the page says why. Undo takes a change back while it plays.

<div class="music-actions"><a class="music-button primary" href="/examples/patch-bay/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** a keyboard or MIDI to play it with, and modules beyond these three kinds.
- **Source:** [the patch bay on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/19-patch-bay). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in nine steps](/examples/patch-bay/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Every change while it sounds: what is new fades in, what is gone fades out, and every module keeps its memory | [Leyline](/components/leyline-audio-graph/) (`leyline`) |
| The oscillator, the filter, and knobs that glide | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| The echo, and the limiter at the way out | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

What a patch is, which cable may go where, the words for a refusal and the commands are the app's own part.

### Sampler

<a href="/examples/sampler/"><img src="/examples/sampler/sampler.jpg" width="1200" height="630" style="height:auto" alt="The sampler: the wave of a reed with a green stretch that repeats, the join drawn large, sliders for fades and tuning, and piano keys"></a>

Drop a sound onto the page and play it over the keys. Set where it starts and ends, and let a part of it repeat while a key is held. "Find a smooth loop" moves the end to where the join is heard least, and the page draws the join so that you can see it. Three sounds come with it, and your own WAV and AIFF files stay on your device.

<div class="music-actions"><a class="music-button primary" href="/examples/sampler/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** more than one sound at a time, FLAC and MP3 files, a MIDI keyboard, and saving what you made.
- **Source:** [the sampler on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/27-sampler). It also runs in a terminal.
- **Tutorial:** [build it in seven steps](/examples/sampler/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| A pitch, a loop and fades for each key, 48 notes at once, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading WAV and AIFF files, a quarter of a second at a time | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Keys, sounds and settings on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| The piano keys and the sliders | [Glyphwork](/components/glyphwork-audio-ui/) |

Finding a smooth loop, the tune and the three sounds are the app's own part.

### Piano roll

<a href="/examples/piano-roll/"><img src="/examples/piano-roll/piano-roll.jpg" width="1200" height="630" style="height:auto" alt="The piano roll: notes on a grid with piano keys at the side, a line where it plays, and a bar for the strength of each note"></a>

Draw notes, hear them, and change them while they sound. Drag a note that is sounding and it ends at once; make it longer and it sounds on. Only the note you touch changes, all others go on. Up to sixteen bars go round, and a whole drag is one step of Undo. Open a MIDI file, or drop one on the page, change it, and save it as a MIDI file again.

<div class="music-actions"><a class="music-button primary" href="/examples/piano-roll/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** other sounds than the piano, and keeping your notes when the page is closed; it asks before you leave.
- **Source:** [the piano roll on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/26-piano-roll). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in ten steps](/examples/piano-roll/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Every note on its exact place in time, and what a change means for the notes that sound | [Procession](/components/procession-timeline-engine/) (`procession`) |
| Tempo and meter | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| The piano and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| MIDI files, in and out | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-midi`) |
| The grid you draw on, and the sliders | [Glyphwork](/components/glyphwork-audio-ui/) |
| Notes on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The notes, every change to them, Undo and the piano's tone are the app's own part.

### Play it in

<a href="/examples/play-it-in/"><img src="/examples/play-it-in/play-it-in.jpg" width="1200" height="630" style="height:auto" alt="Play it in: four bars with the notes that were played as bars over a beat, a slider that tightens them at 60 percent, and a keyboard drawn below with one key down"></a>

Four bars go round with a beat. What you play over them, with your computer's keys or a finger on the drawn ones, is written where you heard it, and comes round again. Then tighten the timing as far as you like: what you played is kept, so you can always go back. Save the notes as a MIDI file.

<div class="music-actions"><a class="music-button primary" href="/examples/play-it-in/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** more than one instrument, more than four bars, and notes that are kept when you close the page.
- **Source:** [the play it in on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/33-play-it-in). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in eleven steps](/examples/play-it-in/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Which frame was heard as a key went down, and sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| Tempo, and the lines that notes are tightened to | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| The four bars: every note and every click on its frame, also while the notes change | [Procession](/components/procession-timeline-engine/) (`procession`) |
| The instrument, made from one voice | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| Notes and key presses to the audio thread without waiting | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| MIDI files | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-midi`) |
| The sliders and the keys on the page | [Glyphwork](/components/glyphwork-audio-ui/) |

The beat, the instrument's sound, the four bars and the rules for tightening are the app's own part.

### Best take

<a href="/examples/best-take/"><img src="/examples/best-take/best-take.jpg" width="1200" height="630" style="height:auto" alt="Best take: three recordings of the same four bars under each other as waves, with the chosen stretch of each in its colour, and above them the best of all three"></a>

You have played the same four bars three times, and each time something else went wrong. Swipe across the good part of each take, and they become one while you listen. A cut makes no click, and a note that begins on a cut keeps its attack. Hold Alt and press an arrow key to move a cut by a hair; a screen reader hears where it is. Three takes come with it, or open your own: WAV and AIFF files stay on your device. Save writes what you hear.

<div class="music-actions"><a class="music-button primary" href="/examples/best-take/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** recording (the demo tape does that), moving a take in time, and more than three takes.
- **Source:** [best take on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/35-best-take). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in eight steps](/examples/best-take/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| The join at a cut, and pieces with their fades | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading the takes, and saving the result | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Takes and choices on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| A guard that stops the terminal app if its sound thread ever asks for memory | [Runecraft](/components/runecraft-audio-core/) (`runecraft-rt`) |
| The waves with their cuts, and the sliders | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The choice of a stretch from each take, the plan of pieces and the three takes are the app's own part.

### Tracks from disk

<a href="/examples/tracks-from-disk/"><img src="/examples/tracks-from-disk/tracks-from-disk.jpg" width="1200" height="630" style="height:auto" alt="Tracks from disk: 24 long tracks as a grid of small boxes, each with a bar that shows how much of it is read ahead, and above them a slider at 42:14 of an hour"></a>

Up to 24 long recordings together, as long as you like. Only a few seconds of each are in memory; the rest is read while it plays. Go anywhere in the hour and all of them come in on the same frame. A song of 24 tracks and an hour comes with it, made up while it plays. A slider makes the disk slow: tracks that are late fade out, and come back where they should be by then. Or choose your own WAV and AIFF files; they stay on your device.

<div class="music-actions"><a class="music-button primary" href="/examples/tracks-from-disk/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** faders and meters (the mixer has them), files with different sample rates, FLAC and MP3 files.
- **Source:** [tracks from disk on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/36-tracks-from-disk). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in eight steps](/examples/tracks-from-disk/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Each file, played while it is read | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-stream`) |
| Finding the sound in WAV and AIFF files | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| The 5 ms in which the sound falls and rises at a jump | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Play, Stop and jumps on their way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| A guard that stops the terminal app if its sound thread ever asks for memory | [Runecraft](/components/runecraft-audio-core/) (`runecraft-rt`) |
| The sliders | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

Waiting until every track has the new place, what happens when the disk is late, and the made-up song are the app's own part.

### Tempo track

<a href="/examples/tempo-track/"><img src="/examples/tempo-track/tempo-track.jpg" width="1200" height="630" style="height:auto" alt="Tempo track: a line for the tempo drawn over eight bars, with the wave of a drum loop below it"></a>

Draw the tempo over eight bars: points, with the tempo held or ramped between them. A bass line and a drum loop follow while you draw, and the drum loop keeps its pitch. Or drop in a loop of your own: a WAV or AIFF file of 1, 2, 4, 8, 16 or 32 beats.

<div class="music-actions"><a class="music-button primary" href="/examples/tempo-track/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** other metres than four beats in a bar, finding the tempo of a recording by itself, and saving. The drum loop is within 6 ms of its place, not on the frame as the notes are.
- **Source:** [the tempo track on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/37-tempo-track). In a terminal it writes the song as a WAV file. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in ten steps](/examples/tempo-track/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| The tempo map: which frame a place in the bars falls on, also in a ramp | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Every note on its frame | [Procession](/components/procession-timeline-engine/) (`procession`) |
| The loop, slower or faster at its pitch | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| The bass and the sounds of the drums | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| Reading a loop of your own | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| A new tempo line on its way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The tempo line and the wave on the page | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

Steering the loop to its place, the built-in drums and the bass line are the app's own part.

### Song from text

<a href="/examples/song-from-text/"><img src="/examples/song-from-text/song-from-text.jpg" width="1200" height="630" style="height:auto" alt="Song from text: a tune written as a few lines of text, with buttons for its scenes above it and a list of what you can write at the side"></a>

Write a tune as a few lines of text, press Play, and hear it as a song. Press a scene to go there when the one that plays is over. A mistake is named with its line, its column and what was expected there. Save the song as a `.sasplay` file, which Signals & Sorcery players play.

<div class="music-actions"><a class="music-button primary" href="/examples/song-from-text/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** other metres than four beats in a bar, a change of tempo, louder and quieter steps, recorded sounds, and MIDI files.
- **Source:** [the song from text on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/34-song-from-text). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in eleven steps](/examples/song-from-text/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Which frame a beat falls on | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Each line again and again until its scene is full | [Procession](/components/procession-timeline-engine/) (`procession`) |
| The parts of the five sounds, and an instrument for each track | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| All tracks together, each key on its own frame | [Leyline](/components/leyline-audio-graph/) (`leyline-audio-graph`) |
| The scenes, the transitions and the order as one file | [Runepact](https://github.com/signalsandsorcery/runepact-contract) (`runepact-writer`) |
| Playing the song | [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) (`minstrel-engine`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate-web`) |

The text and what it means, the five sounds, and the transitions from every scene to every other are the app's own part.

### Demo tape

<a href="/examples/demo-tape/"><img src="/examples/demo-tape/demo-tape.jpg" width="1200" height="630" style="height:auto" alt="The demo tape: three takes as waves over a beat of four bars, the first one chosen, with sliders for its level, pan and timing"></a>

A beat of four bars goes round, and you record over it: one bar counts in, the next four are your take. There is room for three. Choose the best one, set its level, its place and its timing, and save the four bars as a WAV file. No microphone is needed to try it, a melody of ours or a file of yours can be the take, and nothing you record leaves the page.

<div class="music-actions"><a class="music-button primary" href="/examples/demo-tape/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** takes that sound together, a tempo that changes under a take, and a tape that is kept when you close the page.
- **Source:** [the demo tape on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/20-demo-tape). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in eleven steps](/examples/demo-tape/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| A recording lined up with what was heard, and sound in and out in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| The beat and the takes as clips, their fades, level and pan | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| The drums, the bass, the count-in and the melody | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| Tempo: on which sample a step lies | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| What was recorded, out of the audio thread without waiting | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| WAV files | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| The sliders and the input meter on the page | [Glyphwork](/components/glyphwork-audio-ui/) |

The beat, the melody, the three takes and the rules for them are the app's own part.

### Arranger

<a href="/examples/arranger/"><img src="/examples/arranger/arranger.jpg" width="1200" height="630" style="height:auto" alt="The arranger: coloured clips with their waves on five tracks, a line where it plays, and fades where two clips meet"></a>

Place sounds on a timeline, move them, cut them, repeat them, and pull one over the other so that they fade into each other, all while it plays. Cut anywhere: the parts together sound exactly as before. Seven sounds and a short song come with it, your own WAV and AIFF files stay on your device, and Save writes what you hear as a WAV file.

<div class="music-actions"><a class="music-button primary" href="/examples/arranger/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** saving the arrangement itself (only its sound), changing the speed of a sound with the tempo, FLAC and MP3 files.
- **Source:** [the arranger on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/29-arranger). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in ten steps](/examples/arranger/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Clips: a part of a sound with a level and two fades, cut and mixed | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Reading WAV and AIFF files, and saving the song | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Each new arrangement on its way to the sound | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| The sliders | [Glyphwork](/components/glyphwork-audio-ui/) |

The timeline, what happens where two clips overlap, Undo, the seven sounds and the song are the app's own part.

### Pedalboard

<a href="/examples/pedalboard/"><img src="/examples/pedalboard/pedalboard.jpg" width="1200" height="630" style="height:auto" alt="The pedalboard: four guitar pedals in a row, Squeeze, Echo, Drive and Tone, each with its sliders and a switch"></a>

Four guitar pedals in a row. Drag one to another place while the music plays, and hear why the order matters: an echo before the drive is clipped together with the next notes, after it the repeats stay clear. Nothing clicks, and an echo goes on ringing while you carry its pedal. Three riffs come with it, or open a recording of your own.

<div class="music-actions"><a class="music-button primary" href="/examples/pedalboard/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** playing your own guitar through it, an amplifier and a loudspeaker cabinet, FLAC and MP3 files.
- **Source:** [the pedalboard on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/08-pedalboard). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in nine steps](/examples/pedalboard/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| The four effects, the riff that repeats, and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| The pedals in the order of the cables, with a fade for each cable that changes | [Leyline](/components/leyline-audio-graph/) (`leyline-audio-graph`) |
| Reading WAV and AIFF files | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Play, Stop and sounds on their way to the audio thread | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |
| The sliders | [Glyphwork](/components/glyphwork-audio-ui/) |

Lifting a pedal before it is put down, so that the cables never go round in a circle, the switches and the three riffs are the app's own part.

### Mixer

<a href="/examples/mixer/"><img src="/examples/mixer/mixer.jpg" width="1200" height="630" style="height:auto" alt="The mixer: eight strips and a master, each with a fader, a meter, pan, mute, solo, an effect and two sends"></a>

Eight tracks play a small song in a loop. Pull it apart: solo the bass, throw the strings to the left, put another effect in the drums while they play. Each strip has a fader with a meter, pan, mute, solo, one effect, and two sends, an echo and a room. Changing an effect fades the old one into the new one, and the other tracks do not lose a sample. Put Duck into the bass, and it steps aside with each beat of the kick. Undo takes back the last move.

<div class="music-actions"><a class="music-button primary" href="/examples/mixer/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** your own tracks, saving the mix as a file in the browser (the terminal form writes a WAV), and more than one effect in a strip.
- **Source:** [the mixer on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/28-mixer). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in seven steps](/examples/mixer/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Tracks, effects, strips and sends in the right order, and the fade from one effect into another | [Leyline](/components/leyline-audio-graph/) (`leyline-audio-graph`) |
| Gain and pan that glide, the filters, the compressor, the echo, the room, the meters and the limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Faders, meters and knobs | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

What the hands can set, what mute and solo mean, Undo and the song are the app's own part.

### Automation

<a href="/examples/automation/"><img src="/examples/automation/automation.jpg" width="1200" height="630" style="height:auto" alt="Automation: four lanes with a curve each, for level, filter, pan and echo, and a playhead over them"></a>

A loop plays, and four curves move it: how loud it is, a filter, left and right, and an echo. Press in a lane to put a point in, drag it, and hear it at once. Turn a knob while it plays and your hand comes first; let go, and the curve is back.

<div class="music-actions"><a class="music-button primary" href="/examples/automation/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** your own sound under the curves, and curves that are kept when you close the page.
- **Source:** [automation on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/31-automation). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in twelve steps](/examples/automation/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Points and lines become a value for every single sample | [Procession](/components/procession-timeline-engine/) (`procession`) |
| Tempo: on which sample a point lies | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| The voice of the loop and its filter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips-synth`) |
| Level, pan, echo and limiter | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Curves and hands to the audio thread | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The curves and knobs on the page | [Glyphwork](/components/glyphwork-audio-ui/) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

The curves as plain points, the way over a jump and the hand on a knob are the app's own part.

### Clip launcher

<a href="/examples/clip-launcher/"><img src="/examples/clip-launcher/clip-launcher.jpg" width="1200" height="630" style="height:auto" alt="The clip launcher: twenty loops in a grid of five tracks and five scenes, three playing and two waiting for the next bar"></a>

Twenty loops in a grid. Press one while the others play: it waits, counts down, and begins on the next bar, exactly in time. A whole row starts with one press. So you build a song out of pieces, live. Save writes what you have played as a WAV file.

<div class="music-actions"><a class="music-button primary" href="/examples/clip-launcher/">Play it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** loops of your own, and a grid that is kept when you close the page.
- **Source:** [the clip launcher on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/30-clip-launcher). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in nine steps](/examples/clip-launcher/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Musical time: on which frame a bar begins, at any tempo | [Orrery](/components/orrery-musical-time/) (`orrery-time`) |
| Each round of a loop, and the fade of the one that goes | [Cantrips](/components/cantrips-audio-dsp/) (`cantrips`) |
| Presses to the audio thread, and back what waits, begins and ends | [Runecraft](/components/runecraft-audio-core/) (`runecraft-core`) |
| The WAV file | [Scriptorium](/components/scriptorium-audio-media/) (`scriptorium-codec`) |
| Sound in the browser | [Aethergate](/components/aethergate-audio-platform/) (`aethergate`, `aethergate-web`) |

What happens on the bar, the grid with its twenty loops, and a performance as a list of presses are the app's own part.

### Song inspector

<a href="/examples/song-inspector/"><img src="/examples/song-inspector/song-inspector.jpg" width="1200" height="630" style="height:auto" alt="The song inspector: a song that is whole, with its five scenes drawn from beginning to end, and their length, tempo and loudness"></a>

Drop in a song that was published with Signals & Sorcery Studio, a file that ends in `.sasplay`. If it is whole, you see its scenes, its transitions, how long they are and how loud. If it is not, you get the reason. One changed bit anywhere in the file is found. No song at hand? The page has an example, and a damaged one. It makes no sound, and your file stays on your device.

<div class="music-actions"><a class="music-button primary" href="/examples/song-inspector/">Open it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **Not in it yet:** listening to the song, and separate tracks: a published song holds scenes that are already mixed.
- **Source:** [the song inspector on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/21-song-inspector). It also runs in a terminal. It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it in six steps](/examples/song-inspector/tutorial/), one component at a time.

#### How it is made

| Part of the app | Component |
| --- | --- |
| Reads the song: checks the archive, every hash and every transition, and decodes every sound | [Runepact](https://github.com/signalsandsorcery/runepact-contract) (`runepact-reader`) |

The figures, the words and the picture of the song are the app's own part.

### Sound check

<a href="/examples/sound-check/"><img src="/examples/sound-check/sound-check.jpg" width="1200" height="630" style="height:auto" alt="The sound check counting down, with a quiet tone and no late call so far"></a>

How steady is the audio of this phone or computer? Press one button. A quiet tone plays for half a minute, and then you read whether there was a gap, whether the audio was ever late, and how long the sound takes to the loudspeaker. The result is a text that you can copy, and nothing is sent anywhere.

<div class="music-actions"><a class="music-button primary" href="/examples/sound-check/">Check it</a></div>

- **Checked in:** Chrome, and WebKit (Safari's engine) on macOS. It has not been tried on a real phone yet.
- **What it cannot do:** it does not listen, so it does not notice a loudspeaker that is turned off.
- **Source:** [the sound check on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/17-sound-check). It also runs in a terminal.
- **Tutorial:** [build it in five steps](/examples/sound-check/tutorial/).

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

### Unbreakable sketchpad

Tap in a tune, type `!`, and the program dies in the middle of a save, as if you had pulled the plug. Start it again: the tune is there, and so is every step of Undo. The screen says `safe` when a change can no longer be lost. It runs in a terminal and has no web page.

- **Tested:** cut off at each of the 196 steps of a session, with 2,502 different disks left behind, and killed 40 times while it saves on a real disk. No change that was called safe was missing. That is not the same as a real power cut, which nobody has tried yet.
- **Not in it yet:** a tap counts when you press Enter, because a terminal does not say which key is held.
- **Built with:** [Tapestry](/components/tapestry-session-model/), [Aethergate](/components/aethergate-audio-platform/), [Runecraft](/components/runecraft-audio-core/), [Cantrips](/components/cantrips-audio-dsp/) and [Scriptorium](/components/scriptorium-audio-media/).
- **Source:** [the unbreakable sketchpad on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/18-unbreakable-sketchpad).
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/blueprints/18-unbreakable-sketchpad/TUTORIAL.md).

### Unbreakable recorder

Record, pull the plug, start it again: the take is there. It says all the time which second is safe, and while the disk keeps up at most one second is at risk. It runs in a terminal and records an input that sings; your microphone is opened only if you ask for it with `--microphone`.

- **Tested:** cut off at each of the disk's 57 steps in a take of four seconds, in eight ways each, on a simulated disk that also hangs and runs full; and eight recorders were ended while they wrote on a real disk. Nothing that was called safe was missing. That is not the same as a real power cut, which nobody has tried yet, and no real microphone has been tried either.
- **Not in it yet:** a click or playing along, more than two channels, and waiting for a device that went away.
- **Built with:** [Scriptorium](/components/scriptorium-audio-media/), [Aethergate](/components/aethergate-audio-platform/), [Runecraft](/components/runecraft-audio-core/) and [Cantrips](/components/cantrips-audio-dsp/).
- **Source:** [the unbreakable recorder on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/38-unbreakable-recorder). It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/next/38-unbreakable-recorder/TUTORIAL.md).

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

### Plug-in clinic

Name a folder, and every plug-in in it is opened, played, saved and loaded again, each in a program of its own. One line says how each one does: good, silent, slow, far too loud, it crashed, it did not answer, or it forgot its sound. A plug-in that crashes is a line like any other, and the rest are still examined. It runs in a terminal, looks only into the folder you name, and sends nothing.

- **Checked with:** Summoner's own test plug-ins on macOS, VST3 and Audio Units, some of them sick on purpose, and the self-test on macOS, Windows and Linux. Plug-ins by other makers have not been tried yet.
- **Before you start:** the program that holds the plug-in has to be built once, as for the plug-in host above.
- **Built with:** the plug-in host above and its components, with a meter from [Cantrips](/components/cantrips-audio-dsp/).
- **Source:** [the plug-in clinic on GitHub](https://github.com/signalsandsorcery/blueprints/tree/main/next/22-plugin-clinic). It is in the folder `next`, for examples that use parts not yet on crates.io.
- **Tutorial:** [build it step by step](https://github.com/signalsandsorcery/blueprints/blob/main/next/22-plugin-clinic/TUTORIAL.md).

## Make your own

Every example is in the [blueprints repository](https://github.com/signalsandsorcery/blueprints), and each has a self-test that needs no sound card. To choose libraries for your own app, see [Build custom audio apps with Rust](/build-audio-apps/).
