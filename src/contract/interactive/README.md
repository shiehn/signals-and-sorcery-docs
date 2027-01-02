---
title: Interactive music format (.sasplay)
description: The draft .sasplay format for interactive music, its JSON Schema and where its reader and conformance kit live.
---

# Interactive music format (`.sasplay`)

A `.sasplay` file is a song that can change while it plays: scenes, the joins between them, and what a player may do
when a listener asks for another scene. The format is a **draft**. The songs of today are version 3: one file with the
audio inside. Version 1 was a manifest beside separate audio files.

- **Read and write songs:** [runepact-contract](https://github.com/signalsandsorcery/runepact-contract) on GitHub, with
  the crates `runepact-reader` and `runepact-writer`.
- **Look into a song:** the [song inspector](/examples/song-inspector/) shows its scenes and transitions in your browser.
- **Pictures and video:** the optional extension [runepact.visual.v1](/contract/visuals/) gives a scene its own picture
  or its part of a film.
- **JSON Schema of the first draft, version 1** (the `runepact` crate): [/contract/interactive/v1/schema.json](/contract/interactive/v1/schema.json)
- **Player:** [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) plays `.sasplay` songs;
  [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) decides what plays next.

A reader is checked against a generated conformance kit: songs it must play, with the exact audio route, and songs it
must refuse, each with its code.
