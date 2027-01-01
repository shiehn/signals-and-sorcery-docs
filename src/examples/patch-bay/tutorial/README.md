---
title: "Build a patch bay in nine steps"
description: "Build a patch bay in nine steps, with Rust components you can use in your own app. Play the finished patch bay in the browser and read its code."
editLink: false
---

# Build a patch bay in nine steps

<a href="/examples/patch-bay/"><img src="/examples/patch-bay/patch-bay.jpg" width="1200" height="630" style="height:auto" alt="The finished patch bay"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/patch-bay/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

At the end you have modules that you join with cables while they sound. Each step adds one component and ends with
something to hear or see.

The code is the app's own, cut to the lines that matter; `// …` stands for lines left out. The commands run the
finished app, so you need not type the code to hear a step. Run them from the repository root. The
[root README](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second on most devices. A **block** is
the few hundred frames that are computed at once. The **callback** is the function the audio device calls whenever it
needs the next block. A **graph** is a set of things that make or change sound, and the connections between them.

## Before the first component: the patch

What the user sees is a list of modules and a list of cables. Keep it as exactly that, with no sound in it. Then every
rule has one place, and a refusal can be written for a person. All of it is in [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/patch.rs).

The one rule that takes thought is the circle. A cable from `a` to `b` closes one if there is a way from `b` to `a`
already, and that way is what the user has to be told:

```sh
cargo run --release -p patch-bay -- --render step.wav --at 1 "echo1 > echo1"
```

## Step 1: a module that makes a sound

Component: [`cantrips-synth`](https://github.com/signalsandsorcery/cantrips-audio-dsp/tree/7b56e3a5dd43ae0b6cbf5ff5623dccac33933b03/crates/cantrips-synth) at `7b56e3a`, the synth kit.

The oscillator repeats one shape many times a second, and the envelope gives each hit a beginning and an end. Every knob
is a `Glide`: `turn(0)` gives the pitch for this one sample, on its way to where the knob stands.

From [`src/module.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/module.rs):

```rust
let (pitch, shape, level) = (turn(0), turn(1), turn(2));
osc.set_blend(shape);
let x = osc.tick(pitch) * envelope.tick() * level;
```

**Hear it.** The built-in patch, and at the second second a slower and higher bass:

```sh
cargo run --release -p patch-bay -- --render step.wav --replace --at 2 "osc1 beat=4 pitch=82.4"
```

## Step 2: a module that changes a sound

Component: [`cantrips`](https://crates.io/crates/cantrips), effects.

The echo keeps the last two seconds and mixes an old moment into the present one. Another echo time is a jump to another
moment, and a jump is a click. So the repeats close, the time changes while nobody hears them, and they open again.

From [`src/module.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/module.rs):

```rust
let share = open.tick(if *time == wished { 1.0 } else { 0.0 });
if share == 0.0 {
    *time = wished;
}
```

**Hear it.** The bell's echo becomes twice as fast after three seconds:

```sh
cargo run --release -p patch-bay -- --render step.wav --replace --at 3 "echo1 time=0.1875"
```

## Step 3: the graph

Component: [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph), an audio graph that can change while it runs.

The graph wants to know three things of a module: its sockets, what it remembers, and how it fills a block. The answer to
one more question is why rewiring does not disturb anything: may a module that is in the old description and in the new
one keep its memory?

From [`src/module.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/module.rs):

```rust
fn compatible_with(&self, older: &Self) -> bool {
    self.0 == older.0
}
```

A patch then becomes a description, line by line:

From [`src/bay.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/bay.rs):

```rust
for (from, to) in patch.cables() {
    graph.connect(node(*from).port(0), node(*to).port(0));
}
```

**Hear it.** The bass leaves its filter for two seconds. The bell and its echo do not notice:

```sh
cargo run --release -p patch-bay -- --render step.wav --replace --at 2 "osc1 x filter1" --at 2 "osc1 > out" --at 4 "osc1 x out" --at 4 "osc1 > filter1"
```

## Step 4: the turn

Component: [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph), its `publish`.

No code here adds a cable to a running graph. One function, called after each change and fifty times a second, compares
the patch with what the graph was told last. If they differ, the graph gets all of it again. It works out what is new,
fades that, and the audio side takes it over between two blocks.

From [`src/bay.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/bay.rs):

```rust
let graph = describe(&next);
match self.engine.publish(graph, When::Asap).map_err(|e| e.error) {
    Ok(_) => {}
    Err(CompileError::FadeCapacity { .. } | CompileError::PlanPoolExhausted) => {
        return Ok(false);
    }
```

The second arm is for a hand that is faster than the fades. Nothing is queued: the next turn looks again.

One change needs care. Turn `filter1 > echo1` round to `echo1 > filter1`, and for 5 ms the fading cable and the new one
are a circle. The graph would cut the old one at once, and you would hear it. Its `would_cut` says so before anything is
told, and the bay holds the new cables back for the 5 ms that the old one takes to fade: read `let_in` in the same file.

It holds back all the new cables of that change, not only the one that turns round. The others are 5 ms late, which nobody
hears. To find out which of them could go at once, the bay would have to ask the graph about each. In a large patch that
takes longer than a block of sound lasts, and in a web page it is done where the sound is made.

**See it.** The checks "a thousand moves" and "turned round" are about this step:

```sh
cargo run --release -p patch-bay -- --self-test
```

## Step 5: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The device asks for a block in its own layout, and the graph fills two channels.

From [`src/bay.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/bay.rs):

```rust
self.graph
    .process(leyline::Io::new(frames, &[], &mut [&mut *l, &mut *r]));
```

The same object runs with no device, which is how the self-test and the WAV file work.

**See it.** Eight seconds of sound, made in much less:

```sh
cargo run --release -p patch-bay -- --render step.wav --replace
```

## Step 6: loudspeakers

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** Then type `osc1 x filter1`, and `osc1 > filter1` again:

```sh
cargo run --release -p patch-bay -- --play
```

## Step 7: a guard for the audio thread

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

A callback that asks the system for memory can be made to wait, and then the sound crackles. A graph that changes while it
runs is where that happens easily. With the guard installed, the program stops at once if the callback ever does it.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The self-test marks each block it renders as a callback, so all of its rewiring runs under the guard:

```sh
cargo run --release -p patch-bay -- --self-test
```

## Step 8: an audio file

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/main.rs):

```rust
scriptorium_codec::encode_wav(&[&left, &right], RATE, scriptorium_codec::SampleFormat::I24)
```

**Hear it.** A patch of your own, from a file. Write these lines into `my.patch`:

```text
osc1 pitch=65.4 shape=pulse beat=4 level=0.3
osc2 pitch=98 shape=saw beat=3 level=0.2 pan=-0.5
filter1 cutoff=500 resonance=8
echo1 time=0.25 feedback=0.7
osc1 > filter1
osc2 > filter1
filter1 > echo1
echo1 > out
```

```sh
cargo run --release -p patch-bay -- --patch my.patch --render step.wav --replace --at 4 "filter1 cutoff=3000"
```

## Step 9: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

A page and a terminal can use the same words. The page tells each change as a line, once to a copy of the patch that it draws,
and once to the one that sounds. Several lines that arrive between two blocks are one turn, so a cable that moves goes out
and in at once.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/web/src/lib.rs):

```rust
        if self.news {
            self.news = !self.bay.turn()?;
        }
```

Undo is a list of older texts. Going back is going over to another patch, and every module that is in both plays on.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/web/src/lib.rs):

```rust
            *patch = Patch::from_text(text)?.in_place_of(patch);
```

**Hear it.**

```sh
cargo run --release -p patch-bay-web
```

It writes `19-patch-bay/web/dist/patch-bay.html`. Press Play, and pull the cable of Oscillator 2 over to Filter 1.

## What to change first

- A module of your own: a line in `Kind`, its knobs, and a branch in `process`. A slow wave that opens a filter would need a
  second kind of cable: a parameter's own socket.
- A page of your own: `Patch::allows` answers whether a cable may be let go where the mouse is, and `Patch::to_text` keeps the
  patch.
- A mixer: several cables that meet are added up already, so a module with a level and a pan is all it takes.

## The formula

Synth kit + echo and limiter + audio graph + audio callback + loudspeakers + a guard + audio files + **the app's own
part** = a patch bay. Every component is a Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph) 0.6.0 ([source](https://github.com/signalsandsorcery/leyline-audio-graph)) | An audio graph that can change while it runs | Runs the modules in the right order, adds up what meets in one socket, fades every cable that comes or goes, and keeps each module's memory through all of it. | [`src/bay.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/bay.rs) |
| [`cantrips-synth`](https://crates.io/crates/cantrips-synth) 0.1.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | A synth kit | The sound of the oscillator, its envelope and the filter, and the glide of every knob. | [`src/module.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/module.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.6.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Effects | The echo, and the limiter at the way out. | [`src/module.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/module.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the bay is written for. It also runs it with no device, for WAV files and tests. | [`src/bay.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/bay.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the bay on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.2.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same bay in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/web/src/lib.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/main.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.3.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Writes what the bay plays to a WAV file, in the terminal and in the page. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/main.rs) |

</div>

### The app's own part

- **The patch:** modules, knobs and cables as plain data, every rule about them, and the words for a refusal:
  [`src/patch.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/patch.rs). The same words are the commands you type and the lines of a saved patch.
- **The modules:** which parts of the kit each one is made of, and how it turns a knob without a click:
  [`src/module.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/module.rs).
- **The turn:** what is new since the last look, and in which form it goes to the graph: [`src/bay.rs`](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/src/bay.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/1ee5413eb9fd6b921fba952a6d92f6644bd6b343/blueprints/19-patch-bay/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/music-theory-explorer/tutorial/">Build the music theory explorer</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/19-patch-bay at 1ee5413eb9fd6b921fba952a6d92f6644bd6b343. Do not edit: 157e7d39ad3ac92b -->
