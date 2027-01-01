---
title: "Build the best take in eight steps"
description: "Build the best take in eight steps, with Rust components you can use in your own app. Play the finished best take in the browser and read its code."
editLink: false
---

# Build the best take in eight steps

<a href="/examples/best-take/"><img src="/examples/best-take/best-take.jpg" width="1200" height="630" style="height:auto" alt="The finished best take"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/best-take/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/README.md) says what to install.

The words used here: a **frame** is one sample, 48 000 of them a second in the demo. A **take** is one recording of the
phrase. A **piece** is a stretch that is heard from one take, and a **cut** is where one piece ends and the next begins. The
**callback** is the function the audio device calls whenever it needs the next frames.

## Step 1: three takes in memory

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

A file's bytes go in, and out come its sample rate and its samples. A take is one channel, so the first one is enough.

From [`src/takes.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/takes.rs):

```rust
let file = decode(bytes, 1).map_err(|e| format!("{name}: {e}"))?;
```

The takes must lie on each other: the first frame of each is the downbeat. The longest one says how long the round is.

**Hear it.** With no file named, the app has three takes of its own. This is the first, with a wrong note in its second bar:

```sh
cargo run --release -p best-take -- --save a.wav
```

## Step 2: ends that are silent

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips), clips with fades.

The phrase will go round and round. A string that still rings at its end would stop with a click. So every take comes up from
silence and goes down to it, once, before anything else sees it.

From [`src/takes.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/takes.rs):

```rust
clip.fade_in = Fade::over(rate as usize * 3 / 1_000);
clip.fade_out = Fade::over(rate as usize / 100);
```

After this the end of the round needs no care. Any take can be heard there.

**Hear it.** The third take, alone:

```sh
cargo run --release -p best-take -- --use C 0 10 --save c.wav
```

## Step 3: a cut that you do not hear

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) again, its join.

Which take is heard from where is a list: from this frame on, this take. If you just changed from one to the other, there would be
a jump, because two takes are never at the same height. `Join` lets the second one come in during the 10 ms **before** the
cut, so a note that begins on the cut keeps its attack. It wants to know how far away the cut is.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs):

```rust
*x = join.mix(goes[i], comes[i], (cut - at - i) as i64);
```

**Hear it.** The second bar from take B. The wrong note is gone, and no cut is to be heard:

```sh
cargo run --release -p best-take -- --use B 2.5 5 --save best.wav
```

## Step 4: one callback for every device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

A device asks for the next frames again and again. The app answers through one trait, `Process`, and does not know which
device it is. The same trait runs in the tests with no device at all.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
    match self.audio.as_mut() {
        Some(audio) => audio.fill(io.output, io.channels.max(1)),
        None => io.output.fill(0.0),
    }
}
```

**Hear it.** The checks run the callback in blocks of four sizes, and compare every sample:

```sh
cargo run --release -p best-take -- --self-test
```

## Step 5: change it while it plays

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

The callback must never wait, so it shares nothing with the rest of the app. A new plan is copied into a queue, and the
callback takes it out when it comes by.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs):

```rust
self.order(Order::Plan(*plan))
```

The new plan is not heard at once. What is heard now goes, and the new plan is joined to it, in the way of step 3. Play, Stop
and another place are the same: each is a sound that comes after the one that is heard.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs):

```rust
*x = self.join.mix(*x, comes[i], (next.left - i) as i64);
```

**Hear it.** The check called "hands" swipes, drags, jumps and stops for a minute, and looks for a click:

```sh
cargo run --release -p best-take -- --self-test
```

## Step 6: nothing may ask for memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and then there is a gap in the sound. With this line the program stops at once if the
callback ever does it, so you find out at your desk.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

That is why the app keeps one handle to the takes on its own side. The callback can let go of old ones, and never frees them.

**Hear it.** The last lines of the self-test count a minute with a hand on every control:

```sh
cargo run --release -p best-take -- --self-test
```

## Step 7: a real loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

The device is asked for the takes' own sample rate, and gets the engine.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&request, process)
```

**Hear it.** The best take, round and round until you press Enter:

```sh
cargo run --release -p best-take -- --use B 2.5 5
```

## Step 8: the same engine in a browser

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), sound in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

A swipe changes the plan on the page's side, where its Undo is too. The plan is then told to the engine, piece by piece.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/web/src/lib.rs):

```rust
*plan = plan.use_take(take, from, plan.frames()).ok()?;
```

**Hear it.** This writes one HTML file and prints where. Open it, press Play, and swipe across the second bar of take B:

```sh
cargo run --release -p best-take-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/README.md#gaps).
- For more than three takes, change `TAKES` in [`src/plan.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/plan.rs) and the letters in
  [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/main.rs).

## The formula

A join + audio files + audio callback + loudspeakers + browser sound + lock-free queue + **the app's own part** = best take. Every component
is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A join, clips with fades | Lets one take come in for another before a cut, and one sound for another when you press something. Fades the ends of each take. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs), [`src/takes.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/takes.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads the takes from WAV and AIFF files, and writes the result. | [`src/takes.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/takes.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Sound in a browser | Runs the same engine on the page's audio thread. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries takes, plans and orders to the audio thread, and back where in the round it is. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/main.rs) |

</div>

### The app's own part

- **The plan:** which take is heard from where, what a swipe does to it, a cut that is dragged, and undo:
  [`src/plan.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/plan.rs).
- **The player:** it goes round, and takes a new plan at any moment: [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/engine.rs).
- **The page:** what a swipe and a pulled cut do: [`web/page/app.js`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/web/page/app.js). The waves with their colours and cuts, and the
  slider, are [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui)'s, our component for audio controls.
- **Three takes to try it with**, from plain arithmetic: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/src/demo.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/35-best-take/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/tracks-from-disk/tutorial/">Build the tracks from disk</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/35-best-take at 2c45c54d423c6491831e6be3f5b931bfad4192e3. Do not edit: f83125c14dcc59ca -->
