---
title: "Interactive Music Component Map and Rust Audio Libraries"
description: "Compare how Lab and Minstrel use the shared Rust components across macOS, Windows, Linux, web, Android and iOS. Explore the library catalog and implementation status."
sidebar: false
pageClass: music-catalog
---

<a id="the-rust-audio-building-blocks"></a>

<PlatformMap/>

## All components at a glance

These twelve [MIT-licensed components](/#true-open-source) are available independently. Open a component to check what works today, what is still in development and where to find the source, or see [what works today](/components/works-today/) for all of them, platform by platform.

<ComponentGrid/>

## How they stack

The platform map shows what each product uses. This view shows how the libraries depend on one another. Each layer can use the layers below it. Start with the part of your application you need to build.

<LayerStack/>

## Where to start

- **Writing a DAW?** Explore [Grimoire](/components/grimoire-daw-engine/) and the [session model](/components/tapestry-session-model/).
- **Building an interactive player?** Follow the [song example](/#interactive-music), then look at [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player) and [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music).
- **Building a plug-in host?** Start with [Summoner](/components/summoner-plugin-host/).
- **Trying your first Rust example?** Follow the [audio app development guide](/build-audio-apps/) or share the [component index](/llms.txt) with a coding agent.
