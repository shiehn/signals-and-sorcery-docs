---
title: "Tapestry: DAW session model with undo in Rust"
description: "Tapestry (planned) is a DAW session model in Rust: tracks, clips, scenes and automation, typed edits with undo and replay, and a crash-safe project store. MIT."
---

<ComponentHero repo="tapestry-session-model"/>

# Tapestry

**The multi-track session model: tracks, clips, lanes and scenes, edits with undo, a crash-safe project store.**

Tapestry is the component that holds what a project is and how it changes. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="tapestry-session-model"/>

## What it is

Every DAW has a document: tracks in folders, clips on a timeline, automation, a tempo map, plugin chains, maybe a grid of launchable clips. Every DAW also needs undo that never lies, and a project folder that survives a crash in the middle of a save. Tapestry is those three things as one generic model.

**The model.** Tracks and folders with sends; MIDI and audio clips of one clip type used on a timeline lane and in a launcher slot; take lanes and comping in the design; scenes and launch groups; an optional section layer (intro, verse, chorus); automation lanes with curves; tempo, meter and key maps in [Orrery](/components/orrery-musical-time/)'s types; plugin chains as data; and **app data** on every entity: namespaced, size-capped, opaque values an application attaches without forking the model. One model aims to describe a linear timeline DAW, a session and arrangement DAW with a clip launcher, and shapes nobody has built yet.

**Edits with inverses.** Every change is an **intent**: a typed edit that returns the new document and its inverse. Intents go to an append-only log, which gives linear undo and redo, replay of a whole session, and an inverse self-check (apply, invert, compare) that tests run over every intent. Applications register their own intents and get undo and replay for free.

**The project store.** A project is a folder: canonical JSON for the document, content-addressed blob stores (audio, plugin state, renders), append-only logs and a manifest. Saving uses a two-step commit with file-system barriers, so a crash at any moment leaves the old project or the new one, never a mix. Opening verifies what it reads, unused blobs are collected, and a lock stops two processes writing one project.

## Usage example

::: warning Illustrative sketch
Illustrative example. See the [repository README](https://github.com/signalsandsorcery/tapestry-session-model#readme) for current interfaces.
:::

```rust
use tapestry::{Project, Store, intents::*};

let mut store = Store::create("MySong.project", StoreSpec::default())?;
let mut doc = store.open_document()?;

let drums = doc.apply(TrackInsert::audio("Drums"))?;
let clip = doc.apply(ClipPlace::new(drums, media_ref, Bars(1)..Bars(9)))?;
doc.apply(AutomationAdd::volume(drums).point(Bars(8), -12.0))?;

doc.undo()?;                       // the automation point is gone
doc.redo()?;                       // and back
store.commit(&doc)?;               // crash-safe save

// An application's own intent, with undo and replay for free:
doc.registry_mut().register::<MyApp::SetMood>();
```

## How it fits in the ecosystem

Tapestry is in the **musical structure** row, beside [Procession](/components/procession-timeline-engine/). Dependencies point down, never up.

**Below it:** [Orrery](/components/orrery-musical-time/) ([repo](https://github.com/signalsandsorcery/orrery-musical-time)) for time types and [Runecraft](/components/runecraft-audio-core/) ([repo](https://github.com/signalsandsorcery/runecraft-audio-core)) for its floor. It produces the mixer description that [Leyline](/components/leyline-audio-graph/) ([repo](https://github.com/signalsandsorcery/leyline-audio-graph))'s compiler turns into a graph, and refers to media in [Scriptorium](/components/scriptorium-audio-media/) ([repo](https://github.com/signalsandsorcery/scriptorium-audio-media)) by content.

**Beside it:** [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)). The two don't depend on each other.

**Above it:**

- [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) turns a project into a playback description for Procession and exposes intents through its protocol.
- [Familiar](/components/familiar-plugin-sdk/) ([repo](https://github.com/signalsandsorcery/familiar-plugin-sdk)) extensions keep their own data in Tapestry's app data, so it is saved, versioned and undoable with everything else.

**What it deliberately doesn't do:** no playback (it describes; Procession and Leyline play), no user interface (editors emit intents), no collaborative merging (it is a linear log, not a CRDT), and no interchange format yet.

<LayerStack current="tapestry-session-model"/>

<ComponentTable current="tapestry-session-model"/>

## Status

**Public source.** See the [repository README](https://github.com/signalsandsorcery/tapestry-session-model#readme) for the implementation, supported targets and current build instructions.

Pure Rust over the file system: macOS, Windows and Linux. A WebAssembly build that edits projects in a browser is a later exploration.

## Links

- Repository: [github.com/signalsandsorcery/tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model) ([README](https://github.com/signalsandsorcery/tapestry-session-model#readme), [LICENSE](https://github.com/signalsandsorcery/tapestry-session-model/blob/main/LICENSE))
- Depends on: [orrery-musical-time](https://github.com/signalsandsorcery/orrery-musical-time), [runecraft-audio-core](https://github.com/signalsandsorcery/runecraft-audio-core); feeds [leyline-audio-graph](https://github.com/signalsandsorcery/leyline-audio-graph), refers to [scriptorium-audio-media](https://github.com/signalsandsorcery/scriptorium-audio-media)
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine), [familiar-plugin-sdk](https://github.com/signalsandsorcery/familiar-plugin-sdk)
- [All twelve components](/#components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
