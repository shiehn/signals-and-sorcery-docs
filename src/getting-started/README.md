---
sidebar: auto
title: "Getting started with Studio"
description: "Download and install Signals & Sorcery Studio for macOS, Windows or Linux, sign in, and learn the core workflow: contract, generate, preview, arrange and export."
---

![Aethergate audio platform illustration for getting started with Studio](/images/components/audio-platform-md.webp)

# Getting started with Signals & Sorcery Studio

## Quick Start Guide

**Free to try, no credit card required.** The Free plan includes a daily allowance of generations; no billing setup is needed to start composing.

### System Requirements

- **macOS 13** or newer on Apple silicon, **Windows 10/11** (64-bit, beta), or **Ubuntu 22.04** or newer on x86_64 (beta): see [System requirements](/system-requirements/)
- **Surge XT** synthesizer plugin (auto-installed by setup wizard)
- **Internet connection** for generation features
- **A free account** (email or Google sign-in)
- **Any stereo audio output**: built-in speakers, headphones or an audio interface
- **Optional [Ableton Live](/ableton/) integration** (not available in the current version). Ableton Live 12 Suite (beta build 12.4.5+) is required in supported builds

### Installation

#### 1. Download Signals & Sorcery Studio

Use the [downloads page](/downloads/) for all supported platforms, including the Linux beta .deb and AppImage.

Before starting a project, check what your version does not do yet: [macOS 6.0.1](/release-notes/6.0.1.html#not-in-this-preview-yet), [Linux 6.0.4](/release-notes/6.0.4.html#not-in-this-beta-yet) or [Windows 6.0.5](/release-notes/6.0.5.html#not-in-this-beta-yet).

#### 2. Install and Launch

**On macOS:**

1. Double-click the downloaded DMG file to open it
2. Drag Signals & Sorcery to your Applications folder
3. Open Studio from the Applications folder.

**On Windows:**

1. Run the downloaded installer (`signals-and-sorcery-…-win-x64.exe`) and follow the prompts.
2. Open Studio from the Start menu.

**On Linux (beta):**

1. On Debian or Ubuntu, use the `.deb` and open it with your package installer. The `.deb` is the recommended option where available.
2. For the AppImage, make the downloaded file executable and open it. Check the [Linux requirements](/system-requirements/#linux) if your system restricts unprivileged user namespaces.

**After installing:**

1. **The setup wizard will guide you through installing Surge XT and configuring everything automatically**
2. **Sign in or create your free account** when prompted. No credit card is required

### The Workflow

Studio is a **Generative Audio Workstation (GAW)** built around contract-based composing. Define a musical contract, generate layers, preview them, and arrange your scenes into a song.

#### Core Concepts

- **Musical Contract** - Key, chords, BPM, and bars that define the compositional framework
- **Composer (top row)** - Build scenes: generate, preview and refine their layers
- **Arranger (bottom row)** - Lay your scenes out as a song in [Arrange mode](/arrange/), then export it

#### Basic Workflow

1. **Define a Contract** - Set key, chords, tempo, and structure for your scene

2. **Generate** - The generators create clips that fit your contract:
   - **Gemini** generates MIDI for synth tracks
   - **Lyria** generates audio for texture tracks

3. **Preview** - Press Play to hear the scene

4. **Arrange** - Drop your scenes onto the timeline at the bottom and shape them into a song (see [Arrange mode](/arrange/))

5. **Export** - Render a mix, a master or stems

### Audio Output

Everything plays on one stereo output: outputs 1 and 2 of one device. In the current version you cannot choose another pair or change the buffer size, and Studio does not follow when your computer changes to another output device.

See [Audio Output](/api-server/audio-routing.html) for details, including a tip for streaming.

### Troubleshooting

#### Audio Not Playing
- **Check Audio Settings** - Ensure your audio output device is correctly configured
- **Verify Surge XT Installation** - The setup wizard should have installed Surge XT automatically
- **Restart Studio** - Close and reopen the app

#### Surge XT Not Loading
- **Re-run Setup Wizard** - Go to Settings and re-run the plugin installation
- **Check Platform** - Ensure you installed the version matching your computer (Apple silicon Mac, Windows x64 or Linux x86_64)
- **Manual Installation** - See the manual installation section below

#### Clips Not Generating
- **Check Track Has Instrument** - Ensure the track has an instrument loaded (Surge XT or a custom VST3/AU plugin)
- **Verify Track Is Not Muted** - Unmute the track and check volume levels
- **Check Playback** - Press play to start playback
- **Rate Limits** - Daily token limits are set per user for the free tier

### Where Your Songs Are, and Uninstalling

New projects go to `Signals and Sorcery` in your Music folder, or wherever you save them.

::: warning Windows: keep projects out of the folder Studio is installed in
An update replaces that folder and deletes everything in it, your own files too. If you ever saved a project there, open it and
use **Save As** to put it into your Music folder before you update.
:::

Uninstalling removes the program. Your songs, recorded takes, samples and settings stay. To free the rest, delete Studio's own
folders afterwards. The first one also holds takes that you have not put into a project.

| System | Folders |
|---|---|
| Windows | `%APPDATA%\signals-and-sorcery`, then `%LOCALAPPDATA%\signals-and-sorcery` |
| macOS | `~/Library/Application Support/signals-and-sorcery` |

### Tips for Best Results

- **Be Specific** - Describe sounds in detail: "punchy techno kick with long decay" works better than just "kick"
- **Use Contracts** - Set key, chords, and tempo before generating for coherent results
- **One Task at a Time** - Break complex requests into steps
- **Iterate** - Generate, listen, then ask for adjustments
- **Use Musical Terms** - The system understands keys, scales, chord progressions, rhythmic patterns, etc.

### Next Steps

- Watch the [Video Tutorials](/tutorials/) to see each feature in action
- Experiment with different sound descriptions and musical contracts
- [Arrange your scenes into a song](/arrange/) at the bottom of the workstation, then export it
- [Bring your own sounds](/custom-sounds/): add your own sample files to a track or load your own VST3/AU instruments (importing a whole sample library is not available in Studio 6.x yet)
- [Export to Ableton Live](/ableton/): not available in the current version. Export audio and import it into Live
- Set up your [audio output](/api-server/audio-routing.html)
- Check the [Features](/api-server/) section for advanced capabilities
- Read the [Plugin SDK](/plugin-sdk/) documentation to build custom generators

---

### Manual Dependency Installation (Optional)

**Note:** The setup wizard handles dependency installation automatically. The steps below are only needed if you prefer to install dependencies manually.

#### Install Surge XT

1. Download Surge XT from [https://surge-synthesizer.github.io/](https://surge-synthesizer.github.io/)
2. Download the version matching your system:
   - **macOS (Apple Silicon)** for M-Series Macs
   - **Windows (64-bit)** for Windows PCs
   - **Linux (x86_64)** for the Linux beta. Choose a compatible Linux package with the VST3 plug-in.
3. Run the installer - it will install the VST3 plugin to the correct location

![getting-started](/sas_patch_bay.png)
