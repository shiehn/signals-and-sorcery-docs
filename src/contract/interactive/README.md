---
title: Interactive music format (.sasplay)
description: The draft .sasplay format for interactive music, its JSON Schema and where its reader and conformance kit live.
---

# Interactive music format (`.sasplay`)

A `.sasplay` file is a song that can change while it plays: scenes, the joins between them, and what a player may do
when a listener asks for another scene. The format is a **draft**; the published schema is version 1.

- **Specification, parser and validator:** [runepact-contract](https://github.com/signalsandsorcery/runepact-contract)
  on GitHub (the `runepact` crate).
- **JSON Schema, version 1:** [/contract/interactive/v1/schema.json](/contract/interactive/v1/schema.json)
- **Player:** [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) plays `.sasplay` songs;
  [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) decides what plays next.

A reader is checked against a generated conformance kit: songs it must play, with the exact audio route, and songs it
must refuse, each with its code.
