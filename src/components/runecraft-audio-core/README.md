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

Every audio component needs the same small, sharp set of tools: types that two crates (or two processes) agree on, a way to prove the audio thread never allocates, a way to hand data to and from that thread without locks, and a way to talk to a helper process without sharing its fate. Runecraft is that set, written once, with every `unsafe` block in one place and every safety contract written down.

It has four parts:

1. **Shared contracts.** Plain data types and traits with no dependencies and no unsafe code: log records and levels (the enabled check is one relaxed atomic load, safe on the audio thread), a fixed 64-byte realtime event record, and a state digest trait. Audio buffers, channel layouts, timestamped events, parameter ids and the processor lifecycle are planned.
2. **Realtime safety.** An allocation guard for debug and test builds (allocate inside a `RealtimeScope` and the process stops with a clear message), a wired arena of locked memory with a deferred free, loom-checked handoffs (a single-slot mailbox and SPSC rings), a one-word realtime lock, flush-to-zero floating-point scopes, thread priority and memory calls, a host clock, and a stderr writer that never panics on a closed pipe.
3. **Process isolation.** Unlinked shared memory accessed only through bounds-checked atomics, a doorbell the audio thread rings without allocating, child processes with process groups and parent watch, a control channel split into owned send and receive halves that can pass descriptors, and peer credentials.
4. **Realtime-safe logging.** Non-realtime code formats only after the level check and sends to a bounded queue that drops and counts when full. Realtime threads push fixed records into their own rings. One drainer writes rotating JSON Lines files.

## Usage example

Most users meet Runecraft through a component above it. You use it directly when you write your own realtime code and want the same guarantees.

::: warning Illustrative sketch
This is the planned shape of the public API, taken from the [README](https://github.com/signalsandsorcery/runecraft-audio-core#how-it-is-used). It is not final.
:::

```rust
use runecraft::alloc_guard::{GuardedAlloc, RealtimeScope};
use runecraft::fpu::FzScope;
use runecraft::handoff::ring;

// Opt in to the allocation guard (it only checks in debug and test builds).
#[global_allocator]
static ALLOC: GuardedAlloc = GuardedAlloc;

// A ring from the control thread to the audio thread.
let (mut to_audio, mut from_control) = ring::<ParamChange>(4096);

// Control thread: push changes; a full ring is the caller's decision, never a wait.
to_audio.push(ParamChange { id, value })?;

// Audio callback:
fn callback(&mut self, out: &mut [f32]) {
    let _rt = RealtimeScope::enter();   // any allocation in here now stops the process in tests
    let _fz = FzScope::enter();         // denormals flush to zero, restored on return
    from_control.drain(|change| self.apply(change));
    self.render(out);
}
```

A supervisor of a helper process uses the isolation part:

```rust
use runecraft::ipc::{channel_pair, Mapping, spawn};

let (region, fd) = Mapping::create(region_len)?;        // unlinked shared memory
let (parent, child_end) = channel_pair()?;               // the control channel
let child = spawn(&program, &args, child_end)?;          // the child gets its end, nothing else
let (mut tx, mut rx) = parent.bind(child.pid())?;        // owned halves for two threads
tx.send(&hello_frame, &[&fd.into()])?;                   // hand the region to the child
```

## How it fits in the ecosystem

Runecraft is the bottom row, **the floor**, next to [Orrery](/components/orrery-musical-time/). Dependencies point down, never up.

**Below it:** nothing. It depends on no other component. The realtime floor depends on `libc` (and `windows-sys` on Windows). The contracts depend on nothing.

**Above it:** everything else may depend on it.

- [Summoner](/components/summoner-plugin-host/) ([repo](https://github.com/signalsandsorcery/summoner-plugin-host)) uses the contracts, the realtime helpers and the whole process-isolation part today.
- [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph)) will use the arena and the handoffs to publish new graphs without locks.
- [Aethergate](/components/aethergate-audio-platform/) ([repo](https://github.com/signalsandsorcery/aethergate-audio-platform)) will use the floating-point scopes and thread calls in its device callbacks.
- [Cantrips](/components/cantrips-audio-dsp/), [Scriptorium](/components/scriptorium-audio-media/), [Tapestry](/components/tapestry-session-model/) and [Procession](/components/procession-timeline-engine/) will build on its rules and handoffs.
- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) will install the log and wire every component's records to it.

Because unsafe code lives here and only here, the components above can be `#![forbid(unsafe_code)]`.

**What it deliberately doesn't do:** no audio processing (not even a gain), no devices, files or projects, no async runtime, and no competing with good crates. Where rtrb, basedrop or assert_no_alloc does the job, use it; Runecraft's parts exist so the components share one set of rules.

<LayerStack current="runecraft-audio-core"/>

<ComponentTable current="runecraft-audio-core"/>

## Status

**In preparation.** The parts described above exist and are tested, but they live in another repository today, under working crate names. Published names and some signatures may change before the first release.

| Part | macOS | Linux | Windows |
|---|---|---|---|
| Shared contracts | yes | yes | yes |
| Realtime safety | yes, used daily on Apple silicon | code paths exist, compile-checked | code paths exist |
| Process isolation | yes | compile-checked; the doorbell falls back to polling for now | planned |
| Logging | yes | not yet tested | not yet tested |

## Links

- Repository: [github.com/signalsandsorcery/runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core) ([README](https://github.com/signalsandsorcery/runecraft-audio-core#readme), [LICENSE](https://github.com/signalsandsorcery/runecraft-audio-core/blob/main/LICENSE))
- Beside it on the floor: [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time)
- Used by: [summoner-plugin-host](https://github.com/signalsandsorcery/summoner-plugin-host), [aethergate-audio-platform](https://github.com/signalsandsorcery/aethergate-audio-platform), [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), [cantrips-audio-dsp](https://github.com/signalsandsorcery/cantrips-audio-dsp), [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media), [tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model), [procession-timeline-engine](https://github.com/signalsandsorcery/procession-timeline-engine), [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
