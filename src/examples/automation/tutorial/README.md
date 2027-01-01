---
title: "Build automation in twelve steps"
description: "Build automation in twelve steps, with Rust components you can use in your own app. Play the finished automation editor in the browser and read its code."
editLink: false
---

# Build automation in twelve steps

<a href="/examples/automation/"><img src="/examples/automation/automation.jpg" width="1200" height="630" style="height:auto" alt="The finished automation editor"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/automation/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. Run the commands from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/README.md) says
what to install.

The words used here: a **frame** is one sample of every channel. The **callback** is the function the audio device calls
whenever it needs the next frames. A **tick** is a small part of a beat: musical time, which the tempo turns into frames.
A **parameter** is one thing a curve moves, such as the cutoff.

## Step 1: a sound that keeps to the tempo

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth), a synth kit.

The loop is 32 notes on one small voice: an oscillator, shaped by an envelope. Why not a recording? A recording has its
length in frames and keeps it whatever the tempo is. Notes are played where the tempo puts them. So the curves, which are
drawn in beats, and the sound stay together at any tempo.

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/sound.rs):

```rust
VOICE * self.oscillator.tick(self.hz) * self.envelope.tick()
```

**Hear it.** The loop alone, with every parameter at rest:

```sh
cargo run --release -p automation -- --flat --render plain.wav
```

## Step 2: points and lines

Component: [`procession`](https://crates.io/crates/procession), a sequencer.

A curve is a row of points. Each has a tick, a value, and the line to the next point: a step, a straight line or a bent
one. The sequencer takes them as a region on a lane of its own, one lane for each parameter.

From [`src/curves.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/curves.rs):

```rust
let curve = Source::Automation {
    points: points.clone(),
    len: LENGTH,
    window: Window::at(0),
};
```

The sequencer turns the points into events for the audio side. An event says: this value on this frame, and from here this
line to that frame.

**See it.** The points of the four curves, and each curve's value on every beat:

```sh
cargo run --release -p automation
```

## Step 3: musical time

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, tempo and meter.

The tempo map says on which frame a tick falls. The points are in ticks, so another tempo moves them all, and the lines
with them. A tempo may change in the middle of a line. The sequencer ends the line there and begins another, because a line
that is straight in beats has a bend in frames at that place.

From [`src/curves.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/curves.rs):

```rust
TempoMap::new(rate, &tempos, &[MeterChange::new(0, BEATS as u16, 4)])
```

**Hear it.** The same curves, slower, and faster from the third bar on:

```sh
cargo run --release -p automation -- --tempo 97.3 --tempo-at 8=140 --render tempo.wav
```

## Step 4: a value for every frame

Component: [`procession`](https://crates.io/crates/procession), whose events know their own line.

The audio side keeps the last event of each parameter. For every frame it asks that event what the value is. It does not
matter how many frames the device asks for at once: frame 96 000 gets the value of frame 96 000.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
let curve = || self.ramp.value_at(self.from, self.value, frame);
```

The block is made in pieces: the frames up to an event, then the event, then the frames after it.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
rig.run(start, done, at);
// …
rig.event(start + u64::from(offset), event);
```

**Prove it.** On the frame of each point the value is the point's, to the bit:

```sh
cargo run --release -p automation -- --self-test
```

## Step 5: the four things that move

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips), small effects that work on plain buffers.

The level is drawn in dB, and its gain is made on every frame. A straight line in dB is a fade that sounds even. A straight
line in gain is not: it seems to do nothing for a long time and then falls away.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
db_to_gain(db)
```

The filter is the kit's, and its cutoff may move at every sample. The echo gets the sound times the echo's value, and what
comes back is added.

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/sound.rs):

```rust
self.filter.set(cutoff, RESONANCE);
let level = gain * self.filter.tick(voice);
// …
let (far_left, far_right) = self.echo.process_sample(echo * left, echo * right);
(left + far_left, right + far_right)
```

**Hear it.** One curve alone, a bent line that opens the filter over the four bars:

```sh
cargo run --release -p automation -- --flat --point cutoff@0=200:bent --point cutoff@16=8000 --render sweep.wav
```

## Step 6: no click at a jump

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth), whose `Glide` lands on its target exactly.

That sweep ends at 8 000 Hz and begins again at 200 Hz. A value that jumps is a click. When something changes, the audio
side looks at the value before and after on that same frame. The difference is kept as a remainder.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
let before = self.wanted(frame);
how(self);
let jump = before - self.wanted(frame);
if jump != 0.0 {
    self.remainder.jump(self.remainder.value() + jump);
}
```

The remainder goes to nothing in 5 ms, and the sound gets the curve plus the remainder. Where nothing jumps there is no
remainder, so a line stays exact.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
self.wanted(frame) + self.remainder.tick(0.0)
```

**Prove it.** The loop's end, a step, a moved point: each goes to nothing in a straight line:

```sh
cargo run --release -p automation -- --self-test
```

## Step 7: a hand on a knob

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), queues that never lock.

A hand does not go through the sequencer. It has a queue of its own and says on which frame it takes the parameter. From
then on the hand's value counts, and the curve runs on underneath. Taking and letting go are changes like any other, so
neither clicks.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
self.moving[hand.parameter].change(frame, |moving| moving.hand = hand.value);
```

**Hear it.** A hand holds the cutoff at 300 Hz from beat 4 to beat 8:

```sh
cargo run --release -p automation -- --hand cutoff@4..8=300 --render hand.wav
```

## Step 8: one engine, with or without a device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine is written for one interface. A device calls it, and so does the offline renderer, as fast as the computer can.
So a program with no loudspeaker can prove on which frame a value was.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs):

```rust
let renderer = Offline::new(rate, 2, max_frames, process);
```

**Prove it.** Every check in the list runs on this renderer:

```sh
cargo run --release -p automation -- --self-test
```

## Step 9: write it to a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), WAV files.

The offline renderer gives plain samples. One call makes a WAV file with 24 bits a sample of them.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/main.rs):

```rust
let bytes = scriptorium_codec::encode_wav(&sides, RATE, scriptorium_codec::SampleFormat::I24)
```

**Hear it.** Two rounds of the loop with its curves. Open the file in any player:

```sh
cargo run --release -p automation -- --render loop.wav
```

## Step 10: out of the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), Windows, macOS and Linux.

Opening the device calls `prepare` once, with the rate that was granted. There the engine is built, and its control side is
sent back. The control side then wakes every few milliseconds and sends the next events ahead.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** Until you press Enter:

```sh
cargo run --release -p automation -- --play
```

## Step 11: prove that the callback asks for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback must never ask for memory, because that can take long. The guard sees every request in the program, and stops it
at one from the callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**Prove it.** The last check of the self-test counts the requests while the fullest curves play and a hand is on each
parameter:

```sh
cargo run --release -p automation -- --self-test
```

## Step 12: in a browser

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The same engine runs in a web page, as WebAssembly on the browser's audio thread. The crate calls it in the blocks of 128
frames that a browser asks for.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

A page cannot hand over Rust's data, so the curves cross as one row of numbers. The module reads it into the same curves
as the terminal's options make, and refuses a row that cannot be, with the reason.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/web/src/lib.rs):

```rust
song.set_point(parameter, before, value as f32, line)?;
```

**Save** makes a file on the page. The module is there a second time, with nobody waiting for its sound, so it renders as fast as
it can, a piece at a time. `scriptorium-codec` makes the bytes. The file is the second round of the loop, so an echo of the end is
heard in its beginning.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/web/src/lib.rs):

```rust
let render = move |sides: &mut Sides| m.block(sides);
let saving = Saving::new(sample_rate, skip, round, bits, render);
```

**See and hear it.** Build the page and open it:

```sh
cargo run --release -p automation-web
```

## The formula

Sequencer + musical time + a synth kit + effects + loudspeakers + **the app's own curves and its way over a jump** =
automation. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`procession`](https://crates.io/crates/procession) 0.2.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | A sequencer | Turns points and lines into "this value on this frame, and this line to that frame". Its own arithmetic gives the value of every frame. | [`src/curves.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/curves.rs) |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Tempo and meter | Says on which frame a tick falls, also when the tempo changes. | [`src/curves.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/curves.rs) |
| [`cantrips-synth`](https://crates.io/crates/cantrips-synth) 0.1.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A synth kit | The voice of the loop, a filter whose cutoff may move at every sample, and the glide that takes a jump away. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/sound.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Effects | The gain of a level in dB, the pan, the echo, and a limiter at the end. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/sound.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | Queues that never lock | Carry the curves and the hand from the control side to the audio side. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for, with a device or without one. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/web/src/lib.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays it on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/main.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | WAV files | Writes the loop to a file, in the terminal and in the page. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/main.rs) |

</div>

### The app's own part

- **The curves as plain data,** what a point may be, and the curves that it comes with: [`src/curves.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/curves.rs).
- **The notes of the loop** and the order of the four things that the curves move: [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/sound.rs).
- **The way over a jump, and the hand:** `Moving` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/src/engine.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/31-automation/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/looper/tutorial/">Build the looper</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/31-automation at 1ee5413eb9fd6b921fba952a6d92f6644bd6b343. Do not edit: 5c6a6ffeeaad69ad -->
