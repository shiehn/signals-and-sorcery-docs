---
title: "Build a media player in seven steps"
description: "Build a media player in seven steps, with Rust components you can use in your own app. Play the finished media player in the browser and read its code."
editLink: false
---

# Build a media player in seven steps

<a href="/examples/media-player/"><img src="/examples/media-player/media-player.jpg" width="1200" height="630" style="height:auto" alt="The finished media player"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/media-player/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second on most devices. The **callback**
is the function the audio device calls whenever it needs the next frames.

## Step 1: read a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The header says where the sound is and how it is stored. After that any stretch of it can be decoded, so the app takes a
quarter of a second at a time and can do other work in between.

From [`src/track.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/track.rs):

```rust
let header = parse_header(&mut SliceSource(&bytes)).map_err(|e| e.to_string())?;
```

Each piece goes into two channels of plain numbers:

From [`src/track.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/track.rs):

```rust
decode_frames(
    &self.header.format,
    self.bytes.get(from..from + count * size)?,
    outs,
);
```

**See it.** With no file named, the app makes three. It prints what it read, and `--render` writes them as one file:

```sh
cargo run --release -p media-player -- --render all.wav
```

## Step 2: a file is one long note

Component: [`cantrips`](https://crates.io/crates/cantrips), the sampler.

A sampler plays a recorded sound from an exact frame, at the right speed whatever its sample rate. A drum hit and a
symphony are the same to it. So a file that plays is one note, and `region` says from which of its frames.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
let note = Note {
    gain: cue.gain,
    region: Region {
        start: self.from,
        end: None,
    },
    one_shot: true,
    ..Note::DEFAULT
};
```

**A jump** is a second note at the new place while the first one fades. Both fades have the same length and shape, so one
rises exactly as the other falls and there is no click.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
const FADES: SamplerConfig = SamplerConfig {
    edge_fade_ms: FADE_MS,
    steal_fade_ms: FADE_MS,
```

**No gap** needs no fade at all. The app works out the frame on which the file is over, and starts the next note there:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
let due = self.due().saturating_sub(self.frame);
if due >= frames as u64 {
    break;
}
self.turn(due as usize);
```

**Hear it.** The first two pieces are one recording, cut in the middle of a chord. Try to hear where, at 0:19. Then type
`s 5`, `s 12` and `l 5 7`, each with Enter:

```sh
cargo run --release -p media-player
```

## Step 3: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`: prepare for a sample rate, then fill each block. It does not know what calls it.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
```

So the same engine runs with no device, as fast as it can:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
let renderer = Offline::new(rate, 2, max_frames, process);
```

**See it.** That is how the self-test compares the output with the files, sample by sample:

```sh
cargo run --release -p media-player -- --self-test
```

## Step 4: orders to a thread that must not wait

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

You press a key on one thread, and the sound is made on another that may never wait for the first. A ring carries the
orders, and a second one carries back what plays from which frame on.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
let (order, orders) = ring::<Order>(ORDERS);
let (report, reports) = ring::<Report>(REPORTS);
```

A whole file fits into an order, because only a handle to it travels. The control side keeps a handle as well. So when the
audio thread lets go of a file, no memory is freed there. The control side does that later:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs):

```rust
// One handle left is this one.
self.leaving.retain(|track| Arc::strong_count(track) > 1);
```

**Hear it.** Name some files of your own, and type `n`, `b` and `p` while they play:

```sh
cargo run --release -p media-player -- one.wav two.wav
```

## Step 5: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback. If the device changes, it can grant another sample
rate; then a new engine arrives through the same channel.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** The same files, all equally loud:

```sh
cargo run --release -p media-player -- --even
```

## Step 6: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and then the sound breaks. With this allocator installed, the program stops at once if the
callback ever does it.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test give a minute of orders and count what they allocate:

```sh
cargo run --release -p media-player -- --self-test
```

## Step 7: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page starts the module a second time to read files, so decoding does not hold up the sound. The samples arrive on the
audio thread in pieces and are only copied:

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/web/src/lib.rs):

```rust
let frames = frames.min(PIECE);
track.push([&m.piece[0][..frames], &m.piece[1][..frames]]);
```

**Hear it.** This writes one HTML file and prints where. Open it, press Play, and drag across the wave:

```sh
cargo run --release -p media-player-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/README.md#gaps).
- To play another kind of file, make a `Track` from it in [`src/track.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/track.rs). Nothing else has to change.

## The formula

Sampler and loudness meter + audio files + audio callback + loudspeakers + lock-free queue + **the app's own part** = media
player. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips`](https://crates.io/crates/cantrips) 0.5.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Sampler, loudness meter | Plays a file as one long note from any frame, fades one place into another, converts the sample rate, and measures how loud a file is. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.1.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads WAV and AIFF a quarter of a second at a time, so that a page can draw in between. | [`src/track.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/track.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries your orders and whole files to the audio thread, and back what plays from where. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/main.rs) |

</div>

### The app's own part

- **What plays next, and when:** the frame on which a file or a loop is over, worked out in whole numbers:
  [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/engine.rs).
- **The outline of a file**, for the drawn wave: [`src/track.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/track.rs). A candidate for `scriptorium-codec`.
- **Three pieces of music to begin with**, from plain arithmetic: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/src/demo.rs).
- **Running an engine inside a browser's audio thread, the clock of what is heard, and handing files to it**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713/blueprints/03-media-player/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/wave-editor/tutorial/">Build the wave editor</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/03-media-player at 3cf2d36bfa6d71fb6e9fcd87e14f7920fbb88713. Do not edit: 6710cceb701b7c01 -->
