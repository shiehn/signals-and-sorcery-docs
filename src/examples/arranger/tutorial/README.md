---
title: "Build an arranger in ten steps"
description: "Build an arranger in ten steps, with Rust components you can use in your own app. Play the finished arranger in the browser and read its code."
editLink: false
---

# Build an arranger in ten steps

<a href="/examples/arranger/"><img src="/examples/arranger/arranger.jpg" width="1200" height="630" style="height:auto" alt="The finished arranger"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/arranger/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step is about one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second. A **clip** is a part of a sound
with a place in time. The **callback** is the function the audio device calls whenever it needs the next frames.

## Step 1: a sound in memory

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The header says where the sound is and how it is stored. After that any stretch of it can be decoded.

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/sound.rs):

```rust
let header = parse_header(&mut SliceSource(&bytes)).map_err(|e| e.to_string())?;
```

A sound is shared and never changes. Everything that follows only points into it.

**Hear it.** With no file named, the app plays seven sounds that it makes itself:

```sh
cargo run --release -p arranger
```

## Step 2: clips on tracks

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips),
clips.

A `Clip` says which frames of a sound are heard, how loud, and how it fades. The app gives it a track and a start.

From [`src/arrangement.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/arrangement.rs):

```rust
pub struct Placed {
    /// The number it is known by. 0 is none.
    pub id: u32,
    /// Its track, from 0.
    pub track: usize,
    /// The frame it begins on.
    pub start: usize,
    /// What is heard.
    pub clip: Clip<Arc<Sound>>,
}
```

To play them all, each adds itself to what is there. A clip that is not heard at that moment adds nothing.

From [`src/arrangement.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/arrangement.rs):

```rust
for placed in &self.heard {
    let from = at as isize - placed.start as isize;
    placed.clip.mix(from, &mut [&mut *left, &mut *right]);
}
```

**Hear it.** Two of your own files, the second one two seconds later:

```sh
cargo run --release -p arranger -- --place 1 0 one.wav --place 2 2 two.wav
```

## Step 3: a cut that nobody hears

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips)
again.

It also cuts. Both parts keep their place in the sound and their share of a fade.

From [`src/arrangement.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/arrangement.rs):

```rust
let (first, second) = self.clip.split(at.checked_sub(self.start)?)?;
```

Where two clips on a track overlap, the first one falls while the second one rises:

From [`src/arrangement.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/arrangement.rs):

```rust
let fade = if same {
    Fade::over(both)
} else {
    Fade::equal_power(both)
};
```

**See it.** The first lines of the self-test cut the song in about 200 places and compare every sample:

```sh
cargo run --release -p arranger -- --self-test
```

## Step 4: every change, and the way back

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips)
once more, now with the app's own Undo around it.

A clip shares its sound, so a copy of a clip is small. A change makes a new list of clips and keeps the one before.

From [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/document.rs):

```rust
let mut clips = self.now.clips().to_vec();
change(&mut clips);
let before = std::mem::replace(&mut self.now, Arc::new(Arrangement::new(clips)));
self.keep(name, before)
```

**Hear it.** A clip with a fade at both ends, cut in the middle of the first one. You hear no difference with and without
`--cut`:

```sh
cargo run --release -p arranger -- --place 1 0 one.wav --fade 2 1 --cut 1
```

## Step 5: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`. It does not know what calls it: a loudspeaker, a browser or the self-test.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/engine.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
```

**See it.** The self-test calls it with blocks of many sizes and gets the same samples each time:

```sh
cargo run --release -p arranger -- --self-test
```

## Step 6: change it while it plays

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

You move a clip on one thread, and the sound is made on another that may never wait. A ring carries the new arrangement
there. The old one fades out while the new one fades in:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/engine.rs):

```rust
Order::Show(song) => {
    self.leave();
    self.song = Some(song);
```

The control side keeps every arrangement until the audio side has let go of it. So no memory is ever freed in the callback:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/engine.rs):

```rust
self.held.retain(|held| Arc::strong_count(held) > 1);
```

**See it.** The lines that begin with `hands` change the song 200 times while it plays and look for a click:

```sh
cargo run --release -p arranger -- --self-test
```

## Step 7: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&request, process)
```

**Hear it.** The song from its beginning, again and again:

```sh
cargo run --release -p arranger -- --again
```

## Step 8: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and so can freeing it. Then the sound breaks. With this allocator installed, the program
stops at once if the callback ever does either.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test give the audio side a new arrangement in every block for a minute, and count
what it allocates:

```sh
cargo run --release -p arranger -- --self-test
```

## Step 9: a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) again, now to write.

Save reads the same arrangement with the same function, so the file is what was heard. A file has a highest level. If the
song goes over it, all of it is turned down:

From [`src/save.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/save.rs):

```rust
gain: if peak > 1.0 { LOUDEST / peak } else { 1.0 },
```

**Hear it.** Open `song.wav` in any player:

```sh
cargo run --release -p arranger -- --save song.wav
```

## Step 10: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page starts the module a second time. That one holds the document. An arrangement travels from one to the other as
numbers:

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/web/src/lib.rs):

```rust
let song = Arrangement::unpack(&m.plan, &m.sounds)?;
m.control.show(Arc::new(song)).ok()
```

**Hear it.** This writes one HTML file and prints where. Open it, press Play, and move a clip:

```sh
cargo run --release -p arranger-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/README.md#gaps).
- A clip can also play backwards: `Clip` has a field for it. Give it a button, and a number in `pack` and `unpack`.

## The formula

Clips and gain + audio files + audio callback + loudspeakers + lock-free queue + **the app's own part** = arranger. Every
component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Clips, sampler, gain | A clip is a part of a sound with a level and two fades. It is cut, and it is added to what plays. The sampler brings a file to the song's sample rate. | [`src/arrangement.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/arrangement.rs), [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/document.rs), [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/sound.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads WAV and AIFF a quarter of a second at a time, so that a page can draw in between, and writes the saved song. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/sound.rs), [`src/save.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/save.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries each new arrangement to the audio thread, and back where in the song it is. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/main.rs) |

</div>

### The app's own part

- **The arrangement:** clips on tracks, and what happens where two overlap: [`src/arrangement.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/arrangement.rs).
- **Every change and the way back:** [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/document.rs).
- **Changing it while it plays,** without a click: [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/engine.rs).
- **Seven sounds and a song,** from plain arithmetic: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/src/demo.rs).
- **Running an engine inside a browser's audio thread, the clock of what is heard, and handing sounds to it**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/29-arranger/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/clip-launcher/tutorial/">Build the clip launcher</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/29-arranger at 0a50726e01e87eb1e951cc89c986bf35e0f840c8. Do not edit: 6031b34875be9d3e -->
