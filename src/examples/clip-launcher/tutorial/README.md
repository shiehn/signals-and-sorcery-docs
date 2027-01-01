---
title: "Build a clip launcher in nine steps"
description: "Build a clip launcher in nine steps, with Rust components you can use in your own app. Play the finished clip launcher in the browser and read its code."
editLink: false
---

# Build a clip launcher in nine steps

<a href="/examples/clip-launcher/"><img src="/examples/clip-launcher/clip-launcher.jpg" width="1200" height="630" style="height:auto" alt="The finished clip launcher"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/clip-launcher/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step is about one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second. A **bar** is four beats. The
**callback** is the function the audio device calls whenever it needs the next frames.

## Step 1: on which frame does a bar begin?

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, musical time.

A bar seldom lasts a whole number of frames. Orrery works out every beat from the beginning and rounds it by itself, so the
rounding never adds up.

From [`src/set.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/set.rs):

```rust
pub fn beat(&self, beat: u64) -> Frame {
    self.map.frame_at(beat as i64 * PPQ)
}
```

**See it.** The first lines of the self-test compare 120 starts with the bars, at odd tempos and sample rates:

```sh
cargo run --release -p clip-launcher -- --self-test
```

## Step 2: loops as text

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6` again, now for the notes.

A loop is a line of sixteenths. Its notes begin on the frames that the same clock gives, so they fit the bars at any tempo.
Change a line, and you have a loop of your own. All of them use the same five notes: that is why every clip fits every other
one.

From [`src/loops.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/loops.rs):

```rust
Some(("Pulse", &[
    (Kick,  "x...x...x...x..."),
    (Hat,   "..o...o...o...x."),
])),
```

**See it.** The grid, and then a performance written as text. It writes a file and needs no audio device:

```sh
cargo run --release -p clip-launcher -- --play "1:1 3:2 7:-" --save song.wav
```

## Step 3: a round of a clip

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips),
clips.

A `Clip` says how many frames of a sound are heard, and how it fades. The app makes one for each round. Its length is not that of
the sound but that of its bars, so the next round begins on a bar.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs):

```rust
let frames = set.clock().bar(until) - set.clock().bar(bar);
```

What plays is added up. A clip needs to know only how far it is:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs):

```rust
for voice in playing.chain(self.leaving.iter().flatten()) {
    let from = here as i64 - voice.start as i64;
    voice.clip.mix(from as isize, &mut [&mut *l, &mut *r]);
}
```

**Hear it.** Loops of one, two and four bars, all together:

```sh
cargo run --release -p clip-launcher -- --play "1:2 9:-"
```

## Step 4: begin on the bar

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The device asks for a block of frames, and the bar is somewhere inside it. So the callback renders up to the next beat, lets
happen what happens there, and goes on.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs):

```rust
until = until.min(self.beat_at);
```

What has to go is told to leave five milliseconds before that. Then the new clip can begin at full level:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs):

```rust
if here + fade as u64 >= self.bar_at {
    for track in &mut self.tracks {
        if let (Some(voice), Some(_)) = (&mut track.voice, track.next) {
            voice.leave(here, fade);
        }
    }
}
```

**Hear it.** The melody of track D changes on bar 5, in the middle of everything else:

```sh
cargo run --release -p clip-launcher -- --play "1:2 5:d3 9:-"
```

## Step 5: press while it plays

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

You press on one thread, and the sound is made on another that may never wait. A ring carries the press there. The callback
puts it on its track, where it waits, and answers with the frame on which it will happen:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs):

```rust
let at = self.bar_at;
self.tell(here, What::Waits { track, scene, at });
```

The control side keeps every set of loops until the audio side has let go of it. So no memory is ever freed in the
callback:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs):

```rust
self.held.retain(|held| Arc::strong_count(held) > 1);
```

**See it.** The lines that begin with `late hands` press 400 times, mostly at the worst moment, and look for a click:

```sh
cargo run --release -p clip-launcher -- --self-test
```

## Step 6: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&request, process)
```

**Hear it.** Now by hand. Type `1` and Enter, then `2`, then `c3`, then `-`:

```sh
cargo run --release -p clip-launcher
```

## Step 7: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and so can freeing it. Then the sound breaks. With this allocator installed, the program
stops at once if the callback ever does either.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test press something in every block for a minute, and count what is allocated:

```sh
cargo run --release -p clip-launcher -- --self-test
```

## Step 8: a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The app does not record. It writes down what was pressed on which frame. To save, a second engine with no device plays that
list, and each piece of it goes into the file.

From [`src/performance.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/performance.rs):

```rust
while let Some(step) = self.next.filter(|step| step.frame <= self.at) {
    self.control.press(step.act)?;
    self.next = self.steps.next();
}
```

**Hear it.** Open `song.wav` in any player:

```sh
cargo run --release -p clip-launcher -- --demo --save song.wav --replace
```

## Step 9: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page changes nothing by itself when you press a clip. It shows what the engine reports, and at the moment when you hear
it. So a clip lights up on its bar.

**Hear it.** This writes one HTML file and prints where. Open it and press a clip, then another one:

```sh
cargo run --release -p clip-launcher-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/README.md#gaps).
- Write a loop of your own into [`src/loops.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/loops.rs). A test says if a line is not whole bars.

## The formula

Musical time + clips + audio callback + loudspeakers + lock-free queue + audio files + **the app's own part** = clip
launcher. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Musical time | Says on which frame a beat falls, with no error that grows. | [`src/set.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/set.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Clips | Adds each round of a loop to what plays, and fades out the one that goes. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for tests and for saving. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries what you press to the audio thread, and back what waits, begins and ends. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Writes what you have played. | [`src/performance.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/performance.rs) |

</div>

### The app's own part

- **What happens on the bar:** what waits, what goes, what begins again: [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/engine.rs).
- **The grid and its twenty loops,** written as lines of text: [`src/set.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/set.rs), [`src/loops.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/loops.rs).
- **A performance as a list of presses,** and playing it once more for the file:
  [`src/performance.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/src/performance.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/30-clip-launcher/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/automation/tutorial/">Build the automation editor</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/30-clip-launcher at 1ee5413eb9fd6b921fba952a6d92f6644bd6b343. Do not edit: 7d98597fe11d1a3a -->
