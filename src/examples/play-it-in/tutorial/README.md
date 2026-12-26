---
title: "Build \"play it in\" in eleven steps"
description: "Build \"play it in\" in eleven steps, with Rust components you can use in your own app. Play the finished \"play it in\" app in the browser and read its code."
editLink: false
---

# Build "play it in" in eleven steps

<a href="/examples/play-it-in/"><img src="/examples/play-it-in/play-it-in.jpg" width="1200" height="630" style="height:auto" alt="The finished play it in"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/play-it-in/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints/next
```

Each step adds one component and ends with something you can run. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. Run the commands from the folder [`next/`](https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next). The
[root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says what to install.

The words used here: a **frame** is one sample of every channel. The **callback** is the function the audio device
calls whenever it needs the next frames; one such **call** asks for a block of them. A **tick** is the unit of musical
time: 26,880 make a quarter note. The **round** is the four bars that play again and again. A **line** is a place in
a bar that notes are moved to: every sixteenth note, for one.

## Step 1: tighten

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, tempo, meter and lines.

Tightening moves the beginning of a note towards a line. Where a line is depends on the meter: lines are counted from
each bar line. Orrery finds the nearest line to a tick, with triplets and swing, and the place a part of the way from
the tick to the line, in whole ticks.

From [`src/phrase.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/phrase.rs):

```rust
let lines = phrase.grid.lines().zip(bars());
tighten(&phrase.played, rules, |tick| match &lines {
    Some((lines, bars)) => toward(tick, bars.nearest_line(tick, *lines), phrase.tighten),
    None => tick,
})
```

`tighten` is the app's own part: the rules for whole notes. It asks where each beginning goes, and decides what
becomes of the note. The note keeps its length, or it keeps its end. The round is a circle, so a place on its end is
its beginning. A key sounds once at a time.

From [`src/rules.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/rules.rs):

```rust
let by = to(note.start).clamp(0, round) - note.start;
let length = match rules.ends {
    Ends::Length => note.length,
    Ends::End => (note.length - by).clamp(shortest, round),
};
Note {
    start: (note.start + by) % round,
    length,
    ..*note
}
```

The played notes go in and other notes come out. Nothing is written over, so turning the knob back gives back what
was played.

**Prove it.** The rules worked out by hand, then Tighten at 50 % and at 100 %, triplets, swing, and Undo to the tick:

```sh
cargo test --release -p play-it-in --lib
```

**Try it.** Write a file `strokes.txt` as the [README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/README.md#run-it) shows. Then see where each stroke lies, and
where it sounds half of the way to its line:

```sh
cargo run --release -p play-it-in -- --keys strokes.txt --tighten 50
```

## Step 2: an instrument from one voice

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth), a synth kit.

You write what one note sounds like. The kit makes an instrument of it: many notes at once, each beginning and
ending on its exact frame, and a ceiling over the sum.

From [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/sound.rs):

```rust
fn tick(&mut self, note: &Playing, _controls: &[f32]) -> [f32; 2] {
    self.filter.set((note.hz * 6.0).min(12_000.0), 0.8);
    let wave = self.filter.tick(self.wave.tick(note.hz));
    let sample = wave * self.shape.tick() * note.velocity * 0.2;
    [sample, sample]
}
```

The numbers are ours and new. Nobody has judged them by ear.

**Hear it.** Two rounds as a WAV file, the beat and your notes:

```sh
cargo run --release -p play-it-in -- --keys strokes.txt --wav phrase.wav
```

## Step 3: the round

Component: [`procession`](https://crates.io/crates/procession), a sequencer.

The notes and the beat become a timeline: a lane for each key and one for the beat, and a region for each note. The
sequencer plays it round and round, and says on which frame each note begins and ends. When the notes change, it
works out what that means for the notes that sound.

It ends every note where the round ends. So a note that goes on over the end is two regions.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
let over = note.start + note.length - ROUND;
// …
regions.push(region(note.id | REST, 0, over, note.key, note.velocity));
```

On the audio side the rest takes over the tone of the first part, if that part sounded up to this very frame.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
let same = |(first, off): &mut (Sounding, usize)| {
    first.region == region ^ REST ^ FIRST_PART && *off == at
};
if let Some((first, _)) = self.over[lane].take_if(same) {
    self.waiting -= 1;
    self.held[lane] = Some(Sounding {
        region,
        id: first.id,
    });
}
return;
```

**Prove it.** The lines of the self-test that begin with "a key held over the round's end" and "over the round's end":

```sh
cargo run --release -p play-it-in -- --self-test
```

## Step 4: the callback says when it was called

Component: [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate) at `bb4c5d5`, the audio callback.

The engine is written for one interface: a callback that fills a block. Each call brings a time. The engine notes the
first frame of the block and that time. This is all it needs later to say which frame was heard at a moment.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
let call = Call {
    frame: audio.frame,
    frames: (io.output.len() / channels) as u32,
    ns: io.time.host_ns,
};
```

**Try it.** The terminal app has a made-up device. Give it a short wait and a long one: the notes are the same.

```sh
cargo run --release -p play-it-in -- --keys strokes.txt --wait 5
cargo run --release -p play-it-in -- --keys strokes.txt --wait 300
```

## Step 5: out of the callback without waiting

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), queues that never lock.

A callback must not wait for anyone. Three queues join the two sides: the sequencer's events and the key presses go
in, the calls come out.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
// If the ring is full this call is lost. The line is found from the others.
let _ = audio.calls.push(call);
```

A queue has an end. When more keys are pressed than can wait, the rest is refused, and a release that found no room
is sent as soon as there is some: no key may hang.

**Prove it.** The line of the self-test that begins with "more presses than can wait":

```sh
cargo run --release -p play-it-in -- --self-test
```

## Step 6: a tap that is over too soon

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips), held keys.

A quick tap goes down and up before the next block. Both then lie on the same frame, and the note would end where it begins.
`Held` keeps it going for 20 ms. It also says which note has to end when the same key comes again.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
if let Some((_, before)) = self.hand.down(press.key, note, now) {
    self.end(before, 0);
}
```

**Prove it.** The line of the self-test that begins with "a tap whose press and release":

```sh
cargo run --release -p play-it-in -- --self-test
```

## Step 7: a hand against the clock

Component: [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate) at `bb4c5d5`, which frame was heard at a moment.

A press brings the moment it happened. From the calls and from what the device says about its wait, `heard_at` finds
the frame that left the loudspeaker at that moment.

From [`src/hand.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/hand.rs):

```rust
let ns = ns.checked_add_signed(-self.offset_ns)?;
let heard = heard_at(self.facts, &self.calls, ns).ok()?;
Some(heard.output_frame)
```

The key sounds at once. Where its note will lie is kept until the key comes up: the frame, and the tick that the
sequencer played on it.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
self.down[index] = self.heard(ns).map(|(frame, tick)| Down {
    frame,
    tick,
    velocity,
});
```

**Prove it.** A made-up player presses a known number of frames after each click, and the presses arrive late:

```sh
cargo run --release -p play-it-in -- --self-test
```

The first five lines say how far the furthest note lies from where it was heard.

## Step 8: a MIDI file

Component: [`scriptorium-midi`](https://github.com/signalsandsorcery/scriptorium-audio-media/tree/f2d5139b9c338bce6f1a287b4546b2123a31b673/crates/scriptorium-midi), MIDI files.

The notes that sound are written as a MIDI file, with the tempo and the length of the four bars. A file has no round,
so a note that goes on over the end is written as two.

From [`src/midi.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/midi.rs):

```rust
let over = note.start + note.length - ROUND;
parts.push(part(note.start, note.length - over.max(0)));
if over > 0 {
    parts.push(part(0, over));
}
```

**Try it.** The file opens in the [piano roll](https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next/26-piano-roll) and in any other program that reads one:

```sh
cargo run --release -p play-it-in -- --keys strokes.txt --tighten 100 --save phrase.mid
```

## Step 9: a WAV file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), WAV files.

With no device, the way to hear the round is a file. The terminal app lets the round go twice and writes what the
engine played.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/main.rs):

```rust
let bytes = encode_wav(&[&left, &right], RATE, scriptorium_codec::SampleFormat::I24)
    .map_err(|e| format!("could not encode the WAV: {e:?}"))?;
```

**Try it.**

```sh
cargo run --release -p play-it-in -- --keys strokes.txt --tighten 100 --wav phrase.wav --replace
```

## Step 10: prove that the callback asks for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback must never ask for memory, because that can take long. The guard sees every request in the program, and
stops it at one from a callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**Prove it.** The last check of the self-test counts the requests while the round goes and keys are pressed:

```sh
cargo run --release -p play-it-in -- --self-test
```

## Step 11: the same engine in a web page

Component: [`aethergate-web`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate-web) at `bb4c5d5`, loudspeakers in a browser.

A browser runs the engine as WebAssembly on its audio thread and asks it for 128 frames at a time. The callback of
step 4 is the same. What is different is the clock. A browser's callback has none to read, but the browser says itself
which frame is at the loudspeaker at a time of the page's clock, and a key's event carries its time on that clock. So
the page hands such pairs to the control side, and from the first one on they stand in the place of the calls. No wait
of a device is added: the pair is the answer already.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs):

```rust
pub fn at_the_device(&mut self, frame: Frame, ns: u64) {
    if !self.told {
        self.told = true;
        self.hand.told(self.rate);
    }
    // …
}
```

What the page calls with each reading of the browser's clock, from [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/web/src/lib.rs):

```rust
pub extern "C" fn clock(frame: f64, ms: f64) {
    if let Some(ns) = ns(ms).filter(|_| frame.is_finite() && frame >= 0.0) {
        with(|m| m.control.at_the_device(frame.round() as u64, ns));
    }
}
```

And from [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/web/src/lib.rs), a key with its time:

```rust
pub extern "C" fn key_down(key: u32, velocity: u32, ms: f64) -> bool {
    let (Some(key), Some(velocity), Some(ns)) = (small(key), small(velocity), ns(ms)) else {
        return false;
    };
    with(|m| m.control.press(key, velocity, ns)).unwrap_or(false)
}
```

The module runs twice. On the audio thread it is the engine. On the page it is the desk: it keeps the notes as they
were played and works out the notes that sound. When a key comes up, the engine says which note was played, the page
gives it to its desk, and the desk's notes go back to the engine.

What a browser cannot say is how long your keyboard took. For that the page has Tap along, which is plain arithmetic
in [`src/along.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/along.rs): eight taps on the beat, and the middle one is the offset.

**Prove it.** Build the page, open `web/dist/test.html` in a browser and press its button:

```sh
cargo run --release -p play-it-in-web
```

## What is not built yet

A device for the terminal app: you play on the page. No real MIDI keyboard has been tried with the page, and how true a
browser's word about its loudspeaker is on real machines has not been measured.

## The formula

Which frame was heard at a moment + a sequencer + musical time with lines + a synth kit + held keys + queues that never lock + MIDI
files + a browser's audio thread + **the app's own rules for whole notes** = play it in. Every component is a Rust crate that you can use in your
own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate) at `bb4c5d5` | The audio callback, and which frame was heard at a moment | Is the interface the engine is written for. Its `align::heard_at` says which frame left the loudspeaker as a key went down. | [`src/hand.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/hand.rs) |
| [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6` | Tempo, meter and lines | Says which tick a frame is, where the nearest line to a tick is, and the place a part of the way to it. | [`src/phrase.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/phrase.rs) |
| [`procession`](https://crates.io/crates/procession) 0.1.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | A sequencer | Plays the round: every note and every click on its exact frame, also while the notes are changed. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs) |
| [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a` | A synth kit | Makes an instrument of one voice, with notes on exact frames. | [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/sound.rs) |
| [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) at `7b56e3a` | Held keys | Keeps a tap that is over before the next block sounding for 20 ms, and says which note ends when its key comes again. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | Queues that never lock | Carry the notes and the key presses to the audio side, and the times of its calls back. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/engine.rs) |
| [`scriptorium-midi`](https://github.com/signalsandsorcery/scriptorium-audio-media/tree/f2d5139b9c338bce6f1a287b4546b2123a31b673/crates/scriptorium-midi) at `f2d5139` | MIDI files | Writes the notes that sound as a file. | [`src/midi.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/midi.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.1.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | WAV files | Writes two rounds as sound. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/main.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/main.rs) |
| [`aethergate-web`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate-web) at `bb4c5d5` | Loudspeakers in a browser | Runs the same engine in a web page, on the browser's audio thread. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/web/src/lib.rs) |

</div>

### The app's own part

- **The rules for whole notes:** what becomes of a note's end when its beginning is moved, and what happens when two
  notes of one key land on each other. Plain arithmetic with its own tests, in [`src/rules.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/rules.rs). It
  uses no component, so that it can move to one as it is.
- **The phrase:** the played notes, Tighten as a view of them, and Undo: [`src/phrase.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/phrase.rs).
- **Tap along:** what eight taps on the beat say about how late your keys are: [`src/along.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/along.rs).
- **The instrument's voice:** a saw wave, a filter and an envelope, in [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/src/sound.rs). The beat is
  the same instrument, played high and short. The sound is new and has not been judged by ear.

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/33-play-it-in/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/best-take/tutorial/">Build the best take</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from next/33-play-it-in at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: eed7a23d4f71c20b -->
