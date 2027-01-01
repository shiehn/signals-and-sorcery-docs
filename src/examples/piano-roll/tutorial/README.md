---
title: "Build a piano roll in ten steps"
description: "Build a piano roll in ten steps, with Rust components you can use in your own app. Play the finished piano roll in the browser and read its code."
editLink: false
---

# Build a piano roll in ten steps

<a href="/examples/piano-roll/"><img src="/examples/piano-roll/piano-roll.jpg" width="1200" height="630" style="height:auto" alt="The finished piano roll"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/piano-roll/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. Run the commands from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/README.md) says
what to install.

The words used here: a **tick** is a small part of a quarter note, 26,880 of them make one. A **frame** is one sample of
every channel. The **callback** is the function the audio device calls whenever it needs the next frames.

## Step 1: bars and beats

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, tempo and meter.

The notes are kept in ticks, so a faster tempo changes none of them. A map says on which frame a tick falls. The tempo goes in
as thousandths of a beat a minute.

From [`src/clip.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/clip.rs):

```rust
TempoMap::new(
    rate,
    &[TempoChange::new(0, self.tempo * 1_000)],
    &[MeterChange::new(0, self.beats, self.unit)],
)
```

**See it.** The notes of the example, in beats:

```sh
cargo run --release -p piano-roll
```

## Step 2: notes in time

Component: [`procession`](https://crates.io/crates/procession), a sequencer.

A sequencer plays a timeline: lanes with regions, and in the regions notes. The obvious way is one region with all notes in
it. But a region whose notes changed begins again, and with it every note that sounds. So here each note is a region of its
own, on a lane for its key, and it keeps its number through every change.

From [`src/clip.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/clip.rs):

```rust
lanes[usize::from(note.key)].regions.push(Region::new(
    RegionId(note.id),
    note.start,
    note.length,
```

After a change the new notes go to the sequencer as a whole, with the frame from which they count. It compares what sounds
there with the new timeline. A region that is still at its place sounds on. One that is gone is ended.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs):

```rust
let report = self.seq.set_timeline(&next.timeline(), at).map_err(why)?;
```

**See it.** Half a minute of changes, about sixteen a second, and no key hangs:

```sh
cargo run --release -p piano-roll -- --self-test
```

## Step 3: a piano

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips),
a sampler and a limiter.

The piano is one tone for every six keys. The sampler plays the nearest one faster or slower. A note keeps the number it began
with, and only that number ends it: when a note is moved while it sounds, its old end can not cut off the new one.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs):

```rust
if let Some((_, id)) = held.take_if(|(note, _)| *note == heard.note) {
    self.instrument.note_off(id, at);
```

**Hear it.** It plays until you press Enter:

```sh
cargo run --release -p piano-roll -- --play
```

## Step 4: to a thread that must not wait

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), queues that never lock.

The control side works out what comes next and puts it into a queue. The callback takes it out. When the queue is full,
neither waits: the control side goes on at its next turn, in order.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs):

```rust
if self.to_audio.push(self.plan.events()[self.sent]).is_err() {
    return Ok(());
}
```

**Hear it.** Three times the tempo, and still every note is on its frame:

```sh
cargo run --release -p piano-roll -- --play --tempo 300
```

## Step 5: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`: prepare for a sample rate, then fill each block. It does not know what calls it.
So the same engine runs with no device, as fast as it can:

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs):

```rust
control.pump()?;
renderer.render(&mut block);
```

**See it.** The self-test renders everything this way, in blocks of different sizes, and compares:

```sh
cargo run --release -p piano-roll -- --self-test
```

## Step 6: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback. The main thread pumps every four milliseconds.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.**

```sh
cargo run --release -p piano-roll -- --play --tempo 80
```

## Step 7: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and so can freeing it. Then the sound breaks. With this allocator installed, the program
stops at once if the callback ever does either.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** Among the checks is a clip with as many notes as there can be:

```sh
cargo run --release -p piano-roll -- --self-test
```

## Step 8: a file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), WAV files.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs):

```rust
let bytes = scriptorium_codec::encode_wav(
    &[&left[skip..], &right[skip..]],
    RATE,
    scriptorium_codec::SampleFormat::I24,
)
```

**Hear it.** Open the file in any player:

```sh
cargo run --release -p piano-roll -- --render notes.wav
```

## Step 9: a MIDI file

Component: [`scriptorium-midi`](https://github.com/signalsandsorcery/scriptorium-audio-media/tree/f2d5139b9c338bce6f1a287b4546b2123a31b673/crates/scriptorium-midi),
MIDI files.

A MIDI file holds notes as two events each, a key down and a key up, at whole ticks. The crate pairs them into notes with
a length and back. The clip's own tick is one a file can say, so saving rounds nothing.

From [`src/midi.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/midi.rs):

```rust
let song = Song {
    format: Format::Single,
    // 26 880, which a file can say: its most is 32 767.
    time: Time::PerQuarter(QUARTER as u16),
    tracks: vec![track],
};
write(&song).ok()
```

A file can hold more than this roll: several tracks, a tempo that changes, an hour of music. Opening one takes what fits
and counts the rest.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs):

```rust
let (clip, left) = midi::open(&bytes).map_err(|why| format!("{path} was not opened: {why}"))?;
if !left.is_nothing() {
    eprintln!("{path} had more than the piano roll holds: {left}");
}
```

**Try it.** Save the example, open it again and hear it. Then open a file of your own:

```sh
cargo run --release -p piano-roll -- --save notes.mid
cargo run --release -p piano-roll -- --open notes.mid --render notes.wav --replace
```

## Step 10: in a browser

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The same module runs on the page, where it holds the notes, and on the browser's audio thread, where it plays them.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/web/src/lib.rs):

```rust
let _ = m.control.pump();
m.runner.render_quantum(frames);
```

**Hear it.** Draw a note while it plays:

```sh
cargo run --release -p piano-roll-web
```

## The way back

Undo is the app's own part. A step is a name and the notes as they were before. A drag is many changes and one step: each is
made from where the notes were when they were taken hold of, so nothing adds up and nothing is lost on the way. A drag that
something else interrupts is let go where it is, never put back: the engine is told of every change, and would not hear of
that one. Read `pull` and `release` in [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/document.rs).

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/README.md).
- For another sound, write the three functions of `Instrument` in [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/sound.rs).

## The formula

Sequencer + tempo and meter + sampler + MIDI files + loudspeakers + **the app's own notes** = a piano roll. Every component is a Rust
crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`procession`](https://crates.io/crates/procession) 0.2.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | A sequencer | Puts every note on its exact frame, and works out what a change means for the notes that sound. | [`src/clip.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/clip.rs), [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs) |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Tempo and meter | Says on which frame a beat falls. | [`src/clip.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/clip.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A sampler, held keys and a limiter | Plays the piano, one tone for every six keys, keeps a quick tap sounding for 20 ms, and keeps the sum below full level. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/sound.rs), [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for, with a device or without one. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays it on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | Queues that never lock | Carry the notes from the control side to the audio side. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs) |
| [`scriptorium-midi`](https://crates.io/crates/scriptorium-midi) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | MIDI files | Reads a file into notes, tempo and meter, and writes the clip as a file. | [`src/midi.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/midi.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | WAV files | Writes what you hear to a file. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/main.rs) |

</div>

### The app's own part

- **The notes, every change to them, and Undo:** [`src/document.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/document.rs).
- **The piano:** five overtones for each tone, made with plain arithmetic, behind a trait of three functions: begin a note, end
  it, render. Anything that has these can play in its place: [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/sound.rs).
- **One region for each note.** That is what lets a change touch one note only: `timeline` in
  [`src/clip.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/src/clip.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/26-piano-roll/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/play-it-in/tutorial/">Build the play it in</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/26-piano-roll at 2c45c54d423c6491831e6be3f5b931bfad4192e3. Do not edit: 4bdc440c8a3f5a9e -->
