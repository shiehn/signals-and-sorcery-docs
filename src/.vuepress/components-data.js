// The twelve Signals & Sorcery components: one list, used by the navbar, the
// sidebar and the <ComponentGrid/>, <ComponentTable/>, <LayerStack/>,
// <ComponentHero/> and <ComponentFacts/> components (see client.js).
//
// Source of truth: each component's public README at
// https://github.com/signalsandsorcery/<repo>. Keep role and status in step with them.
// The page for a component lives at /components/<repo>/ (a stable URL the
// repos link back to).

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
    repo: 'runecraft-audio-core',
    image: 'audio-core',
    row: 'The floor',
    status: 'Public source',
    tagline: 'The realtime floor: shared contracts, realtime safety, process isolation and logging.',
    role: 'Shared contracts, realtime safety, process isolation and realtime-safe logging: the floor every other component stands on',
    short: 'Contracts, realtime safety, process isolation, logging',
    crates: 'runecraft',
  },
  {
    name: 'Orrery',
    repo: 'orrery-musical-time',
    image: 'musical-time',
    row: 'The floor',
    status: 'Public source',
    tagline: 'Musical time: tempo and meter, transports, bar, beat and sample maths, timed MIDI.',
    role: 'Tempo and meter, transports, bar, beat and sample maths, timed MIDI',
    short: 'Tempo, meter, transports, bar and beat maths',
    crates: 'orrery-time',
  },
  {
    name: 'Summoner',
    repo: 'summoner-plugin-host',
    image: 'plugin-host',
    row: 'Sound and devices',
    status: 'Public source',
    tagline: 'An out-of-process audio plugin host.',
    role: 'Out-of-process VST3 and Audio Unit plugin hosting with crash isolation',
    short: 'Out-of-process VST3 and AU hosting',
    crates: 'summoner, summoner-proto, summoner-rt, summoner-scan, summoner-plugin, summoner-testkit',
  },
  {
    name: 'Aethergate',
    repo: 'aethergate-audio-platform',
    image: 'audio-platform',
    row: 'Sound and devices',
    status: 'Public source',
    tagline: 'The audio device layer, plus meters other processes can read.',
    role: 'Audio devices (cpal, CoreAudio, a fake device for tests) and shared-memory meters',
    short: 'Audio devices and shared-memory meters',
    crates: 'aethergate',
  },
  {
    name: 'Leyline',
    repo: 'leyline-audio-graph',
    image: 'audio-graph',
    row: 'Signal flow',
    status: 'Public source',
    tagline: 'A realtime audio graph with delay compensation, and a compiler from an edit model to a graph.',
    role: 'A realtime audio graph with delay compensation, and a compiler from an edit model to a graph',
    short: 'Realtime audio graph with delay compensation',
    crates: 'leyline',
  },
  {
    name: 'Cantrips',
    repo: 'cantrips-audio-dsp',
    image: 'audio-dsp',
    row: 'Sound and devices',
    status: 'Public source',
    tagline: 'Built-in mixer DSP: sampler, fader, pan, meters, compressor.',
    role: 'Built-in mixer DSP: sampler, fader, pan, meters, compressor',
    short: 'Mixer DSP: sampler, fader, pan, meters',
    crates: 'cantrips',
  },
  {
    name: 'Scriptorium',
    repo: 'scriptorium-audio-media',
    image: 'audio-media',
    row: 'Sound and devices',
    status: 'Public source',
    tagline: 'Decode and encode, a sample store, streaming voices, crash-safe recording.',
    role: 'Decode and encode, a sample store, streaming voices, crash-safe recording',
    short: 'Codecs, sample store, streaming, recording',
    crates: 'scriptorium',
  },
  {
    name: 'Tapestry',
    repo: 'tapestry-session-model',
    image: 'session-model',
    row: 'Musical structure',
    status: 'Public source',
    tagline: 'The multi-track session model: tracks, clips, lanes and scenes, edits with undo, a crash-safe project store.',
    role: 'Tracks, clips, lanes and scenes; edits with undo; a crash-safe project store',
    short: 'Session model, undo, crash-safe project store',
    crates: 'tapestry',
  },
  {
    name: 'Procession',
    repo: 'procession-timeline-engine',
    image: 'timeline-engine',
    row: 'Musical structure',
    status: 'Public source',
    tagline: 'The timeline engine: what plays in each interval, and a conductor for clip and scene launching.',
    role: 'What plays in each block: regions, notes, automation, launches',
    short: 'What plays in each block, clip launching',
    crates: 'procession',
  },
  {
    name: 'Grimoire',
    repo: 'grimoire-daw-engine',
    image: 'daw-engine',
    row: 'The engine',
    status: 'Public source',
    tagline: 'The assembled DAW engine, with a headless JSON-RPC protocol any UI can drive.',
    role: 'The assembled engine and its headless JSON-RPC protocol',
    short: 'The assembled engine, headless JSON-RPC',
    crates: 'grimoire',
  },
  {
    name: 'Familiar',
    repo: 'familiar-plugin-sdk',
    image: 'plugin-sdk',
    row: 'Extend and display',
    status: 'Public source',
    tagline: 'An SDK for building plugins and panels that run in a Signals & Sorcery engine.',
    role: 'An SDK for plugins and panels that extend a Signals & Sorcery engine',
    short: 'SDK for engine processors and panels',
    crates: 'familiar (Rust processors, TypeScript panels)',
  },
  {
    name: 'Glyphwork',
    repo: 'glyphwork-audio-ui',
    image: 'audio-ui',
    row: 'Extend and display',
    status: 'Public source',
    tagline: 'Generic audio UI widgets: meters, knobs, faders, waveforms.',
    role: 'Audio UI widgets: meters, knobs, faders, waveforms',
    short: 'Meters, knobs, faders, waveforms',
    crates: 'glyphwork (TypeScript first)',
  },
];

export const pagePath = (c) => `/components/${c.repo}/`;
export const repoUrl = (c) => `${GITHUB}/${c.repo}`;
export const licenseUrl = (c) => `${GITHUB}/${c.repo}/blob/main/LICENSE`;
export const imageUrl = (c, size) => `/images/components/${c.image}-${size}.webp`;
export const byRepo = (repo) => COMPONENTS.find((c) => c.repo === repo);
