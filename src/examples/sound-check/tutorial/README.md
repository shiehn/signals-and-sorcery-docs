---
title: "Build a sound check in five steps"
description: "Build a sound check in five steps, with Rust components you can use in your own app. Play the finished sound check in the browser and read its code."
editLink: false
---

# Build a sound check in five steps

<a href="/examples/sound-check/"><img src="/examples/sound-check/sound-check.jpg" width="1200" height="630" style="height:auto" alt="The finished sound check"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/sound-check/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. Run the commands from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says
what to install.

The words used here: a **frame** is one sample of every channel, usually 48 000 of them a second. The **callback** is the
function the audio device calls whenever it needs the next frames. A **period** is how many it takes at a time.

## Step 1: a soft tone

Component: [`cantrips`](https://crates.io/crates/cantrips), a gain that glides.

A tone that begins at once begins with a click. So it starts silent, and its level glides up in a fifth of a second. The
same gain holds it 30 dB below full level.

From [`src/tone.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/tone.rs):

```rust
gain.set_level_db(if on { LEVEL_DB } else { MIN_DB });
gain.process(&mut [&mut *piece]).is_ok()
```

**See it.** The self-test measures the level, the note and the largest step:

```sh
cargo run --release -p sound-check -- --self-test
```

## Step 2: hear it

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the tone in its callback. The stream it gives back knows what the device
granted: the rate, the period, the parts of the delay that the system tells.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), Box::new(tone))
// …
let granted = stream.granted().clone();
```

**Hear it.** Five seconds of the tone:

```sh
cargo run --release -p sound-check -- --seconds 5
```

## Step 3: count what goes wrong

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback and its counters.

`aethergate` calls the tone through its `Runner`, and that counts: calls, frames, late calls, gaps. A call is late if it
begins more than two periods after the one before. You can give the `Runner` the time of each call yourself, and that is
how the self-test makes a device that comes late on purpose:

From [`src/watch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/watch.rs):

```rust
let time = IoTime::new(self.frame, nanoseconds, 0);
self.runner.run(frames as usize, &mut [], &[], time);
```

**See it.** Half a minute, without the tone if you like. Start something heavy meanwhile:

```sh
cargo run --release -p sound-check -- --silent
```

## Step 4: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A check must not cause what it looks for. Asking for memory can take long, so with this allocator installed the program
stops at once if the callback ever does it.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last line of the self-test:

```sh
cargo run --release -p sound-check -- --self-test
```

## Step 5: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser asks for 128 frames at a time, and `WebRunner` renders them with the same tone:

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/web/src/lib.rs):

```rust
runner: WebRunner::new(Box::new(tone), sample_rate, 2, MAX_FRAMES),
```

**Hear it.** This writes one HTML file and prints where. Open it on this computer, or put it on a web host and open it on
your phone:

```sh
cargo run --release -p sound-check-web
```

## Where to go next

- What each line of the result means is in the [README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/README.md#what-each-line-means).
- What the components do not tell yet is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/README.md#gaps).

## The formula

Audio callback with counters + loudspeakers + gain that glides + **the app's own part** = a sound check. Every component is
a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`aethergate`](https://crates.io/crates/aethergate) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback, and its counters | Is the one interface the tone is written for. Its counters say how many calls came late. | [`src/watch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/watch.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the tone, counts the gaps, and says what the device granted. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same tone in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/web/src/lib.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.5.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A gain that glides | Lets the tone come and go with no click, and holds it at its level. | [`src/tone.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/tone.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/main.rs) |

</div>

### The app's own part

- **What it means:** the figures as a sentence and as a text: [`src/result.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/result.rs).
- **The device's block in a browser.** A browser asks for 128 frames at a time, and the device takes more at once. How many
  is learned from when the calls come: `Groups` in [`src/watch.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/watch.rs). A candidate for `aethergate-web`.
- **The time of each call in a browser**, for the count of late ones: `Watch` in the same file. A candidate for
  `aethergate-web`.
- **How far the sound's clock falls behind:** [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/src/main.rs) and [`web/page/app.js`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/web/page/app.js).

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/17-sound-check/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/adaptive-soundtrack/tutorial/">Build the adaptive soundtrack</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/17-sound-check at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: 3dd3776efa3249df -->
