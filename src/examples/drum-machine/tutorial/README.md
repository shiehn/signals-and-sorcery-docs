---
title: "Build a drum machine in nine steps"
description: "Build a drum machine in nine steps, with Rust components you can use in your own app. Play the finished drum machine in the browser and read its code."
editLink: false
---

# Build a drum machine in nine steps

<a href="/examples/drum-machine/"><img src="/examples/drum-machine/drum-machine.jpg" width="1200" height="630" style="height:auto" alt="The finished drum machine"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/drum-machine/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second on most devices. A **tick** is a
small fraction of a beat, the unit in which music is written down. The **callback** is the function the audio device calls
whenever it needs the next frames.

## Step 1: one drum sounds

Component: [`cantrips`](https://crates.io/crates/cantrips), the sampler.

A drum sound is a list of numbers, and to play it is to copy them to the output from the right frame on. The sampler does
that for many sounds at once. Give it a sound, how to play it and the frame in this block at which it starts.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
let started = match pool.note_on(
    id,
    kit.sound(pad),
    &kit.note(pad, velocity),
    offset as usize,
) {
```

How to play it is a [`Note`](https://docs.rs/cantrips): the whole sound at its own pitch, whatever happens to the key. The
two hi-hats share a choke group, so the closed one fades the open one out.

From [`src/kit.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/kit.rs):

```rust
Note {
    velocity: sampler_velocity(velocity),
    choke: PAD_INFO[pad % PADS].choke,
    one_shot: true,
    ..Note::DEFAULT
}
```

Then one call mixes all the sounds that ring, and a limiter from the same crate keeps the sum under the ceiling.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
if pool.process(&mut [&mut *l, &mut *r]).is_err() {
// …
let _ = limiter.process(&mut [&mut *l, &mut *r]);
```

**Hear it.** Type `stop`, then `hit kick`, `hit open` and `hit hat`:

```sh
cargo run --release -p all-platform-drum-machine
```

## Step 2: a beat has a length

Component: [`orrery-time`](https://crates.io/crates/orrery-time), musical time.

At 120 beats a minute and 48 000 frames a second a beat is 24 000 frames. At 133.7 it is not a whole number, and adding up
rounded steps drifts. The tempo map answers for every tick from the start, so nothing adds up.

From [`src/pattern.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/pattern.rs):

```rust
TempoMap::new(
    sample_rate,
    &[TempoChange::new(0, self.milli_bpm)],
    &[MeterChange::new(0, numerator, denominator)],
)
```

**Hear it.** The same bar twice as fast, and a bar of 3/4:

```sh
cargo run --release -p all-platform-drum-machine -- --tempo 60
cargo run --release -p all-platform-drum-machine -- --tempo 120
cargo run --release -p all-platform-drum-machine -- --meter 3/4
```

## Step 3: the bar repeats

Component: [`procession`](https://crates.io/crates/procession), the sequencer.

A pattern becomes a timeline: one note for each step that is on, at its tick. Swing moves every second sixteenth a little
later. The sequencer has no swing of its own, so this is the app's arithmetic.

From [`src/pattern.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/pattern.rs):

```rust
let swing = Ticks::from(self.swing.clamp(SWING_RANGE.0, SWING_RANGE.1));
pair_start + eighth * swing / 100
```

The sequencer plays the bar in a loop. It works a little ahead of the audio, and each event it gives out is stamped with
the frame it must sound on.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
let bar = LoopRange {
    start: 0,
    end: next.meter.bar_ticks(),
};
self.seq.set_loop(Some(bar), at).map_err(why)?;
// …
let compiled = self.seq.compile(until, &mut self.plan).map_err(why)?;
```

In the callback its player says which events fall in this block, and at which offset. That offset goes to the sampler of
step 1.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
player.render(start, frames as u32, &mut |offset: u32, event: &Event| {
```

**Hear it.** Straight, then with swing:

```sh
cargo run --release -p all-platform-drum-machine
cargo run --release -p all-platform-drum-machine -- --swing 64
```

## Step 4: one engine, with or without a device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The app implements one trait. `prepare` is called once, when the sample rate is known, and builds everything. `process` is
the callback: it fills a block and does nothing that could make it late.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
impl Process for Deferred {
    fn prepare(&mut self, granted: &Granted) {
    // …
    fn process(&mut self, io: &mut Io<'_>) {
```

`Offline` calls the same object with no device at all. The app writes WAV files and tests itself that way.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
let renderer = Offline::new(rate, 2, max_frames, process);
```

**See it.** Four bars as a WAV file, made in a moment and without a sound:

```sh
cargo run --release -p all-platform-drum-machine -- --render beat.wav
```

## Step 5: out of the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), Windows, macOS and Linux.

Open the default output device and give it the engine. The device decides the sample rate, so the half of the engine that
stays with the app comes back through a channel once the rate is known.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/main.rs):

```rust
let host = CpalHost::new();
let (process, ready) = engine::deferred(Settings::default());
let stream = host
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** Ten seconds, then a line that says how many callbacks there were and whether any was late:

```sh
cargo run --release -p all-platform-drum-machine -- --seconds 10
```

## Step 6: change it while it plays

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

The audio thread must never wait for the thread you type in, so the two share nothing but queues. Each has one writer and
one reader, a fixed size, and no lock.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
let (to_audio, from_control) = ring::<Event>(EVENT_RING);
let (hand, by_hand) = ring::<ByHand>(HAND_RING);
```

An edit is asked for a few blocks ahead of the audio. The sequencer takes back what it had already sent for later frames
and sends the new notes through the same queue.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
let timeline = next.timeline(self.version);
applied.steps = Some(self.seq.set_timeline(&timeline, at).map_err(why)?);
```

**Hear it.** Type `kick 3 X`, `hat xxxxxxxxxxxxxxxx` or `tempo 96` while it plays:

```sh
cargo run --release -p all-platform-drum-machine
```

## Step 7: prove that the callback asks for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking the system for memory can take a millisecond, or much longer, and then you hear a gap. With this line the program
stops at once if the callback ever does it, instead of clicking now and then on somebody else's computer.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The self-test counts: look for the lines that begin with `allocations`.

```sh
cargo run --release -p all-platform-drum-machine -- --self-test
```

## Step 8: real drums, and Shuffle

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The WAV files are built into the program. Each is read once, before the audio starts, and stays in memory. `WithRate`
tells the sampler the file's sample rate, so that it is right on a device with another one.

From [`src/kit.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/kit.rs):

```rust
let audio = scriptorium_codec::decode(file, 1).map_err(|e| format!("a sample: {e:?}"))?;
Ok(WithRate {
    source: audio.channel(0).into(),
    rate: audio.header.format.sample_rate,
})
```

Shuffle picks a sound that was not on lately, which is the app's own few lines. To make it heard, eight numbers go
through the queue of step 6, and the callback uses them from its next block on. A hit that is ringing holds on to its old
sound, so nothing is cut off.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs):

```rust
while let Some(done) = by_hand.pop() {
    match done {
        ByHand::Tap { pad, velocity } => strike(kit, 0, usize::from(pad), velocity),
        ByHand::Choose(sounds) => kit.choose(sounds),
    }
}
```

A style is nothing new to the engine: it is a pattern from step 2 and eight numbers, sent one after the other.

**Hear it.** Type `shuffle snare`, `shuffle`, `undo`, `kit electronic` or `style house` while it plays:

```sh
cargo run --release -p all-platform-drum-machine -- --style hiphop
```

## Step 9: the same engine in a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), the browser.

The engine compiles to WebAssembly as it is. `WebRunner` takes the same object as the device in step 5 and is asked for 128
frames at a time by the browser's audio thread.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/web/src/lib.rs):

```rust
let (process, ready) = engine::deferred(Settings::default());
// …
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

A handful of exported functions is all that JavaScript needs. This is what `render` does, which the worklet calls for each block.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/web/src/lib.rs):

```rust
// Sending events fails only on a pattern the engine has already refused in `apply`.
let _ = self.control.pump();
self.runner.render_quantum(frames);
```

**The grid is [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui)'s,** our controls for audio pages. It is
tapped, drawn over with one stroke, or worked with the arrows and Enter. The page gets the drum, the step and what the step is
now, and adds what is its own: the two buttons before each row, one Undo for a whole stroke, and Space and the digits, which
stay Play and the drums.

From [`web/page/app.js`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/web/page/app.js):

```js
board = Glyphwork.bindSteps($('grid'), {
  rows: PADS.map(([name], pad) => ({ name, head: [shuffles[pad], pads[pad]] })),
  ...METERS[pattern.meter],
  levels: VALUES,
  spaceAndDigits: false,
  onStroke: (phase) => {
    if (phase === 'start') stroke = {};
    else drawn();
  },
  onChange: (pad, step, value) => change(() => { pattern.steps[pad][step] = value; }, stroke),
});
```

`board.light(step)` puts the light on the step that is heard. For eight rows of sixteen that call took 3 to 4 µs in Chrome and
in WebKit on an Apple laptop, without the browser's own drawing.

**Save** makes a file on the page. The module is there a second time, with nobody waiting for its sound, so it renders as fast as
it can, a piece at a time. `scriptorium-codec` makes the bytes. It leaves out whole bars at first, for more than four seconds. So a cymbal
that rings on over the last bar is there in the first one, and the file goes round.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/web/src/lib.rs):

```rust
let before = u64::from(BEFORE * rate).div_ceil(bar) * bar;
let (skip, frames) = (started.effective + before, u64::from(bars) * bar);
```

**Hear it.** This writes one HTML file and prints where. Open it, press Play, draw along a row, and press the crossed arrows
beside a drum:

```sh
cargo run --release -p drum-machine-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/README.md#gaps).
- [Blueprint 06](https://github.com/signalsandsorcery/blueprints/tree/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/06-count-in-recorder) records, with most of the same components.

## The formula

Sampler + musical time + sequencer + audio callback + loudspeakers + lock-free queue + audio files + **the app's own part**
= drum machine. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Sampler, limiter | Plays every hit from its exact sample on, lets the closed hat fade the open one, and keeps the mix under −3 dBFS. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs) |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Musical time | Says on which sample a sixteenth note falls, at any tempo, in 4/4, 3/4 and 6/8. | [`src/pattern.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/pattern.rs) |
| [`procession`](https://crates.io/crates/procession) 0.2.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | Sequencer | Plays the steps as a loop one bar long, and takes back what it had already sent when you change them. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries notes, taps and Shuffle to the audio thread, which never waits. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads the samples, and writes the beat to a WAV file, in the terminal and in the page. | [`src/kit.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/kit.rs) |

</div>

The 64 drum samples come from the Signals & Sorcery drum pack, which we made with our own open-source generator and
Stable Audio 3. [Which ones, and their prompts](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/samples/README.md).

### The app's own part

- **What makes it a drum machine:** eight pads and sixteen steps, the styles and the kits, Shuffle and Undo, the synthesized
  kit, the terminal and the page.
- **Swing**, because the sequencer has none: arithmetic on ticks in [`src/pattern.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/pattern.rs). A candidate for
  `procession`.
- **Which step sounds on this frame**, for the light: `step_at` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs). A candidate for
  `procession`.
- **The loop that feeds the audio thread** from the sequencer: `pump` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/src/engine.rs). A candidate for
  `procession`.
- **Running an engine inside a browser's audio thread, and the clock of what is heard**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/build-your-own-synth/tutorial/">Build the synth</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/05-all-platform-drum-machine at 2c45c54d423c6491831e6be3f5b931bfad4192e3. Do not edit: 0702d26480da588c -->
