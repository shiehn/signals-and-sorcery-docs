---
title: "Build a song from text in eleven steps"
description: "Build a song from text in eleven steps, with Rust components you can use in your own app. Play the finished song from text in the browser and read its code."
editLink: false
---

# Build a song from text in eleven steps

<a href="/examples/song-from-text/"><img src="/examples/song-from-text/song-from-text.jpg" width="1200" height="630" style="height:auto" alt="The finished song from text"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/song-from-text/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints/next
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. Run the commands from the folder [`next/`](https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next). The
[root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says what to install.

The words used here: a **scene** is a part of a tune, such as a verse. A **transition** is the sound between two scenes. A
**frame** is one sample for the left and one for the right, and a second has 48,000 of them. A **tick** is a very small part
of a beat, so that notes can be placed with whole numbers.

## Before the first component: the text

A line of notes is a list of words. Each bar is shared evenly by its steps, so there is no note length to write. From
[`src/text.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/text.rs), what happens at each step:

```rust
"." => held = 0,
"-" if held == 0 => return word.wrong("`-` holds a note, and none sounds here"),
"-" => {
    let first = notes.len() - held;
    for note in &mut notes[first..] {
        note.length += length;
    }
}
```

Every word knows its line and its column. So a mistake can be named where it stands.

## Step 1: a clock

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, musical time.

At 104 beats a minute a beat lasts 27,692.3 frames. If you round that and add it up, the end of the song is off. The tempo
map counts every tick from the start instead.

From [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs):

```rust
let clock = TempoMap::new(
    RATE,
    &[TempoChange::new(0, u32::from(tune.tempo) * 1_000)],
    &[MeterChange::new(0, 4, 4)],
)
```

**See it.** The check named "a note is heard on its frame" compares it with plain arithmetic:

```sh
cargo run --release -p song-from-text -- --self-test
```

## Step 2: who plays when

Component: [`procession`](https://crates.io/crates/procession), a sequencer.

A line of one bar in a scene of four has to be played four times, and what does not fit has to be cut at the scene's end.
That is a region that loops. The sequencer turns it into keys that go down and up, each with its frame.

From [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs):

```rust
let source = Source::Notes {
    notes: part.notes.iter().enumerate().map(note).collect(),
    len: part.length,
    window: Window::looped(0, 0, part.length),
};
let region = Region::new(RegionId(track as _), 0, whole, source);
```

**Try it.** Take bars out of the Verse's bass line in `tunes/night-drive.txt`. The one that is left repeats:

```sh
cargo run --release -p song-from-text -- 34-song-from-text/tunes/night-drive.txt --play
```

## Step 3: one note

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth), a synth kit.

A voice is what one note sounds like. The kit makes sixteen of them into an instrument. What matters here is how a note
begins: always from the same state. Then it sounds the same in a scene by itself and in the middle of the tune.

From [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/voice.rs):

```rust
self.reset();
self.apart = [-self.recipe.apart, self.recipe.apart].map(ratio);
self.waves = [self.recipe.shape; 2].map(|shape| Oscillator::new(self.rate, shape));
self.noise = Noise::new(u32::from(key));
```

**Change it.** Each sound is a `Recipe` in this file. Give `Sound::Bell` a release of three seconds, and listen again:

```sh
cargo run --release -p song-from-text -- 34-song-from-text/tunes/night-drive.txt --play
```

## Step 4: the tracks together

Component: [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph), an audio graph.

Each track is a node, and the graph adds them up. A key is sent with the frame on which it should be heard. The graph gives
it to the node at that frame inside the block.

From [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs):

```rust
while let Some(cue) = waiting.next_if(|cue| cue.frame < at + BLOCK) {
    let when = Time::Heard(cue.frame as u64);
    let desk = NodeId(cue.track as u128);
    graph.control.send(desk, 0, cue.what, when).map_err(why)?;
}
```

A graph that runs live fades a new part in, so that nothing clicks. Here that would take the edge off the first note of
every scene. The self-test found it: the file and the tune in one go were not the same. So
it is switched off, in [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs):

```rust
config.fade_frames = 0;
```

**See it.** Set it to 240 and run the self-test:

```sh
cargo run --release -p song-from-text -- --self-test
```

## Step 5: a transition

Component: [`runepact-writer`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-writer), a song writer.

A song holds its scenes and what is played between them. The scene before is played until it is still, so what comes after
its end is what rings. The transition is that, over the start of the next scene.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/song.rs):

```rust
let ringing = &from.sound[side][from.end..];
(ringing.iter().zip(&to.sound[side]))
    .map(|(ring, start)| ring + start)
    .collect()
```

The transition takes the place of as much of both scenes as it is long. That is its `trim`. From
[`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/song.rs):

```rust
.map(|crossing| Join {
    from: crossing.from,
    to: crossing.to,
    samples: &crossing.samples,
    trim: crossing.samples.len() / CHANNELS,
})
```

**See it.** Write the song, and look at it with the song inspector of blueprint 21:

```sh
cargo run --release -p song-from-text -- 34-song-from-text/tunes/night-drive.txt -o night-drive.sasplay
cargo run --release -p song-inspector -- night-drive.sasplay
```

## Step 6: the player

Component: [`minstrel-engine`](https://github.com/signalsandsorcery/minstrel-audio-player/tree/3409a1c88c43d3eb87c6a0a11ebcbe0d70a48c9e/crates/minstrel-engine), a song player.

The app does not play the tune from memory. It plays the file it has made, as anybody's player would.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs):

```rust
let song = open_song(&bytes).map_err(|refusal| format!("the player refuses it: {refusal}"))?;
```

It plays the order once, to its end. From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs):

```rust
let process = song.start(Ending::Stop, Arc::clone(&controls));
```

**Hear it:**

```sh
cargo run --release -p song-from-text -- 34-song-from-text/tunes/night-drive.txt --play
```

## Step 7: the right rate

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

A song has 48,000 frames a second. At another rate it would be out of tune. So the app requires that rate, and a device that
cannot give it is an error with a name.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs):

```rust
let mut request = OpenRequest::new(Direction::Output);
request.rate = Want::Require(band::RATE);
```

**Without a device:** `aethergate` also runs the player into memory. That is how the self-test hears the file.

```sh
cargo run --release -p song-from-text -- --self-test
```

## Step 8: loudspeakers

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&request, Box::new(process))
```

The player's callback runs on the device's own thread. The app only waits, and prints the name of each scene as it begins:

```sh
cargo run --release -p song-from-text -- 34-song-from-text/tunes/night-drive.txt --play
```

## Step 9: a guard for the audio thread

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback that asks the system for memory can be made to wait, and then the sound crackles. With the guard installed, the
program stops at once if that ever happens.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

You hear nothing of it, and that is the point:

```sh
cargo run --release -p song-from-text -- 34-song-from-text/tunes/night-drive.txt --play
```

## Step 10: is it the tune?

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader), a whole song, or one reason.

The order goes from Verse to Chorus. A listener may go from Chorus to Verse to End, or any other way. The reader says what is
played on each way, and the self-test compares it with the same two scenes played in one go.

From [`src/selftest.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/selftest.rs):

```rust
let wanted = at_once(tune, &[from, to], stay, Fault::None).map_err(text)?;
check_steps(&heard, &wanted).map_err(|why| format!("{}: {why}", names()))?;
```

**Break it.** In `piece` in [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/song.rs), let a scene end one frame later: `band.frame(bars * BAR) + 1`. The
self-test names the frame where the two part:

```sh
cargo run --release -p song-from-text -- --self-test
```

## Step 11: a page with the same player

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

A browser asks for 128 frames at a time, on a thread that may not wait. So the module for the page keeps the player of
step 6 in a `WebRunner`, copies what it plays, and says on which frame a scene began. What is over is not let go there
but at the next press, because letting go is work for the memory too.

From [`web/src/deck.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/web/src/deck.rs):

```rust
now.runner.render_quantum(frames);
```

This writes the page:

```sh
cargo run --release -p song-from-text-web
```

**Break it.** In `render`, write `self.now = None;` in place of `self.over.extend(self.now.take());`. Then
`cargo test --release -p song-from-text-web` stops at once and says that something was freed in the callback.

## What to change first

- **A sound of your own:** a name in `SOUNDS` in [`src/text.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/text.rs) and a `Recipe` in
  [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/voice.rs).
- **Accents:** let a capital letter, such as `C2`, strike harder. `Note` needs a strength, and `What::On` has to carry it.
- **Three beats in a bar:** `BAR` in [`src/text.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/text.rs) and the meter in [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs).

## The formula

Musical time + sequencer + synth kit + audio graph + song writer + player + **the app's own text and transitions** = a song
from text. The components are Rust crates that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6` | Musical time | Says on which frame a beat falls, with no error that grows. | [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs) |
| [`procession`](https://crates.io/crates/procession) 0.1.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | A sequencer | Repeats each line until its scene is full, and gives every key that goes down or up its frame. | [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs) |
| [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a` | A synth kit | The parts of the five sounds, and an instrument for each track. | [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/voice.rs) |
| [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph) 0.2.0 ([source](https://github.com/signalsandsorcery/leyline-audio-graph)) | An audio graph | Plays all tracks together, each key on its own frame. | [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs) |
| [`runepact-writer`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-writer) at `ae36878` | A song writer | Writes the scenes, the transitions and the order as one file, and reads it again before the app gets it. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/song.rs) |
| [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader) at `ae36878` | A whole song, or one reason | Gives the self-test every transition of the file. | [`src/selftest.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/selftest.rs) |
| [`minstrel-engine`](https://github.com/signalsandsorcery/minstrel-audio-player/tree/3409a1c88c43d3eb87c6a0a11ebcbe0d70a48c9e/crates/minstrel-engine) at `3409a1c` | A song player | Plays the file, for you and for the self-test. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Asks the sound device for the song's own rate. In the self-test it runs the player with no device. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the song on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Runs the player in a web page. | [`web/src/deck.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/web/src/deck.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs) |

</div>

### The app's own part

- **The text: what it means, and what is wrong with it:** [`src/text.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/text.rs).
- **Five sounds:** [`src/voice.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/voice.rs).
- **The clock, the sequencer and the tracks:** [`src/band.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/band.rs).
- **The transitions, the loudest place, the passage to stay in:** [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/song.rs).
- **Where each step stands in the text, for a page:** [`src/json.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/json.rs).
- **Play, stop and go to a scene in a page:** [`web/src/deck.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/web/src/deck.rs).
- **The headless checks:** [`src/selftest.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/selftest.rs).
- **The command line, the file, the real device:** [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/src/main.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/34-song-from-text/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/demo-tape/tutorial/">Build the demo tape</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from next/34-song-from-text at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: 0b854a6d9713b9e5 -->
