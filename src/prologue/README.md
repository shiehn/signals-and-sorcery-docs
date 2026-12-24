---
sidebar: auto
title: "Signals & Sorcery Studio overview"
description: "What Signals & Sorcery Studio, the desktop DAW, is, who it is for and how it works: define a musical contract, generate layers, then compose, arrange and export."
---

![Glyphwork audio UI illustration for Signals & Sorcery Studio](/images/components/audio-ui-md.webp)

# Signals & Sorcery Studio overview

## What is Signals & Sorcery Studio?

This page is part of the [Signals & Sorcery Studio](/app/) section. Studio is a desktop music workstation, separate from the open-source [Rust audio building blocks](/components/) the rest of this site describes.

Studio is a **Generative Audio Workstation (GAW)**, a new kind of music tool built around contract-based composing. Define a musical contract (key, chords, tempo, bars), then generate MIDI via **Gemini** and audio via **Stable Audio** and **Lyria** within those constraints. Preview and refine your layers, arrange your scenes into a full song, then export a mix, a master or stems.

Most generative music tools are one-shot: type a prompt, get a finished song, and you're done. That works for background music, but it skips the creative process. Studio takes the opposite approach. You generate infinite MIDI and audio layers within a contract you define, then compose, preview, and arrange them yourself. You get the speed of generation without giving up creative control.

## Who is this for?

- **Producers & Electronic Musicians** who want generated layers without giving up creative control
- **Songwriters & Composers** who sketch sections quickly and arrange them into full songs
- **Live Coders & Experimental Artists** who want intuitive, prompt-driven music generation
- **Streamers & Content Creators** who want to make music while broadcasting
- **Ableton Live users** who want to generate parts, export them as audio and finish them in Live

## How does it work?

### Core Technology

- **Native Audio Engine**: since 6.0.0, Studio runs on its own audio engine, written in Rust and driven over JSON-RPC. The [component source repositories](/components/) describe the related building blocks (see the [6.0.0 release notes](/release-notes/6.0.0.html))
- **Generative Models**: Uses **Gemini** for MIDI generation, and **Stable Audio** and **Lyria** for audio generation
- **Contract-Based Composing**: Define key, chords, BPM, and bars, and the generators compose within those constraints
- **Composer + Arranger**: compose scenes on top, arrange them into a song at the bottom ([Arrange mode](/arrange/))
- **Plugin SDK**: All generators (synths, samples, audio textures) are built on the extensible Plugin SDK
- **Custom Instrument Support**: Load any VST3/AU instrument plugin on synth tracks

### The Workflow

1. **Define** - Set up a musical contract (key, chords, tempo, structure)
2. **Generate** - The generators compose MIDI and audio that fit your contract
3. **Preview** - Press Play to hear the scene in the composer
4. **Refine** - Iterate on the generation until you're satisfied
5. **Arrange** - Lay your scenes out as a song in [Arrange mode](/arrange/)
6. **Export** - Render a mix, a master or stems

### Key Features

- **Contract-Based Generation**: Musical contracts ensure coherent compositions across tracks
- **Gemini MIDI + Stable Audio & Lyria**: Purpose-built models for music generation
- **Arrange Mode**: Build a full song from your scenes with copies, linked copies, bar-by-bar layers, fades and effects
- **Export**: A reference mix, a loudness-targeted master, and stems that sum to the mix
- **Plugin SDK**: Built-in synth, drum, instrument, sample, and audio generators plus a chat assistant, with upcoming integrations for Splice, ElevenLabs, live coding, and agentic prompting
- **Custom Instruments**: Load any VST3/AU synth plugin alongside or instead of the default Surge XT

## Video Tutorials

See Studio in action. Check out the [Video Tutorials](/tutorials/) for demos of MIDI generation, samples, plugins, and audio generation.

## Current Limitations

- **Recording.** The current version cannot record audio or use a microphone. The notes for [macOS 6.0.1](/release-notes/6.0.1.html#not-in-this-preview-yet), [Windows 6.0.5](/release-notes/6.0.5.html#not-in-this-beta-yet) and [Linux 6.0.4](/release-notes/6.0.4.html#not-in-this-beta-yet) list everything that is not there yet.
- **Platform support.** Studio runs on Apple silicon Macs, Windows x64 (beta) and Linux x86_64 (beta). See [system requirements](/system-requirements/) for the supported OS versions.
- **Instruments.** Surge XT is the default synth. VST3 plug-ins need a version for your operating system. Audio Units are available on macOS.


