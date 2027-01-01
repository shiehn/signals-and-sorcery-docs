---
title: "Build a music theory explorer in nine steps"
description: "Build a music theory explorer in nine steps, with Rust components you can use in your own app. Play the finished music theory explorer in the browser and read its code."
editLink: false
---

# Build a music theory explorer in nine steps

<a href="/examples/music-theory-explorer/"><img src="/examples/music-theory-explorer/music-theory-explorer.jpg" width="1200" height="630" style="height:auto" alt="The finished music theory explorer"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/music-theory-explorer/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second on most devices. A **tick** is a
small fraction of a beat, the unit in which music is written down. The **callback** is the function the audio device calls
whenever it needs the next frames.

## Before the sound: seven chords from one line

This part is the app's own and needs no component. Write the notes so that each is a fifth above the last: F C G D A E B.
Seven neighbours on that line are a scale. Two places along the line is one step up the scale, so a scale's notes are
arithmetic, and their names are right without a table.

From [`src/theory.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/theory.rs):

```rust
let low = self.tonic.0 - self.scale.below();
let place = (self.scale.below() + 2 * degree as i32).rem_euclid(7);
```

A chord is every other note of the scale from its root.

From [`src/theory.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/theory.rs):

```rust
notes: (0..size)
    .map(|i| self.note((degree + 2 * i) % DEGREES))
    .collect(),
```

**See it.** The seven chords of a key, and for each the two it leads to most strongly:

```sh
cargo run --release -p music-theory-explorer
cargo run --release -p music-theory-explorer -- --key F# --scale harmonic --sevenths
```

## Step 1: a chord sounds

Component: [`cantrips`](https://crates.io/crates/cantrips), the sampler.

The app makes one tone for each piano key when it starts. The sampler plays any number of them at once, each from an exact
frame. A `Note` says how: here the tone holds, and when the key is let go it falls away over a third of a second.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
pub const TONE: Note = Note {
    envelope: Envelope {
        release_ms: 350.0,
        ..Envelope::GATE
    },
    ..Note::DEFAULT
};
```

Starting a voice, and letting go of it later:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
let started = match self.pool.note_on(id, sound?, note, at) {
// …
voices.pool.note_off(voice, at);
```

**Hear it.** One chord, once a bar:

```sh
cargo run --release -p music-theory-explorer -- --play --bars 1:3/4
```

## Step 2: bars in different meters

Component: [`orrery-time`](https://crates.io/crates/orrery-time), musical time.

A bar of 7/8 after one of 5/4 starts on a frame that is easy to get wrong. The tempo map is told each bar's meter once and
then answers for every tick, so the app never multiplies a tempo by a sample rate.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/song.rs):

```rust
meters.push(MeterChange::new(start, beats, unit));
// …
TempoMap::new(rate, &[TempoChange::new(0, self.tempo * 1000)], &meters)
```

**Hear it.** Four bars that are not in four:

```sh
cargo run --release -p music-theory-explorer -- --play --scale dorian --bars 1:7/8,4:7/8,1:7/8,7:5/4 --tempo 150
```

## Step 3: the bars in a loop

Component: [`procession`](https://crates.io/crates/procession), the sequencer.

Each bar becomes a region of notes on a timeline. The sequencer plays the timeline in a loop and stamps the start and the
end of each note with its frame.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
let whole = LoopRange {
    start: 0,
    end: next.ticks(),
};
self.seq.set_loop(Some(whole), at).map_err(why)?;
```

A region has an id and a version. The version here is a number made from its notes, so a bar you did not touch looks the
same to the sequencer after a change, and the chord that sounds in it goes on.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/song.rs):

```rust
let mut region = Region::new(RegionId(id as u32), start, len, source);
region.version = version;
```

In the callback its player says which notes start or end in this block, and at which offset.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
.render(start, frames as u32, &mut |offset: u32, event: &Event| {
```

**Hear it.** The four chords of a thousand songs, then a progression from jazz:

```sh
cargo run --release -p music-theory-explorer -- --play --bars 1,5,6,4
cargo run --release -p music-theory-explorer -- --play --bars 2,5,1,6 --sevenths --tempo 132
```

## Step 4: one engine, with or without a device

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The app implements one trait. `prepare` is called once, when the sample rate is known, and builds everything, the tones
too. `process` is the callback: it fills a block and does nothing that could make it late.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
impl Process for Deferred {
    fn prepare(&mut self, granted: &Granted) {
    // …
    fn process(&mut self, io: &mut Io<'_>) {
```

`Offline` calls the same object with no device at all.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
let renderer = Offline::new(rate, 2, max_frames, process);
```

**See it.** The self-test renders minutes of music in a few seconds and without a sound:

```sh
cargo run --release -p music-theory-explorer -- --self-test
```

## Step 5: out of the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), Windows, macOS and Linux.

Open the default output device and give it the engine. The device decides the sample rate, so the half of the engine that
stays with the app comes back through a channel once the rate is known.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/main.rs):

```rust
let (process, ready) = engine::deferred(false);
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** It plays until you press Enter:

```sh
cargo run --release -p music-theory-explorer -- --play
```

## Step 6: a chord under your finger

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

The audio thread must never wait for the thread that hears your key press, so the two share nothing but queues. Each has
one writer and one reader, a fixed size, and no lock. One carries the sequencer's notes, the other the chords you press.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
let (to_audio, from_control) = ring::<Event>(EVENT_RING);
let (press, by_hand) = ring::<Press>(HAND_RING);
```

The callback empties the second one at the start of each block, so a press is heard at once, playing or not.

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs):

```rust
while let Some(press) = self.by_hand.pop() {
    voices.press(sounds, &press);
}
```

**See it.** The self-test presses two chords and compares every sample: look for the lines that begin with
`chords by hand`. To press them yourself, go on to step 9.

```sh
cargo run --release -p music-theory-explorer -- --self-test
```

## Step 7: prove that the callback asks for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking the system for memory can take a millisecond, or much longer, and then you hear a gap. With this line the program
stops at once if the callback ever does it, instead of clicking now and then on somebody else's computer.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** Look for the lines that begin with `allocations`:

```sh
cargo run --release -p music-theory-explorer -- --self-test
```

## Step 8: take it with you

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

The offline engine of step 4 fills two lists of samples, and one call makes a WAV file of them.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/main.rs):

```rust
let bytes = scriptorium_codec::encode_wav(
    &[&left[skip..], &right[skip..]],
    RATE,
    scriptorium_codec::SampleFormat::I24,
)
```

**Hear it.** Open the file in any player, or drop it into your music program:

```sh
cargo run --release -p music-theory-explorer -- --render chords.wav --key Bb --bars 1,6,2,5 --sevenths
```

## Step 9: the same engine in a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), the browser.

The engine compiles to WebAssembly as it is. `WebRunner` takes the same object as the device in step 5 and is asked for 128
frames at a time by the browser's audio thread.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/web/src/lib.rs):

```rust
let runner = WebRunner::new(process, sample_rate, 2, MAX_FRAMES);
```

The page itself starts the module a second time and asks it about the key. So the names, the colours and the reasons on
the page come from the same Rust as the sound.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/web/src/lib.rs):

```rust
let text = theory::describe(&key(pitch, scale), sevenths);
```

**The piano is [Glyphwork](https://github.com/signalsandsorcery/glyphwork-audio-ui)'s,** our controls for audio pages. It
knows which key a finger is on. What a key is called is the scale's business, so the page writes the names on the keys:

From [`web/page/app.js`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/web/page/app.js):

```js
const at = key.pitches.indexOf(number % 12);
piano.mark(number, at >= 0);
piano.label(number, at >= 0 ? key.scale[at] : '');
```

The same black key is D♭ in one scale and C♯ in another. Who does not see the page moves over the keys with the arrows, and
the screen reader says the name that is written: "D flat 4, in the scale".

**Hear it.** This writes one HTML file and prints where. Open it, press a chord, then one that is outlined:

```sh
cargo run --release -p music-theory-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/README.md#gaps).
- [Blueprint 05](https://github.com/signalsandsorcery/blueprints/tree/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/05-all-platform-drum-machine) is a drum machine made from the same components.

## The formula

Sequencer + musical time + sampler + audio callback + loudspeakers + lock-free queue + audio files + **the app's own
part** = music theory explorer. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`procession`](https://crates.io/crates/procession) 0.2.0 ([source](https://github.com/signalsandsorcery/procession-timeline-engine)) | Sequencer | Plays the bars in a loop. When you change one bar, the chord that sounds in another goes on. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs) |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.1 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Musical time | Says on which sample each beat falls when every bar has a meter of its own, 7/8 after 5/4. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/song.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Sampler, limiter | Plays each tone, lets it fall away when its key is let go, and keeps the mix under −3 dBFS. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries the notes, and the chords you press, to the audio thread, which never waits. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Writes the progression to a WAV file, in the terminal and in the page. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/main.rs) |

</div>

### The app's own part

- **The theory:** scales, chords, their names and what leads from one to the next. It is plain Rust with no audio in it:
  [`src/theory.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/theory.rs). A candidate for a crate of its own.
- **The bars:** which beats a chord is struck on in each meter: [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/song.rs).
- **The tones:** an electric piano and a click from plain arithmetic, so there are no sound files:
  [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/sound.rs).
- **Which beat sounds on this frame**, for the light: `beat_at` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs). A candidate for
  `procession`.
- **The loop that feeds the audio thread** from the sequencer: `pump` in [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/src/engine.rs). A candidate for
  `procession`.
- **Running an engine inside a browser's audio thread, and the clock of what is heard**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/2c45c54d423c6491831e6be3f5b931bfad4192e3/blueprints/12-music-theory-explorer/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/media-player/tutorial/">Build the media player</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/12-music-theory-explorer at 2c45c54d423c6491831e6be3f5b931bfad4192e3. Do not edit: 020959a7d055078d -->
