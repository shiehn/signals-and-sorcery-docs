---
sidebar: auto
description: Build Signals & Sorcery Studio from public source, run synthetic tests and choose between CLI automation, plug-in development and the Rust component libraries.
---

![Runecraft audio core illustration for the developer guide](/images/components/audio-core-md.webp)

# Studio developer guide

Start with the [public Studio repository](https://github.com/signalsandsorcery/studio) to change the desktop workstation. If you want to control an installed copy from a script, go straight to the [CLI reference](/automation/cli-reference.html).

## Architecture overview

Studio runs an Electron app and a separate native audio engine called `sas-core`. They communicate over JSON-RPC. The desktop UI and the `sas` command line share the same project and audio services. The [architecture guide](https://github.com/signalsandsorcery/studio/blob/main/ARCHITECTURE.md) maps the app, engine bridge, plug-ins and gateway.

[Grimoire](/components/grimoire-daw-engine/) is a separate headless Rust engine, a [developer preview](/components/#what-the-status-means). You can [build a custom audio app](/build-audio-apps/) with individual components without compiling Studio.

## Building from source

Use a fresh checkout, Git, Node 22.14 or newer in the 22.x series and npm 10 or newer. Native dependencies may require Python and a C++ toolchain. Review the [platform instructions](https://github.com/signalsandsorcery/studio#compile-from-source) first.

```sh
git clone https://github.com/signalsandsorcery/studio.git
cd studio
node scripts/build-workspace-deps.js --in-tree
cd sas-app
npm ci
node scripts/ensure-electron.js
npm run build
```

Look in `sas-app/dist` for the main process, preload script, renderer and CLI. Playback and recording need a matching native runtime and resources. For a working desktop installation, [download Studio](/downloads/).

## Testing

From the same `sas-app` directory, run the [synthetic source tests](https://github.com/signalsandsorcery/studio#run-synthetic-tests).

```sh
npm run test:source
```

These cover synth preset history across freeze and reopen, plus stem model setup. Use generated projects and an isolated profile for development.

## Choose an integration

- [Automate Studio](/automation/) from the command line or HTTP API.
- [Create a generator plug-in](/plugin-sdk/getting-started.html) for the workstation.
- [Read an arrangement export](/contract/arrangement-export/) to use a fixed performance and its stems.
- [Explore the draft interactive format](https://github.com/signalsandsorcery/runepact-contract) and its [JSON Schema](/contract/interactive/v1/schema.json) for future Minstrel playback.

Ask development questions in [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions).
