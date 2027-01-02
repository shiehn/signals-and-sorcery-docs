// The twelve Signals & Sorcery components: one list, used by the navbar, the
// sidebar and the <ComponentGrid/>, <ComponentTable/>, <LayerStack/>,
// <ComponentHero/> and <ComponentFacts/> components (see client.js).
//
// Source of truth: each component's public README at
// https://github.com/signalsandsorcery/<repo>. Keep role and status in step with them.
// The page for a component lives at /components/<repo>/ (a stable URL the
// repos link back to).
//
// Status words, explained to readers on /components/#what-the-status-means:
//   Ready to use       tested in CI on macOS, Windows and Linux (Glyphwork: in browsers) and used in our own apps
//   Ready to try       works and is tested, but the reader's own case (a commercial plug-in) decides
//   Developer preview  runs, and its shape still changes

// `plain` says in two words what it is. It stands beside the name wherever the name stands alone: menus and diagrams.

// `add` is what a reader puts into a new project first: published crates only, for `cargo add`. Their versions come from
// public/crates.json, and scripts/published-crates.mjs checks both.

export const GITHUB = 'https://github.com/signalsandsorcery';

export const ROWS = [
  'Extend and display',
  'The engine',
  'Musical structure',
  'Signal flow',
  'Sound and devices',
  'The floor',
];

export const COMPONENTS = [
  {
    name: 'Runecraft',
    plain: 'realtime foundation',
    repo: 'runecraft-audio-core',
    image: 'audio-core',
    row: 'The floor',
    status: "Ready to use",
    statusDetail: "Realtime safety, process isolation, shared memory and logging, published on crates.io and tested on macOS, Windows and Linux. The other components are built on it, and so are more than 20 of our example apps. On Linux, a child process does not get an OS sandbox yet.",
    tagline: 'The realtime floor: shared contracts, realtime safety, process isolation and logging.',
    role: 'Shared contracts, realtime safety, process isolation and realtime-safe logging: the floor every other component stands on',
    short: 'Contracts, realtime safety, process isolation, logging',
    crates: 'runecraft-contracts, runecraft-core, runecraft-rt, runecraft-ipc, runecraft-log',
    add: ['runecraft-rt'],
  },
  {
    name: 'Orrery',
    plain: 'musical time',
    repo: 'orrery-musical-time',
    image: 'musical-time',
    row: 'The floor',
    status: "Ready to use",
    statusDetail: "Tempo maps with ramps, meter changes, transport, bars and beats, and grids with swing, exact to the frame. No dependencies, published on crates.io and tested on macOS, Windows and Linux. Ten of our example apps keep time with it.",
    tagline: 'Musical time: tempo and meter, transports, bar, beat and sample maths, timed MIDI.',
    role: 'Tempo and meter, transports, bar, beat and sample maths, timed MIDI',
    short: 'Tempo, meter, transports, bar and beat maths',
    crates: 'orrery-time',
    add: ['orrery-time'],
  },
  {
    name: 'Summoner',
    plain: 'plug-in host',
    repo: 'summoner-plugin-host',
    image: 'plugin-host',
    row: 'Sound and devices',
    status: "Ready to try",
    statusDetail: "Hosts VST3 on macOS, Windows and Linux, and Audio Units on macOS (Apple silicon), each in a process of its own, so a plug-in that crashes does not take your app with it. Published on crates.io and tested automatically with our own plug-ins. Try the commercial plug-ins you need, and tell us how it goes.",
    tagline: 'An out-of-process audio plugin host.',
    role: 'Out-of-process VST3 and Audio Unit plugin hosting with crash isolation',
    short: 'Out-of-process VST3 and AU hosting',
    crates: 'summoner, summoner-proto, summoner-rt, summoner-scan, summoner-plugin, summoner-testkit',
    add: ['summoner', 'summoner-proto', 'runecraft-contracts'],
  },
  {
    name: 'Aethergate',
    plain: 'audio devices',
    repo: 'aethergate-audio-platform',
    image: 'audio-platform',
    row: 'Sound and devices',
    status: "Ready to use",
    statusDetail: "Sound output on macOS, Windows and Linux, and a simulated device for your tests. The desktop versions of more than 20 of our example apps play through it. Recording is there on all three systems and has run with a real microphone on Windows; on macOS and Linux, try it with yours. iOS and Android run in the simulator and the emulator.",
    tagline: 'The audio device layer: one callback for real devices, simulated devices and offline render.',
    role: 'Audio devices: CoreAudio, cpal, WASAPI and simulated devices',
    short: 'Audio devices, real and simulated',
    crates: 'aethergate, aethergate-coreaudio, aethergate-cpal, aethergate-wasapi, aethergate-ios, aethergate-android, aethergate-web',
    add: ['aethergate', 'aethergate-cpal'],
  },
  {
    name: 'Leyline',
    plain: 'audio graph',
    repo: 'leyline-audio-graph',
    image: 'audio-graph',
    row: 'Signal flow',
    status: "Ready to use",
    statusDetail: "Delay compensation, effects that keep ringing while the graph changes, and events on exact frames. Tested on macOS, Windows and Linux, and at work in our mixer, pedalboard, patch bay and adaptive soundtrack. Next: a crate that turns a mixer into a graph for you.",
    tagline: 'A realtime audio graph with delay compensation and frame-timed events.',
    role: 'Realtime audio graph with delay compensation and frame-timed events',
    short: 'Realtime audio graph with delay compensation',
    crates: 'leyline (leyline-audio-graph on crates.io)',
    add: ['leyline-audio-graph'],
  },
  {
    name: 'Cantrips',
    plain: 'audio effects',
    repo: 'cantrips-audio-dsp',
    image: 'audio-dsp',
    row: 'Sound and devices',
    status: "Ready to use",
    statusDetail: "EQ, compressor, limiter, drive, reverb, delay, chorus, tremolo, sampler, time-stretch, meters and a kit for building a synth, all on plain audio buffers. Tested on macOS, Windows and Linux and in Chrome, and at work in more than 20 of our example apps. The newest effects are in the repository, ahead of the published crate.",
    tagline: 'Effects, a sampler, time-stretch, meters and a synth kit, on plain audio buffers.',
    role: 'Effects, sampler, time-stretch, meters and a synth kit',
    short: 'Effects, sampler, time-stretch, synth kit',
    crates: 'cantrips, cantrips-synth',
    add: ['cantrips'],
  },
  {
    name: 'Scriptorium',
    plain: 'audio files',
    repo: 'scriptorium-audio-media',
    image: 'audio-media',
    row: 'Sound and devices',
    status: "Ready to use",
    statusDetail: "Reads WAV, AIFF and FLAC, writes WAV and FLAC, reads and writes MIDI files, records so that a crash loses little, and plays long files straight from disk. Tested on macOS, Windows and Linux, and at work in more than 20 of our example apps. `scriptorium-codec 0.3.0`, `scriptorium-flac 0.3.1` and `scriptorium-midi 0.3.0` are on crates.io; the other crates are in the repository. No MP3 or Ogg.",
    tagline: 'WAV, AIFF, FLAC and MIDI files, crash-safe recording, streaming from disk and a sample store.',
    role: 'WAV, AIFF, FLAC and MIDI files, crash-safe recording, streaming from disk, a sample store',
    short: 'Audio and MIDI files, recording, streaming',
    crates: 'scriptorium-codec, scriptorium-store, scriptorium-stream, scriptorium-record, scriptorium-cache, scriptorium-flac, scriptorium-midi',
    add: ['scriptorium-codec'],
  },
  {
    name: 'Tapestry',
    plain: 'project storage',
    repo: 'tapestry-session-model',
    image: 'session-model',
    row: 'Musical structure',
    status: "Project store ready",
    statusDetail: "Saves a project so that a crash leaves the old version or the new one, never a mix. Published on crates.io, tested on macOS, Windows and Linux with simulated crashes, and at work in our unbreakable sketchpad. Next: tracks, clips and undo as a ready-made model.",
    tagline: 'A project store that survives a crash. Next: a multi-track session model with undo.',
    role: 'A crash-safe project store (next: tracks, clips, scenes and undo)',
    short: 'Crash-safe project store',
    crates: 'tapestry-store, tapestry-opfs',
    add: ['tapestry-store'],
  },
  {
    name: 'Procession',
    plain: 'timeline engine',
    repo: 'procession-timeline-engine',
    image: 'timeline-engine',
    row: 'Musical structure',
    status: "Ready to use",
    statusDetail: "Notes, audio regions, automation, loops, seeks, tempo changes, quantized launches and follow rules, exact to the frame. Tested on macOS, Windows and Linux, and at work in our drum machine, piano roll and automation apps. Follow rules are in the repository, ahead of the published crate.",
    tagline: 'The timeline engine: what plays in each interval, and quantised clip and scene launching.',
    role: 'What plays in each block: regions, notes, automation, launches',
    short: 'What plays in each block, clip launching',
    crates: 'procession',
    add: ['procession', 'orrery-time'],
  },
  {
    name: 'Grimoire',
    plain: 'DAW engine',
    repo: 'grimoire-daw-engine',
    image: 'daw-engine',
    row: 'The engine',
    status: "Developer preview",
    statusDetail: "The components in one engine that a script or your own interface can drive over JSON-RPC, with a version for the browser. The engine core is on crates.io. The protocol is still growing, so this is the place to explore and to build with us. For a finished DAW, take Lab.",
    statusSource: '/tree/main/crates/grimoire-web',
    tagline: 'The assembled DAW engine, with a headless JSON-RPC protocol any UI can drive.',
    role: 'The assembled engine and its headless JSON-RPC protocol',
    short: 'The assembled engine, headless JSON-RPC',
    crates: 'grimoire-core, grimoire-rpc, grimoire-web',
    add: ['grimoire-core'],
  },
  {
    name: 'Familiar',
    plain: 'plug-in SDK',
    repo: 'familiar-plugin-sdk',
    image: 'plugin-sdk',
    row: 'Extend and display',
    status: "Developer preview",
    statusDetail: "Write audio processors and instruments in Rust, as WebAssembly or native code, and run an instrument as a node in a Leyline graph. Permission checks for panels are there too. Next: a TypeScript API for panels.",
    statusSource: '/blob/main/Cargo.toml',
    tagline: 'Extend a Signals & Sorcery engine with your own processors and instruments. Panels come next.',
    role: 'Extension SDK: processors, instruments and panel permission checks (next: a panel API)',
    short: 'SDK for processors and instruments',
    crates: 'familiar-wasm-abi, familiar-instrument-abi, familiar-leyline-instrument, familiar-panel-auth, familiar-charm-abi',
  },
  {
    name: 'Glyphwork',
    plain: 'audio widgets',
    repo: 'glyphwork-audio-ui',
    image: 'audio-ui',
    row: 'Extend and display',
    status: "Ready to use",
    statusDetail: "Eleven widgets for web pages: slider, knob, fader, pan control, level meter, transport display, piano keys, piano roll, curve lane, line view and waveform view, with keyboard and touch. No dependencies: take one file from the repository (it is not on npm yet). Nine of them at work in our example apps, tried in Chrome and in WebKit, Safari's engine.",
    statusSource: '/blob/main/src/index.ts',
    tagline: 'Knobs, faders, meters, piano keys, a piano roll and waveforms for web pages.',
    role: 'Audio widgets in TypeScript: knobs, faders, meters, piano keys, a piano roll, waveforms',
    short: 'Knobs, faders, meters, piano roll, waveforms',
    crates: '@signalsandsorcery/glyphwork (TypeScript)',
  },
];

export const pagePath = (c) => `/components/${c.repo}/`;
export const repoUrl = (c) => `${GITHUB}/${c.repo}`;
export const licenseUrl = (c) => `${GITHUB}/${c.repo}/blob/main/LICENSE`;
export const imageUrl = (c, size) => `/images/components/${c.image}-${size}.webp`;
export const byRepo = (repo) => COMPONENTS.find((c) => c.repo === repo);
