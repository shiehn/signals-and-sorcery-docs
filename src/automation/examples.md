---
title: Worked examples
---

# Worked examples

Real shell scripts an agent (or you) can run to drive Signals & Sorcery Lab.
Each example is self-contained: copy/paste and go.

## 1. Compose a chill lo-fi beat

The simplest path: one `compose_scene` call.

```bash
#!/bin/bash
set -e

JOB=$(sas compose_scene \
  --description "chill lo-fi hip hop beat at 85 bpm, A minor" \
  --scene-name "Verse" \
  --json '{"tracks": [
    {"name": "Bass",  "role": "bass",  "prompt": "deep, slow, jazz-inflected"},
    {"name": "Kick",  "role": "kicks", "prompt": "laid-back, swung 16ths"},
    {"name": "Keys",  "role": "keys","prompt": "sparse jazzy Rhodes"},
    {"name": "Pad",   "role": "pads",   "prompt": "soft, wide, background"}
  ]}' | jq -r '.data.jobId')
sas jobs wait "$JOB" --timeout 300000

sas play_scene --scene-name "Verse"
```

## 2. Build a verse + chorus + transition

Compose two scenes, then a transition scene that bridges them.

```bash
#!/bin/bash
set -e

# Verse
sas compose_scene \
  --description "mellow verse groove" \
  --scene-name "Verse" \
  --json '{"tracks": [
    {"name":"Bass","role":"bass","prompt":"sub bass, sparse"},
    {"name":"Kick","role":"kicks","prompt":"minimal, steady"},
    {"name":"Keys","role":"keys","prompt":"ambient pad chords"}
  ]}'

# Chorus: energetic, same key
sas compose_scene \
  --description "energetic chorus, same key, bigger sound" \
  --scene-name "Chorus" \
  --json '{"tracks": [
    {"name":"Bass","role":"bass","prompt":"driving moving line"},
    {"name":"Kick","role":"kicks","prompt":"punchy four-on-the-floor"},
    {"name":"Keys","role":"keys","prompt":"piano stabs"},
    {"name":"Lead","role":"lead","prompt":"catchy hook melody"}
  ]}'

# Transition: a 2-bar bridge scene in the chorus's key. It starts empty
# (contract only) and becomes the active scene, so give it a part.
sas create_transition_scene --from-scene "Verse" --to-scene "Chorus" --bar-length 2
sas add_instrument --name "Swell" --role "pads" --prompt "rising swell into the chorus"

# Audition them one after another
sas scene_activate --scene-id Verse
sas dsl_play
sleep 16 # let verse breathe
sas scene_activate --scene-id Chorus
sas dsl_play

# To lay them out as a song, use Arrange mode (example 15).
```

## 3. Add one instrument to the current scene

Common iterative workflow: the agent doesn't need to rebuild the whole
scene, just add one part.

```bash
sas add_instrument \
  --name "Sub Bass" \
  --role "bass" \
  --prompt "thick sub, A minor, follow the root notes" \
  --bars 8
```

## 4. Apply reverb to everything

FX are 3rd-party VST3/AU inserts on each track's rack, so a scene-wide
effect is a per-track loop: find an installed reverb, list the tracks,
then add the same reverb plugin to each one.

```bash
#!/bin/bash

# The effects installed on this machine, the same list the FX pickers show.
# list_effects needs no open project; pluginId is what fx_add_plugin takes.
REVERB=$(sas list_effects --query reverb | jq -r '.changes.effects[0].pluginId // empty')
[ -z "$REVERB" ] && { echo "No reverb installed (or the first plugin scan is still running)"; exit 1; }

FAILED=()
for TRACK in $(sas dsl_list_tracks | jq -r '.changes.tracks[].id'); do
  sas fx_add_plugin --track "$TRACK" --plugin-id "$REVERB" \
    && sas dsl_fx_set_param --track "$TRACK" --fx reverb --param-name wet --value 0.35 \
    || FAILED+=("$TRACK")
done

[ ${#FAILED[@]} -gt 0 ] && echo "FX failed on: ${FAILED[*]}"
```

`list_effects` answers `count: 0` instead of failing when nothing
matches; `notReady: true` means the new engine's first plugin scan has
not finished, so an empty list means "not scanned yet", not "no effects
installed".

Each `fx_add_plugin` call succeeds or fails independently, so one bad
track doesn't abort the batch: the script collects failures and reports
them at the end. Each failure envelope carries a `remediation` block
saying why that track bounced, so the agent can retry the stragglers
individually.

## 5. Export a scene as WAV

Render the scene offline and save to a user-specified path.

```bash
sas export_audio \
  --output "~/Desktop/my-beat.wav" \
  --scene-name "Verse"

# With overwrite
sas export_audio \
  --output "~/Desktop/my-beat.wav" \
  --overwrite
```

Path tilde is expanded; `.wav` is auto-appended if missing.
`--scene-name` takes the scene's name as the app shows it, or its id, and
matches only this project's scenes; leave it out to export the active scene.
A name that matches no scene fails with `scene_not_found`, and
`changes.availableScenes` lists the project's scenes.

To export **one track** on its own, use `export_track_audio`. It renders only
that track, from its own scene (not necessarily the active one), at that
scene's length and time signature, with the track's fader, pan and effects:

```bash
JOB=$(sas export_track_audio --track Bass --output ~/Desktop/bass.wav \
  | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 300000
```

Like `export_audio`, it writes a file outside the app, so the app asks you to
approve it first.

## 6. Search & use a sample from the library

```bash
# Find a breakbeat at 136 BPM in A minor
MATCH=$(sas search_samples \
  --query "breakbeat" \
  --bpm 136 \
  --key "A minor" \
  --limit 1 \
  | jq -r '.changes.samples[0].id // empty')

if [ -n "$MATCH" ]; then
  # Drop it into the active scene
  sas add_sample_track --sample-id "$MATCH"
else
  echo "No matching sample found, importing from disk"
  sas import_samples --paths "/tmp/amen.wav"
fi
```

## 7. Stream events while an agent works

Watch what the agent is doing in real time from another terminal.

```bash
# Terminal A (an agent is running some workflow)
sas compose_scene --scene-name "Verse" --description "lo-fi" --json '{"tracks": [{"name": "Bass", "role": "bass", "prompt": "deep and slow"}]}'

# Terminal B (human watching)
sas events stream | jq -r '
  select(.event == "domainEvent")
  | .data
  | "\(.type): \(.payload | tostring)"
'
```

Typical output:

```
scene:created: {"sceneId":"abc","name":"Verse"}
track:created: {"sceneId":"abc","trackId":"t1","displayName":"Bass","role":"bass","kind":"synth"}
track:midi-written: {"trackId":"t1","noteCount":16}
track:created: {"sceneId":"abc","trackId":"t2","displayName":"Kick","role":"kicks","kind":"synth"}
track:midi-written: {"trackId":"t2","noteCount":32}
...
```

## 8. Idempotent retry on a flaky call

```bash
KEY="compose-$(date +%s)"

for attempt in 1 2 3; do
  if sas compose_scene \
      --description "lo-fi" \
      --scene-name "Verse" \
      --json "{\"idempotencyKey\": \"$KEY\", \"tracks\": [{\"name\": \"Bass\", \"role\": \"bass\", \"prompt\": \"deep and slow\"}]}" 2>/dev/null; then
    break
  fi
  echo "attempt $attempt failed, retrying..."
  sleep 2
done
```

The same `idempotencyKey` means the first successful
response is cached (60 s, per project); subsequent attempts with the same
parameters during that window return the cached success without
re-executing.

## 9. Discover a deferred tool and use it

```bash
# The agent wants to export, but export_audio isn't in its default tool list.
sas tool_search --query "export wav" --limit 3

# Top match: { name: "export_audio", ... }
# Read its full help to understand parameters:
sas help export_audio

# Now call it:
sas export_audio --output ~/Desktop/x.wav
```

## 10. Full compose → mix → export pipeline

```bash
#!/bin/bash
set -e

# 1. Create the scene
sas compose_scene \
  --description "dark trap banger" \
  --scene-name "Drop" \
  --json '{"tracks": [
    {"name":"808","role":"bass","prompt":"deep dark 808 with slides"},
    {"name":"Hats","role":"hats","prompt":"fast triplet hats"},
    {"name":"Kick","role":"kicks","prompt":"trap kick pattern"},
    {"name":"Lead","role":"lead","prompt":"ominous brass stabs"}
  ]}'

# 2. Tweak the mix. FX are 3rd-party inserts; plugin ids come from
#    `sas list_effects` (the effects installed on this machine)
sas fx_add_plugin --track "808" --plugin-id "VST3/TDR Kotelnikov"          # compressor
sas fx_add_plugin --track "Lead" --plugin-id "VST3/ValhallaSupermassive"   # reverb
sas dsl_fx_set_param --track "Lead" --fx reverb --param-name wet --value 0.2

# 3. Play it on the scene deck
sas play_scene --scene-name "Drop"

# 4. Optionally export
sas export_audio --output "~/Desktop/drop.wav" --scene-name "Drop"
```

That's a multi-step composition → mix → play → archive pipeline. Every
line is one `sas` call. An agent would write this same script when asked
to "make a trap drop, play it, then save it."

## 11. Plan-as-artifact loop with undo

When a change is non-trivial or the agent might want to revert, drive
Lab through the [plan-as-artifact loop](./plan-loop.md). One round-trip
produces a typed Plan; another applies it as one undo step; a third
reverts it if you don't like the result.

```bash
#!/bin/bash
set -e

PLAN=/tmp/lofi.plan.json

# 1. Ground in current state.
sas sas_inspect_project | jq '.changes | {scenes, tracks: (.tracks // []) | length}'

# 2. Emit a typed Plan from the intent.
sas sas_create_plan --intent "make a chill 4-bar lo-fi beat in A minor at 85 BPM" \
  | jq '{plan: .changes.plan}' > "$PLAN"

# 3. Sanity-check the plan against current state.
#    Errors come back with `suggestedFix`, the exact tool to call to
#    unblock. (An invalid plan is an answer, not a failure: look at `valid`.)
check() { sas sas_validate_plan --json "$(cat "$PLAN")" | jq '.changes.validation'; }
if ! check | jq -e '.valid' > /dev/null; then
  echo "The plan is not valid; trying the suggested fix"
  FIX=$(check | jq -c '.errors[0].suggestedFix // empty')
  if [ -n "$FIX" ]; then
    TOOL=$(echo "$FIX" | jq -r .tool)
    sas "$TOOL" --json "$(echo "$FIX" | jq -c .args)"
  fi
  check | jq -e '.valid' > /dev/null || exit 1
fi

# 4. Apply it. The whole plan is one undo step.
JOB=$(sas sas_apply_plan --json "$(cat "$PLAN")" | jq -r '.changes.jobId')
sas jobs wait "$JOB"

# 5. Hear it.
URL=$(sas sas_render_preview | jq -r '.changes.audio.url')
echo "Preview at: $URL"

# 6. Don't like it? Undo the plan.
# sas user_undo
```

## 12. Validate before apply (CI-friendly)

Useful in scripts and CI: emit a plan, validate it, branch on the
result, only apply when valid.

```bash
#!/bin/bash
PLAN=/tmp/plan.json
sas sas_create_plan --intent "add a sub bass track" --type track_revise | jq '{plan: .changes.plan}' > "$PLAN"

CHECK=$(sas sas_validate_plan --json "$(cat "$PLAN")" | jq '.changes.validation')

if echo "$CHECK" | jq -e '.valid' > /dev/null; then
  echo "Plan is valid, applying"
  JOB=$(sas sas_apply_plan --json "$(cat "$PLAN")" | jq -r '.changes.jobId')
  sas jobs wait "$JOB"
else
  echo "Plan invalid, agent should re-prompt"
  echo "$CHECK" | jq '.errors'
  exit 1
fi
```

`sas sas_validate_plan` ends with `0` whenever the check itself ran, so branch on
`.changes.validation.valid` and not on the exit code.

## 13. Per-track preview + revise iteration

Bounce one track in isolation, listen, decide whether to revise it, and
undo it if the revision misses.

```bash
#!/bin/bash
set -e

TRACK_ID=$(sas sas_inspect_scene | jq -r '.changes.tracks[] | select(.name=="Bass").id')

# 1. Bounce just the bass track (uses the C++ trackIds filter).
sas sas_render_preview --track-id "$TRACK_ID" | jq '.changes.audio'

# 2. Plan + apply a revision (one undo step).
sas sas_create_plan --intent "make the bass darker and more sparse" --type track_revise \
  | jq '{plan: .changes.plan}' > /tmp/bass.plan.json
JOB=$(sas sas_apply_plan --json "$(cat /tmp/bass.plan.json)" | jq -r '.changes.jobId')
sas jobs wait "$JOB"

# 3. Re-bounce the bass to compare.
sas sas_render_preview --track-id "$TRACK_ID" --refresh | jq '.changes.audio'

# 4. If it's worse, undo.
# sas user_undo
```

Named checkpoints are not in the 6.0 preview yet; the project's one undo history covers these flows.
See [Undo: the safety net](./plan-loop.md#undo-the-safety-net).

## 14. Plan and apply without a temp file

```bash
PLAN=$(sas sas_create_plan --intent "make a chill lofi beat" | jq -c '{plan: .changes.plan}')

# See what it would do, then do it
sas sas_apply_plan --json "$PLAN" --dry-run | jq '.changes.validation.preview'
sas sas_apply_plan --json "$PLAN"
```

## 15. Arrange a song from your scenes

The user says: *"Put the chorus twice after the verse, and mute the kick
in the second chorus."*

This drives [Arrange mode](/arrange/) through the
[arrangement tools](./for-agents.md#arrangement-tools). The two choruses
must be **independent** copies: the second one differs (no kick), and a
linked copy would change both.

```bash
#!/bin/bash
set -e

# 0. Build the project's arrangement. The first time, it is created with
#    every scene once, in scene order, all layers on. Async: wait for it.
JOB=$(sas arrangement_start | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 600000

# 1. Where is the verse, and what follows it?
sas arrangement_get > /tmp/arr.json
VERSE=$(jq '[.changes.instances[] | select(.sceneName == "Verse")][0].index' /tmp/arr.json)
NEXT=$(jq -r --argjson i $((VERSE + 1)) \
  '.changes.instances[] | select(.index == $i) | .sceneName' /tmp/arr.json)

# 2. A chorus right after the verse (unless one is already there; a fresh
#    drop plays every layer), then an independent copy right after it.
if [ "$NEXT" != "Chorus" ]; then
  sas arrangement_insert_instance --scene "Chorus" --index $((VERSE + 1))
fi
sas arrangement_duplicate_instance --index $((VERSE + 1))

# 3. Mute the kick in the second chorus. Sections and layers take names.
sas arrangement_set_layer --instance "the second chorus" --track "Kick" --play off

# 4. Listen.
sas arrangement_play
```

Every edit returns the new timeline, for example:

```text
#0 Verse (8 bars)
#1 Chorus (1) (8 bars)
#2 Chorus (2) (8 bars)
#3 Bridge (4 bars)
```

Every step is undoable, one at a time, with `sas arrangement_undo` or ⌘Z in
the app. By default the whole song loops; to hear only the new part, set the
loop to it: `sas arrangement_set_loop --instance "Chorus (2)"`
(`sas arrangement_set_loop --whole` goes back). To silence the kick for the
whole song instead of one section, mute its track:
`sas arrangement_set_track_mute --track Kick --muted`.

**Without a shell** (an MCP client), the same steps are `sas_run` calls:
`arrangement_start` → `sas_wait_for_job {jobId}` → `arrangement_get` →
`arrangement_insert_instance {scene: "Chorus", index}` →
`arrangement_duplicate_instance {index}` →
`arrangement_set_layer {instance: "the second chorus", track: "Kick", play: "off"}` →
`arrangement_play`.

## 16. Add an effect to one bar

> **Not in the 6.0 preview yet.** Placing an effect (`arrangement_place_treatment`) answers `unsupported_in_core_project`
> in Lab 6.0; `sas app_preview_limitations` lists what is not ported yet.

The user says: *"Add a reverse on the bass in bar 4 of the second chorus."*

```bash
sas arrangement_place_treatment --instance "the second chorus" --track "Bass" \
  --type reverse_bar --bar 4
```

The result carries the new `treatmentId`. The effect plays once its render
is ready (the app renders placed effects and caches them). To take it out
again:

```bash
sas arrangement_remove_treatment --instance "the second chorus" --track "Bass" --bar 4
```

Effects with settings take a `params` object as JSON. A four-bar high-pass
sweep on the drums leading out of the last chorus:

```bash
sas arrangement_place_treatment --instance "the last chorus" --track Drums \
  --type hp_sweep --bar 5 --bars 4 --json '{"params": {"end_hz": 2000}}'
```

`sas help arrangement_place_treatment` lists every effect type with its
settings, ranges and defaults.

## 17. Copy a part from one section to another

The user says: *"Copy the kick in the first chorus to the second chorus."*

The clipboard tools take objects as JSON:

```bash
# Copy the kick's bars in the first chorus...
sas arrangement_copy --json '{"region": {"instance": "the first chorus", "track": "Kick"}}'

# ...and paste them at bar 1 of the second chorus.
sas arrangement_paste --json '{"at": {"instance": "the second chorus", "bar": 1}}'
```

The pasted bars land on the **Kick** lane (tracks never leave their lane)
and **replace** what the kick played there, with the same loop bars, fades,
gain and effects as the original. If the second chorus belongs to another
scene, the kick plays there as a guest through its own scene's bus.

To copy one clip instead of the whole section's worth of bars, pass
`--clip '{"track": "Kick", "instance": "the first chorus"}'`. To silence
bars without shortening the song, use `sas arrangement_delete_region`
(`arrangement_delete_region`).

## 18. Export the song

Render the arrangement offline: the Mix, a streaming Master at 44.1 kHz,
and one stem per panel, named "Night Drive Bounce".

```bash
JOB=$(sas arrangement_export --stems --preset streaming \
  --sample-rate 44100 --name "Night Drive Bounce" | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 900000 > /tmp/export.json
jq -r '.result.changes.files[] | "\(.kind)  \(.path)"' /tmp/export.json
jq '.result.changes.master | {input, output, gainReduction}' /tmp/export.json
```

To choose the files one by one, repeat `--outputs`. This writes the Master and the
stems and leaves the Mix out:

```bash
sas arrangement_export --outputs master --outputs stems
```

A list with a comma (`--outputs master,stems`) is read as one name and refused.

The command answers at once with the job:

```json
{
  "success": true,
  "action": "arrangement_export",
  "changes": { "jobId": "…", "status": "running", "operation": "arrangement_export" }
}
```

Exporting writes files that no undo can take back, so the app asks you to
**approve** it before it starts. If you decline, the call fails with
`approval_denied`. The question needs the app's window: when Lab runs without one
(`sas start --no-window`), the call is refused with `approval_required`.

The files land in a new folder named after the export and the date and
time, such as `Night Drive Bounce 2026-10-04 1530`, under
`~/Music/Signals & Sorcery Exports` (pass `--path` for another place).
Without `--name`, the export takes the project's last export name, else the
project's name followed by "Bounce". An export never overwrites an earlier
one: the same name in the same minute gets `(2)`, `(3)`. Every file runs
until the sound dies away, for up to 10 seconds past the song; pass
`--tail 2` to end every file exactly 2 seconds after it instead (0 to 30).
The export follows what you
hear: a track you muted (or left out by soloing others) in the arranger gets
no stem. The finished job lists every
file, the loudness report (integrated loudness, loudness range, true peak,
gain reduction) for the Mix and the Master, and any warnings. `sas arrangement_export_cancel` stops a running export and
removes its folder. See [Exporting your song](/arrange/#exporting-your-song)
for what each file is.

Lab 6.0 does not write the file `export.json` or the song's score yet. Ask for the
score (`--score`, `--score-notes`) and the audio is exported all the same; the answer and the
job's `notDone` say what was left out.

Handing the stems to another tool? Add `--stempack`: a `<name> stempack`
folder inside the export holds one continuous 48 kHz 24-bit FLAC per panel
stem with its role, the Mix as a fallback, the sections and the tempo and
meter map in frames, and a `manifest.json` in the open `stempack/0` format
with a SHA-256 per file. Before it renders, the export waits (at most 30 s)
for the arrangement's stems to finish loading.

## 19. Match the scene levels

> **Not in the 6.0 preview yet.** **Match scene levels** (`arrangement_normalize_kick_levels`) answers `unsupported_in_core_project`
> in Lab 6.0; `sas app_preview_limitations` lists what is not ported yet.

Setting one scene's level by hand (`scene_set_level`, at the end of this
example) works.

The user says: *"The chorus is louder than the verse. Make every scene equally
loud."*

`arrangement_normalize_kick_levels` is the arranger's **Match scene levels**
button: one level per scene, so every scene plays at the same perceived loudness
with the balance inside each scene untouched. Run it as a dry run first to see
what it would do, then for real:

```bash
#!/bin/bash
set -e

# 1. Dry run: measure every scene, change nothing.
JOB=$(sas arrangement_normalize_kick_levels --no-apply | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 300000 \
  | jq '.result.changes | {status, summary, scenes: [.scenes[] | {scene, overall_lufs, gain_db, flag}]}'

# 2. Apply it, leaving the intro exactly as it is.
JOB=$(sas arrangement_normalize_kick_levels --exclude Intro | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 300000
```

Each scene gets one level (`gain_db`), as loud as they can all go without any
scene peaking above the song's current ceiling. It is the scene's own level,
the one its card's fader shows, so the scene sounds the same in the scene
editor, on the deck and in exports. Like a fader, the match is not an undo
step: each matched scene's previous level is replaced, which is why the dry run
comes first. Running it again replaces the previous match instead of adding to
it.

To match the kicks instead ("the kick is louder in the chorus than in the
verse"), pass `--match-on kick`: every scene with a clear kick then hits equally
hard, and scenes without one are matched on overall loudness
(`"basis": "overall"`, `"flag": "no-kick"`).

If it fails because a stem needs rendering while the song plays, stop playback
(`sas arrangement_stop`) and run it again. To set one scene's level by hand
instead, use `scene_set_level` (−60 to +6 dB, 0 is unity):

```bash
sas scene_set_level --scene Chorus --level-db -2
```

A later match replaces a hand-set level, unless that scene is in `--exclude`.

## 20. Sing the first verse again

> **Not in the 6.0 preview yet.** Choosing takes (`arrangement_assign_takes`) answers `unsupported_in_core_project`
> in Lab 6.0; `sas app_preview_limitations` lists what is not ported yet.

The user says: *"The last verse should sing the first verse's words again."*

A vocal sung from lyrics with several verses is a set of **takes**, one per verse
on the same melody, and each section sings the take of its position by itself:
the first verse section sings take 1, the second take 2, starting over when there
are more sections than takes. There is nothing to call after singing.
`arrangement_assign_takes` changes that order:

```bash
#!/bin/bash
set -e

# Which take does each section sing? ("take 2/3" on the timeline lines, "picked" when pinned)
sas arrangement_get | jq '.changes.instances[] | {label, takes}'

# Pin the last verse to take 1. The pin stays with the section when it moves.
sas arrangement_assign_takes --instance "the last verse" --take 1

# Back to the normal order: clears every pin, one undo step.
sas arrangement_assign_takes
```

`--take auto` unpins one section. Pinning a section whose scene has no set of
takes fails with `no_takes`. The arranger's **Takes in order** button does what
the last call does.

## 21. Start the song inside the verse

The user says: *"Don't start the song on silence. Start two bars before the
verse's downbeat."*

Pickup bars play the first section's loop up to its downbeat, so the song
starts inside that loop:

```bash
#!/bin/bash
set -e

# Two pickup bars before bar 1. Bar 1 stays the verse's downbeat.
sas arrangement_set_pickup --bars 2

# The song now starts two bars earlier.
sas arrangement_get | jq '.changes | {pickupBars, pickupQn, totalBars}'

# Changed your mind? Remove them (or sas arrangement_undo).
sas arrangement_set_pickup --bars 0
```

Every layer that sounds at the first section's downbeat carries back into the
pickup; a layer that is silent there stays silent. If you move another section
to the front, it fills the pickup instead.

## 22. Fade out one clip

The user says: *"Fade out the pad at the end of the second chorus, only there."*

`arrangement_set_clip` gives one clip its own fades and level; every other clip
of the layer keeps what it plays:

```bash
#!/bin/bash
set -e

# A four-beat fade-out (quarter notes) on the pad's clip in the second chorus.
sas arrangement_set_clip --instance "the second chorus" --track Pad --fade-out-beats 4

# The bass clip starting on beat 3 of bar 5, 6 dB down.
sas arrangement_set_clip --track Bass --bar 5 --beat 3 --gain-db -6

# Trim the kick's clip in bar 9 so it ends after beat 2 of bar 10.
sas arrangement_trim_clip --track Kick --bar 9 --edge end --to-bar 10 --to-beat 2
```

Each call is one undo step (`sas arrangement_undo`).

## 23. Keep a goal and check it before you say done

The user says: *"Make the chorus 16 bars and make sure nothing clips."*

Keep the request as a goal, do the work, then let the app judge it from a
render:

```bash
#!/bin/bash
set -e

# 1. The goal, in the user's own words, with what "done" means.
sas goal_create --brief "Make the chorus 16 bars and make sure nothing clips"

# 2. Do the work with the usual tools, and record any real choice you make.
sas goal_decide --choice "doubled the loop, no new parts" --why "the user asked for length, not new material"

# 3. Verify against measured evidence before reporting back.
sas sas_verify_outcome --json '{
  "sceneId": "Chorus",
  "outcome": {
    "version": "outcome-1",
    "sentence": "a 16-bar chorus that does not clip",
    "clauses": [
      {"kind": "bars", "mode": "required",
       "evidence": [{"id": "structural-1", "field": "bars", "op": "eq", "value": 16}]},
      {"kind": "no_clipping", "mode": "required",
       "evidence": [{"id": "lufs-1", "field": "preTrimPeakDb", "op": "lte",
                     "ref": "thresholds-v1:clipping.max_pre_trim_peak_db"}]}
    ]
  }
}' | jq '.changes | {verdict, summary, clauses: [.clauses[] | {label, status}]}'
```

Report the verdict (`achieved`, `partial` or `failed`) with its evidence, not a
guess. If the user moves on before it is finished, park the goal with a note
(`sas goal_park --note "…"`); the next session resumes it with
`sas goal_current --brief`.
