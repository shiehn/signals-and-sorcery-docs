---
title: "Runecraft: realtime-safe Rust audio core and IPC"
description: "Runecraft is the realtime floor of the Rust audio building blocks: shared contracts, allocation guard, lock-free handoffs, process isolation and logging. MIT."
---

<ComponentHero repo="runecraft-audio-core"/>

# Runecraft

**The realtime floor: shared contracts, realtime safety, process isolation and logging.**

Runecraft is the component that holds the shared contracts and the realtime and cross-process primitives every other component builds on. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="runecraft-audio-core"/>

## What it is

Every audio component needs the same small, sharp set of tools: types that two crates (or two processes) agree on, a way to prove the audio thread never allocates, a way to hand data to and from that thread without locks, and a way to talk to a helper process without sharing its fate. Runecraft is that set, written once, with every safety contract written down.

It has four parts:

1. **Shared contracts.** Plain data types and traits with no dependencies and no unsafe code: log records and levels (the enabled check is one relaxed atomic load, safe on the audio thread), a fixed 64-byte realtime event record, and a state digest trait. Audio buffers, channel layouts, timestamped events, parameter ids and the processor lifecycle are planned.
2. **Realtime safety.** An allocation guard for debug and test builds (allocate inside a `RealtimeScope` and the process stops with a clear message), a wired arena of locked memory with a deferred free, loom-checked handoffs (a single-slot mailbox and SPSC rings), a one-word realtime lock, flush-to-zero floating-point scopes, thread priority and memory calls, a host clock, and a stderr writer that never panics on a closed pipe.
3. **Process isolation.** Unlinked shared memory accessed only through bounds-checked atomics, a doorbell the audio thread rings without allocating, child processes with process groups and parent watch, a control channel split into owned send and receive halves that can pass descriptors, and peer credentials.
4. **Realtime-safe logging.** Non-realtime code formats only after the level check and sends to a bounded queue that drops and counts when full. Realtime threads push fixed records into their own rings. One drainer writes rotating JSON Lines files.

## Usage example

Most users meet Runecraft through a component above it. You use it directly when you write your own realtime code and want the same guarantees.

::: tip Compiled code
This is the repository's [`meter_ring` example](https://github.com/signalsandsorcery/runecraft-audio-core/blob/main/crates/runecraft-rt/examples/meter_ring.rs) at commit `11eff78`, without its test. The API may still change.
:::

```rust
//! A realtime handover: an audio-style thread hands each block's peak to a control thread through the wait-free
//! single-producer, single-consumer ring (`handoff::ring`), never blocking and never allocating on its side; a full
//! ring drops the reading rather than wait. Run it with `cargo run -p runecraft-rt --example meter_ring`.
use runecraft_rt::handoff::ring;
use std::sync::Arc;
use std::sync::atomic::{AtomicBool, Ordering};

/// One block's reading, a plain `Copy` value (nothing to free on either side).
#[derive(Clone, Copy, Debug)]
struct Peak {
    block: u64,
    peak: f32,
}

const BLOCKS: u64 = 2_000;

fn main() {
    // The ring is made on the control side, before the realtime thread starts: its one allocation.
    let (mut tx, mut rx) = ring::<Peak>(256);
    let done = Arc::new(AtomicBool::new(false));
    let producer_done = done.clone();
    let audio = std::thread::spawn(move || {
        let mut buf = [0.0f32; 64];
        let mut dropped = 0u64;
        for block in 0..BLOCKS {
            // "Render" a block: a ramp whose height follows the block number.
            let h = (block % 100) as f32 / 100.0;
            for (i, s) in buf.iter_mut().enumerate() {
                *s = h * i as f32 / 63.0;
            }
            let peak = buf.iter().fold(0.0f32, |m, s| m.max(s.abs()));
            // Wait-free: a full ring gives the value back instead of blocking.
            if tx.push(Peak { block, peak }).is_err() {
                dropped += 1;
            }
            if block % 64 == 0 {
                std::thread::yield_now();
            }
        }
        producer_done.store(true, Ordering::Release);
        dropped
    });
    let (mut got, mut last, mut max) = (0u64, None::<u64>, 0.0f32);
    loop {
        let finished = done.load(Ordering::Acquire);
        while let Some(p) = rx.pop() {
            // Readings arrive in order; a dropped one leaves a gap, never a reorder.
            assert!(
                last.is_none_or(|l| p.block > l),
                "out of order at {}",
                p.block
            );
            last = Some(p.block);
            max = max.max(p.peak);
            got += 1;
        }
        // `finished` was read before this drain, so every reading pushed before it was set has been taken.
        if finished {
            break;
        }
        std::thread::yield_now();
    }
    let dropped = audio.join().expect("the audio thread");
    assert_eq!(
        got + dropped,
        BLOCKS,
        "every block is either received or counted as dropped"
    );
    println!("{got} readings received, {dropped} dropped by a full ring, the loudest {max:.2}");
}
```

The process-isolation parts (shared memory, a control channel, child processes) are in `runecraft-ipc`.

## How it fits in the ecosystem

Runecraft is the bottom row, **the floor**, next to [Orrery](/components/orrery-musical-time/). Dependencies point down, never up.

**Below it:** nothing. It depends on no other component. The realtime floor depends on `libc` (and `windows-sys` on Windows). The contracts depend on nothing.

**Above it:** everything else may depend on it.

- [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) uses the contracts, the realtime helpers and the whole process-isolation part today.
- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) could use the arena and the handoffs. It depends on no other component today.
- [Aethergate](/components/aethergate-audio-platform/) ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform)) uses its realtime helpers in its device backends.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) is meant to install the log and collect every component's records.

**What it deliberately doesn't do:** no audio processing (not even a gain), no devices, files or projects, no async runtime, and no competing with good crates. Where rtrb, basedrop or assert_no_alloc does the job, use it; Runecraft's parts exist so the components share one set of rules.

<LayerStack current="runecraft-audio-core"/>

<ComponentTable current="runecraft-audio-core"/>

## Status

<ComponentStatus repo="runecraft-audio-core"/>

## Links

- Repository: [github.com/signalsandsorcery/runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core) ([README](https://github.com/signalsandsorcery/runecraft-audio-core#readme), [LICENSE](https://github.com/signalsandsorcery/runecraft-audio-core/blob/main/LICENSE))
- Beside it on the floor: [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time)
- Used by: [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host), [aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform)
- In use: [the drum machine and the count-in recorder](/examples/), small apps you can copy
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
