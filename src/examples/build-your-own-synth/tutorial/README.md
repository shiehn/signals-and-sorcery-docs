---
title: "Build a synth in two parts"
description: "Build a synth in two parts, with Rust components you can use in your own app. Play the finished synth in the browser and read its code."
editLink: false
---

# Build a synth in two parts

<a href="/examples/build-your-own-synth/"><img src="/examples/build-your-own-synth/build-your-own-synth.jpg" width="1200" height="630" style="height:auto" alt="The finished synth"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/build-your-own-synth/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

**Part 1, the voice,** is the synth: five steps, one part of the synth kit each. When you have read it you can write a
synth of your own, because the voice is the only code that makes this synth and not another. **Part 2, make it an
app,** is what every audio program needs around its sound: six short steps, one component each. Part 1 is enough to
have a synth. Part 2 is enough to hear it anywhere.

The code is the app's own, cut to the lines that matter; `// …` stands for lines left out. The commands run the
finished app, so you need not type the code to hear a step. Run them from the repository root. The
[root README](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second on most devices. A **voice** is
what plays one note. The **callback** is the function the audio device calls whenever it needs the next frames.

Every command of part 1 writes a WAV file. To hear a step at once, put `--play` where it says `--render step.wav`.
`--replace` lets it write over the file of the step before.

## Part 1: the voice

One voice is one note: an oscillator makes a tone, an envelope gives it a beginning and an end, a filter colours it, and
modulation makes it move. The kit then makes sixteen of it. All of the voice is in [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs), and
its heart is ten lines.

## Step 1: an oscillator

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, the synth kit.

An oscillator repeats one shape many times a second. How often is the pitch, and the shape is the colour: a sine is
bare, a saw is bright, a pulse is hollow. A voice holds one, made for the device's sample rate.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
osc: Oscillator::new(rate, Shape::Saw),
```

Each sample, it is asked for its next value at a pitch in Hz. A little noise can be added.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
let raw = self.osc.tick(pitch) + c[NOISE] * self.noise.tick();
```

A saw computed the plain way sounds wrong on high notes: its jump holds frequencies that samples cannot store, and they
come back as tones that are no part of the note. The kit's oscillator rounds each jump over four samples. The kit's own
first program measures the difference: `cargo run -p cantrips-synth --example step1_oscillator` in its repository.

**Hear it.** The bare saw, with the filter wide open, and then a narrow pulse:

```sh
cargo run --release -p build-your-own-synth -- --render step.wav --set cutoff=20000 --set sweep=0 --set sustain=1
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set cutoff=20000 --set sweep=0 --set sustain=1 --set shape=pulse --set width=0.15
```

## Step 2: an envelope

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, its `Envelope`.

A tone that is switched on and off clicks, and it is not a note. An envelope gives it a beginning and an end: it rises
while the attack lasts, falls to the sustain level while the decay lasts, stays there while the key is down, and dies
away over the release. The voice opens it when a key goes down and lets it go when the key goes up.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
self.env.gate(true); // key down
// …
self.env.gate(false); // key up
```

Each sample it gives a level from 0 to 1, and the sound is multiplied by it.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
let level = self.env.tick();
```

**Hear it.** A slow attack and a long release turn the same saw into a pad:

```sh
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set attack=0.4 --set release=2 --set sustain=0.8
```

## Step 3: a filter

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, its `Filter`.

A saw has every harmonic, and a filter takes some away. A low pass keeps what is below its cutoff, so a low cutoff is
dark and a high one is bright. Resonance lifts what is right at the cutoff: a little makes the sound nasal, a lot makes
it sing. The oscillator goes in, and the envelope's level is applied to what comes out.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
self.filter.set(cutoff, c[RESONANCE]);
// …
let out = self.filter.tick(raw) * level * note.velocity * c[VOLUME];
```

**Hear it.** Dark, then singing, then only what is above the cutoff:

```sh
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set sweep=0 --set cutoff=300
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set sweep=0 --set cutoff=700 --set resonance=12
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set sweep=0 --set cutoff=2000 --set kind=high
```

## Step 4: modulation

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, its `Lfo` and `ratio`.

A sound that stands still is dull. Modulation is one part of the synth moving a setting of another. Two movers are
enough for the classic sounds: the envelope, which moves once with each note, and an LFO, a slow wave from -1 to 1 that
moves all the time.

Both are counted in semitones, and `ratio` turns semitones into a factor. The LFO bends the pitch: vibrato. The
envelope opens the filter with each note and lets it close again, and the LFO can move the cutoff as well.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
let sway = self.lfo.tick(c[LFO]);
// Vibrato: the LFO bends the pitch. The envelope and the LFO move the cutoff, counted in semitones.
let pitch = note.hz * ratio(c[VIBRATO] * sway);
let cutoff = c[CUTOFF] * ratio(c[SWEEP] * level + c[WOBBLE] * sway);
```

**Hear it.** A filter that opens five octaves with each note, then vibrato, then a slow wobble of the cutoff:

```sh
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set cutoff=100 --set sweep=60 --set resonance=5
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set vibrato=0.4
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set sweep=0 --set wobble=20 --set lfo=1.5 --set resonance=6
```

## Step 5: voices

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, its `Instrument`.

So far there is one note. An instrument plays chords, and that is where synths get hard: which voice gets the new note,
what happens when all are in use, how a knob reaches every voice without a click. The kit's frame does all of that. It
is given the table of controls, a number of notes and a function that makes one voice.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs):

```rust
let mut synth = Instrument::new(rate, &TABLE, NOTES, |number| MyVoice::new(rate, number))?;
```

When a 17th note comes, the frame takes the oldest away: it fades for 5 ms while the new note already sounds. Then it
tells the voice to forget what it was doing, so that its next note begins from silence. That is the one thing a voice
must do for the frame.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs):

```rust
fn reset(&mut self) {
    // The frame took this voice for another note before its release had ended.
    self.env.reset();
    self.filter.reset();
}
```

The same frame plays one voice at a time, as a solo synth does: a key pressed while another is held bends the pitch
there and does not start the note again.

**Hear it.** The chords of the tune, and then the same keys with one voice and a slow glide:

```sh
cargo run --release -p build-your-own-synth -- --render step.wav --replace
cargo run --release -p build-your-own-synth -- --render step.wav --replace --set voices=one --set glide=0.2
```

## Part 2: make it an app

The instrument of part 1 fills buffers with sound when it is asked. Now something has to ask: a sound card, a file, a
browser. And keys and knobs have to reach it from another thread. Each step is one component and a few lines.

## Step 6: the audio callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

A device asks for sound by calling a function with a buffer to fill, a few hundred frames at a time. `aethergate` gives
that function one shape on every platform, `Process`. The engine fills the buffer from the instrument.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
    let channels = io.channels.max(1);
    let Some(audio) = self.audio.as_mut() else {
        io.output.fill(0.0);
        return;
    };
```

The same crate can run a `Process` with no device at all. That is how the self-test and the WAV file are made.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs):

```rust
let renderer = Offline::new(rate, 2, max_frames, process);
```

**See it.** The whole engine, proved with no sound card:

```sh
cargo run --release -p build-your-own-synth -- --self-test
```

## Step 7: keys and knobs from another thread

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

The callback runs on a thread of its own and must never wait: not for a lock, not for memory. Your keyboard and your
knobs are on another thread. Between them is a ring: one side pushes, the other pops, and neither ever waits.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs):

```rust
let (to_audio, from_control) = ring::<Message>(MESSAGES);
```

Every message carries the output frame it is meant for. The callback takes them at the start of a block and tells the
instrument how many frames ahead each one is. So a note starts, and a knob begins to turn, on its exact frame, wherever
the block happens to begin.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs):

```rust
} => self.synth.note_on(NoteId(id), key, velocity, ahead(at)),
Message::NoteOff { id, at } => self.synth.note_off(NoteId(id), ahead(at)),
Message::Set { control, value, at } => self.synth.set_at(control, value, ahead(at)),
```

**See it.** Blocks of 64, of 256 and of ragged sizes give the same samples, and a knob turned on a beat is exact to the
sample:

```sh
cargo run --release -p build-your-own-synth -- --self-test
```

## Step 8: a WAV file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

What the engine rendered with no device is two lists of samples. One call makes a WAV file of them.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/main.rs):

```rust
scriptorium_codec::encode_wav(&[&left, &right], RATE, scriptorium_codec::SampleFormat::I24)
```

**Hear it.**

```sh
cargo run --release -p build-your-own-synth -- --render synth.wav
```

## Step 9: loudspeakers

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

The same `Process` goes to the system's default output device. The device says which sample rate it runs at, and the
engine is built for that rate when it is known.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** While it plays, type `cutoff 300` or `shape pulse` and press Enter. An empty line stops it.

```sh
cargo run --release -p build-your-own-synth -- --play
```

## Step 10: a guard for the audio thread

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback that asks the system for memory can be made to wait, and then the sound crackles. The kit and the engine
make everything before the first note. The guard proves it: with it installed, the program stops at once if the
callback ever allocates.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last check of the self-test counts the allocations of 21 seconds of playing: none.

```sh
cargo run --release -p build-your-own-synth -- --self-test
```

## Step 11: a page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The engine compiles to WebAssembly as it is. `WebRunner` takes the same object as the sound card in step 9, and the
browser's audio thread asks it for 128 frames at a time.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page starts the module a second time and asks it what to show: the table of controls, the value a knob position
means, and the two drawings. A new row in your table is a new knob on the page, with nothing changed in the page.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/web/src/lib.rs):

```rust
pub extern "C" fn value_at(control: usize, position: f32) -> f32 {
    TABLE.get(control).map_or(0.0, |c| c.value_at(position))
}
```

**Save** makes a file on the page. The module is there a second time, with nobody waiting for its sound, so it renders as fast as
it can, a piece at a time. `scriptorium-codec` makes the bytes. The file is the tune once through, and goes on until the last note
has died away.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/web/src/lib.rs):

```rust
saving::begin(Saving::new(sample_rate, from, frames, bits, render))
```

**Hear it.** This writes one HTML file and prints where. Open it and play:

```sh
cargo run --release -p my-synth-web
```

## What to change first

- A second oscillator, a fifth higher: one more `Oscillator` in `MyVoice`, and `+ self.osc2.tick(pitch * 1.5)` in `tick`.
- A sound of your own: change the starting values in `TABLE`.
- A new control: a row in `TABLE`, a number for it, and `c[YOURS]` where it is used. The frame smooths it for you.

## The formula

Synth kit + audio callback + lock-free queue + loudspeakers + the browser + a guard + audio files + **the app's own
part** = a synthesizer. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips-synth`](https://crates.io/crates/cantrips-synth) 0.1.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A synth kit | Gives the voice its oscillator, noise, filter, envelope and LFO. Turns that one voice into sixteen: chords, stealing, exact frames, smooth controls, a limiter. | [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries keys and knobs to the audio thread, which never waits. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/web/src/lib.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Writes what the synth plays to a WAV file, in the terminal and in the page. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/main.rs) |

</div>

### The app's own part

- **The voice:** which parts of the kit one note is made of and how they are joined, and the table of controls:
  [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/voice.rs). This is the part that makes it this synth and not another.
- **Messages with a frame:** a key or a knob, and the output frame it is meant for:
  [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/engine.rs). The kit does each on its frame.
- **A tune:** four bars as a list of notes, [`src/tune.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/tune.rs). A real app has a sequencer here.
- **Two drawings:** the oscillator's wave and the filter's curve as numbers, [`src/picture.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/src/picture.rs).
- **The page:** the engine behind plain functions for a browser, [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/web/src/lib.rs), and the page that
  calls them, [`web/page/`](https://github.com/signalsandsorcery/blueprints/tree/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/web/page). The page builds its knobs from the engine's own table of controls.

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/32-build-your-own-synth/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/piano-roll/tutorial/">Build the piano roll</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/32-build-your-own-synth at 1ee5413eb9fd6b921fba952a6d92f6644bd6b343. Do not edit: b3a8d27927e9042e -->
