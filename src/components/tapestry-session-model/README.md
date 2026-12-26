---
title: "Tapestry: crash-safe project storage in Rust"
description: "Tapestry is a crash-safe project store in Rust: atomic saves, content-addressed media and logs. A DAW session model with undo comes next. MIT."
---

<ComponentHero repo="tapestry-session-model"/>

# Tapestry

**A project store that survives a crash. Next: a multi-track session model with undo.**

Tapestry is the component that holds what a project is and how it changes. It is part of [Signals & Sorcery](/), a coherent set of [Rust audio building blocks](/components/) for audio apps, plugins, players and DAWs.

<ComponentFacts repo="tapestry-session-model"/>

## What it is

Every DAW has a document: tracks in folders, clips on a timeline, automation, a tempo map, plugin chains, maybe a grid of launchable clips. Every DAW also needs undo that never lies, and a project folder that survives a crash in the middle of a save. Tapestry is meant to be those three things as one generic model. The project store is ready today, and the [unbreakable sketchpad](https://github.com/signalsandsorcery/blueprints/tree/main/blueprints/18-unbreakable-sketchpad) is built on it.

**The project store (`tapestry-store`).** A project is a folder: named files replaced whole, content-addressed blobs (audio, plugin state, renders), append-only logs and a manifest. Saving uses a two-step commit with file-system barriers, so a crash at any moment leaves the old project or the new one, never a mix. Opening verifies what it reads, unused blobs are collected, and a lock stops two processes writing one project.

**Planned: the model.** Tracks and folders with sends; MIDI and audio clips of one clip type used on a timeline lane and in a launcher slot; scenes and launch groups; an optional section layer (intro, verse, chorus); automation lanes with curves; tempo, meter and key maps; plugin chains as data; and **app data** that an application attaches to any entity without forking the model.

**Planned: edits with inverses.** Every change will be an **intent**: a typed edit that returns the new document and its inverse. An append-only log of intents will give undo, redo and replay of a whole session, and applications will be able to register their own.

## Usage example

::: tip Compiled code
This is the repository's [`autosave` example](https://github.com/signalsandsorcery/tapestry-session-model/blob/main/crates/tapestry-store/examples/autosave.rs) at commit `182de04`. The API may still change.
:::

An autosave loop with a session file, an edit log and one sample:

```rust
//! An autosave loop: a session file, an edit log and one sample.
//!
//! `cargo run --example autosave -- <folder>`. The folder must be on an
//! allowed local volume: not tmpfs, a network share or a sync folder.
use std::path::Path;

use tapestry_store::{
    AppInfo, BlobExt, BlobStore, DEFAULT_HORIZON, FilePath, LogName, OpenError, OpenOptions, Store,
};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let dir = std::env::args()
        .nth(1)
        .unwrap_or_else(|| "autosave-project".to_owned());
    let opts = OpenOptions::read_write(AppInfo::new("autosave-example", "0.1.0"));
    let mut store = match Store::open_at(Path::new(&dir), opts.clone()) {
        Ok((store, report)) => {
            println!("opened: {report:?}");
            store
        }
        Err(OpenError::NotAProject) => Store::create_at(Path::new(&dir), opts)?,
        Err(e) => return Err(e.into()),
    };
    let log = LogName::new("logs/edits.log")?;
    if store.manifest().log(&log).is_none() {
        let mut c = store.begin();
        c.create_log(log.clone());
        store.commit(c)?;
    }
    for record in store.uncommitted(&log)? {
        println!("replay record {}", record.seq); // re-apply it to the model
    }
    let sample = store.put_blob(&BlobStore::new("audio")?, &BlobExt::new("wav")?, b"RIFF")?;
    for tick in 0..3 {
        let seq = store.append(&log, format!("{{\"tick\":{tick}}}").as_bytes())?;
        let mut c = store.begin();
        c.write_file(
            FilePath::new("session.json")?,
            format!("{{\"tick\": {tick}}}\n").into_bytes(),
        )
        .commit_log(log.clone(), seq)
        .add_blob(sample.clone())
        .apply_horizon(&store, DEFAULT_HORIZON);
        println!("autosave {tick}: {:?}", store.commit(c)?);
    }
    store.close()?;
    Ok(())
}
```

## How it fits in the ecosystem

Tapestry is in the **musical structure** row, beside [Procession](/components/procession-timeline-engine/). Dependencies point down, never up.

**Below it:** no other component today. The planned model will use [Orrery](/components/orrery-musical-time/)'s time types.

**Beside it:** [Procession](/components/procession-timeline-engine/) ([repo](https://github.com/signalsandsorcery/procession-timeline-engine)). The two don't depend on each other.

**Above it:** [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)) uses the store in its browser version. The planned model will give it the tracks, clips and edits its protocol exposes.

**What it deliberately doesn't do:** no playback (it describes; Procession and Leyline play), no user interface, no collaborative merging (its log is linear, not a CRDT), and no interchange format yet.

<LayerStack current="tapestry-session-model"/>

<ComponentTable current="tapestry-session-model"/>

## Status

<ComponentStatus repo="tapestry-session-model"/>

## Links

- Repository: [github.com/signalsandsorcery/tapestry-session-model](https://github.com/signalsandsorcery/tapestry-session-model) ([README](https://github.com/signalsandsorcery/tapestry-session-model#readme), [LICENSE](https://github.com/signalsandsorcery/tapestry-session-model/blob/main/LICENSE))
- Depends on: no other component
- Used by: [grimoire-daw-engine](https://github.com/signalsandsorcery/grimoire-daw-engine)
- [All twelve components](/#the-components) · [For agents](/#for-agents) · [llms.txt](/llms.txt)
