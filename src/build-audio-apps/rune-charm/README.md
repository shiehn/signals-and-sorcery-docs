---
title: "Build a Rune Charm effect in Rust"
description: "Write a small no_std music effect with familiar-charm-abi, check it against an artist's rules and test it without a sound device."
---

# Build a Rune Charm effect in Rust

A Rune Charm is a small effect that changes a song while it plays. It knows the beat, the key and whether someone is singing, and the artist's rules decide what it may touch. In this guide you write one that makes the song pulse with the beat, and test it without a sound device.

::: warning What works today
You can write a Charm and test it in Rust. No public player loads Charms made by others yet, and there is no tool that packs one into a `.sascharm` file. The interface is at version 1 and can still change, so pin the commit you build with.
:::

## Set up

You need Rust from [rustup](https://rustup.rs/), version 1.99.1 or newer. The crate `familiar-charm-abi` is not on crates.io, so take it from the repository:

```sh
cargo new --lib pulse-charm
cd pulse-charm
cargo add familiar-charm-abi --git https://github.com/signalsandsorcery/familiar-plugin-sdk --rev 06d8369208431eb3aff4e4597024a8c59f2d82f2
```

## Write the Charm

Replace `src/lib.rs` with this:

```rust
#![no_std]
#![forbid(unsafe_code)]

use familiar_charm_abi::{
    CHARM_ABI_VERSION, CharmManifest, CharmOutput, CharmPermissions, CharmPowers,
    MusicalLookaheadFrame, QualityTier, RuneCharmProcessor, SascharmDescriptor,
};

/// Makes the song quieter and louder once per beat.
pub struct PulseCharm {
    depth: f32,
    tier: QualityTier,
}

impl PulseCharm {
    /// `depth` goes from 0 (no change) to 1 (half as loud in the middle of each beat).
    pub const fn new(depth: f32) -> Self {
        Self { depth, tier: QualityTier::Full }
    }

    /// What the Charm is and what it wants to do. A host reads this before it lets the Charm run.
    pub const fn descriptor() -> SascharmDescriptor<'static> {
        SascharmDescriptor {
            manifest: CharmManifest {
                id: "org.example.pulse-charm",
                name: "Pulse",
                abi_version: CHARM_ABI_VERSION,
                powers: CharmPowers {
                    traversal_steering: false,
                    overlay_audio: false,
                    master_fx: true,
                },
                permissions: CharmPermissions {
                    network: false,
                    filesystem: false,
                    wall_clock: false,
                    ambient_audio: false,
                    coarse_context: false,
                    voice_intent: false,
                },
            },
            replaced_roles_mask: 0,
            modifies_harmony: false,
            macro_count: 1,
        }
    }
}

impl RuneCharmProcessor for PulseCharm {
    fn manifest(&self) -> CharmManifest<'_> {
        Self::descriptor().manifest
    }

    fn set_quality(&mut self, tier: QualityTier) {
        self.tier = tier;
    }

    fn process_block(
        &mut self,
        frame: &MusicalLookaheadFrame,
        song_left: &mut [f32],
        song_right: &mut [f32],
        _overlay_left: &mut [f32],
        _overlay_right: &mut [f32],
    ) -> CharmOutput {
        if self.tier == QualityTier::BypassDsp {
            return CharmOutput::default();
        }
        let beat = u64::from(frame.ticks_per_quarter.max(1));
        let phase = (frame.position_tick % beat) as f32 / beat as f32;
        let pulse = 1.0 - (2.0 * phase - 1.0).abs();
        let gain = 1.0 - self.depth * 0.5 * pulse;
        for (left, right) in song_left.iter_mut().zip(song_right.iter_mut()) {
            *left *= gain;
            *right *= gain;
        }
        CharmOutput::default()
    }
}
```

- **The song arrives in blocks.** `process_block` changes `song_left` and `song_right` in place. To add sound of your own, such as a voice, declare `overlay_audio`, write to the overlay buffers and set `wrote_overlay` in the result.
- **Time is musical.** `position_tick` counts from the start and `ticks_per_quarter` is one quarter note, so the pulse stays on the beat at any tempo. Here a beat is a quarter note.
- **The volume changes once per block.** That keeps the example short. In a real effect, move it a little on every sample, or listeners can hear the steps.

## Test it

Add this at the end of the same file:

```rust
#[cfg(test)]
mod tests {
    use super::*;
    use familiar_charm_abi::{
        CHARM_OUTPUT_CEILING_LINEAR, CharmLoadShedder, CharmPactPolicy, check_charm_against_pact,
    };

    #[test]
    fn the_default_rules_allow_it() {
        let rules = CharmPactPolicy::default();
        assert_eq!(check_charm_against_pact(&PulseCharm::descriptor(), &rules), Ok(()));
    }

    #[test]
    fn it_is_quieter_in_the_middle_of_a_beat() {
        let frame = MusicalLookaheadFrame {
            sample_rate_hz: 48_000,
            ticks_per_quarter: 960,
            position_tick: 480,
            lookahead_ticks: 3_840,
            milli_bpm: 120_000,
            meter_numerator: 4,
            meter_denominator: 4,
            key_root_pc: 0,
            key_is_minor: false,
            energy_permille: 500,
            vocal_occupied: false,
        };
        let song = [0.5_f32; 128];
        let (mut left, mut right) = (song, song);
        let (mut over_left, mut over_right) = ([0.0_f32; 128], [0.0_f32; 128]);

        let mut charm = PulseCharm::new(0.4);
        charm.process_block(&frame, &mut left, &mut right, &mut over_left, &mut over_right);

        // What a host does after every block: bad samples become the song again, and peaks are held.
        let mut guard = CharmLoadShedder::new_enabled();
        assert!(guard.sanitize_and_guard_output(&song, &song, &mut left, &mut right, 0));
        assert!(left.iter().chain(&right).all(|s| (*s - 0.4_f32).abs() < 1e-6));
        assert!(left.iter().all(|s| s.abs() <= CHARM_OUTPUT_CEILING_LINEAR));
    }
}
```

```sh
cargo test
```

Both tests should pass. To see that the Charm also builds for the web, where there is no standard library to lean on:

```sh
rustup target add wasm32-unknown-unknown
cargo check --target wasm32-unknown-unknown
```

## The rules a Charm lives by

- **Never wait.** In `process_block`, don't allocate memory, lock, or read a file. Make your buffers when the Charm is made, with a fixed size.
- **Ask for nothing outside the music.** A Charm that asks for the network, files, the clock or the microphone is refused.
- **Respect the artist.** A song's rules can lock its vocals, its other parts or its harmony, and can forbid effects on the whole mix. By default the vocals are locked and only the drums may be replaced. `check_charm_against_pact` tells you which rule stands in the way.
- **Be ready to do less.** The guard, `CharmLoadShedder`, decides how much a Charm may do: when it uses more than 35% of the time for a block, the guard steps its quality down, as far as `BypassDsp`. At `Reduced`, do cheaper work. At `BypassDsp`, leave the song as it is.

## Where to look next

- [`starter_charm.rs`](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/06d8369208431eb3aff4e4597024a8c59f2d82f2/crates/familiar-charm-abi/examples/starter_charm.rs): the example this guide is based on, in one file.
- [`charms.rs`](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/06d8369208431eb3aff4e4597024a8c59f2d82f2/crates/familiar-charm-abi/src/charms.rs): two complete Charms, a dub echo in time with the song and a filter that makes room for the voice.
- [`lib.rs`](https://github.com/signalsandsorcery/familiar-plugin-sdk/blob/06d8369208431eb3aff4e4597024a8c59f2d82f2/crates/familiar-charm-abi/src/lib.rs): the whole interface, including `HorizonClockFrame`, which also tells a Charm how far away the next bar and the next drum hit are.

## For a coding agent

Give your agent this page and a task such as:

> Build a Rune Charm with `familiar-charm-abi`, pinned to the commit on this page. It should darken the sound a little while nobody sings. Keep it `#![no_std]`, allocate nothing in `process_block`, and test that the default artist rules allow it, that silence stays silent, and that `BypassDsp` leaves the song unchanged.
