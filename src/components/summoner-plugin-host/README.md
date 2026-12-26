---
title: "Summoner: out-of-process VST3/AU plugin host in Rust"
description: "Summoner is an out-of-process VST3 and Audio Unit plugin host in Rust. A crashing plugin can't take your app down. MIT-licensed Rust audio building block."
---

<ComponentHero repo="summoner-plugin-host"/>

# Summoner

**An out-of-process audio plugin host.**

Summoner is the component that loads and runs VST3 and Audio Unit plugins in a separate helper process, so a crashing or hanging plugin can't take your application down. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="summoner-plugin-host"/>

## What it is

Third-party plugins are the least trusted code in any audio application. A plugin can crash, deadlock, leak, take too long or corrupt memory. Inside your process, it takes your process with it. Summoner moves every plugin into a helper process and gives your application a supervised, realtime-safe connection to it.

It has two parts:

1. **The library** links into your application. It spawns and supervises the helper process, talks to it over a control channel, and gives your audio thread one link per plugin chain.
2. **The host program** is a small helper executable that ships with your application. It loads the plugins, runs their audio on its own realtime threads, and owns their editor windows.

What it handles:

- **Scanning.** Each plugin is probed in its own short-lived process, with a time budget. A plugin that crashes or hangs during a scan is recorded as such and never stops the scan.
- **Loading chains.** Ask for a chain of instruments and effects and get back a realtime link once every slot is loaded and prepared.
- **Realtime block exchange.** Audio, MIDI, parameter changes and the transport pass through shared memory, with a doorbell to wake the other side. The audio thread never blocks, locks or allocates.
- **State.** Plugin state is read and written as versioned, framed blobs. On save, only slots whose state changed are read back, inside a time and byte budget.
- **Parameters and editors.** Parameters are read in pages and set by the plugin's own id. Editor windows open and close in the helper process.
- **Offline render.** A synchronous, one-block-at-a-time mode, so bounces use the same plugins and code as live playback.
- **Failure handling.** Crashes, hangs and protocol faults are detected, reported as events and recovered from. The helper respawns with backoff, chains reload with their last known state, and a plugin that keeps crashing is quarantined.

## Usage example

Your application talks to Summoner through two bounded queues: **commands** in and **events** out. Sending a command never waits. A full queue returns "busy" at once.

::: tip Compiled code
This is the repository's [`summoner_quickstart` example](https://github.com/signalsandsorcery/summoner-plugin-host/blob/main/crates/summoner/examples/summoner_quickstart.rs) at commit `7857216`. The API may still change.
:::

The helper program is one command in a clone of the repository, on macOS and Windows, in any shell. It needs git and a C++ compiler; it fetches Steinberg's VST3 SDK once, at a pinned version, and prints where the program is:

```sh
cargo build-host
```

Give that path to the example in place of the `cargo build` line in its first comment.

```rust
//! Start the supervisor, load one chain and watch its events. The supervisor spawns the host program (the helper
//! process that loads the plugins), does the handshake, and reports what happens as events on a channel you own.
//!
//! ```sh
//! cargo build -p summoner-host
//! cargo run -p summoner --example summoner_quickstart -- target/debug/summoner-host [<bundle.vst3> <class id>]
//! ```
//!
//! With no plugin named, the chain holds one empty slot, which passes its input through.
use std::sync::Arc;
use std::sync::mpsc::{RecvTimeoutError, sync_channel};
use std::time::{Duration, Instant};

use runecraft_contracts::digest::NoStateHash;
use summoner::supervisor::{Bridge, ChainSpec, Command, Config, Event};
use summoner_proto::codec::Role;
use summoner_proto::layout::Geometry;
use summoner_proto::plugin::PluginRef;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut args = std::env::args().skip(1);
    let Some(program) = args.next() else {
        eprintln!("usage: summoner_quickstart <host program> [<bundle.vst3> <class id>]");
        return Ok(());
    };
    let plugin = match (args.next(), args.next()) {
        (Some(bundle), Some(class_id)) => Some(PluginRef::vst3(bundle, class_id, "plugin")?),
        _ => None,
    };

    // The state hasher is your application's choice; NoStateHash reports no digest.
    let config = Config::new(program.into(), 48_000.0, Arc::new(NoStateHash));
    let (events_tx, events) = sync_channel(config.event_bound);
    let bridge = Bridge::start(config, events_tx)?;

    // One live stereo chain of one slot, for blocks of up to 512 frames. Sending never waits: a full command queue
    // hands the command back (`Busy`) for you to retry.
    let spec = ChainSpec::new(Geometry::stereo(512), Role::Live, vec![plugin]);
    if let Err(busy) = bridge.send(Command::Load {
        key: 1,
        spec,
        states: vec![],
    }) {
        eprintln!("the command queue is full: {:?}", busy.0);
    }

    // React on your control thread. `ChainReady` carries the link your audio callback exchanges blocks through.
    let deadline = Instant::now() + Duration::from_secs(10);
    while Instant::now() < deadline {
        match events.recv_timeout(Duration::from_millis(100)) {
            Ok(Event::ChildUp {
                pid, incarnation, ..
            }) => println!("host program up: pid {pid}, incarnation {incarnation}"),
            Ok(Event::ChainReady {
                key, slots, link, ..
            }) => {
                println!(
                    "chain {key} ready: {} slot(s), delay compensation {} frames",
                    slots.len(),
                    link.pdc_latency(512)
                );
                break;
            }
            Ok(Event::ChainDown { key, reason }) => {
                println!("chain {key} down: {reason:?}");
                break;
            }
            Ok(other) => println!("event: {other:?}"),
            Err(RecvTimeoutError::Timeout) => {}
            Err(RecvTimeoutError::Disconnected) => break,
        }
    }
    bridge.shutdown();
    Ok(())
}
```

On the audio thread, the link that `ChainReady` carries exchanges one block at a time through shared memory: no allocation, no lock, no blocking.

If the helper misses a deadline, the block is filled with silence (or the dry input, for an effect) and counted. Your audio thread is never held up.

### Failures are part of the API

| What happens | What Summoner does | What your application sees |
|---|---|---|
| The helper crashes | respawns it with backoff, reloads every chain with its last known state | `ChainDown`, then `ChainReady` again |
| A plugin crashes the helper | blames that slot and quarantines the plugin as an empty pass-through | the chain comes back with that slot marked quarantined |
| The helper stops answering | the wedge detector kills it and treats it as a crash | `ChainDown` with reason `wedge` |
| The helper speaks another protocol version | refuses it and doesn't respawn | `ChainDown` with reason `incompatible` |

The `summoner-testkit` crate holds a test double of the host program. It speaks the real protocol over trivial DSP, and knobs make it crash, hang or run slow, so your tests can cover every failure path without a single third-party plugin.

## How it fits in the ecosystem

Summoner sits in the **sound and devices** row. Dependencies point down, never up.

**Below it** (what it depends on), only the floor:

- [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for the log contract, the realtime helpers and the process and shared-memory primitives. Every Summoner crate is `#![forbid(unsafe_code)]`; the system calls live in Runecraft.
- [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for the transport it passes to plugins: tempo, position, loop points and bar start.

**Above it** (what can use it):

- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) can carry a chain inside a node your application writes. No ready-made adapter exists yet.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) is the engine meant to use it as its plugin host. Today it uses only a small web crate from this repository.

Neither is required. An effects rack, a batch processor or a plugin test rig can use Summoner with nothing else from Signals & Sorcery.

**What it deliberately doesn't do:** no audio graph or mixing (that is [Leyline](/components/leyline-audio-graph/)), no audio devices (your app or [Aethergate](/components/aethergate-audio-platform/) owns the device), no project model, and no plugin authoring (crates such as nih-plug and clack serve that well).

<LayerStack current="summoner-plugin-host"/>

<ComponentTable current="summoner-plugin-host"/>

## Status

<ComponentStatus repo="summoner-plugin-host"/>

## Links

- Repository: [github.com/signalsandsorcery/summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host) ([README](https://github.com/signalsandsorcery/summoner-plugin-host#readme), [LICENSE](https://github.com/signalsandsorcery/summoner-plugin-host/blob/main/LICENSE))
- Depends on: [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core), [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time)
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine) (the web crate only)
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)

VST is a registered trademark of Steinberg Media Technologies GmbH. Audio Unit is a trademark of Apple Inc.
