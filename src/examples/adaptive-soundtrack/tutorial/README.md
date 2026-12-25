---
title: "Build an adaptive soundtrack in eleven steps"
description: "Build an adaptive soundtrack in eleven steps, with Rust components you can use in your own app. Play the finished adaptive soundtrack in the browser and read its code."
editLink: false
---

# Build an adaptive soundtrack in eleven steps

<a href="/examples/adaptive-soundtrack/"><img src="/examples/adaptive-soundtrack/adaptive-soundtrack.jpg" width="1200" height="630" style="height:auto" alt="The finished adaptive soundtrack"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/adaptive-soundtrack/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints
```

Each step adds one component and ends with something you can hear or see. The code is the app's own, cut to the lines that
matter; `// …` stands for lines left out. The commands run the finished app, so you need not type the code to hear a step.
Run them from the repository root. The [root README](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/README.md) says what to install.

The words used here: a **frame** is one sample of every channel, 48 000 of them a second. A **place** has music that repeats
until you leave. A **bridge** is one bar that leads from one place to the next. The **callback** is the function the audio
device calls whenever it needs the next frames.

## Step 1: a song on paper

Component: [`runepact`](https://crates.io/crates/runepact), the contract for a song with scenes.

A song that changes is more than a sound file: it has places, layers that play together, and ways from one place to another.
That is written down in [`soundtrack.json`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/soundtrack.json). The crate reads it and refuses one that makes no sense, such
as a bridge to a place that does not exist.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs):

```rust
let manifest = SasplayManifest::parse_and_validate(manifest).map_err(|e| e.to_string())?;
```

**See it.** Write the song to a folder and look inside:

```sh
cargo run --release -p adaptive-soundtrack -- --export song
```

## Step 2: its sounds

Component: [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec), audio files.

Each layer and each bridge is a WAV file. A header says how the samples are stored, and after that they become plain numbers:

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs):

```rust
let header = parse_header(&mut SliceSource(bytes)).map_err(|e| e.to_string())?;
// …
decode_frames(&header.format, samples, &mut outs);
```

**Hear it.** Open `song/forest-tune.wav` and `song/forest-pulse.wav` in any player. Alone they are parts. Then play the
folder and type `f` and Enter:

```sh
cargo run --release -p adaptive-soundtrack -- --folder song
```

## Step 3: where a bar begins

Component: [`orrery-time`](https://crates.io/crates/orrery-time), musical time.

Music may only change on a bar, so the app has to know the frame of every bar. A tempo map says it, for 4/4 at 84 beats a
minute and for 7/8 at 120. It counts in ticks, which divide every common note evenly, so nothing drifts.

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs):

```rust
let map = TempoMap::new(
    rate,
    &[TempoChange::from_bpm(0, place.bpm)],
    &[MeterChange::new(0, beats, note)],
);
```

**See it.** This prints when each place begins, and when it will be left. In the keep a bar is 1.75 seconds long:

```sh
cargo run --release -p adaptive-soundtrack -- --tour "keep:8 camp:6" --render walk.wav
```

## Step 4: a director

Component: [`wayfinder-music`](https://crates.io/crates/wayfinder-music), the music director.

You walk into the forest in the middle of a bar. What now? The director finishes the bar, plays the bridge, and starts the
forest on the frame after it. It makes no sound. It gives a list of what to start and stop, each with its frame.

The app gives it the places, the bridges and the ways between them:

From [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs):

```rust
kind: match way.by {
    Ok(bridge) => TransitionKind::Bridge(BridgeId(bridge as u32)),
    Err(crossfade_frames) => TransitionKind::Crossfade { crossfade_frames },
},
```

And it asks late. The wish stays in the app until the bar is about to come, so you can turn round until then:

From [`src/score.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/score.rs):

```rust
Some((leaving, ask)) if ask <= to => {
    // Right before the bar. The wish becomes an order, and the director decides up to the bar at once.
    self.step(ask - 1, &mut take);
```

**Hear it.** Type `k`, and right after it `c`, before you have arrived. Then `k` alone:

```sh
cargo run --release -p adaptive-soundtrack
```

## Step 5: parts that sound

Component: [`cantrips`](https://crates.io/crates/cantrips), sampler, filter, echo and limiter.

A layer is one long note of a sampler. When it is stopped, it does not break off: its release lets it ring on under the
bridge.

From [`src/mix.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/mix.rs):

```rust
envelope: Envelope {
    release_ms: (plan.tail * 1_000.0) as f32,
    ..Envelope::GATE
},
```

Every place has air of its own: a filter that opens with danger, and an echo that falls between the beats. At the end a
limiter keeps the sum below the ceiling.

From [`src/mix.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/mix.rs):

```rust
self.echo.process_block(left, right);
```

**Hear it.** The camp without danger, and then with it. Listen to the strings: they get brighter as the heartbeat comes in.

```sh
cargo run --release -p adaptive-soundtrack -- --tour "camp:10 camp:14!" --render wolf.wav
```

## Step 6: a graph

Component: [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph), an audio graph.

Twenty layers, four places with air, one way out: somebody has to run them in the right order and add them up. You say what
is joined to what.

From [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/graph.rs):

```rust
graph.add(node, Part::Layer(voice.plan));
graph.connect(node.port(0), id(plan::air(voice.place)).port(0));
graph.connect_sends(node.port(0));
```

The best part is time. The limiter looks ahead, so the sound comes out 5 ms late. The app does not count with that. It says
when a cue should be **heard**, and the graph works back:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/engine.rs):

```rust
let (node, at) = (NodeId(u128::from(node)), Time::Heard(at));
```

**See it.** The self-test plays a song in which every file is one click, and finds each click on its frame:

```sh
cargo run --release -p adaptive-soundtrack -- --self-test
```

## Step 7: the same by hand

Component: [`runecraft-core`](https://crates.io/crates/runecraft-core), a queue with no lock.

Is the graph right? The app has a second mixer that calls the same parts one after another. Its cues travel to the audio
thread through a ring that neither side ever waits for.

From [`src/plain.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/plain.rs):

```rust
let (producer, consumer) = ring(ORDERS);
```

This mixer has to know what the graph knew by itself: the order, the sums, and by how much the way out is late.

From [`src/plain.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/plain.rs):

```rust
let end = self.frame + desk.out.latency() as u64;
```

**Hear it,** or rather: hear no difference.

```sh
cargo run --release -p adaptive-soundtrack -- --plain
```

## Step 8: the callback

Component: [`aethergate`](https://crates.io/crates/aethergate), the audio callback.

The engine implements one trait, `Process`: prepare for a sample rate, then fill each block. It does not know what calls it.
So the same engine runs with no device, as fast as it can:

From [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/engine.rs):

```rust
let renderer = Offline::new(rate, 2, max_frames, process);
```

**Hear it.** A walk through all places as a WAV file, written in a second or two:

```sh
cargo run --release -p adaptive-soundtrack -- --render walk.wav --replace
```

## Step 9: the loudspeaker

Component: [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal), loudspeakers on a computer.

It opens the default output device and runs the engine in its callback. Meanwhile the main thread moves the walker and the
wolf, and tells the engine what the map says.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/main.rs):

```rust
let stream = CpalHost::new()
    .open(&OpenRequest::new(Direction::Output), process)
```

**Hear it.** Type `w` to wake the wolf, then walk away from it with `r`:

```sh
cargo run --release -p adaptive-soundtrack
```

## Step 10: a guard

Component: [`runecraft-rt`](https://crates.io/crates/runecraft-rt), a guard for the audio thread.

Asking for memory can take long, and so can freeing it. Then the sound breaks. With this allocator installed, the program
stops at once if the callback ever does either.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/main.rs):

```rust
#[global_allocator]
static GUARD: runecraft_rt::alloc_guard::GuardedAlloc = runecraft_rt::alloc_guard::GuardedAlloc;
```

**See it.** The last lines of the self-test walk about for two minutes and count what that allocates:

```sh
cargo run --release -p adaptive-soundtrack -- --self-test
```

## Step 11: a web page

Component: [`aethergate-web`](https://crates.io/crates/aethergate-web), loudspeakers in a browser.

The browser's audio thread asks for 128 frames at a time. `WebRunner` takes the same `Process` and renders them. The control
side has no thread of its own there, so it takes its turn right before, in the same callback. That is why it must not ask
for memory or free any either:

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/web/src/lib.rs):

```rust
m.control.tick();
m.runner.render_quantum(frames);
```

**Hear it.** This writes one HTML file and prints where. Open it, press Play, and tap a place:

```sh
cargo run --release -p adaptive-soundtrack-web
```

## Where to go next

- The reasons behind the design, and the checks, are in the [README](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/README.md).
- What the components do not do yet, and what this app does about it, is under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/README.md#gaps).
- To put this into a game of your own, replace [`src/world.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/world.rs). The game has to call two functions: `go`, when
  the player enters a place, and `danger`, whenever that changes.

## The formula

Song contract + music director + musical time + audio graph + sampler, filter, echo and limiter + audio files + audio
callback + loudspeakers + lock-free queue + **the app's own part** = a soundtrack that follows a game. Every component is a
Rust crate that you can use in your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`runepact`](https://crates.io/crates/runepact) 0.1.0 ([source](https://github.com/signalsandsorcery/runepact-contract)) | The contract for a song with scenes | Reads `soundtrack.json`: the places, their layers, and the bridges between them. It refuses one that makes no sense. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs) |
| [`wayfinder-music`](https://crates.io/crates/wayfinder-music) 0.1.0 ([source](https://github.com/signalsandsorcery/wayfinder-interactive-music)) | The music director | Decides on which frame a place is left, which bridge follows, and where the next place begins. Turns the danger dial into the layers it moves. | [`src/score.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/score.rs) |
| [`orrery-time`](https://crates.io/crates/orrery-time) 0.4.0 ([source](https://github.com/signalsandsorcery/orrery-musical-time)) | Musical time | Says on which frame a bar begins, at any tempo and in 7/8 as well. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs) |
| [`leyline-audio-graph`](https://crates.io/crates/leyline-audio-graph) 0.2.0 ([source](https://github.com/signalsandsorcery/leyline-audio-graph)) | An audio graph | Runs 20 layers, four filters with echoes and a limiter in the right order, and delivers each cue early enough to be **heard** on its frame. | [`src/graph.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/graph.rs) |
| [`cantrips`](https://crates.io/crates/cantrips) 0.5.0 ([source](https://github.com/signalsandsorcery/cantrips-audio-dsp)) | Sampler, filter, echo, limiter | Plays the layers and lets them ring on, gives each place its air, and keeps the whole below the ceiling. | [`src/mix.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/mix.rs) |
| [`scriptorium-codec`](https://crates.io/crates/scriptorium-codec) 0.1.0 ([source](https://github.com/signalsandsorcery/scriptorium-audio-media)) | Audio files | Reads the song's sounds, and writes them and a whole walk to WAV files. | [`src/song.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/song.rs) |
| [`aethergate`](https://crates.io/crates/aethergate) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | The audio callback | Is the one interface the engine is written for. It also runs the engine with no device, for WAV files and tests. | [`src/engine.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/engine.rs) |
| [`aethergate-cpal`](https://crates.io/crates/aethergate-cpal) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers on a computer | Plays the engine on Windows, macOS and Linux. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/main.rs) |
| [`aethergate-web`](https://crates.io/crates/aethergate-web) 0.1.0 ([source](https://github.com/signalsandsorcery/aethergate-audio-platform)) | Loudspeakers in a browser | Plays the same engine in a web page. | [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/web/src/lib.rs) |
| [`runecraft-core`](https://crates.io/crates/runecraft-core) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A queue with no lock | Carries the cues of the second mixer, the one without a graph, that the self-test holds against the graph. | [`src/plain.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/plain.rs) |
| [`runecraft-rt`](https://crates.io/crates/runecraft-rt) 0.4.1 ([source](https://github.com/signalsandsorcery/runecraft-audio-core)) | A guard for the audio thread | Stops the program if the audio callback ever asks for memory. | [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/main.rs) |

</div>

`runepact` reads JSON with `serde` and `serde_json`. They are not ours, and they are the only other libraries that this
blueprint brings into the page.

### The app's own part

- **The game:** the map, walking, the wolf, and whose music should play: [`src/world.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/world.rs). It knows nothing of
  sound, so a game of your own can take its place.
- **The music:** its notes in [`src/music.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/music.rs), and its instruments from plain arithmetic in
  [`src/sound.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/sound.rs).
- **A wish that waits.** The director is asked for a new place only when the bar is about to come, because it cannot take a
  request back, and version 0.1.0 drops one that is made on a bridge. The countdown is worked out here too:
  [`src/score.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/score.rs). Both are candidates for `wayfinder-music`.
- **Dials that move smoothly:** the graph says when a dial turns and for how long, and each part does the moving:
  `Dial` in [`src/mix.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/src/mix.rs).
- **Running an engine inside a browser's audio thread, and the clock of what is heard**:
  [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/web/src/lib.rs) and the shared page scripts. A candidate for `aethergate-web`.

More on these under [Gaps](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/README.md#gaps). To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9/blueprints/13-adaptive-soundtrack/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/song-inspector/tutorial/">Build the song inspector</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from blueprints/13-adaptive-soundtrack at 6de2d59f7ca9483ce7c953dff9c0edb1499dc6e9. Do not edit: 8963513078258e5d -->
