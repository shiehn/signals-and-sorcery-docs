---
title: "Build a demo tape in eleven steps"
description: "Build a demo tape in eleven steps, with Rust components you can use in your own app. Play the finished demo tape in the browser and read its code."
editLink: false
---

# Build a demo tape in eleven steps

<a href="/examples/demo-tape/"><img src="/examples/demo-tape/demo-tape.jpg" width="1200" height="630" style="height:auto" alt="The finished demo tape"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/demo-tape/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints/next
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines
that matter; `// …` stands for lines left out. Run the commands from the folder [`next/`](https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next). The
[root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says what to install.

The words used here: a **frame** is one sample of every channel. The **callback** is the function the audio device
calls whenever it has frames for you or needs the next ones. A **take** is one recording, as long as the four bars. The
**downbeat** is the first beat after the count-in: where a take begins.

## Step 1: four bars in frames

Component: [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6`, tempo and meter.

The beat has 64 steps, sixteen to a bar. At 96 beats a minute and 48 000 frames a second a step is 7 500 frames long. At
most tempos it is no whole number, so the steps are not counted up: each one is asked for.

From [`src/beat.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/beat.rs):

```rust
let map = TempoMap::new(
    rate,
    &[TempoChange::new(0, milli)],
    &[MeterChange::new(0, BEATS as u16, 4)],
)
.map_err(|error| format!("tempo map: {error:?}"))?;
Ok((0..=STEPS)
    .map(|step| map.frame_at(step as Ticks * STEP) as usize)
    .collect())
```

The last of them is the length of the four bars, and so the length of every take.

**See it.** The length of the tape at another tempo:

```sh
cargo run --release -p demo-tape -- --tempo 97.3
```

## Step 2: a beat

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth), a synth kit.

A kick, a snare, a hat and a bass, each made from the kit's oscillators, noise, filters and envelopes. This is the
beginning of the kick: a sine and an envelope that dies away in a fifth of a second.

From [`src/beat.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/beat.rs):

```rust
let mut tone = Oscillator::new(rate, Shape::Sine);
let mut level = Envelope::new(rate);
level.set(0.001, 0.22, 0.0, 0.05);
level.gate(true);
```

The four bars are made once, as sound, and kept. From then on playing the beat is reading it. The same kit makes the bar
that counts in, and a melody that fits the beat: something to record when there is no microphone.

From [`src/beat.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/beat.rs):

```rust
for (step, key, held) in MELODY {
    let held = steps[step + held] - steps[step];
    line.add(steps[step], false, (0.3, 0.0), &tone(rate, key, held));
}
```

**Hear it.** The beat alone, as a file:

```sh
cargo run --release -p demo-tape -- --save beat.wav
```

## Step 3: a take over the beat

Component: [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips), clips and effects.

A take is a row of samples, and a clip plays such a row at a place in time. It rises over its first 3 ms and falls over
its last 10 ms, so a note that rings at either end is no click where the four bars come round, and a take that was
stopped early does not end with one. The take itself stays as it was recorded.

From [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs):

```rust
let mut clip = Clip::whole(take.samples());
clip.fade_in = Fade::over(self.rise);
clip.fade_out = Fade::over(self.fade);
one.fill(0.0);
clip.mix(at as isize, &mut [&mut *one]);
```

Then the take gets its level and its place between left and right. Both glide to a new setting in 10 ms.

From [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs):

```rust
let _ = self.take_gain.process(&mut [&mut *take_left]);
let take_right = &mut self.take_right[..n];
take_right.copy_from_slice(take_left);
let _ = self.pan.process(take_left, take_right);
```

**Hear it.** The test melody as a take, a little lower and to the right:

```sh
cargo run --release -p demo-tape -- --melody --level -3 --pan 0.5 --save tape.wav
```

## Step 4: one callback for what comes in and what goes out

Component: [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate), the audio callback.

The player and the capture are each written for one interface, `Process`. A device calls it, and so does a test. In a
browser the microphone and the loudspeaker are one stream, so both are one process there: first take in what came, then
make what goes out.

From [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs):

```rust
fn process(&mut self, io: &mut Io<'_>) {
    if io.input.is_empty() {
        self.capture.nothing(&io.time, io.frames);
    } else {
        self.capture.hear(&io.time, io.channels, io.input);
    }
    self.player.process(io);
}
```

A call without an input still tells how far the time has gone. That is how the app knows that input was lost, and how
much.

**Prove it.** The checks under "lost input" take the input away for three calls:

```sh
cargo run --release -p demo-tape -- --self-test
```

## Step 5: out of the callback without waiting

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), queues that never lock.

A callback must not wait for anything: no lock, no memory, no file. So it keeps nothing itself. What came in goes into
a queue in blocks, each with the frame it begins on, and the control side takes it out when it is awake. Orders go the
other way through a queue of their own.

From [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs):

```rust
let (orders, taken) = ring(64);
let (tell, told) = ring(16);
let (calls, out_calls) = ring(OUTPUT_CALLS);
let (blocks, in_blocks) = ring(INPUT_BLOCKS);
```

If the control side sleeps too long, the queue is full. Then the block is not written, and its frames are counted.

From [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs):

```rust
if self.blocks.push(*block).is_err() {
    Counters::add(&self.counters.in_dropped_frames, n as u64);
}
```

**Prove it.** The check "a control side that stalls" lets the queue run full:

```sh
cargo run --release -p demo-tape -- --self-test
```

## Step 6: where a take begins

Component: [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate), a recording lined up with what was heard.

You play to the beat that you hear. So the take must begin with the input frame that was captured as the downbeat left
the loudspeaker. With one stream that is the downbeat's own frame. With two streams, each counts its own frames, and
`align` finds the frame from the times at which their calls began and the latencies the devices report.

From [`src/tape.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/tape.rs):

```rust
let heard = match self.lineup {
    Lineup::OneClock => Ok(downbeat),
    Lineup::TwoClocks { output, input } => {
        // Asked for the count-in's first frame: the calls around it were kept for this.
        let start = downbeat - recording.lead;
        align(output, input, &self.out_calls, &self.in_calls, start)
            .map(|lined_up| lined_up.input_frame + recording.lead)
    }
};
```

A device knows how long sound waits in it only after it has run for a while. So with two streams the take is lined up
at its end. Until then all the input is kept, from the call of `record` on. When the take's last frame has been played,
the tape says that it is due. The app reads what the devices say then and tells the tape, and the take is cut out of
what was kept.

From [`src/tape.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/tape.rs):

```rust
self.lineup = Lineup::TwoClocks { output, input };
if self.due() {
    self.line_up();
    self.pump();
}
```

With one stream the frame is known when the count-in begins. From that frame on, every block is laid down by the frame
it begins on. A block that begins later than the last one ended leaves a gap: silence of the same length, and
everything after it in its place.

From [`src/tape.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/tape.rs):

```rust
if end > first {
    // Of the block that the take begins in, only what is in the take.
    let before = first.saturating_sub(block.frame) as usize;
    let lost = if before == 0 { block.lost } else { 0 };
    laid.lay(block.frame + before as u64, lost, &samples[before..]);
}
```

**Prove it.** Under "two clocks" two made-up devices run side by side, the input hears what the loudspeaker plays, and
the take must be the beat, to the bit. One of the devices says its true latency only from the middle of the take on:

```sh
cargo run --release -p demo-tape -- --self-test
```

## Step 7: saved is heard

Component: [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate), the same callback with no device.

To save, the app does not add the beat and the take up a second time in another way. It runs a second player, with the
same takes and the same mix, and writes down one round of what it makes.

From [`src/tape.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/tape.rs):

```rust
let mut offline = Offline::new(self.beat.rate, 2, BLOCK as u32, Box::new(player));
let mut both = vec![0.0; 2 * self.frames()];
for block in both.chunks_mut(2 * BLOCK) {
    offline.render(block);
}
```

**Prove it.** The check "saved is heard" compares a round as it plays with the saved four bars:

```sh
cargo run --release -p demo-tape -- --self-test
```

## Step 8: WAV files

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), WAV files.

A file is a take, and the four bars become a file. Of a file the app takes the first channel.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs):

```rust
let file = decode(&bytes, 1)
    .map_err(|e| format!("{path} is not a WAV file that can be read: {e:?}"))?;
```

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs):

```rust
let bytes =
    encode_wav(sides, rate, format).map_err(|e| format!("could not encode the WAV: {e:?}"))?;
```

**Hear it.** Write the melody alone, then use that file as a take, with the melody again as a second one:

```sh
cargo run --release -p demo-tape -- --melody --beat -48 --save melody.wav
cargo run --release -p demo-tape -- --take melody.wav --melody --choose A --save tape.wav --replace
```

## Step 9: a loudspeaker and a microphone

Component: [`aethergate-cpal`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate-cpal), Windows, macOS and Linux.

Two streams are opened, the input first, so that it runs when the count-in begins. Each device is asked for the tape's
sample rate. If one runs at another rate, the app stops and says which. The microphone is opened only for `--microphone`;
without it, the same callback gets a [made-up input](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/crates/blueprint-testkit/src/made_up_input.rs) that sings.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs):

```rust
host.open(&ask(Direction::Input, rate), Box::new(capture))
    .map_err(|e| format!("could not open the default input device: {e:?}"))?
// …
let output = host
    .open(&ask(Direction::Output, rate), Box::new(player))
    .map_err(|e| format!("could not open the default output device: {e:?}"))?;
```

What each device says about its timing goes to the tape, for step 6: once at the start, and again when the take is
over, because then the devices know more. What they say then is printed: whether the output's wait was measured, and
whether a device was granted anew during the take.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs):

```rust
// The take's last frame has been played: now the devices are asked, and the take is lined up.
if tape.due() && !told {
    tell(&mut tape, &input, &output);
    told = true;
}
```

**Hear it.** One bar counts in, then play or sing for four bars. Use headphones, or the take holds the beat too:

```sh
cargo run --release -p demo-tape -- --record take.wav --microphone --save tape.wav --replace
```

If the take lies late against the beat, give the difference in milliseconds: `--offset 12`. A take that is there can
be put earlier without recording again: `--take take.wav --shift -12`. The file stays as it is.

## Step 10: prove that the callbacks ask for no memory

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback must never ask for memory, because that can take long. The guard sees every request in the program, and
stops it at one from a callback.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs):

```rust
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

Here the control side asks for none either while a session runs: all the room for takes is made at the start, and a take
is shared with the player, not copied.

**Prove it.** The last checks of the self-test count the requests in a session with three takes:

```sh
cargo run --release -p demo-tape -- --self-test
```

## Step 11: in a browser

Component: [`aethergate-web`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate-web), loudspeakers and an input in a browser.

The same player and the same tape run in a web page, as WebAssembly on the browser's audio thread. The runner has an
input: the page's worklet writes what came in, and one call takes it in and makes what goes out.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/web/src/lib.rs):

```rust
runner: WebRunner::with_input(Box::new(duplex), rate, 2, MAX_FRAMES),
```

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/web/src/lib.rs):

```rust
if std::mem::take(&mut m.there) {
    m.runner.input_ready(frames);
}
m.now += m.runner.render_quantum(frames) as u64;
m.tape.pump();
```

A page and its audio thread share no memory, so a take crosses as plain samples: out of the engine in pieces while it is
recorded, and into it when the page puts a take back.

**Prove it.** This calls the engine's functions in the order the page does, and then builds the page. Its
`web/dist/test.html` works the real controls in a browser:

```sh
cargo run --release -p demo-tape -- --self-test
cargo test --release -p demo-tape-web
cargo run --release -p demo-tape-web
```

## The formula

A recording lined up with what was heard + clips and levels + a synth kit + musical time + queues that never lock +
loudspeakers and an input + **the app's own tape** = a demo tape. Every component is a Rust crate that you can use in your
own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`aethergate`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate) at `bb4c5d5` | The audio callback, and a recording lined up with what was heard | Is the one interface the player and the capture are written for. Finds the input frame that belongs to an output frame, and lays the input down by its frames. | [`src/tape.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/tape.rs) |
| [`cantrips`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips) at `7b56e3a` | Clips and effects | Plays the beat and a take as clips, fades a take's ends, and sets the levels and the pan without a click. | [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs) |
| [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a` | A synth kit | Makes the drums, the bass, the count-in and the test melody. | [`src/beat.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/beat.rs) |
| [`orrery-time`](https://github.com/signalsandsorcery/orrery-musical-time/tree/8f1e3c6bc7352d15419ccaefa1fafea9d39708bd/crates/orrery-time) at `8f1e3c6` | Tempo and meter | Says on which frame each step of the four bars begins. | [`src/beat.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/beat.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | Queues that never lock | Carry the input from the audio side to the control side, and the orders the other way. | [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs) |
| [`aethergate-cpal`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate-cpal) at `bb4c5d5` | Loudspeakers and an input on a computer | Opens the default devices on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs) |
| [`aethergate-web`](https://github.com/signalsandsorcery/aethergate-audio-platform/tree/bb4c5d5aa66c65e90a5470eccee3b5b691cfb02e/crates/aethergate-web) at `bb4c5d5` | Loudspeakers and an input in a browser | Runs the same engine in a web page, with what comes in and what goes out in one call. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/web/src/lib.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if an audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.1.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | WAV files | Reads a take from a file and writes the four bars to one. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/main.rs) |

</div>

### The app's own part

- **The beat, the count-in and the test melody:** the notes and the numbers of their sounds, in
  [`src/beat.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/beat.rs). They are new and have not been judged by ear.
- **The player:** which take is heard, and the fade when that changes: [`src/player.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/player.rs).
- **The tape:** three takes, what may be done with them and when, and where a recording begins:
  [`src/tape.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/src/tape.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/20-demo-tape/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/sampler/tutorial/">Build the sampler</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from next/20-demo-tape at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: 5cd88619b18329c3 -->
