---
title: "Build a tempo track in ten steps"
description: "Build a tempo track in ten steps, with Rust components you can use in your own app. Play the finished tempo track in the browser and read its code."
editLink: false
---

# Build a tempo track in ten steps

<a href="/examples/tempo-track/"><img src="/examples/tempo-track/tempo-track.jpg" width="1200" height="630" style="height:auto" alt="The finished tempo track"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/tempo-track/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines
that matter; `// …` stands for lines left out. Run the commands from the repository root. The
[root README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/README.md) says what to install.

The words used here: a **frame** is one sample of every channel. The **callback** is the function the audio device
calls whenever it needs the next frames. A **tick** is a small part of a beat: musical time, which the tempo turns
into frames. A **loop** is a recording that is made to go round.

## Step 1: a voice

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, a synth kit.

The bass line is played by one small voice: a saw, a low-pass filter over it, and an envelope that shapes each note.
It is notes and not a recording, because notes can be put on any frame. That makes them the measure for the rest: the
question of this app is where a note falls when the tempo moves.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
VOICE * self.filter.tick(self.oscillator.tick(self.hz)) * self.envelope.tick()
```

**Hear it.** The eight bars at one tempo:

```sh
cargo run --release -p tempo-track -- render steady.wav --line "0:100"
```

## Step 2: a tempo that moves

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, tempo and meter.

The tempo line is a row of points. Each has a tick, a tempo, and a word on how it goes on: the tempo holds until the
next point, or it ramps to the next point's tempo. `orrery-time` makes a map of them. The map says on which frame a
tick falls, which is all an engine needs to know of a tempo.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/song.rs):

```rust
let change = TempoChange::new(tempo.at, tempo.milli_bpm);
if tempo.ramp && number < last {
    change.ramp()
} else {
    change
}
```

The last point never ramps: there is no next one in this round.

**Hear it.** A ramp from 76 to 139 over two bars, a jump down to 88, and a second ramp:

```sh
cargo run --release -p tempo-track -- render ramp.wav --line "0:76> 8:139 12:88 16:88> 24:132"
```

## Step 3: notes on their frames

Component: [`procession`](https://crates.io/crates/procession), a sequencer.

The sequencer has the notes on a timeline, in ticks, and the map. It works a little ahead of the sound: for each note
it asks the map for the frame and sends the note to the audio side with that frame on it. A new tempo line is one
call, also while it plays. The song then plays on from the same place in the bars.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
let map = Arc::new(next.tempo_map(self.rate)?);
effective = self.seq.set_time_map(map, at).map_err(why)?.effective;
```

The audio side makes the frames up to each event and then takes the event in. So a note begins on its own frame, in
the middle of a block if need be, and blocks of any size give the same sound.

Also from [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
self.player
    .render(start, frames as u32, &mut |offset: u32, event: &Event| {
        let at = offset as usize;
        rig.run(start, done, at);
        done = at;
        rig.event(event);
    });
```

**Check it.** The self-test reads off the samples on which frame every note began:

```sh
cargo run --release -p tempo-track -- --self-test
```

## Step 4: where a recording should be

Component: [`procession`](https://crates.io/crates/procession), again.

A drum loop is a recording. It cannot be moved note by note, and the sequencer plays a recording at the recording's
own speed. So the loop is not on the timeline. In its place the timeline gets a second lane: a straight line from beat
0 to beat 32, with a point on every sixteenth. It is a curve like one for a filter, but what it says is how far the
song has come.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/song.rs):

```rust
let points = (0..=steps)
    .map(|step| {
        let beats = step as f32 * PLACE_STEP as f32 / BEAT as f32;
        Point::new(step * PLACE_STEP, beats, Curve::Linear)
    })
    .collect();
```

For every sixteenth the sequencer now sends an event: on this frame the song is at this beat, and by that frame it
will be at the next sixteenth. The audio side keeps the last one. From it follows how many beats go by in one frame:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
Ramp::Linear { until, to } if until > self.from => {
    f64::from(to - self.beats) / (until - self.from) as f64
}
```

**See it.** The same check as before also says how far the loop was from its place:

```sh
cargo run --release -p tempo-track -- --self-test
```

## Step 5: slower and faster at the same pitch

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) at `7b56e3a`, effects.

A tape that runs faster sounds higher. `cantrips`' `Stretch` plays a recording faster or slower and leaves the pitch
alone: it lays short pieces of the recording over each other, closer together or further apart. It takes a speed, so
the engine has to work one out. A loop of 8 beats is so many frames a beat, and the song goes so many beats a frame:
their product is the speed.

The stretch takes a new speed in with its next piece, so it is always a little off. Every 64 frames the engine looks
how far, and adds to the speed or takes from it what makes the distance up in a tenth of a second.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
// Where the recording should be on this frame, and how many of its frames go by in one of the device's.
let due = self.place.at(frame) % f64::from(self.drums.beats()) * a_beat;
let pace = self.place.pace() * a_beat;
// …
// The distance the nearer way round the loop.
let mut off = self.stretch.position() - due;
off -= length * (off / length).round();
// …
    self.stretch.set_speed(pace - off / (CATCH_UP * self.rate));
```

This keeps every hit of the loop within 6 ms of its place. It does not put a hit on its frame, as a note is. The
README's Gaps say why.

**Hear it.** The drums speed up and slow down with the bass line, and do not get higher or lower:

```sh
cargo run --release -p tempo-track -- render both.wav --line "0:76> 8:139 12:88 16:88> 24:132"
```

## Step 6: a loop of your own

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

`scriptorium-codec` reads a WAV or AIFF file into samples. What it cannot say is how many beats the recording has. The
app guesses from the length: of 1, 2, 4, 8, 16 and 32 beats, the one that puts the loop's own tempo between 70 and
140 beats a minute.

From [`src/loops.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/loops.rs):

```rust
let decoded = decode(bytes, 2).map_err(|error| error.to_string())?;
let rate = decoded.header.format.sample_rate;
```

**Hear it.** With a loop of yours, twice round. The engine runs at the sample rate of the file:

```sh
cargo run --release -p tempo-track -- render mine.wav --loop my-loop.wav --rounds 2
```

## Step 7: orders to a thread that must not wait

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), queues that never lock.

The callback must never wait for another thread, so nothing is handed to it under a lock. The notes go through one
queue and the orders through another: a new loop, or two new levels. Each order has the frame it happens on.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
let (to_audio, from_control) = ring::<Event>(EVENT_RING);
let (orders_in, orders_out) = ring::<Order>(ORDER_RING);
```

A loop is many megabytes. The queue carries a handle of it, and the control side keeps a second handle. So the audio
side never frees the old loop's memory when it takes a new one.

**Check it.** "A loop from a file" in the self-test gives a loop while it plays:

```sh
cargo run --release -p tempo-track -- --self-test
```

## Step 8: one engine, with or without a device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine is written once, as a `Process`: a function that fills the next frames. `aethergate` calls it from a sound
device, from a browser, or from a plain loop with no device at all. The terminal program and the self-test use the
last.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs):

```rust
let (process, arrives) = deferred();
let renderer = Offline::new(rate, 2, max_frames, process);
```

**See it.** The song as a file, written faster than it plays:

```sh
cargo run --release -p tempo-track -- render song.wav
```

## Step 9: prove that the callback asks for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take any length of time, and the callback has none to spare. `runecraft-rt`'s allocator counts
every request, so a test can say that there were none.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**Check it.** The scenario "allocations":

```sh
cargo run --release -p tempo-track -- --self-test
```

## Step 10: in a browser

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The same engine is built as WebAssembly and runs in the browser's audio thread. A browser asks for 128 frames at a
time.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/web/src/lib.rs):

```rust
let (process, ready) = engine::deferred();
// `WebRunner::new` prepares the process, and that sends the control side back.
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page draws the tempo line with [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui)'s curve. The
curve that you see is not worked out by the page: a second copy of the engine's module says what tempo the line gives
at each place, so what is drawn is what is played.

**Save** makes a file on the page. The module is there a second time, with nobody waiting for its sound, so it renders as fast as
it can, a piece at a time. `scriptorium-codec` makes the bytes. The file is the second round of the eight bars, so it goes round with
no seam.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/web/src/lib.rs):

```rust
let render = move |sides: &mut Sides| m.block(sides);
let saving = Saving::new(sample_rate, skip, round, bits, render);
```

**Use it.** Build the page and open the file:

```sh
cargo run --release -p tempo-track-web
```

## Where to go next

- [`README.md`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/README.md) has the gaps: what the loop cannot do yet, and what nobody has heard.
- Blueprint 31, [automation](https://github.com/signalsandsorcery/blueprints/tree/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/31-automation), draws curves for a filter and a level with the same sequencer.
- Blueprint 04, the slow-downer, uses the same stretch on a whole song.

## The formula

Musical time + a sequencer + a time-stretch + a synth kit + audio files + loudspeakers + **the app's own tempo line
and its way of keeping a recording in its place** = a tempo track. Every component is a Rust crate that you can use
in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Tempo and meter | Is the tempo map: it says on which frame a place in the bars falls, with tempos that hold, jump and ramp. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/song.rs) |
| [`procession`](https://crates.io/crates/procession) 0.2.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | A sequencer | Gives every note the frame it is due on, by the map, and says where in the bars the song is and how fast it moves. It keeps back a note that only goes on where Play begins, and ends the note that sounds when it stops: the engine has no line for either. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Effects | The stretch, which plays the drum loop slower or faster at the pitch it has, and a limiter at the end. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs) |
| [`cantrips-synth`](https://crates.io/crates/cantrips-synth) 0.1.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A synth kit | The voice of the bass line, and the filter and the noise of the built-in drums. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | WAV and AIFF files | Reads a loop that is dropped in, and writes the page's file. | [`src/loops.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/loops.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | Queues that never lock | Carry the notes, a new loop and the two levels from the control side to the audio side. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for, with a device or without one. It never asks for more frames at once than it promised, and splits a larger call of the device: the engine makes its room once and checks no size. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the engine in a web page, with the same promise about the size of a call. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/web/src/lib.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Counts for the self-test that the audio callback never asks for memory, and ends the program if the callback asks for any or frees any. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/main.rs) |

</div>

The lane you draw in, the picture of the loop, the bar and beat, and the two sliders are
[Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui)'s, our component for audio controls. It is
JavaScript and no crate, so it has no row: [`crates/blueprint-web`](https://github.com/signalsandsorcery/blueprints/tree/0a50726e01e87eb1e951cc89c986bf35e0f840c8/crates/blueprint-web) keeps unchanged copies
of its built files.

### The app's own part

- **The tempo line as plain data,** what a line may be, and the bass line: [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/song.rs).
- **How many beats a loop has,** and the built-in drums: [`src/loops.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/loops.rs).
- **Keeping a recording in its place:** `Rig::steer` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/src/engine.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/37-tempo-track/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/song-from-text/tutorial/">Build the song from text</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/37-tempo-track at 0a50726e01e87eb1e951cc89c986bf35e0f840c8. Do not edit: 6761631ff3073e49 -->
