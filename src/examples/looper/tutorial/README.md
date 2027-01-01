---
title: "Build a looper in ten steps"
description: "Build a looper in ten steps, with Rust components you can use in your own app. Play the finished looper in the browser and read its code."
editLink: false
---

# Build a looper in ten steps

<a href="/examples/looper/"><img src="/examples/looper/looper.jpg" width="1200" height="630" style="height:auto" alt="The finished looper"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/looper/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step is about one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second. A **bar** is four beats. A **round**
is one time that a loop is played. The **callback** is the function the audio device calls whenever it needs the next frames.

## Step 1: on which frame does a bar begin?

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, musical time.

A bar seldom lasts a whole number of frames. Orrery works out every sixteenth from the beginning and rounds it by itself, so the
rounding never adds up. The price: one bar is a frame longer than another. Step 5 is about that frame.

From [`src/clock.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/clock.rs):

```rust
pub fn sixteenth(&self, step: u64) -> Frame {
    self.map.frame_at(step as i64 * PPQ / 4)
}
```

**See it.** The lines that begin with `no drift` play a thousand rounds, and say how far off a bar would be that is rounded once
and added up:

```sh
cargo run --release -p looper -- --self-test
```

## Step 2: something to play

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth),
a synth kit.

You write what one note does in one frame. The kit makes an instrument of it: many notes at once, each on its frame. The bass is
two oscillators and a filter that closes as the note dies away.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/voice.rs):

```rust
Sound::Bass => {
    self.filter.set(180.0 + 900.0 * level * level, 1.2);
    let x = 0.5 * self.one.tick(note.hz) + 0.5 * self.two.tick(note.hz);
    let x = 0.34 * loud * self.filter.tick(x);
    [x, x]
}
```

The eight pads have five notes and no others. So whatever you play fits whatever comes round.

**Hear it.** The demo begins with the bass alone. This writes a file and needs no audio device:

```sh
cargo run --release -p looper -- --save loop.wav
```

## Step 3: an empty tape

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

A recording needs memory, and the audio thread may not ask for it. So the control side makes the tape before it is needed, and a
ring carries it over along with the order to record.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs):

```rust
let tape = Arc::new(tape);
self.order(order(Arc::clone(&tape)))?;
self.tapes.push(tape);
```

Both sides have a handle to it. When the audio side needs it no more, its handle comes back through another ring, and the
control side lets go of both. So the memory is freed here and never in the callback:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs):

```rust
while let Some(tape) = self.gone.pop() {
    self.tapes.retain(|kept| kept.id() != tape.id());
}
```

**See it.** The lines that begin with `odd moments` record and take back at the worst times, and count the tapes that come home:

```sh
cargo run --release -p looper -- --self-test
```

## Step 4: write and read in one callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The device asks for a block of frames. The instrument plays them, and the loop gets them before anything else is added. So neither
the beat nor an older layer gets onto the tape.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs):

```rust
self.looper.process(self.frame as i64, live, mix);
```

A bar can begin in the middle of a block. Then the block is cut there. In every piece the tape is written first, and then what
comes round is read:

From [`src/looper.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/looper.rs):

```rust
self.write(now, live.map(|side| &side[part.clone()]));
self.mix(now, [&mut left[part.clone()], &mut right[part]]);
```

**See it.** The lines that begin with `layers` compare four layers with what was played, added up:

```sh
cargo run --release -p looper -- --self-test
```

## Step 5: the end meets the beginning

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth)
again. A held note is what a bad seam is heard on.

The tape also has the 10 ms from before its first frame. In the last 10 ms of a round the old round goes, and they come in. The
two gains add up to 1. When the bar begins, the old round is silent, so nobody hears that it was a frame too long or too short.

From [`src/looper.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/looper.rs):

```rust
let (new, old) = (way(end), layer.tape.read(now - end));
let last = layer.tape.read(now - start);
let stays = if now < layer.full { 0.0 } else { 1.0 - new };
[0, 1].map(|side| stays * last[side] + new * old[side])
```

The line with `stays` is the first round. There the old round was heard as it was played, and the tape has nothing behind it
yet. So nothing of it is read, and only the new one comes in.

**See it.** The lines that begin with `the seam` hold a sine for a thousand rounds and look for its biggest step:

```sh
cargo run --release -p looper -- --self-test
```

## Step 6: four layers and a limiter

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips),
a limiter.

Four layers, your hands and the beat are added up, and that can be more than a loudspeaker's full level. The limiter at the end
turns the loudest moments down.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs):

```rust
let _ = self.limiter.process(&mut [&mut *l, &mut *r]);
```

**Hear it.** From bar 10 on all four layers of the demo play:

```sh
cargo run --release -p looper -- --save loop.wav --replace
```

## Step 7: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&request, process)
```

**Hear it.** Now by hand. Type `r 1` and Enter, and at once `1--.1.4-..3-..2.` and Enter. After it has come round, type `keys`,
`r 2` and a phrase of your own. `undo` takes it off:

```sh
cargo run --release -p looper
```

## Step 8: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and so can freeing it. Then the sound breaks. With this allocator installed, the program
stops at once if the callback ever does either.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test press everything for a minute, and count what the callback asks for:

```sh
cargo run --release -p looper -- --self-test
```

## Step 9: a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The demo is a list of phrases and presses. The same engine plays it with no device, much faster than you can listen, and the codec
turns the samples into the bytes of a WAV file.

From [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/demo.rs):

```rust
stream
    .encode(&[&left[..], &right[..]], &mut bytes[begin..])
```

**Hear it.** Change a phrase in the list, and then open `loop.wav` in any player:

```sh
cargo run --release -p looper -- --tempo 120 --save loop.wav --replace
```

## Step 10: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page shows what the engine reports, at the moment when you hear it. So the hand of a layer is at the top when its bar begins.

**Save** makes a file on the page. The module is there a second time, with nobody waiting for its sound, so it renders as fast as
it can, a piece at a time. `scriptorium-codec` makes the bytes. The layers are on the audio thread alone, so the page asks for them first and lays
them into the second engine.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/web/src/lib.rs):

```rust
saving::begin(Saving::new(rate, skip, frames, bits, render))
```

**Hear it.** This writes one HTML file and prints where. Open it, press Record, and after one bar play the pads:

```sh
cargo run --release -p looper-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/README.md#gaps).
- Give the pads a sound of your own in [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/voice.rs). It is one `match` arm.

## The formula

Musical time + a synth kit + a limiter + audio callback + loudspeakers + lock-free queue + audio files + **the app's own
part** = looper. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Musical time | Says on which frame every bar begins, with no error that grows. | [`src/clock.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/clock.rs) |
| [`cantrips-synth`](https://crates.io/crates/cantrips-synth) 0.1.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A synth kit | Plays the pads: oscillators, noise, filter and envelope, eight notes at once, each on its frame. Its glide moves the level of a layer without a click. | [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/voice.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A join and a limiter | Lets the end of a round go over into its beginning in 10 ms, and keeps four layers, your hands and the beat together below full level. | [`src/looper.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/looper.rs), [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for tests and for the file. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries pads, buttons and empty tapes to the audio thread, and brings used tapes and reports back. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Writes the demo as a WAV file, and in the page what you have played. | [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/demo.rs) |

</div>

### The app's own part

- **The loop:** what is recorded when, which sample comes round when, and how the end is joined to the beginning:
  [`src/looper.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/looper.rs).
- **The four sounds and the beat:** the numbers in [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/voice.rs) and [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/engine.rs). They are new
  and have not been judged by ear.
- **Phrases as text,** for the terminal, the demo and the self-test: [`src/demo.rs`](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/src/demo.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/0a50726e01e87eb1e951cc89c986bf35e0f840c8/blueprints/07-looper/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/slow-downer/tutorial/">Build the slow-downer</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/07-looper at 0a50726e01e87eb1e951cc89c986bf35e0f840c8. Do not edit: 1472cdf6348794f1 -->
