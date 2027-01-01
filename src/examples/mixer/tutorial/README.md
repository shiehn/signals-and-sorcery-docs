---
title: "Build a mixer in seven steps"
description: "Build a mixer in seven steps, with Rust components you can use in your own app. Play the finished mixer in the browser and read its code."
editLink: false
---

# Build a mixer in seven steps

<a href="/examples/mixer/"><img src="/examples/mixer/mixer.jpg" width="1200" height="630" style="height:auto" alt="The finished mixer"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/mixer/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. Run the commands from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/README.md) says
what to install.

The words used here: a **frame** is one sample of every channel. The **callback** is the function the audio device calls
whenever it needs the next frames. A **node** is one part of the graph, such as a track or an echo.

## Step 1: a strip

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips), small effects that work on plain buffers.

A strip is a fader, then the pan, then a meter. Each is a processor that is called with the next frames. Set a new value and
it glides there by itself.

From [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs):

```rust
let _ = strip.fader.process(&mut [&mut *mono]);
```

**See it.** The eight strips as they are set:

```sh
cargo run --release -p mixer
```

## Step 2: connect the nodes

Component: [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph), an audio graph.

You say which nodes there are and what is connected. The graph finds the order, adds up what arrives at the same input, and
keeps every way through it equally late. An empty insert is no node at all: the track goes straight to its strip.

From [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs):

```rust
match settings.strips[number].insert {
    Insert::Nothing => graph.connect(track.port(0), strip.port(0)),
```

To exchange an effect, describe everything again and publish it. The graph asks each node whether it is still the same. Only
an insert with another effect says no, and that one is faded over.

From [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs):

```rust
match (self, older) {
    (Part::Insert(new), Part::Insert(old)) => new == old,
    _ => true,
}
```

**Prove it.** Sixty exchanges, and the other tracks do not lose a sample:

```sh
cargo run --release -p mixer -- --self-test
```

## Step 3: one engine, with or without a device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine is written for one interface. A device calls it, and so does the offline renderer, as fast as the computer can.
So a program with no loudspeaker can prove what you would hear.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/engine.rs):

```rust
let (process, arrives) = deferred(fades);
let renderer = Offline::new(rate, 2, max_frames, process);
```

**Prove it.** Every check in the list runs on this renderer:

```sh
cargo run --release -p mixer -- --self-test
```

## Step 4: write it to a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), WAV files.

The offline renderer gives plain samples. One call makes a WAV file with 24 bits a sample of them.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/main.rs):

```rust
let bytes = scriptorium_codec::encode_wav(&sides, RATE, scriptorium_codec::SampleFormat::I24)
```

**Hear it.** Open the file in any player:

```sh
cargo run --release -p mixer -- --render mix.wav
```

## Step 5: out of the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), Windows, macOS and Linux.

Opening the device calls `prepare` once, with the rate that was granted. There the engine is built, and its control side is
sent back.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** Three of the eight tracks:

```sh
cargo run --release -p mixer -- --play --solo kick,bass,keys
```

## Step 6: prove that the callback asks for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback must never ask for memory, because that can take long. The guard sees every request in the program, and stops it
at one from the callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**Prove it.** The last check of the self-test counts the requests while knobs and effects change:

```sh
cargo run --release -p mixer -- --self-test
```

## Step 7: faders in a browser

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The same engine runs as WebAssembly on the browser's audio thread. The page writes the eight strips and then says that they
count.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/web/src/lib.rs):

```rust
pub extern "C" fn apply(master: f32) {
    with(|m| {
        m.draft.master_db = master;
        m.control.set(&m.draft);
```

**Prove it.** Build the page and open it:

```sh
cargo run --release -p mixer-web
```

It writes `28-mixer/web/dist/mixer.html`. Press Play and move a fader: its meter follows. Beside it is `test.html`, the
same page with a button that works the controls and reports. A test calls the same functions in the order the page does
and counts that the callback asks for no memory:

```sh
cargo test --release -p mixer-web
```

## Where to go from here

- **Another effect:** add it to `Insert` in [`src/settings.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/settings.rs) and to `Effect` in
  [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs).
- **Your own tracks:** `Control::load` takes any eight sounds of the same length.

## The formula

Audio graph + effects + loudspeakers + **the app's own strips and song** = a mixer. Every component is a Rust crate that you
can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph) 0.6.0 ([source](https://github.com/signalsandsorcery/leyline-audio-graph)) | An audio graph | Runs tracks, effects, strips and sends in the right order, and fades one effect into another. | [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | The effects, the faders and the meters | Gain and pan that glide, two filters, a compressor, an echo, a room, meters, and a limiter at the end. | [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for, with a device or without one. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays it on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/web/src/lib.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | WAV files | Writes the mix to a file, in the terminal and in the page. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/main.rs) |

</div>

### The app's own part

- **What the hands can set,** and what mute and solo mean: [`src/settings.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/settings.rs).
- **Which node is connected to which:** `describe` in [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/graph.rs).
- **The song:** eight tracks, four bars, made with plain arithmetic: [`src/music.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/src/music.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/28-mixer/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/arranger/tutorial/">Build the arranger</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/28-mixer at 1ee5413eb9fd6b921fba952a6d92f6644bd6b343. Do not edit: c8156b726df0b2b7 -->
