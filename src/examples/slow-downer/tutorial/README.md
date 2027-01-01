---
title: "Build a slow-downer in ten steps"
description: "Build a slow-downer in ten steps, with Rust components you can use in your own app. Play the finished slow-downer in the browser and read its code."
editLink: false
---

# Build a slow-downer in ten steps

<a href="/examples/slow-downer/"><img src="/examples/slow-downer/slow-downer.jpg" width="1200" height="630" style="height:auto" alt="The finished slow-downer"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/slow-downer/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second in the demo. The **callback** is
the function the audio device calls whenever it needs the next frames.

## Step 1: a song in memory

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The header says where the sound is and how it is stored. After that any stretch of it can be decoded.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/song.rs):

```rust
let header = parse_header(&mut SliceSource(&bytes)).map_err(|e| e.to_string())?;
```

The song tells `cantrips` how to read it, with three short functions. This is the one that matters:

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/song.rs):

```rust
fn channel(&self, index: usize) -> Option<&[f32]> {
    self.channels.get(index).map(Vec::as_slice)
}
```

**Hear it.** With no file named, the app makes a solo. This writes it as it is:

```sh
cargo run --release -p slow-downer -- --speed 100 --render solo.wav
```

## Step 2: slower, at the same pitch

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips), the time-stretch.

Turn a record slower and it gets lower. `Stretch` copies short pieces of the song instead and lets them overlap, so the
waves keep their length. It reads the whole song and fills a few frames at a time.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
stretch: Stretch::new(rate),
```

The speed can be set at any moment. It changes how far apart the pieces begin, and nothing else.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
Order::Speed(speed) => self.stretch.set_speed(speed),
```

**Hear it.** Half the speed, twice as long, the same notes:

```sh
cargo run --release -p slow-downer -- --speed 50 --render slow.wav
```

## Step 3: another pitch, at the same speed

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) again, its pitch.

To go higher, `Stretch` makes the song longer first and then reads it faster, so it ends as long as it was. It wants a ratio:
2 is an octave. A knob says semitones, so the app multiplies.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
let up = (0..semitones.unsigned_abs() % 12).fold(1.0, |ratio, _| ratio * HALF_STEP);
```

**Hear it.** Three semitones higher, and as fast as before:

```sh
cargo run --release -p slow-downer -- --speed 100 --pitch 3 --render higher.wav
```

## Step 4: the hard part, again and again

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) again, its loop.

You drag by hand, so a part never ends where it fits. `Stretch` repeats the part and joins its end to its beginning: in the
last 10 ms of each round it fades in what comes before the part. When the part begins again the change is over, and its first
note is whole.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
self.stretch.set_loop(match self.join {
    Join::Smooth => self.part,
```

**Hear it.** The hard bar of the solo at half the speed, four times:

```sh
cargo run --release -p slow-downer -- --run --speed 50 --render bar.wav
```

## Step 5: a little faster each time

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) again. When to get faster is the app's own part.

How does the app know that a new round has begun? Every 64 frames it looks where in the song it is. If that is further back than
before, it went round:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
if at < self.last {
    self.next_round();
```

And then it can be a little faster:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
let next = ((speed + step) * 1000.0).round() / 1000.0;
self.stretch.set_speed(next.min(goal));
```

**Hear it.** The same bar, from half the speed up to the full one:

```sh
cargo run --release -p slow-downer -- --run --speed 50 --faster 10 --rounds 7 --render practice.wav
```

## Step 6: one engine for every device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`. It does not know what calls it: a loudspeaker, a browser or the self-test.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
```

Devices ask for blocks of different sizes. The engine always works in steps of 64 frames, so the same orders give the same
samples everywhere.

**See it.** The lines that begin with `block sizes` play the same bar in blocks of 1, 7, 31, 128, 255 and 256 frames, and compare
every sample:

```sh
cargo run --release -p slow-downer -- --self-test
```

## Step 7: orders to a thread that must not wait

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

You turn the knob on one thread, and the sound is made on another that may never wait. A ring carries the orders there, and
a second one carries back where in the song it is.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs):

```rust
let (order, orders) = ring::<Order>(ORDERS);
let (report, reports) = ring::<Report>(REPORTS);
```

**See it.** The lines that begin with `hands` jump, turn and move the part forty times while it plays, and look for a click:

```sh
cargo run --release -p slow-downer -- --self-test
```

## Step 8: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

The device is asked for the song's own sample rate, because the app does not convert it.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/main.rs):

```rust
request.rate = Want::Prefer(rate);
```

**Hear it.** Take your instrument:

```sh
cargo run --release -p slow-downer -- --run --speed 50 --faster 5
```

## Step 9: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and then the sound breaks. With this allocator installed, the program stops at once if the
callback ever does it.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The lines that begin with `allocations` count for a minute with a hand on every control:

```sh
cargo run --release -p slow-downer -- --self-test
```

## Step 10: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page starts the module a second time to read files, so reading does not hold up the sound.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/web/src/lib.rs):

```rust
song.push([&m.piece[0][..frames], &m.piece[1][..frames]]);
```

**Hear it.** This writes one HTML file and prints where. Open it, press Play, and drag across a few notes:

```sh
cargo run --release -p slow-downer-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/README.md#gaps).
- To let it get slower again after a mistake, change `next_round` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs). Nothing else has to
  change.

## The formula

Time-stretch and gain + audio files + audio callback + loudspeakers + lock-free queue + **the app's own part** =
slow-downer. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Time-stretch, gain | Plays the song at another speed or another pitch, repeats a part and joins its end to its beginning. Fades Play and Pause. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads WAV and AIFF a quarter of a second at a time, so that a page can draw in between. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/song.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries your orders and the song to the audio thread, and back where in the song it is. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/main.rs) |

</div>

### The app's own part

- **Getting faster:** it notices each new round and sets the next speed: [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/engine.rs).
- **The song in memory and its outline**, for the drawn wave: [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/song.rs). Reading a file in pieces and
  its outline are in [blueprint 03](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/03-media-player/README.md) too. A candidate for `scriptorium-codec`.
- **A solo to practise**, from plain arithmetic: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/src/demo.rs).
- **Running an engine inside a browser's audio thread, the clock of what is heard, and handing files to it**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/04-slow-downer/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/patch-bay/tutorial/">Build the patch bay</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/04-slow-downer at 0a50726e01e87eb1e951cc89c986bf35e0f840c8. Do not edit: e3e3da6eba9e049c -->
