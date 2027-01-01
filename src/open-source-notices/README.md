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

**Last updated:** December 31, 2026

Signals & Sorcery builds upon open-source audio engineering and publishes its own core Rust and Web Audio libraries under permissive open-source licenses. This page lists the open-source WebAssembly instruments, audio DSP modules, and host libraries delivered with **Signals & Sorcery Lab** (Desktop and [Web Lab](https://signalsandsorceryapi.com/lab/)), together with their copyright notices, SPDX license identifiers, Corresponding Source repositories, warranty disclaimers, and trademark non-affiliation statements.

Nothing in our [Terms of Service](/terms-of-service/) restricts any rights granted to you under the open-source licenses below—including your rights to inspect, copy, modify, reverse engineer, rebuild, and redistribute these open-source components. To the extent of any conflict between our Terms of Service and an applicable open-source license, the open-source license governs that component.

## Runtime Architecture & Corresponding Source

In Web Lab and the Grimoire Web engine, headless WebAssembly synthesizers and DSP modules are loaded dynamically at runtime as separate `.wasm` binaries running inside isolated `WebAssembly.Memory` instances behind the MIT-licensed `WEB_INSTRUMENT_ABI_V1` C ABI (`wasm_synth_*` exports). They are never statically linked into proprietary cloud services, and preset banks are fetched separately as runtime data verified by SHA-256 manifests.

Each runtime instrument module exports `wasm_synth_source_info()`, returning the module's SPDX license identifier, Corresponding Source repository URL, and exact Git commit SHA directly to the browser UI so you can inspect or rebuild the exact binary running in your session.

---

## Summary of Open-Source Audio & WebAssembly Components

| Component | License | Pinned Release & Corresponding Source | Upstream Project |
|-----------|---------|---------------------------------------|------------------|
| [Simulacrum Built-In Synthesizer & Preset Library](#simulacrum-built-in-synthesizer-preset-library) | `MIT` | [`signalsandsorcery/simulacrum-synth @ 8b76de22`](https://github.com/signalsandsorcery/simulacrum-synth/tree/8b76de22bf78dfe6dfd7d9f104ef3550c1b3bf27) | [`signalsandsorcery/simulacrum-synth`](https://github.com/signalsandsorcery/simulacrum-synth) |
| [Headless Surge XT WebAssembly Module](#headless-surge-xt-webassembly-module) | `GPL-3.0-or-later` | [`signalsandsorcery/surge-wasm-headless` `wasm-v0.1.0` (`d850f5b7`)](https://github.com/signalsandsorcery/surge-wasm-headless/tree/d850f5b7c139c3e1bee56f9a9cf96096472caae3) | [`surge-synthesizer/surge`](https://github.com/surge-synthesizer/surge) |
| [Headless OB-Xf WebAssembly Module](#headless-ob-xf-webassembly-module) | `GPL-3.0-or-later` | [`signalsandsorcery/obxf-wasm-headless` `wasm-v0.1.0` (`f4b61e14`)](https://github.com/signalsandsorcery/obxf-wasm-headless/tree/f4b61e143e28ae5f5ec2957670e3f337d9724863) | [`surge-synthesizer/OB-Xf`](https://github.com/surge-synthesizer/OB-Xf) |
| [Mutable Instruments Eurorack DSP (`Plaits`, `Rings`, `Elements`, `Clouds`)](#mutable-instruments-eurorack-dsp-plaits-rings-elements-clouds) | `MIT` | [`signalsandsorcery/eurorack-wasm-headless` `wasm-v0.1.0` (`48e49716`)](https://github.com/signalsandsorcery/eurorack-wasm-headless/tree/48e497164c2a81cdce3589c53781e3d77e3c5b58) | [`pichenettes/eurorack`](https://github.com/pichenettes/eurorack) |
| [MSFA 6-Operator FM Synthesizer](#msfa-6-operator-fm-synthesizer) | `Apache-2.0` | [`signalsandsorcery/msfa-wasm-headless` `wasm-v0.1.0` (`988c65af`)](https://github.com/signalsandsorcery/msfa-wasm-headless/tree/988c65aff4c74cf5221d80ac606f2fbee6c24cd5) | [`google/music-synthesizer-for-android`](https://github.com/google/music-synthesizer-for-android) |
| [Open303 Bassline Synthesizer](#open303-bassline-synthesizer) | `MIT` | [`signalsandsorcery/open303-wasm-headless` `wasm-v0.1.0` (`925220f1`)](https://github.com/signalsandsorcery/open303-wasm-headless/tree/925220f1e30988e9403fff49bf3a9cade3efdd99) | [`maddanio/open303`](https://github.com/maddanio/open303) |
| [sfizz Headless SFZ Engine (`libsfizz`)](#sfizz-headless-sfz-engine-libsfizz) | `BSD-2-Clause` | [`signalsandsorcery/sfizz-wasm-headless` `wasm-v0.1.0` (`3cf38ada`)](https://github.com/signalsandsorcery/sfizz-wasm-headless/tree/3cf38ada38da98d66fe3125efe5b36d110d952b2) | [`sfztools/sfizz`](https://github.com/sfztools/sfizz) |
| [Airwindows Studio FX Registry](#airwindows-studio-fx-registry) | `MIT` | [`signalsandsorcery/airwindows-wasm-headless` `wasm-v0.1.0` (`fac6a155`)](https://github.com/signalsandsorcery/airwindows-wasm-headless/tree/fac6a155b9ee653e91aed2ffd5d1e3b1fd012c61) | [`baconpaul/airwin2rack`](https://github.com/baconpaul/airwin2rack) · [`airwindows/airwindows`](https://github.com/airwindows/airwindows) |
| [CloudSeed Algorithmic Reverb](#cloudseed-algorithmic-reverb) | `MIT` | [`signalsandsorcery/cloudseed-wasm-headless` `wasm-v0.1.0` (`ffb134ae`)](https://github.com/signalsandsorcery/cloudseed-wasm-headless/tree/ffb134aedf01a96838ad7a25d125a84733bc49bc) | [`ValdemarOrn/CloudSeed`](https://github.com/ValdemarOrn/CloudSeed) |
| [Signalsmith Stretch](#signalsmith-stretch) | `MIT` | [`signalsandsorcery/signalsmith-stretch-wasm` `wasm-v0.1.0` (`914f301f`)](https://github.com/signalsandsorcery/signalsmith-stretch-wasm/tree/914f301f85e9a0681e2494d7ffd21e094580c55b) | [`Signalsmith-Audio/signalsmith-stretch`](https://github.com/Signalsmith-Audio/signalsmith-stretch) |
| [Signals & Sorcery Grimoire Open-Source Rust & Web Audio Toolkit](#signals-sorcery-grimoire-open-source-rust-web-audio-toolkit) | `MIT` | [`signalsandsorcery/grimoire-daw-engine`](https://github.com/signalsandsorcery/grimoire-daw-engine) · [Component Catalog (`/components/`)](/components/) | [`github.com/signalsandsorcery`](https://github.com/signalsandsorcery) |

---

## Component Attributions & Disclosures

### Simulacrum Built-In Synthesizer & Preset Library

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Pinned Source Commit:** [https://github.com/signalsandsorcery/simulacrum-synth/tree/8b76de22bf78dfe6dfd7d9f104ef3550c1b3bf27](https://github.com/signalsandsorcery/simulacrum-synth/tree/8b76de22bf78dfe6dfd7d9f104ef3550c1b3bf27) (`8b76de22`)
- **Copyright:** Copyright (c) 2026 Signals & Sorcery contributors.
- **Notes:** First-party pure-Rust `no_std`/`alloc` synthesizer core (`simulacrum-core` / `simulacrum-abi`) and 3,369 mathematical `PatchSpec` definitions serving as the built-in default synthesizer across Desktop Lab and Web Lab.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

### Headless Surge XT WebAssembly Module

- **License:** GNU General Public License v3.0 or later (`GPL-3.0-or-later`) — [Full GPL-3.0 Text](https://www.gnu.org/licenses/gpl-3.0.html)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`d850f5b7`) — [https://github.com/signalsandsorcery/surge-wasm-headless/tree/d850f5b7c139c3e1bee56f9a9cf96096472caae3](https://github.com/signalsandsorcery/surge-wasm-headless/tree/d850f5b7c139c3e1bee56f9a9cf96096472caae3) (including build scripts, Emscripten CMake configuration, and modified files marked with modification notices)
- **Upstream Project:** [https://github.com/surge-synthesizer/surge](https://github.com/surge-synthesizer/surge)
- **Copyright:** Copyright (c) Claes Johanson and the Surge Synth Team contributors; headless WebAssembly port modifications Copyright (c) Steve Hiehn / Signals & Sorcery.
- **Bundled Presets & Wavetables:** Web Lab distributes **factory presets and factory wavetables only** (`patches_factory` and factory wavetables under the Surge XT repository's GPL-3.0-or-later terms). Third-party community patch banks that carry separate licenses are excluded from the web preset manifest.
- **No Warranty:** Distributed in the hope that it will be useful, **WITHOUT ANY WARRANTY**; without even the implied warranty of **MERCHANTABILITY** or **FITNESS FOR A PARTICULAR PURPOSE**, pursuant to Sections 15 and 16 of the GNU General Public License v3.0.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port not affiliated with or endorsed by the Surge Synth Team.*

### Headless OB-Xf WebAssembly Module

- **License:** GNU General Public License v3.0 or later (`GPL-3.0-or-later`) — [Full GPL-3.0 Text](https://www.gnu.org/licenses/gpl-3.0.html)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`f4b61e14`) — [https://github.com/signalsandsorcery/obxf-wasm-headless/tree/f4b61e143e28ae5f5ec2957670e3f337d9724863](https://github.com/signalsandsorcery/obxf-wasm-headless/tree/f4b61e143e28ae5f5ec2957670e3f337d9724863) (including all headless WebAssembly build scripts and modification notices)
- **Upstream Project:** [https://github.com/surge-synthesizer/OB-Xf](https://github.com/surge-synthesizer/OB-Xf) (continuing open-source OB-Xd by Vadim Filatov / 2DaT and Reales / discoDSP)
- **Copyright:** Copyright (c) Vadim Filatov, Reales / discoDSP, and Surge Synth Team / OB-Xf contributors; headless WebAssembly port modifications Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** Distributed **WITHOUT ANY WARRANTY**; without even the implied warranty of **MERCHANTABILITY** or **FITNESS FOR A PARTICULAR PURPOSE**, pursuant to Sections 15 and 16 of the GNU General Public License v3.0.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port not affiliated with or endorsed by the Surge Synth Team, discoDSP, or Oberheim / Focusrite.*

### Mutable Instruments Eurorack DSP (`Plaits`, `Rings`, `Elements`, `Clouds`)

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`48e49716`) — [https://github.com/signalsandsorcery/eurorack-wasm-headless/tree/48e497164c2a81cdce3589c53781e3d77e3c5b58](https://github.com/signalsandsorcery/eurorack-wasm-headless/tree/48e497164c2a81cdce3589c53781e3d77e3c5b58)
- **Upstream Project:** [https://github.com/pichenettes/eurorack](https://github.com/pichenettes/eurorack) (STM32F C++ DSP sources for `Plaits`, `Rings`, `Elements`, `Clouds`, and `stmlib`)
- **Copyright:** Copyright (c) Émilie Gillet (`emilie.o.gillet@gmail.com`); headless WebAssembly C ABI wrapper Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with, manufactured by, or endorsed by Émilie Gillet or Mutable Instruments.*

### MSFA 6-Operator FM Synthesizer

- **License:** Apache License, Version 2.0 (`Apache-2.0`) — [Full Apache-2.0 License Text](https://www.apache.org/licenses/LICENSE-2.0)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`988c65af`) — [https://github.com/signalsandsorcery/msfa-wasm-headless/tree/988c65aff4c74cf5221d80ac606f2fbee6c24cd5](https://github.com/signalsandsorcery/msfa-wasm-headless/tree/988c65aff4c74cf5221d80ac606f2fbee6c24cd5)
- **Upstream Project:** [https://github.com/google/music-synthesizer-for-android](https://github.com/google/music-synthesizer-for-android)
- **Copyright:** Copyright (c) Google Inc. / Raph Levien and contributors; headless WebAssembly adaptation Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** Distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied, including without limitation any warranties or conditions of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A PARTICULAR PURPOSE (Apache License 2.0, Section 7).
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Google LLC or Yamaha Corporation (DX7 is a trademark of Yamaha Corporation, referenced solely to describe SysEx patch compatibility).*

### Open303 Bassline Synthesizer

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`925220f1`) — [https://github.com/signalsandsorcery/open303-wasm-headless/tree/925220f1e30988e9403fff49bf3a9cade3efdd99](https://github.com/signalsandsorcery/open303-wasm-headless/tree/925220f1e30988e9403fff49bf3a9cade3efdd99)
- **Upstream Project:** [https://github.com/maddanio/open303](https://github.com/maddanio/open303) (based on the `open303` acid bassline engine by Robin Schmidt)
- **Copyright:** Copyright (c) Robin Schmidt and Open303 contributors; headless WebAssembly wrapper Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Robin Schmidt or Roland Corporation (TB-303 is a trademark of Roland Corporation).*

### sfizz Headless SFZ Engine (`libsfizz`)

- **License:** BSD 2-Clause "Simplified" License (`BSD-2-Clause`) — [Full BSD-2-Clause License Text](https://opensource.org/licenses/BSD-2-Clause)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`3cf38ada`) — [https://github.com/signalsandsorcery/sfizz-wasm-headless/tree/3cf38ada38da98d66fe3125efe5b36d110d952b2](https://github.com/signalsandsorcery/sfizz-wasm-headless/tree/3cf38ada38da98d66fe3125efe5b36d110d952b2)
- **Upstream Project:** [https://github.com/sfztools/sfizz](https://github.com/sfztools/sfizz)
- **Copyright:** Copyright (c) SFZTools / Paul Ferrand and `sfizz` contributors; headless WebAssembly build integration Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly build of `libsfizz`; not affiliated with or endorsed by SFZTools.*

### Airwindows Studio FX Registry

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`fac6a155`) — [https://github.com/signalsandsorcery/airwindows-wasm-headless/tree/fac6a155b9ee653e91aed2ffd5d1e3b1fd012c61](https://github.com/signalsandsorcery/airwindows-wasm-headless/tree/fac6a155b9ee653e91aed2ffd5d1e3b1fd012c61)
- **Upstream Projects:** [https://github.com/baconpaul/airwin2rack](https://github.com/baconpaul/airwin2rack) (`airwin-registry`) and [https://github.com/airwindows/airwindows](https://github.com/airwindows/airwindows)
- **Copyright:** Copyright (c) Chris Johnson (Airwindows DSP algorithms) and Copyright (c) 2019–2026 Paul Walker & `airwin-registry` contributors; headless WebAssembly wrapper Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Chris Johnson (Airwindows) or the `airwin2rack` maintainers.*

### CloudSeed Algorithmic Reverb

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`ffb134ae`) — [https://github.com/signalsandsorcery/cloudseed-wasm-headless/tree/ffb134aedf01a96838ad7a25d125a84733bc49bc](https://github.com/signalsandsorcery/cloudseed-wasm-headless/tree/ffb134aedf01a96838ad7a25d125a84733bc49bc)
- **Upstream Project:** [https://github.com/ValdemarOrn/CloudSeed](https://github.com/ValdemarOrn/CloudSeed)
- **Copyright:** Copyright (c) Valdemar Erlingsson; C++/WebAssembly headless port Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent headless WebAssembly port; not affiliated with or endorsed by Valdemar Erlingsson.*

### Signalsmith Stretch

- **License:** MIT License (`MIT`) — [Full MIT License Text](https://opensource.org/licenses/MIT)
- **Pinned Release & Corresponding Source:** Release `wasm-v0.1.0` (`914f301f`) — [https://github.com/signalsandsorcery/signalsmith-stretch-wasm/tree/914f301f85e9a0681e2494d7ffd21e094580c55b](https://github.com/signalsandsorcery/signalsmith-stretch-wasm/tree/914f301f85e9a0681e2494d7ffd21e094580c55b)
- **Upstream Project:** [https://github.com/Signalsmith-Audio/signalsmith-stretch](https://github.com/Signalsmith-Audio/signalsmith-stretch)
- **Copyright:** Copyright (c) 2022 Geraint Luff / Signalsmith Audio Ltd.; WebAssembly bindings Copyright (c) Steve Hiehn / Signals & Sorcery.
- **No Warranty:** THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
- **Non-Affiliation Disclaimer:** *Independent WebAssembly wrapper; not affiliated with or endorsed by Signalsmith Audio Ltd.*

### Signals & Sorcery Grimoire Open-Source Rust & Web Audio Toolkit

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
