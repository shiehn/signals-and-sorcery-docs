---
title: "Build a song inspector in six steps"
description: "Build a song inspector in six steps, with Rust components you can use in your own app. Play the finished song inspector in the browser and read its code."
editLink: false
---

# Build a song inspector in six steps

<a href="/examples/song-inspector/"><img src="/examples/song-inspector/song-inspector.jpg" width="1200" height="630" style="height:auto" alt="The finished song inspector"></a>

This is what you will have at the end.

<div class="music-actions"><a class="music-button primary" href="/examples/song-inspector/">Play it</a><a class="music-button secondary" href="https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector">Read its code</a></div>

To run the commands below, install [Rust](https://rustup.rs) and get the code:

```sh
git clone https://github.com/signalsandsorcery/blueprints.git
cd blueprints/next
```

Each step adds one thing and ends with something you can see. The code is the app's own, cut to the lines that matter;
`// …` stands for lines left out. Run the commands from the folder [`next/`](https://github.com/signalsandsorcery/blueprints/tree/e1be73220b045a2374f4b90fb7e414caceea2521/next). The [root README](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/README.md) says
what to install.

The words used here: a **song** is a `.sasplay` file that Signals & Sorcery Studio has published. A **scene** is a part
of it that can repeat. A **transition** is the sound between two scenes, or between a scene and silence. A **frame** is one
sample of every channel, and a song has 48,000 of them to a second.

There is one component, and every step uses a little more of it.

## Step 1: open a song

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader), which reads a song.

`open` takes the bytes of the whole file. It checks the archive, every hash and every transition, and decodes every sound.
Then it gives back a song, or a refusal. There is nothing in between: a song that it gives back can be played.
The program asks for the file's size first, and does not read one that is over the reader's limit.

From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/main.rs):

```rust
let bytes = std::fs::read(&path).map_err(problem)?;
open(&bytes)
```

**See it.** The example song, which is made from generated tones:

```sh
cargo run --release -p song-inspector -- 21-song-inspector/web/page/example.sasplay
```

## Step 2: a song that will not play

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader).

A refusal names one code, such as `CHUNK_HASH_MISMATCH`. The codes are the same in every reader of the format, so a
program can act on them. The message beside it is for a log.

From [`src/report.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/report.rs):

```rust
match refusal.code {
    Some(code) => format!(
        "{name} will not play: {}\n{}\n",
        code.as_str(),
        refusal.message
    ),
```

A script asks no more than the exit status. From [`src/main.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/main.rs):

```rust
Ok(i32::from(opened.is_err()))
```

**Try it.** The self-test changes one bit of the example, at 240 places, and cuts the file short. Every copy is refused:

```sh
cargo run --release -p song-inspector -- --self-test
```

## Step 3: every transition

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader).

A song answers one question about transitions: what lies between these two ends? An end is a scene, or silence. So the
inspector asks for every pair. It also marks the ones that are heard when the song plays by itself, in its order.

From [`src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/lib.rs):

```rust
let join = song.join(from, to)?;
let heard = route.contains(&(from, to));
```

**See it.** The example has six, and three of them are heard:

```sh
cargo run --release -p song-inspector -- 21-song-inspector/web/page/example.sasplay
```

## Step 4: how loud

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader).

The reader gives every sound as plain numbers: 16 bits, left and right in turn. The loudest of them is the peak. The
root of the mean of their squares is the average level.

From [`src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/lib.rs):

```rust
let size = |sample: &i16| u64::from(sample.unsigned_abs());
let peak = samples.iter().map(size).max().unwrap_or(0);
```

A picture of the wave needs fewer numbers than the sound has: for each part, the lowest sample and the highest.

From [`src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/lib.rs):

```rust
let part = &samples[2 * start(point)..2 * start(point + 1)];
let low = part.iter().copied().min().unwrap_or(0);
let high = part.iter().copied().max().unwrap_or(0);
```

**See it.** The columns LOUDEST and AVERAGE:

```sh
cargo run --release -p song-inspector -- 21-song-inspector/web/page/example.sasplay
```

## Step 5: for another program

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader).

`--json` prints everything as one line of JSON, or the refusal with its code. The text is written by hand. A song's names
are its maker's, so they are put between quotes with care.

From [`src/json.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/json.rs):

```rust
'"' => out.push_str("\\\""),
'\\' => out.push_str("\\\\"),
```

**Try it.**

```sh
cargo run --release -p song-inspector -- 21-song-inspector/web/page/example.sasplay --json
```

## Step 6: in a browser

Component: [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader).

The page gets the same crate as WebAssembly, behind four calls: room for the file, open it, where the answer is, and the
wave of one sound. A browser gives less memory than a computer. Running out of it in the middle of a song would stop the
module. So the module asks for the memory first, and reads only if it got it.

From [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/web/src/lib.rs):

```rust
if !have(4 * frames + BESIDE) {
    let message = "this page did not get the memory for a song of this length";
    return Err(over.unwrap_or_else(|| too_large(message.into())));
}
```

**Try it.** Build the page, open it, and drop a song on it:

```sh
cargo run --release -p song-inspector-web
```

## The formula

Song reader + **the app's own figures and words** = a song inspector. The component is a Rust crate that you can use in
your own app.

<div style="position: relative; overflow-x: auto">

| Component | It gives | What it does here | Where |
| --- | --- | --- | --- |
| [`runepact-reader`](https://github.com/signalsandsorcery/runepact-contract/tree/ae3687869d507e986dbc505eabee80326e92b541/crates/runepact-reader) at `ae36878` | A whole song, or one reason | Reads a `.sasplay` file: checks all of it, decodes every sound, and says which scene joins which. | [`src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/lib.rs) |

</div>

`runepact-reader` decodes the sounds with our `scriptorium-flac`. It reads the song's manifest with `serde_json` and
compares hashes with `sha2`. Those two are not ours, and they are the only other libraries that this blueprint brings into
the page.

### The app's own part

- **Every transition, how loud a sound is, and a wave for drawing:** [`src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/lib.rs).
- **The answer as JSON:** [`src/json.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/json.rs), written by hand, so that the app needs no other crate.
- **The answer in lines:** [`src/report.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/src/report.rs).
- **The page's four calls,** and how a browser's memory is asked for before it is used: [`web/src/lib.rs`](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/web/src/lib.rs).

To build it step by step, read the [tutorial](https://github.com/signalsandsorcery/blueprints/blob/e1be73220b045a2374f4b90fb7e414caceea2521/next/21-song-inspector/TUTORIAL.md).

## The next one

<div class="music-actions"><a class="music-button primary" href="/examples/drum-machine/tutorial/">Build the drum machine</a><a class="music-button secondary" href="/examples/">All example apps</a></div>

<!-- Made by scripts/example-tutorials.mjs from next/21-song-inspector at e1be73220b045a2374f4b90fb7e414caceea2521. Do not edit: 0afda9ceaea1bfb1 -->
