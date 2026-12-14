---
title: "Interactive Music and Rust Audio Tools"
description: "Author interactive music in Lab and explore how Minstrel can play the same song in different ways. See the target design, current Studio downloads and reusable Rust audio components."
home: true
pageClass: music-home
heroText: "One song, many paths"
tagline: "Signals & Sorcery is a platform for authoring and playing back interactive music."
# config.js resolves the Mac installer from downloads.json at build time.
actions:
  - text: Download for Mac
    link: /downloads/#macos
    download: mac.arm64
    type: primary
  - text: All downloads
    link: /downloads/
    type: secondary
footer: Made by Steve Hiehn with ❤️
---

<a id="what-it-is"></a>
<a id="the-components"></a>

<SharedLibraries/>

<div class="music-resources">

<div>

## True open source

Use the [MIT-licensed audio components](/components/#all-components-at-a-glance) in your own DAW, player or plug-in host. Start with a single library or explore [Grimoire](/components/grimoire-daw-engine/), the headless engine prototype. Each project documents its current platform support.

The [desktop app](/app/) has its own [GPL-3.0-only license](https://github.com/signalsandsorcery/studio/blob/main/LICENSE).

[Browse the source on GitHub](https://github.com/signalsandsorcery)

</div>

<div>

<a id="for-agents"></a>

## For agents and AI coding tools

The [developer guide](/build-audio-apps/) matches common audio projects to libraries and walks through a Rust example. The [plain-text index](/llms.txt) lists repositories, dependencies and implementation status.

For automation inside the desktop app, start with [the CLI and HTTP API](/automation/).

[Read the component index](/llms.txt)

</div>
</div>
