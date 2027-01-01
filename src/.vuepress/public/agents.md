# Build a small audio app from the Signals & Sorcery crates

For a coding agent, or a person in a hurry. Each code block is a whole `src/main.rs`.

Signals & Sorcery is a set of small MIT-licensed Rust crates for sound and musical time. They run without a sound card, so you
can test an app by looking at its samples. Use Rust 1.99.1 or later and edition 2024.

## Choose crates

| You need | Add | Main types |
| --- | --- | --- |
| Bars and beats to sample frames, tempo and meter changes | `cargo add orrery-time@0.4.1` | `TempoMap`, `TempoChange`, `MeterChange`, `Grid`, `PPQ` |
| To know which note starts on which frame, loops, launches | `cargo add procession@0.2.0` | `Timeline`, `Sequencer`, `Plan`, `Player` |
| To play recorded sounds at any pitch | `cargo add cantrips@0.6.0` | `sampler::Pool` |
| Gain, pan, compressor, limiter, meters | the same crate | `gain`, `compressor`, `limiter`, `meter` |
| Equalizer, drive, reverb, delay, chorus, time-stretch | the same crate | `eq`, `drive`, `reverb`, `delay`, `chorus`, `stretch` |
| To build a synthesizer | `cargo add cantrips-synth@0.1.0` | `Instrument`, `Voice`, `Oscillator`, `Filter`, `Envelope` |
| To read and write WAV, read AIFF | `cargo add scriptorium-codec@0.3.0` | `decode`, `encode_wav` |
| To read FLAC as well | `cargo add scriptorium-codec@0.3.0 --features flac` | `flac::decode_flac` |
| To read and write MIDI files | `cargo add scriptorium-midi@0.3.0` | `read`, `write`, `Song`, `Time`, `What` |
| An audio graph with automatic branch latency compensation | `cargo add leyline-audio-graph@0.6.0` | `use leyline::{Node, Offline, Config, Description}` |
| Interactive theme & transition scheduling on musical grids | `cargo add wayfinder-music@0.2.0` | `use wayfinder::{Director, TransitionGraph, ThemeSpec}` |
| Crash-safe project files and write-ahead edit logs | `cargo add tapestry-store@0.1.0` | `Store`, `OpenOptions`, `Commit`, `LogName` |
| To read and play `.sasplay` interactive song archives | `cargo add runepact-reader@0.1.0` | `open`, `Song`, `Clip` |
| Wait-free single-producer / single-consumer audio handoff | `cargo add runecraft-core@0.4.1` | `handoff::ring` |
| One callback for a device or an offline render | `cargo add aethergate@0.2.0` | `Process`, `Offline` |
| A real sound card (Linux, Windows, macOS) | `cargo add aethergate-cpal@0.2.0` | `CpalHost` |

**Import names:** `leyline-audio-graph` imports in Rust as `leyline` (`use leyline::…`), and `wayfinder-music` imports as `wayfinder` (`use wayfinder::…`). All other crates import under their package name with underscores.

`procession` and `wayfinder-music` take their tempo from `orrery-time`: add both. On Linux, `aethergate-cpal` needs
`sudo apt install build-essential pkg-config libasound2-dev`.

## Six rules

1. **Time is whole numbers.** A position is `i64` ticks, `PPQ = 26_880` to a quarter note. A moment is a `u64` frame. Only the
   `TempoMap` turns one into the other. Never multiply a tempo by a sample rate yourself.
2. **Tempo is in thousandths:** `TempoChange::new(0, 120_000)` is 120 bpm. `TempoChange::from_bpm(0, 120.0)` is the same. The
   beat is a quarter note, in every meter.
3. **Sound is `f32`, one slice for each channel,** and is changed in place: `unit.process(&mut [&mut left[..], &mut right[..]])?`.
   Meters only read: `meter.process(&[&left[..], &right[..]])?`. Only a device callback is interleaved.
4. **The audio callback never allocates, locks, prints or waits.** Build everything before, or in `Process::prepare`.
5. **Any block size gives the same sound.** Keep your position in frames, and test with odd block sizes.
6. **Errors are values.** Constructors and `process` return a `Result`. In `main`, use `?` with `Box<dyn std::error::Error>`.

## Musical time

```rust
use orrery_time::{Grid, MeterChange, PPQ, TempoChange, TempoMap};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // 48 kHz. 120 bpm in 4/4, then 90 bpm in 7/8 from the third bar.
    let bar = 4 * PPQ;
    let map = TempoMap::new(
        48_000,
        &[TempoChange::new(0, 120_000), TempoChange::from_bpm(2 * bar, 90.0)],
        &[MeterChange::new(0, 4, 4), MeterChange::new(2 * bar, 7, 8)],
    )?;
    assert_eq!(map.frame_at(PPQ), 24_000); // the second quarter note
    assert_eq!(map.frame_at(2 * bar), 192_000);
    // The next boundary strictly after a tick. -1 asks for the first one, tick 0.
    assert_eq!(map.next_grid(-1, Grid::Bar), 0);
    assert_eq!(map.next_grid(2 * bar, Grid::Bar), 2 * bar + 7 * PPQ / 2);
    Ok(())
}
```

- `Grid::Beat` is one note of the meter's denominator: an eighth note in 7/8.
- Frames round up. Both lists need an entry at tick 0.
- A tempo holds until the next one. `TempoChange::new(0, 120_000).ramp()` moves to the next one instead.

## Files

```rust
use scriptorium_codec::{SampleFormat, decode, encode_wav};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let tone: Vec<f32> = (0..48_000)
        .map(|n| 0.5 * (n as f32 * 440.0 / 48_000.0 * std::f32::consts::TAU).sin())
        .collect();
    // One slice for each channel. U8, I16, I24 or F32. It returns the bytes of the file.
    let file: Vec<u8> = encode_wav(&[&tone, &tone], 48_000, SampleFormat::I24)?;

    let sound = decode(&file, 2)?; // keeps at most 2 channels
    let left: &[f32] = sound.channel(0);
    println!("{} Hz, {} of {} channels, {} frames, first {}",
        sound.header.format.sample_rate, // f64
        sound.channels,                  // kept, usize
        sound.header.format.channels,    // in the file, u16
        sound.frames,
        left[0]);
    Ok(())
}
```

The codec takes and gives bytes. Your app opens the file. `decode` reads both WAV/RF64 and AIFF (`sound.header.format.container`) and keeps up to `keep` channels (check `sound.header.format.channels` if you require stereo). `decode` doesn't read FLAC: that is `flac::decode_flac(&bytes, 2, max_frames)`, with
the feature `flac` (check `info.channels` and `info.bits_per_sample`). No crate here reads MP3.

For Standard MIDI Files (`scriptorium_midi::read`), check `Time::PerQuarter(tpq)`, scale MIDI ticks to `orrery_time::PPQ` (`tick * PPQ / tpq`), collect `What::Tempo(micros_per_quarter)` across **all** tracks (defaulting tick `0` to `120_000` milli-BPM when the first tempo event starts later), and use `track.notes()` to pair note starts and lengths.

## Level, limit, measure

```rust
use cantrips::compressor::{Compressor, CompressorConfig};
use cantrips::gain::{Gain, GainConfig, Pan, PanConfig};
use cantrips::limiter::{Limiter, LimiterConfig};
use cantrips::meter::{LoudnessMeter, TruePeakMeter};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let rate = 48_000;
    let mono = vec![0.5_f32; 4_800];
    let (mut left, mut right) = (vec![0.0_f32; 4_800], vec![0.0_f32; 4_800]);

    let mut pan = Pan::new(rate, PanConfig { position: 0.5, ..PanConfig::DEFAULT })?; // -1 left, +1 right
    pan.process(&mono, &mut left, &mut right)?;

    // -100 to +24 dB. set_level_db glides there in 10 ms; a level in the settings holds from the first sample.
    let mut fader = Gain::new(rate, 2, GainConfig { level_db: 12.0, ..GainConfig::DEFAULT })?;
    fader.process(&mut [&mut left[..], &mut right[..]])?;

    let mut settings = CompressorConfig::new(); // set its fields one by one
    settings.threshold_db = -20.0;
    settings.ratio = 4.0;
    let mut compressor = Compressor::new(rate, 2, settings)?;
    compressor.process(&mut [&mut left[..], &mut right[..]])?;

    // Put the limiter last. No sample comes out above its ceiling.
    let mut limiter = Limiter::new(rate, 2, LimiterConfig { ceiling_db: -1.0, ..LimiterConfig::SAFETY })?;
    limiter.process(&mut [&mut left[..], &mut right[..]])?;
    assert!(left.iter().chain(&right).all(|x| x.abs() <= limiter.ceiling()));

    let mut loudness = LoudnessMeter::new(rate, 2)?;
    loudness.process(&[&left[..], &right[..]])?;
    let mut peak = TruePeakMeter::new(rate, 2)?;
    peak.process(&[&left[..], &right[..]])?;
    let end = [0.0; TruePeakMeter::LATENCY_FRAMES]; // lets the meter see past the last sample
    peak.process(&[&end, &end])?;
    println!("{:.1} LUFS, {:.1} dBTP", loudness.integrated_lufs(), peak.max_peak_db(0).max(peak.max_peak_db(1)));
    Ok(())
}
```

`Limiter::process` changes sound in place and takes any block size. Know three things about it:

- `look_ahead_ms` delays the sound. `limiter.latency_frames()` says by how many frames (pad the input with that many trailing zeros and drop the first `latency_frames()` output samples to stay in step); without look-ahead there is no delay.
- `Limiter` caps *sample* peaks (`dBFS`). Inter-sample *true* peaks (`TruePeakMeter`, `dBTP`) can still rise between samples — leave extra ceiling headroom or measure with `TruePeakMeter` and trim when targeting `-1.0 dBTP`.
- `ceiling_db` goes from -24 to 0. A number outside is moved to the nearest one, with no error.
- It turns down by 60 dB at most.

`cantrips::gain` also has `db_to_gain` and `gain_to_db` (`Gain` itself clamps `level_db` at `+24.0 dB`).

## Play recorded sounds

```rust
use cantrips::sampler::{Envelope, Note, NoteId, Pool, SamplerConfig};
use std::sync::Arc;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let rate = 48_000u32;
    let tone: Vec<f32> = (0..rate).map(|i| (i as f32 * 0.057_6).sin() * 0.3).collect(); // A4, key 69
    let sound: Arc<[f32]> = tone.into(); // cheap to share between voices

    let mut pool = Pool::new(rate, 16, SamplerConfig::DEFAULT); // rate, voices, settings
    let note = Note {
        key: 60.0,       // what to play
        root_key: 69.0,  // the key at which the recording has its own pitch
        velocity: 0.8,   // 0 to 1
        envelope: Envelope { attack_ms: 2.0, release_ms: 200.0, ..Envelope::GATE },
        ..Note::DEFAULT  // for a drum hit: one_shot: true
    };
    // The last number is the frame inside the next block. A refused note hands the sound back in the error.
    let _ = pool.note_on(NoteId(1), sound.clone(), &note, 37).map_err(|refused| refused.error)?;

    let (mut left, mut right) = (vec![0.0; 256], vec![0.0; 256]);
    pool.process(&mut [&mut left[..], &mut right[..]])?; // always 2 channels; it overwrites them
    assert!(left[..37].iter().all(|x| *x == 0.0));
    pool.note_off(NoteId(1), 0);
    pool.process(&mut [&mut left[..], &mut right[..]])?;
    pool.collect_finished(); // now and then, outside the audio callback
    Ok(())
}
```

Give every note its own `NoteId`. A stereo sound is `[Vec<f32>; 2]`.

Give the pool enough voices for the longest overlap. A full pool cuts a note off to make room, and which one it takes can depend on
the size of your blocks: the same song then sounds different on another device.

## Build a synthesizer

You write one voice. `Instrument` makes chords, takes voices away without a click and glides the controls.

```rust
use cantrips_synth::{
    Envelope, Filter, Instrument, InstrumentError, NoteId, Oscillator, Param, Playing, Shape, Unit, Voice,
};

const CUTOFF: usize = 0; // a control's number is its place in the table
const RESONANCE: usize = 1;
const RELEASE: usize = 2;
const TABLE: [Param; 3] = [
    Param::log("cutoff", "Cutoff", 40.0, 16_000.0, 1_200.0, Unit::Hertz),
    Param::log("resonance", "Resonance", 0.5, 20.0, 2.0, Unit::None),
    Param::log("release", "Release", 0.005, 5.0, 0.4, Unit::Seconds),
];

struct MyVoice {
    osc: Oscillator,
    filter: Filter,
    env: Envelope,
}

impl Voice for MyVoice {
    fn start(&mut self, _note: &Playing) {
        self.env.gate(true); // key down
    }
    fn release(&mut self) {
        self.env.gate(false); // key up
    }
    fn tick(&mut self, note: &Playing, controls: &[f32]) -> [f32; 2] {
        self.env.set(0.005, 0.2, 0.6, controls[RELEASE]); // attack, decay, sustain, release
        self.filter.set(controls[CUTOFF], controls[RESONANCE]);
        let x = self.filter.tick(self.osc.tick(note.hz)) * self.env.tick() * note.velocity * 0.25;
        [x, x] // left, right
    }
    fn level(&self) -> f32 {
        self.env.level()
    }
    fn is_silent(&self) -> bool {
        self.env.is_idle()
    }
    fn reset(&mut self) {
        self.env.reset(); // silent at once: the frame took this voice for another note
        self.filter.reset();
    }
}

fn main() -> Result<(), InstrumentError> {
    let rate = 48_000;
    let mut synth = Instrument::new(rate, &TABLE, 16, |_| MyVoice {
        osc: Oscillator::new(rate, Shape::Saw),
        filter: Filter::new(rate),
        env: Envelope::new(rate),
    })?; // the instrument checks the sample rate, once for all its parts
    for (n, key) in [60.0, 64.0, 67.0].into_iter().enumerate() {
        synth.note_on(NoteId(n as u64), key, 0.8, n * 4_800); // key 60.0 is middle C; then the frame it starts on
        synth.note_off(NoteId(n as u64), 48_000);
    }
    let (mut left, mut right) = (vec![0.0f32; 96_000], vec![0.0f32; 96_000]);
    synth.process(&mut left[..24_000], &mut right[..24_000]);
    synth.set(CUTOFF, 4_000.0); // the filter opens: it glides there in 20 ms
    synth.process(&mut left[24_000..], &mut right[24_000..]);
    let peak = left.iter().fold(0.0f32, |p, x| p.max(x.abs()));
    println!("peak {peak:.3}, ceiling {:.3}, still sounding: {}", synth.ceiling(), synth.sounding());
    Ok(())
}
```

`cantrips_synth::Envelope`'s `release` parameter is the **60 dB** decay time; exact silence (`0.0`, `is_idle()`) is reached at `-100 dB` (`5/3` of `release`). `Instrument::new` includes an internal safety limiter by default; call `.without_limiter()` when placing effects (such as `cantrips::delay::StereoDelay` or `DelayLine`) after the synth and putting your own `Limiter` at the end of the chain.

## Graphs, interactive themes, songs, and crash-safe state

- **`leyline-audio-graph` (`use leyline::…`):** Implement `leyline::Node` (reporting look-ahead delay in `fn latency(&self) -> u32` so parallel branches align automatically). `Config::new` fades the first plan in over 5 ms by default; set `config.fade_first_plan = false`, `config.fade_frames = 0`, `fn fade_on_insert(&self) -> bool { false }`, and `ConnectOptions::new().with_fade(false)` when you want unity gain from sample 0, and flush `publish(...).latency` frames.
- **`wayfinder-music` (`use wayfinder::…`):** Build `ThemeSpec`s (sharing an `Arc<TempoMap>`) and `TransitionEdge`s into a `TransitionGraph`, advance a `Director` with `director.advance_to(frame, &mut actions)` **before** calling `director.request(ThemeId(n), frame)`, and read `DirectorAction::StartSegment`.
- **`runepact-reader`:** `let song = runepact_reader::open(bytes)?;` — walk `song.order` calling `song.step(before, scene, after)` (playing `step.join` then `step.scene`), append `song.join(last, None)` for the exit tail, divide `i16` samples by `32_768.0`, and append `song.final_silence_frames` of `0.0`.
- **`tapestry-store`:** `Store::open_at` / `Store::create_at` gives atomic commits (`store.begin()`, `commit.write_file(...)`, `commit.commit_log(log, seq)`, `store.commit(commit)`) and write-ahead logs (`store.append(&log, payload)`, `store.uncommitted(&log)`). Each log record is a single line (`\n` is rejected with `PayloadHasNewline`), so escape `\` and `\n` when storing multi-line text.

## A sequence, on exact frames

The **control side** compiles events a little ahead. The **audio side** asks which of them fall into its block. In an app
they are two threads with a queue between them. Offline, one loop does both.

```rust
use orrery_time::{MeterChange, TempoChange, TempoMap};
use procession::{
    Body, Caps, Config, Lane, LaneId, LaneKind, Note, NoteId, PPQ, Plan, Player, PlayerCaps, Region, RegionId,
    Sequencer, Source, Timeline, Window,
};
use std::sync::Arc;

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let (rate, block) = (48_000u32, 256u32);
    let bar = 4 * PPQ;
    // One bar of notes: id, start, length, key, velocity (0 to 65535).
    let notes = vec![
        Note::new(NoteId(0), 0, PPQ / 4, 36, 65_535),
        Note::new(NoteId(1), PPQ, PPQ / 4, 38, 40_000),
    ];
    // Window::looped(offset, start, end) repeats the bar for the region's length. Window::at(0) plays it once.
    let source = Source::Notes { notes, len: bar, window: Window::looped(0, 0, bar) };
    let region = Region::new(RegionId(1), 0, 4 * bar, source); // four bars long
    let lane = Lane::new(LaneId(1), LaneKind::Notes).with_region(region);
    let timeline = Timeline { lanes: vec![lane], ..Timeline::default() };

    let map = TempoMap::new(rate, &[TempoChange::new(0, 120_000)], &[MeterChange::new(0, 4, 4)])?;
    let mut seq = Sequencer::new(Config::defaults(rate, block, Caps::fitting(&timeline)), Arc::new(map))?;
    seq.set_timeline(&timeline, 0)?;
    seq.play(0)?;

    let mut plan = Plan::with_capacity(256);
    let mut player = Player::new(PlayerCaps { queued_events: 1024, held_notes: 64, lanes: 4 });
    let mut now = 0u64; // the frame at which the block starts
    while now < 8 * u64::from(rate) {
        loop {
            plan.clear();
            let compiled = seq.compile(seq.horizon(now), &mut plan)?;
            for event in plan.events() {
                player.push(*event)?;
            }
            if compiled.complete {
                break;
            }
        }
        player.render(now, block, &mut |offset, event| match event.body {
            // offset: the frame inside this block. event.frame: since the start.
            Body::NoteOn { key, .. } => println!("frame {} (+{offset}): key {key}", event.frame),
            Body::NoteOff { .. } => {}
            _ => {} // Body can grow: always keep this arm
        });
        now += u64::from(block);
    }
    Ok(())
}
```

`Config::defaults` looks 100 ms ahead. Very large blocks at a low rate, as 1024 frames at 22,050 Hz, are refused with
`MarginNotBelowLookahead`: set the field `lookahead` higher, in frames.

To hear it, start a sampler voice at `offset` in the `NoteOn` arm, then call `pool.process` once for the block. `procession` and
`cantrips::sampler` both have a `Note` and a `NoteId`: import one of them under another name.

## The callback, with or without a device

```rust
use aethergate::{Granted, Io, Offline, Process};

struct Sine { step: f32, frame: u64 }

impl Process for Sine {
    // Before the first call: what the device granted. Allocate here.
    fn prepare(&mut self, granted: &Granted) {
        self.step = 440.0 / granted.rate as f32;
    }
    // On the audio thread. io.output is interleaved, io.frames * io.channels long.
    fn process(&mut self, io: &mut Io<'_>) {
        for frame in io.output.chunks_mut(io.channels) {
            let turns = (self.frame as f32 * self.step).fract();
            frame.fill(0.1 * (turns * std::f32::consts::TAU).sin());
            self.frame += 1;
        }
    }
}

fn main() {
    // Rate, channels, the most frames in one call, the callback. No device, no thread.
    let mut offline = Offline::new(48_000, 2, 512, Box::new(Sine { step: 0.0, frame: 0 }));
    let mut out = vec![0.0_f32; 2 * 48_000];
    offline.render(&mut out); // longer than 512 frames: it calls process several times
    println!("{}", out[2]);
}
```

To play on a sound card, give the same callback to `aethergate_cpal::CpalHost::new().open(&OpenRequest::new(Direction::Output),
Box::new(callback))?` and keep the returned `Stream`. The device chooses the rate. Import `aethergate::Host` for `open`. For duplex recording/looping, read `io.input` (interleaved `io.frames * io.channels`). When sending updates from another thread, send `Copy` fixed-size values (or `runecraft_core::handoff::ring`) so replacing an old value never frees heap memory on the audio thread.

## Test it without ears

- Render to a `Vec<f32>` and look at the frames where something must start.
- Render again with blocks of 1, 37 and 512 frames. The samples must be equal.
- Nothing may be above the limiter's ceiling.

## More

Complete apps built only from these crates, each with a tutorial: <https://github.com/signalsandsorcery/blueprints>. The
version you add can be older than a repository's main branch: read <https://docs.rs/> for the version you use.
