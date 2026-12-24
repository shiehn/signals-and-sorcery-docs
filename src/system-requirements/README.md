---
title: System requirements
description: What Signals & Sorcery Studio needs on macOS, Windows and Linux, including stem splitting, memory and disk space.
---

# System requirements

Signals & Sorcery Studio runs on macOS (Apple silicon), Windows (beta) and Linux (beta). This page lists what each needs. When your computer doesn't meet a requirement, Studio tells you which one and what to do wherever it can check.

## At a glance

| | macOS | Windows (beta) | Linux (beta) |
|---|---|---|---|
| System | macOS 13 Ventura or newer | Windows 10 or 11, 64-bit | Ubuntu 22.04 or newer, x86_64 |
| Processor | Apple silicon (M-series) | 64-bit x86 | 64-bit x86 |
| Memory | 8 GB recommended | 8 GB recommended | 8 GB recommended |
| Disk | About 1.5 GB, plus your projects | About 1.5 GB, plus your projects | About 1.5 GB, plus your projects |
| Stem splitting | Any Apple silicon Mac | A processor with AVX2 and FMA | See [Stem splitting](#stem-splitting) |

You also need a stereo audio output (built-in speakers, headphones or an audio interface), an internet connection for the generation features, and a free account.

## macOS

- macOS 13 Ventura or newer.
- A Mac with Apple silicon (M1 or later). Intel Macs aren't supported, and Rosetta can't run the app.

On an older macOS or an Intel Mac, macOS itself refuses to open the app.

## Windows

The Windows build is a beta.

- Windows 10 or Windows 11, 64-bit.

On an older Windows, the installer stops and says so before installing anything.

## Linux

The Linux build is a beta for 64-bit x86 (x86_64) systems.

- **Ubuntu 22.04 or newer**, or a distribution with the GNU C library (glibc) 2.34 or newer.
- **Use the .deb package where you can.** It installs everything Studio needs and sets up your audio permissions. On an older system, the package manager won't install it.
- **The AppImage needs unprivileged user namespaces.** Some systems restrict them; Ubuntu 24.04 does by default. There the AppImage stops, says why, and points you to the .deb.
- **A working sound output**, through PipeWire, PulseAudio or ALSA.
- **Plugins:** VST3 plugins built for Linux. Linux has no Audio Units, and Windows or macOS plugin builds don't load on Linux.

### Audio memory and priority

Studio keeps the samples you play in memory and runs its audio thread at high priority, so playback doesn't stutter. The .deb lets members of the `audio` group do both. If Studio tells you its memory limit is too low:

1. Add yourself to the audio group: `sudo usermod -aG audio $USER`
2. Log out and back in once.

## Stem splitting

Stem splitting separates a song into vocals, drums, bass and other, using the htdemucs_ft model (four fine-tuned models, the best separation). It is the most demanding feature.

| | macOS | Windows (beta) | Linux (beta) |
|---|---|---|---|
| Processor | Any Apple silicon Mac | AVX2 and FMA: Intel Haswell or AMD Excavator or newer, from about 2013 | Any 64-bit x86 |
| Free memory while splitting | About 3 GB | About 3 GB | About 3 GB |
| Typical time, 3-minute song | 30 seconds to 5 minutes | About an hour on a 4-core desktop processor | Too slow to finish: see below |

- **Windows:** Studio checks the processor first. Without AVX2 and FMA, it says the processor can't split stems; the rest of Studio works normally. A split keeps going as long as it is making progress, and Studio tells you how long it expects to take once it knows.
- **Linux:** in the current Linux beta, stem splitting is much slower than on the other platforms, and a split stops after 15 minutes. In practice it completes only on very short clips. A faster splitter is ready for the next Linux build.

The four stems take about 85 MB of disk space per minute of audio.

## Memory

8 GB of RAM is recommended. Stem splitting needs about 3 GB of free memory while it runs; close other apps if a split fails for lack of memory.

## Disk space

- **The app:** about 1.5 GB installed. The installers download about 0.7 to 1.1 GB, depending on your system.
- **Your work:** projects, renders, frozen tracks and stems need more. Stems take about 85 MB per minute of audio.

[Download Studio](/downloads/) · [Getting Started](/getting-started/)
