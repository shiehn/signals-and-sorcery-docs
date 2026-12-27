---
sidebar: auto
title: Open-Source Notices
description: Open-source software attributions, licenses, Corresponding Source repositories, warranty disclaimers, and non-affiliation notices for Signals & Sorcery Lab and Web Lab.
head:
  - - meta
    - name: robots
      content: index, follow
---

# Open-Source Notices

**Last updated:** December 26, 2026

Signals & Sorcery builds upon open-source audio engineering and publishes its own core Rust and Web Audio libraries under permissive open-source licenses. This page lists the open-source WebAssembly instruments, audio DSP modules, and host libraries delivered with **Signals & Sorcery Lab** (Desktop and [Web Lab](https://signalsandsorceryapi.com/lab/)), together with their copyright notices, SPDX license identifiers, Corresponding Source repositories, warranty disclaimers, and trademark non-affiliation statements.

Nothing in our [Terms of Service](/terms-of-service/) restricts any rights granted to you under the open-source licenses below—including your rights to inspect, copy, modify, reverse engineer, rebuild, and redistribute these open-source components. To the extent of any conflict between our Terms of Service and an applicable open-source license, the open-source license governs that component.

## Runtime Architecture & Corresponding Source

In Web Lab and the Grimoire Web engine, headless WebAssembly synthesizers and DSP modules are loaded dynamically at runtime as separate `.wasm` binaries running inside isolated `WebAssembly.Memory` instances behind the MIT-licensed `WEB_INSTRUMENT_ABI_V1` C ABI (`wasm_synth_*` exports). They are never statically linked into proprietary cloud services, and preset banks are fetched separately as runtime data verified by SHA-256 manifests.

Each runtime instrument module exports `wasm_synth_source_info()`, returning the module's SPDX license identifier, Corresponding Source repository URL, and exact Git commit SHA directly to the browser UI so you can inspect or rebuild the exact binary running in your session.

---

## Summary of Open-Source Audio & WebAssembly Components

| Component | License | Corresponding Source | Upstream Project |
|-----------|---------|----------------------|------------------|
| [Headless Surge XT WebAssembly Module](#headless-surge-xt-webassembly-module) | `GPL-3.0-or-later` | [`signalsandsorcery/surge-wasm-headless`](https://github.com/signalsandsorcery/surge-wasm-headless) | [`surge-synthesizer/surge`](https://github.com/surge-synthesizer/surge) |
| [Headless OB-Xf WebAssembly Module](#headless-ob-xf-webassembly-module) | `GPL-3.0-or-later` | [`signalsandsorcery/obxf-wasm-headless`](https://github.com/signalsandsorcery/obxf-wasm-headless) | [`surge-synthesizer/OB-Xf`](https://github.com/surge-synthesizer/OB-Xf) |
| [Mutable Instruments Eurorack DSP (`Plaits`, `Rings`, `Elements`, `Clouds`)](#mutable-instruments-eurorack-dsp-plaits-rings-elements-clouds) | `MIT` | [`signalsandsorcery/eurorack-wasm-headless`](https://github.com/signalsandsorcery/eurorack-wasm-headless) | [`pichenettes/eurorack`](https://github.com/pichenettes/eurorack) |
| [MSFA 6-Operator FM Synthesizer](#msfa-6-operator-fm-synthesizer) | `Apache-2.0` | [`signalsandsorcery/msfa-wasm-headless`](https://github.com/signalsandsorcery/msfa-wasm-headless) | [`google/music-synthesizer-for-android`](https://github.com/google/music-synthesizer-for-android) |
| [Open303 Bassline Synthesizer](#open303-bassline-synthesizer) | `MIT` | [`signalsandsorcery/open303-wasm-headless`](https://github.com/signalsandsorcery/open303-wasm-headless) | [`maddanio/open303`](https://github.com/maddanio/open303) |
| [sfizz Headless SFZ Engine (`libsfizz`)](#sfizz-headless-sfz-engine-libsfizz) | `BSD-2-Clause` | [`signalsandsorcery/sfizz-wasm-headless`](https://github.com/signalsandsorcery/sfizz-wasm-headless) | [`sfztools/sfizz`](https://github.com/sfztools/sfizz) |
| [Airwindows Studio FX Registry](#airwindows-studio-fx-registry) | `MIT` | [`signalsandsorcery/airwindows-wasm-headless`](https://github.com/signalsandsorcery/airwindows-wasm-headless) | [`baconpaul/airwin2rack`](https://github.com/baconpaul/airwin2rack) · [`airwindows/airwindows`](https://github.com/airwindows/airwindows) |
| [CloudSeed Algorithmic Reverb](#cloudseed-algorithmic-reverb) | `MIT` | [`signalsandsorcery/cloudseed-wasm-headless`](https://github.com/signalsandsorcery/cloudseed-wasm-headless) | [`ValdemarOrn/CloudSeed`](https://github.com/ValdemarOrn/CloudSeed) |
| [Signalsmith Stretch](#signalsmith-stretch) | `MIT` | [`signalsandsorcery/signalsmith-stretch-wasm`](https://github.com/signalsandsorcery/signalsmith-stretch-wasm) | [`Signalsmith-Audio/signalsmith-stretch`](https://github.com/Signalsmith-Audio/signalsmith-stretch) |
| [Signals & Sorcery Open-Source Rust & Web Audio Toolkit](#signals-sorcery-open-source-rust-web-audio-toolkit) | `MIT` | [Component Catalog (`/components/`)](/components/) | [`github.com/signalsandsorcery`](https://github.com/signalsandsorcery) |

---

## Component Attributions & Disclosures

### Headless Surge XT WebAssembly Module

- **License:** GNU General Public License v3.0 or later (`GPL-3.0-or-later`) — [Full GPL-3.0 Text](https://www.gnu.org/licenses/gpl-3.0.html)
- **Corresponding Source:** [https://github.com/signalsandsorcery/surge-wasm-headless](https://github.com/signalsandsorcery/surge-wasm-headless) (including build scripts, Emscripten CMake configuration, and modified files marked with modification notices)
- **Upstream Project:** [https://github.com/surge-synthesizer/surge](https://github.com/surge-synthesizer/surge)
- **Copyright:** Copyright (c) Claes Johanson and the Surge Synth Team contributors; headless WebAssembly port modifications Copyright (c) Steve Hiehn / Signals & Sorcery.
- **Bundled Presets & Wavetables:** Web Lab distributes **factory presets and factory wavetables only** (`patches_factory` and factory wavetables under the Surge XT repository's GPL-3.0-or-later terms). Third-party community patch banks that carry separate licenses are excluded from the web preset manifest.
- **No Warranty:** Distributed in the hope that it will be useful, **WITHOUT ANY WARRANTY**; without even the implied warranty of **MERCHANTABILITY** or **FITNESS FOR A PARTICULAR PURPOSE**, pursuant to Sections 15 and 16 of the GNU General Public License v3.0.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port not affiliated with or endorsed by the Surge Synth Team.*

### Headless OB-Xf WebAssembly Module

- **License:** GNU General Public License v3.0 or later (`GPL-3.0-or-later`) — [Full GPL-3.0 Text](https://www.gnu.org/licenses/gpl-3.0.html)
- **Corresponding Source:** [https://github.com/signalsandsorcery/obxf-wasm-headless](https://github.com/signalsandsorcery/obxf-wasm-headless) (including all headless WebAssembly build scripts and modification notices)
- **Upstream Project:** [https://github.com/surge-synthesizer/OB-Xf](https://github.com/surge-synthesizer/OB-Xf) (continuing open-source OB-Xd by Vadim Filatov / 2DaT and Reales / discoDSP)
- **Copyright:** Copyright (c) Vadim Filatov, Reales / discoDSP, and Surge Synth Team / OB-Xf contributors; headless WebAssembly port modifications Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** Distributed **WITHOUT ANY WARRANTY**; without even the implied warranty of **MERCHANTABILITY** or **FITNESS FOR A PARTICULAR PURPOSE**, pursuant to Sections 15 and 16 of the GNU General Public License v3.0.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port not affiliated with or endorsed by the Surge Synth Team, discoDSP, or Oberheim / Focusrite.*

### Mutable Instruments Eurorack DSP (`Plaits`, `Rings`, `Elements`, `Clouds`)

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Corresponding Source:** [https://github.com/signalsandsorcery/eurorack-wasm-headless](https://github.com/signalsandsorcery/eurorack-wasm-headless)
- **Upstream Project:** [https://github.com/pichenettes/eurorack](https://github.com/pichenettes/eurorack) (STM32F C++ DSP sources for `Plaits`, `Rings`, `Elements`, `Clouds`, and `stmlib`)
- **Copyright:** Copyright (c) Émilie Gillet (`emilie.o.gillet@gmail.com`); headless WebAssembly C ABI wrapper Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with, manufactured by, or endorsed by Émilie Gillet or Mutable Instruments.*

### MSFA 6-Operator FM Synthesizer

- **License:** Apache License, Version 2.0 (`Apache-2.0`) — [Full Apache-2.0 License Text](https://www.apache.org/licenses/LICENSE-2.0)
- **Corresponding Source:** [https://github.com/signalsandsorcery/msfa-wasm-headless](https://github.com/signalsandsorcery/msfa-wasm-headless)
- **Upstream Project:** [https://github.com/google/music-synthesizer-for-android](https://github.com/google/music-synthesizer-for-android)
- **Copyright:** Copyright (c) Google Inc. / Raph Levien and contributors; headless WebAssembly adaptation Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** Distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including without limitation any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE (Apache License 2.0, Section 7).
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Google LLC or Yamaha Corporation (DX7 is a trademark of Yamaha Corporation, referenced solely to describe SysEx patch compatibility).*

### Open303 Bassline Synthesizer

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Corresponding Source:** [https://github.com/signalsandsorcery/open303-wasm-headless](https://github.com/signalsandsorcery/open303-wasm-headless)
- **Upstream Project:** [https://github.com/maddanio/open303](https://github.com/maddanio/open303) (based on the `open303` acid bassline engine by Robin Schmidt)
- **Copyright:** Copyright (c) Robin Schmidt and Open303 contributors; headless WebAssembly wrapper Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Robin Schmidt or Roland Corporation (TB-303 is a trademark of Roland Corporation).*

### sfizz Headless SFZ Engine (`libsfizz`)

- **License:** BSD 2-Clause "Simplified" License (`BSD-2-Clause`) — [Full BSD-2-Clause License Text](https://opensource.org/licenses/BSD-2-Clause)
- **Corresponding Source:** [https://github.com/signalsandsorcery/sfizz-wasm-headless](https://github.com/signalsandsorcery/sfizz-wasm-headless)
- **Upstream Project:** [https://github.com/sfztools/sfizz](https://github.com/sfztools/sfizz)
- **Copyright:** Copyright (c) SFZTools / Paul Ferrand and `sfizz` contributors; headless WebAssembly build integration Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly build of `libsfizz`; not affiliated with or endorsed by SFZTools.*

### Airwindows Studio FX Registry

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Corresponding Source:** [https://github.com/signalsandsorcery/airwindows-wasm-headless](https://github.com/signalsandsorcery/airwindows-wasm-headless)
- **Upstream Projects:** [https://github.com/baconpaul/airwin2rack](https://github.com/baconpaul/airwin2rack) (`airwin-registry`) and [https://github.com/airwindows/airwindows](https://github.com/airwindows/airwindows)
- **Copyright:** Copyright (c) Chris Johnson (Airwindows DSP algorithms) and Copyright (c) 2019–2026 Paul Walker & `airwin-registry` contributors; headless WebAssembly wrapper Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Chris Johnson (Airwindows) or the `airwin2rack` maintainers.*

### CloudSeed Algorithmic Reverb

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Corresponding Source:** [https://github.com/signalsandsorcery/cloudseed-wasm-headless](https://github.com/signalsandsorcery/cloudseed-wasm-headless)
- **Upstream Project:** [https://github.com/ValdemarOrn/CloudSeed](https://github.com/ValdemarOrn/CloudSeed)
- **Copyright:** Copyright (c) Valdemar Erlingsson; C++/WebAssembly headless port Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Valdemar Erlingsson.*

### Signalsmith Stretch

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Corresponding Source:** [https://github.com/signalsandsorcery/signalsmith-stretch-wasm](https://github.com/signalsandsorcery/signalsmith-stretch-wasm)
- **Upstream Project:** [https://github.com/Signalsmith-Audio/signalsmith-stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch)
- **Copyright:** Copyright (c) 2022 Geraint Luff / Signalsmith Audio Ltd.; WebAssembly bindings Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent WebAssembly wrapper; not affiliated with or endorsed by Signalsmith Audio Ltd.*

### Signals & Sorcery Open-Source Rust & Web Audio Toolkit

- **License:** MIT License (`MIT`) — [Component Catalog (`/components/`)](/components/) · [GitHub Organization](https://github.com/signalsandsorcery)
- **Repositories:** Includes [`runecraft-audio-core`](/components/runecraft-audio-core/), [`orrery-musical-time`](/components/orrery-musical-time/), [`summoner-plugin-host`](/components/summoner-plugin-host/), [`aethergate-audio-platform`](/components/aethergate-audio-platform/), [`leyline-audio-graph`](/components/leyline-audio-graph/), [`cantrips-audio-dsp`](/components/cantrips-audio-dsp/), [`scriptorium-audio-media`](/components/scriptorium-audio-media/), [`tapestry-session-model`](/components/tapestry-session-model/), [`procession-timeline-engine`](/components/procession-timeline-engine/), [`grimoire-daw-engine`](/components/grimoire-daw-engine/), [`familiar-plugin-sdk`](/components/familiar-plugin-sdk/), and [`glyphwork-audio-ui`](/components/glyphwork-audio-ui/), as well as [`wayfinder-interactive-music`](https://github.com/signalsandsorcery/wayfinder-interactive-music), [`runepact-contract`](https://github.com/signalsandsorcery/runepact-contract), and [`minstrel-audio-player`](https://github.com/signalsandsorcery/minstrel-audio-player). (The Desktop Lab application repository [`signalsandsorcery/studio`](https://github.com/signalsandsorcery/studio) is available separately under [`GPL-3.0-only`](https://github.com/signalsandsorcery/studio/blob/main/LICENSE).)
- **Copyright:** Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

---

## Obtaining Corresponding Source & Contact

Complete Corresponding Source code—including CMakeLists, Emscripten build scripts, ABI wrappers, and exact Git commit histories—for every open-source WebAssembly module above is publicly hosted free of charge on GitHub under [`https://github.com/signalsandsorcery`](https://github.com/signalsandsorcery). Inside Web Lab and the Grimoire Web UI, open the **Open-Source Notices / Source** disclosure on any active WebAssembly instrument to view the live `wasm_synth_source_info()` output identifying the exact license, repository URL, and commit SHA of the loaded `.wasm` binary.

If you have any questions regarding open-source licensing, attribution, or Corresponding Source archives, please contact:

**Steve Hiehn**  
Email: **stevehiehn@gmail.com**  
Website: [https://signalsandsorcery.com](https://signalsandsorcery.com)
