---
title: "Build a sampler in seven steps"
description: "Build a sampler in seven steps, with Rust components you can use in your own app. Play the finished sampler in the browser and read its code."
editLink: false
---

# Build a sampler in seven steps

<a href="/examples/sampler/"><img src="/examples/sampler/sampler.jpg" width="1200" height="630" style="height:auto" alt="The finished sampler"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/sampler/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second. A **loop** is a part of the sound
that repeats while a key is held. The **callback** is the function the audio device calls whenever it needs the next frames.

## Step 1: a sound in memory

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The header says where the sound is and how it is stored. After that any stretch of it can be decoded.

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/sound.rs):

```rust
let header = parse_header(&mut SliceSource(&bytes)).map_err(|e| e.to_string())?;
```

The sound tells the sampler how to read it, with three short functions. This is the one that matters:

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/sound.rs):

```rust
fn channel(&self, index: usize) -> Option<&[f32]> {
    self.channels.get(index).map(Vec::as_slice)
}
```

**Hear it.** With no file named, the app makes a sound itself:

```sh
cargo run --release -p sampler -- bell
```

## Step 2: a key for every pitch

Component: [`cantrips`](https://crates.io/crates/cantrips), the sampler.

A `Note` says which key is played, and on which key the sound is as it was recorded. The sampler does the rest.

From [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs):

```rust
key: f32::from(key),
root_key: self.root as f32,
cents: self.cents as f32,
```

The pool finds a free voice and plays the note on its frame:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs):

```rust
.note_on(NoteId(id), Arc::clone(sound), &note, offset);
```

**Hear it.** The same tune with a file of your own. `--root` is the note that was recorded, 57 for the A below middle C:

```sh
cargo run --release -p sampler -- voice.wav --root 57
```

### A loop that nobody hears

The same component repeats a part of the sound and fades the join.

From [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs):

```rust
let looping = Loop {
    start: self.loop_start,
    end: self.loop_end,
    crossfade: self.crossfade,
```

Where the loop ends decides whether you hear it. The app compares the wave before both ends:

From [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs):

```rust
both += 2.0 * x * y;
each += x * x + y * y;
```

and takes the end where they are most alike:

From [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs):

```rust
let best = (from..=to).max_by(|a, b| score(*a).total_cmp(&score(*b)));
```

**Hear it.** First a loop at a place that was not looked for, then the same with `--find`:

```sh
cargo run --release -p sampler -- reed --loop 1 2.0003 --crossfade 0
cargo run --release -p sampler -- reed --loop 1 2.0003 --crossfade 0 --find
```

Forty keys at once are louder than a loudspeaker can be. The limiter of `cantrips` turns them down:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs):

```rust
let _ = self.limiter.process(&mut [&mut *l, &mut *r]);
```

## Step 3: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`. It does not know what calls it: a loudspeaker, a browser, or a program that
writes a file as fast as it can.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
```

**Hear it.** The tune as a WAV file, made with no audio device:

```sh
cargo run --release -p sampler -- bell --save tune.wav
```

## Step 4: keys to a thread that must not wait

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

You press a key on one thread, and the sound is made on another that may never wait. A ring carries the key there:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs):

```rust
let (order, orders) = ring::<Order>(ORDERS);
```

A new sound goes the same way. The old one is still played by notes that ring on, so it is kept until none of them is left:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs):

```rust
self.held.retain(|held| Arc::strong_count(held) > 1);
```

**See it.** The self-test plays with everything for a minute and measures what comes out:

```sh
cargo run --release -p sampler -- --self-test
```

## Step 5: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.**

```sh
cargo run --release -p sampler -- strings
```

## Step 6: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and so can freeing it. Then the sound breaks. With this allocator installed, the program
stops at once if the callback ever does either.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test play for a minute and count what that allocates:

```sh
cargo run --release -p sampler -- --self-test
```

## Step 7: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

**The keys are [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui)'s,** our controls for audio pages. They
take the mouse, several fingers, the computer's letters, and the arrows with Enter. The page gets a key and how hard it was
struck, 1 to 127, and adds what is its own: with Hold, a key stays down until it is pressed again.

From [`web/page/app.js`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/web/page/app.js):

```js
onDown(key, velocity) {
  if (holding && byHand.has(key)) return up(key);
  down(key, velocity / 127);
},
onUp(key) { if (!holding) up(key); },
```

**Hear it.** This writes one HTML file and prints where. Open it, press Hold and a key, and drag the green marks:

```sh
cargo run --release -p sampler-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/README.md#gaps).
- To let a note leave its loop and play on to the end when the key is let go, change `LoopMode::Always` in
  [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs) to `LoopMode::WhileHeld`.

## The formula

Sampler and limiter + audio files + audio callback + loudspeakers + lock-free queue + **the app's own part** = a sampler to
play. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips`](https://crates.io/crates/cantrips) 0.5.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A sampler and a limiter | Gives each key its pitch, its loop and its fades, up to 48 notes at once, and keeps the sum below full level. | [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs), [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.1.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads WAV and AIFF a quarter of a second at a time, so that a page can draw in between, and writes the tune. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/sound.rs), [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/main.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries keys, sounds and settings to the audio thread, and back which keys the tune holds. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/main.rs) |

</div>

### The app's own part

- **Finding a loop:** it compares the wave before the two ends of the loop and moves one of them until they are most alike:
  [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/patch.rs).
- **A tune to try a sound with:** [`src/tune.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/tune.rs).
- **Three sounds,** from plain arithmetic: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/src/demo.rs).
- **Running an engine inside a browser's audio thread, the clock of what is heard, and handing sounds to it**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/27-sampler/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/pedalboard/tutorial/">Build the pedalboard</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/27-sampler at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: 486103e3697af501 -->
