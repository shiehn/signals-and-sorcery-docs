---
title: "Build a wave editor in seven steps"
description: "Build a wave editor in seven steps, with Rust components you can use in your own app. Play the finished wave editor in the browser and read its code."
editLink: false
---

# Build a wave editor in seven steps

<a href="/examples/wave-editor/"><img src="/examples/wave-editor/wave-editor.jpg" width="1200" height="630" style="height:auto" alt="The finished wave editor"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/wave-editor/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second on most devices. The **callback**
is the function the audio device calls whenever it needs the next frames.

## Before the sound: a list instead of a tape

This part is the app's own and needs no component. An editor could cut a file by moving all the samples behind the cut. Then
every edit is slow, and Undo needs a copy of everything. This one never touches the samples. It keeps a list of pieces:

From [`src/edit.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/edit.rs):

```rust
pub struct Piece {
    sound: Arc<Sound>,
    from: usize,
    frames: usize,
    backwards: bool,
    gain: f32,
    ramps: Vec<Ramp>,
}
```

To delete or paste is to put other pieces in the place of some:

From [`src/edit.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/edit.rs):

```rust
let mut pieces = self.slice(0..range.start);
pieces.extend(by);
pieces.extend(self.slice(range.end..self.frames()));
self.again(pieces)
```

The list from before is still there and still right. That is all Undo needs.

## Step 1: read a file and write one

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

It reads the header of a WAV or AIFF file, and then any stretch of its frames as plain numbers:

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/sound.rs):

```rust
let header = parse_header(&mut SliceSource(&bytes)).map_err(|e| e.to_string())?;
```

To save, the app reads its list from the beginning and hands the samples to a stream, a quarter of a second at a time:

From [`src/save.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/save.rs):

```rust
let written = stream.encode(&channels[..self.edit.channels()], &mut self.bytes);
```

**Hear it.** The recording that comes with the app, without the noise in its middle, as a file:

```sh
cargo run --release -p wave-editor -- --at 6.6:7.2 --delete --save repaired.wav
```

## Step 2: loudness, and files that do not match

Component: [`cantrips`](https://crates.io/crates/cantrips), sampler, decibels and peak meter.

Normalize looks for the largest sample and works out the gain that brings it to −1 dB. The gain is written into the pieces;
the samples stay as they are.

From [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/document.rs):

```rust
let gain = db_to_gain(NORMAL_DB) / most;
```

What if you copy from a file at 44.1 kHz and paste into one at 48 kHz? A sampler plays a sound at its right speed whatever
its rate, so the app plays the copy once, as one long note, and keeps what comes out.

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/sound.rs):

```rust
let mut pool = Pool::new(rate, 1, SamplerConfig::default());
```

**Hear it.** The second half of the recording is too soft. Take off the silence and bring the soft half up to the first:

```sh
cargo run --release -p wave-editor -- --at 6.6:7.2 --delete --at 1:12.6 --trim --at 5.9:11.6 --normalize
```

## Step 3: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`: prepare for a sample rate, then fill each block. It does not know what calls it.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
```

It fills a block by reading the list, with the same function that saving uses. So what you save is what you heard.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/engine.rs):

```rust
Some(edit) => edit.read(self.at, l, r),
```

**See it.** With no device, the self-test compares the two, sample by sample:

```sh
cargo run --release -p wave-editor -- --self-test
```

## Step 4: edits while it plays

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

You edit on one thread, and the sound is made on another that may never wait for the first. A ring carries the orders:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/engine.rs):

```rust
let (order, orders) = ring::<Order>(ORDERS);
```

A new edit is one order, because only a handle to it travels. The control side keeps a handle too. So when the audio thread
lets go of the old edit, no memory is freed there. The control side does that later:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/engine.rs):

```rust
self.held.retain(|held| Arc::strong_count(held) > 1);
// One handle to each is enough, also of one that is shown again.
if !self.held.iter().any(|held| Arc::ptr_eq(held, &edit)) {
    self.held.push(edit);
}
```

**Hear it.** Half a second in a loop, without a click where it turns. Stop it with Ctrl+C:

```sh
cargo run --release -p wave-editor -- --at 1:1.555 --trim --loop
```

## Step 5: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback. The app asks for the file's own sample rate, and
converts the edit if the device has another.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/main.rs):

```rust
let mut request = OpenRequest::new(Direction::Output);
request.rate = Want::Prefer(edit.rate());
```

**Hear it.** The first phrase, backwards:

```sh
cargo run --release -p wave-editor -- --at 1:6.5 --trim --reverse --play
```

## Step 6: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and then the sound breaks. With this allocator installed, the program stops at once if the
callback ever does it.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test give a minute of orders and count what they allocate:

```sh
cargo run --release -p wave-editor -- --self-test
```

## Step 7: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page starts the module a second time to hold the file and do the edits. The audio thread gets the samples once. After
that an edit is a few numbers, and this makes the list from them:

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/web/src/lib.rs):

```rust
let edit = Edit::unpack(plan, &m.sounds)?;
```

**Hear it.** This writes one HTML file and prints where. Open it, drag across the noise at 0:06.7, and press Delete:

```sh
cargo run --release -p wave-editor-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/README.md#gaps).
- To add an edit of your own, begin with `Command` in [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/document.rs). If it can be said as a gain, a
  fade or an order of pieces, it needs no new code for playing or saving.

## The formula

Audio files + sampler, decibels and peak meter + audio callback + loudspeakers + lock-free queue + **the app's own part** =
wave editor. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.1.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads WAV and AIFF, and writes WAV with 16 or 24 bits or as floats, both in pieces, so that a page can draw in between. | [`src/save.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/save.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.5.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Sampler, decibels, peak meter | Converts a copied stretch to another file's sample rate when you paste it there, and finds the largest sample for Normalize. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/sound.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for the tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the edit on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same edit in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries each new edit to the audio thread, and back what plays from where. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/main.rs) |

</div>

### The app's own part

- **The list of pieces**, with fades, joins and reading backwards: [`src/edit.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/edit.rs). No published crate has one
  that counts in samples. A candidate for `procession`, whose regions count in beats.
- **Undo, Redo and the clipboard:** [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/document.rs).
- **The outline of a file**, for the drawn wave: [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/sound.rs). A candidate for `scriptorium-codec`.
- **A recording to begin with**, from plain arithmetic: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/src/demo.rs).
- **Running an engine inside a browser's audio thread, the clock of what is heard, and handing sounds to it**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/blueprints/01-wave-editor/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/sound-check/tutorial/">Build the sound check</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/01-wave-editor at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: af135ab9564ea0a8 -->
