---
sidebar: auto
title: "Getting started with Studio"
description: "Download and install Signals & Sorcery Studio for Mac or Windows, sign in, and learn the core workflow: contract, generate, preview, arrange and export."
---

![Aethergate audio platform illustration for getting started with Studio](/images/components/audio-platform-md.webp)

# Getting started with Signals & Sorcery Studio

::: tip The name
Studio is the new name; the app's own windows still say Signals & Sorcery until the next release.
:::

## Quick Start Guide

**Free to try, no credit card required.** The Free plan includes a daily allowance of generations; no billing setup is needed to start composing.

### System Requirements

- **macOS 13** or newer on Apple silicon, **Windows 10/11** (64-bit, beta), or **Ubuntu 22.04** or newer on x86_64 (beta): see [System requirements](/system-requirements/)
- **Surge XT** synthesizer plugin (auto-installed by setup wizard)
- **Internet connection** for generation features
- **A free account** (email or Google sign-in)
- **Any stereo audio output**: built-in speakers, headphones or an audio interface
- **Optional [Ableton Live](/ableton/) integration:** Ableton Live 12 Suite (beta build 12.4.5+) to export scenes straight into Live's Session view

### Installation

#### 1. Download Signals & Sorcery Studio

Choose the version for your system:

<DownloadLinks />

#### 2. Install and Launch

**On macOS:**

1. Double-click the downloaded DMG file to open it
2. Drag Signals & Sorcery to your Applications folder
3. **First launch:** right-click the app in Applications → **Open** → **Open** again in the confirmation dialog.

::: tip Why does macOS ask me to confirm?
macOS shows a one-time confirmation prompt the first time you open the app. After you right-click → **Open** once, future launches work normally with a double-click. This is expected and safe.
:::

**On Windows:**

1. Run the downloaded installer (`signals-and-sorcery-…-win-x64.exe`) and follow the prompts
2. **If SmartScreen shows "Windows protected your PC":** click **More info** → **Run anyway**. The installer is new and not yet code-signed, so Windows shows this notice until the app builds reputation. This is expected.

**Then, on either platform:**

1. **The setup wizard will guide you through installing Surge XT and configuring everything automatically**
2. **Sign in or create your free account** when prompted; it takes about 30 seconds and no credit card is required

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

5. **Export** - Render a mix, a master or stems, or send the song to Ableton Live

### Audio Output

Everything plays on one stereo output. Set it up in **Settings → Audio In / Out**:

- **Output device**: Studio follows your system output by default (turn off **Follow system output device** to stay on one device)
- **Output Channels**: pick the channel pair if your interface has more than one
- **Buffer Size**: raise it if you hear dropouts

See [Audio Output](/api-server/audio-routing.html) for details, including a tip for streaming.

### Troubleshooting

#### Audio Not Playing
- **Check Audio Settings** - Ensure your audio output device is correctly configured
- **Verify Surge XT Installation** - The setup wizard should have installed Surge XT automatically
- **Restart Studio** - Close and reopen the app

#### Surge XT Not Loading
- **Re-run Setup Wizard** - Go to Settings and re-run the plugin installation
- **Check Platform** - Ensure you installed the version matching your computer (Apple Silicon Mac or Windows 64-bit)
- **Manual Installation** - See the manual installation section below

#### Clips Not Generating
- **Check Track Has Instrument** - Ensure the track has an instrument loaded (Surge XT or a custom VST3/AU plugin)
- **Verify Track Is Not Muted** - Unmute the track and check volume levels
- **Check Playback** - Press play to start playback
- **Rate Limits** - Daily token limits are set per user for the free tier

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
- [Bring your own sounds](/custom-sounds/): import your own sample libraries or load your own VST3/AU instruments
- [Export to Ableton Live](/ableton/): send any scene into Live's Session view as audio + MIDI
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
3. Run the installer - it will install the VST3 plugin to the correct location

![getting-started](/sas_patch_bay.png)
