---
sidebar: auto
title: sas CLI reference
---

# `sas` CLI reference

The `sas` command is a thin wrapper around the local Lab HTTP API. It asks
the app for its tools at every call, so each tool of the app is a `sas`
command under its own name: the tool `scene_create` is `sas scene_create`.

This page describes the `sas` that Lab 6.0 installs.

## Install

**macOS**: the installer runs automatically on first launch:

1. Launch Signals & Sorcery Lab.
2. On the final wizard screen ("You're all set!") leave
   **"Add `sas` command to your terminal"** checked.
3. Approve the admin prompt. The app writes a small wrapper to
   `/usr/local/bin/sas` that runs the CLI through the app's own
   bundled runtime, so you don't need Node.js installed.
4. Open a **new** terminal window (your existing shells don't
   inherit PATH changes).

Want to install later, reinstall after moving the app, or remove it?
**Settings → Developer Tools → sas CLI** has Install / Reinstall /
Uninstall buttons that read the current status and kick off the same
one-prompt flow.

### If you decline the admin prompt

We don't leave you empty-handed. If you click **Cancel** on the admin
dialog, the app offers to install for just your account, no admin
required. The wrapper lands at `~/.local/bin/sas` instead of
`/usr/local/bin/sas`. Two follow-ups you'll need to do yourself:

1. **Add `~/.local/bin` to your PATH.** It's not on PATH by default
   on macOS. Add this to your shell profile (`~/.zshrc`,
   `~/.bashrc`, or equivalent):

   ```bash
   export PATH="$HOME/.local/bin:$PATH"
   ```

   …then open a new terminal and `sas health` should work.

2. **Or invoke by full path:** `~/.local/bin/sas health`.
   Works immediately, no profile editing required.

You can switch to the admin-backed system-wide install at any time
from **Settings → Developer Tools → sas CLI**: click **Uninstall**
(removes the user-local copy without a prompt), then **Install**.

### If `sas` is not found after install

The install writes to two places: `/usr/local/bin/sas` (the wrapper)
and `/etc/paths.d/signals-and-sorcery` (for shells that don't have
`/usr/local/bin` on PATH by default, like fish). A few scenarios can
still leave `sas` out of reach:

| Symptom | Fix |
|---|---|
| `zsh: command not found: sas` in a terminal you had open during install | Open a *new* terminal. The old shell still has the pre-install PATH |
| *New* terminal also says `command not found` | Open **Settings → Developer Tools → sas CLI** and click **Reinstall**. The status line will read `stale` or `not-installed` and the fix is one click. |
| Preferences shows `Status: stale — the app moved since install` | Click **Reinstall**. The wrapper hard-codes the app path at install time; moving the app bundle invalidates the wrapper. |
| Preferences shows `Status: managed by Homebrew` (or Nix, or another app) | Remove the foreign `/usr/local/bin/sas` first (`brew uninstall …`), then click Install. The app refuses to clobber binaries it didn't write. |
| You use a non-default shell with a custom PATH that drops `/usr/local/bin` | Run `export PATH=/usr/local/bin:$PATH` to verify the wrapper works, then add that line to your shell rc. |

**Can't make the CLI work?** You don't need it. The CLI is a thin
wrapper around the local HTTP API. `curl` against
`http://localhost:7655/api/v1/execute` gives you every action the
CLI has. See the [automation overview](./README.md#quick-start) for
worked examples.

**Windows / Linux**: the auto-installer is macOS-only today (the
admin-elevation mechanism differs per platform). Use the HTTP or
MCP paths instead; they work uniformly.

## Verify

```bash
# Is the API server responding?
sas health
# {"status":"ok","timestamp":"2026-04-14T..."}
```

`sas health` hits `GET /api/v1/health` and returns immediately. It ends with
exit code `1` when the app can't be reached; launch the app and try again.

To look at the services one by one (API, audio engine, database, sign-in, open
project), ask the HTTP API; being signed out is normal, everything works
locally:

```bash
curl -s -H "Authorization: Bearer $SAS_API_TOKEN" http://localhost:7655/api/v1/status | jq '.data.engine.connected'
```

## Usage shape

```
sas <tool_name> [--key value]...     Run a tool by its name
sas list-actions                     The usual tools, as JSON (--pretty: as text)
sas tool_search --query "<terms>"    Find any tool by topic, the less common ones too
sas help [tool_name]                 Usage, or one tool's inputs
sas health                           Check that the app answers
sas events stream                    Live events, one JSON object per line

sas jobs list [--status <s>]         queued, running, completed, failed or cancelled
sas jobs get <id>                    One job's state
sas jobs wait <id> [--timeout <ms>]  Wait until a job ends (default 300000, five minutes)
sas jobs cancel <id>                 Cancel a running job
```

The tools an agent uses most:

```
sas sas_inspect_project              Scenes, tracks, musical context, history (read-only)
sas sas_create_plan --intent "…"     Free text to a typed JSON plan
sas sas_validate_plan --json '…'     Check a plan against the current state
sas sas_apply_plan --json '…'        Apply a plan as one undo step
sas sas_render_preview               Render audio to listen to
sas user_undo                        Undo the newest step (user_redo brings it back)
```

> **Async jobs are the default.** Most tools that change something run as a
> job: the call returns a `jobId` at once, and you (or your agent) call
> `sas jobs wait <jobId>` before anything that depends on the result. See
> [Status & async jobs](./status-and-jobs.md) for the full contract,
> including HTTP endpoints, SSE events, and the `wait_for_job` MCP tool.

## Output

`sas` prints the tool's own answer as one line of JSON on stdout, and messages
on stderr. The answer comes without the envelope that the HTTP API puts around
it: a field that is `.data.changes.jobId` with `curl` is `.changes.jobId` with
`sas`.

```bash
sas scene_create --name "Verse" | jq '.changes'
```

## Global flags

They may stand anywhere on the line.

| Flag | Effect |
|---|---|
| `--pretty` | Indent the JSON; `sas list-actions --pretty` prints names and descriptions as text |
| `--quiet` | No messages on stderr |
| `--api <url>` | Another address for the app's API (default `$SAS_API_URL`, else `http://localhost:7655`) |
| `-h`, `--help` | The usage; after a tool name, that tool's inputs |

Environment variables: `SAS_API_URL` is the API's address, and
`SAS_RUN_ID=<runId>` binds every call to an open
[run](./for-agents.md#runs-and-the-intent-log) (sent as `X-SAS-Run-Id`).

## Argument conventions

Every input of a tool is a flag; `sas help <tool_name>` lists them. Words
without a flag in front are **ignored**, so write
`--scene-id Chorus` and not just `Chorus`.

- **Names:** `--scene-id abc` becomes the input `sceneId: "abc"`.
- **Yes or no:** `--linked` means true and `--no-linked` means false.
  `--linked=false` works too. Do **not** write `--linked false` with a space:
  the word is dropped and the input is sent as true.
- **Numbers:** `--bpm 90` is sent as a number when the tool asks for one.
- **Lists of words or numbers:** repeat the flag: `--paths a.wav --paths b.wav`.
  A comma does not separate items.
- **Lists of objects, and objects:** pass them with `--json`; see
  [Passing JSON](#passing-json-arrays-and-objects).
- **A flag the tool doesn't know** gives a warning on stderr and is sent anyway.

## Exit codes

| Code | Meaning |
|---|---|
| `0` | Success |
| `1` | The tool refused or failed, there is no such tool, the app can't be reached, or `sas jobs wait` ended without a completed job (failed, cancelled, or still running at the timeout) |
| `2` | Bad input, found before anything was sent: a flag without its value, a word where a number belongs, broken JSON |

An action the open project cannot run is left out of the lists, but calling it
by name still reaches the app: you get its typed refusal (`error:
"unsupported_in_core_project"`, with the words why) and exit `1`, instead of
"unknown action". In Lab 6.0 that is how `recording_start` answers, for
example. `sas app_preview_limitations` lists what the 6.0 preview does not do
yet.

This means `set -e` works in shell scripts: a failing tool stops the
script unless you explicitly handle it. To tell a failed job from one that is
still running, ask for its state:

```bash
if sas jobs wait "$JOB" --timeout 120000 > /tmp/job.json; then
  echo "Job completed"
else
  sas jobs get "$JOB" | jq -r '.status'   # failed, cancelled or running
fi
```

## Tool discovery

```bash
# The always-visible tools
sas list-actions

# One action's full help (parameters + when-to-use)
sas help compose_scene
sas help fx_add_plugin
```

Tool help uses four sections:

- **WHEN TO USE**: scenarios that fit this tool
- **WHEN NOT TO USE**: when another tool fits better (named)
- **INPUTS**: parameter list with example values
- **OUTPUTS**: success / failure envelope shape and emitted events

## Progressive disclosure

About 100 tools are always visible (the curated core: create, mix,
transport, scene navigation, the plan-loop verbs); about 70 of those are
scene-scoped. Less-common tools (samples, export, arrangement, advanced
scene plumbing, etc.) are *deferred*: they don't show in an agent's
default tool list, and agents discover them via `tool_search`.
`sas list-actions` shows the always-visible set and says on stderr how many
more there are. A deferred tool runs by its name like any other.

```bash
# Agent: I need something to export audio. Let me search.
sas tool_search --query "export wav" --limit 3
# Returns matches ranked by name + description relevance, with schemas
# so the agent can invoke directly.
```

The same default-curated set is what the in-app chat-plugin agent sees:
`/api/v1/actions` (used by the `sas` CLI) and `host.listAppTools` (used by
the chat-plugin) share a single filter implementation. Adding a tool to
the registry exposes it on both surfaces atomically; promoting a deferred
tool reaches both at once.

### Filter parameters

| Query | Effect |
|---|---|
| *(none)* | Curated default: non-deferred tools across all scopes |
| `?scope=scene` | Non-deferred, scene-scoped only (mirrors the chat-plugin's default) |
| `?scope=project` | Non-deferred, project-scoped only |
| `?include_deferred=true` | All registered tools incl. deferred |
| `?all=true` | Legacy alias of `?include_deferred=true` |

```bash
# What the chat-plugin's agent sees by default
curl -H "Authorization: Bearer $SAS_API_TOKEN" 'http://localhost:7655/api/v1/actions?scope=scene'

# Every registered tool (admin/debug visibility)
curl -H "Authorization: Bearer $SAS_API_TOKEN" 'http://localhost:7655/api/v1/actions?include_deferred=true'
```

## Events

Every mutating tool emits typed domain events. Stream them to react in
real time:

```bash
# Raw JSON event stream (one event per line)
sas events stream

# Filter for specific event types
sas events stream | grep 'track:created'

# Pretty-print with jq
sas events stream | jq 'select(.event == "domainEvent") | .data'
```

Event types include: `scene:created`, `scene:activated`, `track:created`,
`track:midi-written`, `track:fx-changed`, `bpm:changed`,
`deck:state-changed`, `sample:imported`, `arrangement:edited`,
`arrangement:transport`, and more.

## Async jobs (every state-mutating tool returns a `jobId`)

Every state-mutating tool (`compose_scene`, `make_beat`, `dsl_generate_midi`,
`export_audio`, `sas_split_stems`, …) now wraps
its workflow in an async job and **returns a `jobId` immediately**. The
work continues in the background.

```bash
# 1. Kick off the job. The call returns in < 1 s.
JOB=$(sas compose_scene --description "chill lo-fi" --scene-name "Verse" \
  --json '{"tracks": [{"name":"Bass","role":"bass","prompt":"deep slow"}]}' \
  | jq -r '.changes.jobId')

# 2. Block until the workflow reaches terminal state.
sas jobs wait "$JOB" --timeout 180000

# 3. Or peek without blocking.
sas jobs get "$JOB"

# 4. Or list everything currently running.
sas jobs list --status running
```

**The agent recovery rule:** if any tool response includes
`changes.jobId`, call `sas jobs wait <id>` (CLI) or `wait_for_job` (MCP /
HTTP) before invoking any tool that depends on the result. The async
tool's response already includes a `nextSteps` array whose first entry is
the wait call pre-substituted with the job id, so agents that follow
`nextSteps` are async-correct by construction.

`sas jobs` is the wrapper around four HTTP endpoints:

| Verb | HTTP | Behaviour |
|---|---|---|
| `sas jobs list [--status …]` | `GET /api/v1/jobs[?status=…]` | Newest-first array |
| `sas jobs get <id>` | `GET /api/v1/jobs/:id` | One job; `404` if unknown |
| `sas jobs wait <id> [--timeout N]` | `GET /api/v1/jobs/:id/wait?timeout=<ms>` | Long-poll; `--timeout` is in **milliseconds** |
| `sas jobs cancel <id>` | `POST /api/v1/jobs/:id/cancel` | `404` if unknown or already terminal |

See [Status & async jobs](./status-and-jobs.md) for the complete
contract: which tools are wrapped, the SSE event stream (`jobProgress`,
`jobComplete`, `jobFailed`), the `wait_for_job` MCP tool, Python/bash
worked examples, and troubleshooting.

## Idempotency keys

Every tool takes an idempotency key. No tool lists it among its inputs, so
pass it with `--json` (`--idempotency-key` works too, with a warning on stderr):

```bash
# Same key + same tool + same params = same result (cached 60 s, per project)
sas dsl_track_create --name "Bass" --role bass --json '{"idempotencyKey": "retry-abc-1"}'
sas dsl_track_create --name "Bass" --role bass --json '{"idempotencyKey": "retry-abc-1"}'
# ↑ second call returns the first's result, no duplicate track
```

Only successful results are cached, so a retry after a failure runs
again. Safe to retry on transient errors without corrupting state. See [Status & async jobs](./status-and-jobs.md) for related runtime behavior.

## Passing JSON: arrays and objects

For tools with nested inputs (like `compose_scene`, which takes a
`tracks` array), pass one JSON object with `--json`. It is merged with the
flags beside it:

```bash
sas compose_scene \
  --description "chill lo-fi" \
  --scene-name "Verse" \
  --json '{"tracks": [
    {"name": "Bass",  "role": "bass",  "prompt": "deep, slow lo-fi"},
    {"name": "Kick",  "role": "kicks", "prompt": "laid-back swung"},
    {"name": "Keys",  "role": "keys","prompt": "jazzy extensions"}
  ]}'
```

Or send the whole input that way. Inside the JSON the names are the tool's own
(`sceneName`, not `scene-name`):

```bash
sas compose_scene --json '{
  "description": "chill lo-fi",
  "sceneName": "Verse",
  "tracks": [{"name": "Bass", "role": "bass", "prompt": "deep, slow lo-fi"}]
}'
```

From a file: `--json "$(cat scene.json)"`. The output is JSON always; there is
no switch for it.

## Scene loop length: `--bar-length`

`compose_scene` and `compose_contract` both accept `--bar-length` (one of
`2`, `4`, `8`, `16`; default `4`). It sets the SCENE's loop length,
distinct from the per-track `bars` field inside the `tracks[]` array
(which controls how many bars of MIDI to generate for each track).

```bash
# Two-bar disco contract, no tracks yet; the agent adds instruments next
sas compose_contract \
  --name "Disco" \
  --description "punchy 2-bar disco" \
  --bar-length 2

# Long 16-bar ambient intro, three tracks generated at once
sas compose_scene \
  --description "ambient 16-bar intro in F minor" \
  --scene-name "Intro" \
  --bar-length 16 \
  --json '{"tracks": [
    {"name":"Pad","role":"pads","prompt":"slow swell"},
    {"name":"Bass","role":"bass","prompt":"sub drone"},
    {"name":"Lead","role":"lead","prompt":"sparse melodic line"}
  ]}'
```

Passing an invalid `--bar-length` returns a structured remediation
envelope pointing at the allowed values; the LLM-extracted bars from the
prompt (when detectable) override the hint.

### `compose_contract` vs `compose_scene`

| Use case | Tool |
|---|---|
| One-shot "scene + contract + tracks" | `compose_scene` |
| "Contract first, then I'll pick instruments" | `compose_contract` then N × `add_instrument` |

`compose_contract` returns the new scene's `sceneId` / `engineSceneId` in
its result and a `nextSteps` array pre-substituted with the scene ID, so
the agent can pipe straight into `add_instrument`.

## Change a track's sound without re-rolling MIDI: `dsl_shuffle_preset`

`dsl_shuffle_preset` swaps the Surge XT preset on a synth track without
touching its MIDI clip. It's the CLI/agent counterpart of the 🎲 button
on the track row in the UI.

```bash
# Pick a fresh preset for the snare: MIDI stays, only the timbre changes
sas dsl_shuffle_preset --track Snare

# Or by engine track id (from `sas dsl_list_tracks`)
sas dsl_shuffle_preset --track engine-track-1067
```

When to reach for it (vs. neighbouring tools):

| User intent | Tool |
|---|---|
| "Change the sound of the snare" / "give me a different bass preset" | `dsl_shuffle_preset` |
| "Change the snare pattern" / "regenerate the kick" | `dsl_generate_midi` |
| "Add reverb to the lead" / "compress the drums" | `fx_add_plugin` (a 3rd-party insert on the track's rack) |

The category is auto-derived from the track's role + MIDI note range
(via the same `buildPresetCategory` helper the UI uses), so a bass track
gets a bass preset, a low-range bass gets a `basses-low` preset, etc.
Failure envelopes follow the standard remediation taxonomy:
`no_project_bound`, `track_not_found`, `clarification_needed` (when the
selector matches multiple tracks), `unsupported_value` (track has no
role, or no presets installed for the category), `engine_unreachable`
(Surge XT couldn't be loaded or applied).

## Arrange a song

The [Arrange mode](/arrange/) tools all begin with `arrangement_`;
`sas tool_search --query arrangement` finds them. Every one works on the
project's one arrangement.

| Command | Does |
|---|---|
| `sas arrangement_status` | Arrange mode, stems, owner, playhead (read-only) |
| `sas arrangement_start` | Enter arrange mode, render changed layers, build (**async**: returns a `jobId`) |
| `sas arrangement_play [--from-seconds N]` | Play |
| `sas arrangement_stop [--return-to-start] [--leave-arrange-mode]` | Stop |
| `sas arrangement_seek --seconds N` | Move the playhead |
| `sas arrangement_get_loop` | The ruler loop (read-only) |
| `sas arrangement_set_loop --instance X` / `--whole` / `--start-beat A --end-beat B` / `--no-enabled` | Set or turn off the ruler loop (by default the whole arrangement loops) |
| `sas arrangement_loop_instance --instance X` / `--clear` | Loop one section (replaces the ruler loop while it holds; `--clear` hands back to it) |
| `sas arrangement_get` | Sections, layers, clips, effects, scenes (read-only) |
| `sas arrangement_insert_instance --scene X [--index N] [--length-bars N]` | Insert a scene |
| `sas arrangement_move_instance --instance X --to-index N` | Move a section |
| `sas arrangement_duplicate_instance --instance X [--linked]` | Copy or linked copy of a section |
| `sas arrangement_delete_instance --instance X` | Remove a section (the song gets shorter) |
| `sas arrangement_resize_instance --instance X --length-bars N [--unlink]` | Resize (whole bars) |
| `sas arrangement_fade_section --instance X --edge in\|out --bars N` | Fade a whole section in or out |
| `sas arrangement_set_pickup --bars N` | Pickup bars before bar 1 (0 to 64; `--bars 0` removes them): the song starts inside the first section's loop |
| `sas arrangement_assign_takes [--instance X --take N\|auto] [--scene S] [--track Y] [--no-apply]` | Pin a section to a take (`--take 1`), set it back to its position's take (`--take auto`), or with no section put every take back in order. Takes play one per section by position on their own, so this is only for changing that |
| `sas arrangement_set_track_mute --track Y --muted` (or `--no-muted`) | Mute or unmute a track for the whole arrangement |
| `sas arrangement_set_track_solo --track Y --soloed [--alone]` (or `--no-soloed`) | Solo or unsolo a track (`--alone` unsolos the others) |
| `sas arrangement_restore_track --track Y` | Put a track back to its default (mute, solo and sections stay) |
| `sas arrangement_set_layer --instance X --track Y …` | One layer in one section |
| `sas arrangement_delete_region --instance X --track Y --from-bar A --to-bar B [--from-beat a --to-beat b]` | Silence bars or beats (the song keeps its length) |
| `sas arrangement_split --track Y --bar N [--beat b] [--instance X]` | Split a clip at a bar or a beat |
| `sas arrangement_join --track Y [--instance X] [--from-bar A --to-bar B]` | Join clips |
| `sas arrangement_trim_clip --track Y --bar N --edge start\|end --to-bar M [--to-beat b]` | Move a clip's start or end edge to a bar line or a beat (trim or extend) |
| `sas arrangement_set_clip --track Y --bar N [--fade-in-beats Q] [--fade-out-beats Q] [--gain-db G]` | Give one clip its own fades (and curves) and level |
| `sas arrangement_place_treatment --instance X --track Y --type T --bar N` | Place an effect |
| `sas arrangement_remove_treatment --instance X --track Y --bar N` | Remove an effect |
| `sas arrangement_copy --json '{"region": {…}}'` (or `--run`, `--clip`, `--sections`) | Copy to the shared clipboard |
| `sas arrangement_paste --json '{"at": {…}}'` (or `--after-section X`) | Paste |
| `sas arrangement_duplicate --sections X` (or `--region`, `--clip`) | Duplicate sections, bars or a clip |
| `sas arrangement_normalize_kick_levels [--match-on overall\|kick] [--no-apply] [--exclude A --exclude B] [--max-boost-db N] [--max-cut-db N]` | Match the scene levels: every scene at the same perceived loudness (the default), or `--match-on kick` for the same kick loudness; like a fader it is not an undo step (**async**: returns a `jobId`; `--no-apply` is a dry run that changes nothing) |
| `sas scene_set_level --scene X --level-db N` | Set one scene's level by hand (−60 to +6 dB), like its card's fader; `arrangement_set_scene_gain` (`gainDb`) is the same action under its older name |
| `sas arrangement_undo [--from-other-device]` · `sas arrangement_redo` | The arrangement's own history (this computer's edits; `--from-other-device` reverts the latest changes from another device) |
| `sas arrangement_export [--stems] [--ableton] [--preset P] [--name N] [--tail auto\|S] [--path-free] [--score-notes] [--no-score] …` | Export (**async**: returns a `jobId`). `--name` names the new folder and its files (default: the project's last export name, else the project's name followed by "Bounce"); `--tail` is `auto` (until silent, up to 10 s) or a fixed number of seconds from 0 to 30; `--path-free` leaves every absolute path out of `export.json` (see [the export format](/contract/arrangement-export/#privacy)); `--score-notes` adds the notes each layer plays to `export.json`'s [score](/contract/arrangement-export/#score), which is written by default (`--no-score` leaves it out). An earlier export's folder is never overwritten |
| `sas arrangement_export_cancel` | Cancel the running export |

`--instance` takes a section's label (`"Chorus (2)"`), its scene
(`"the verse"`) or its position (`"the second chorus"`, `"the last verse"`);
`--track` takes a layer's name. `--index` (0-based) and `--instance-id` work
too. Inputs that are objects go in with `--json`; for a list, repeat the flag:

```bash
sas arrangement_copy --json '{"region": {"instance": "the first chorus", "track": "Kick"}}'
sas arrangement_paste --json '{"at": {"instance": "the second chorus", "bar": 1}}'
sas arrangement_duplicate --sections "Chorus (2)"
sas arrangement_export --outputs mix --outputs stems --no-render-stale
sas arrangement_export --name "Night Drive Bounce" --tail 2
```

```bash
# Where are we?
sas arrangement_status

# Build it (renders any layer whose sound changed), then play from 0:30
JOB=$(sas arrangement_start | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 600000
sas arrangement_play --from-seconds 30   # if still preparing: pending, starts by itself

# Loop just the last chorus (by default the whole song loops); mute a track
sas arrangement_set_loop --instance "the last chorus"
sas arrangement_set_track_mute --track Pad --muted
sas arrangement_set_track_solo --track Bass --soloed --alone

# Read the timeline
sas arrangement_get | jq '.changes.instances[] | {index, label, lengthBars}'

# Edit
sas arrangement_duplicate_instance --instance "Chorus" --linked        # a linked chorus
sas arrangement_resize_instance --instance "Chorus (2)" --length-bars 16 --unlink
sas arrangement_set_layer --instance "the last chorus" --track Bass --from-bar 5   # enters at bar 5
sas arrangement_set_layer --instance "the last chorus" --track Pad --fade-in-beats 8 --gain-db -3
sas arrangement_fade_section --instance "the last chorus" --edge out --bars 4
sas arrangement_place_treatment --instance "the second chorus" --track Bass --type reverse_bar --bar 4
sas arrangement_undo

# Export the Mix, a Master and stems (the app asks you to approve it),
# then go back to composing
sas arrangement_export --stems
sas arrangement_stop --leave-arrange-mode
```

See [Arrangement tools](./for-agents.md#arrangement-tools) for how the tools
behave and the worked examples
[15 to 18](./examples.md#_15-arrange-a-song-from-your-scenes).

## Song lyrics

| Command | Does |
|---|---|
| `sas lyrics_get` | The song's words, section by section in song order (read-only) |
| `sas lyrics_set_section --instance X [--role R] …` | Write one section: its lines, role, repeat (`sameAs`) and more |
| `sas lyrics_set_description --description "…"` | What the whole song is about |
| `sas lyrics_pin_takes` | Pin every sung section to its take, so the words move with their sections |

Several lines are easiest to pass as JSON:

```bash
sas lyrics_set_section --json '{"instance": "Verse (2)", "lines": ["first line, with a comma", "second line"]}'
```

See [Song lyrics](./for-agents.md#song-lyrics).

## Goals and memory

| Command | Does |
|---|---|
| `sas goal_create --brief "…" [--scenes A --scenes B] [--claim-mode exclusive]` | Start a goal from the user's words |
| `sas goal_update --goal G …` | Revise its title, outcome, scenes or blockers |
| `sas goal_list [--status S]` | The project's goals (read-only) |
| `sas goal_show [--goal G] [--events N]` | One goal in full (read-only) |
| `sas goal_current [--brief]` | The goal being worked now; `--brief` prints its briefing (read-only) |
| `sas goal_briefing [--goal G]` | The resumable summary (read-only) |
| `sas goal_activate --goal G` | Work on this goal |
| `sas goal_park --note "…" [--checkpoint-id C]` | Pause it with a note on what is next |
| `sas goal_abandon --goal G --reason "…"` | Stop it for good |
| `sas goal_decide --choice "…" --why "…" [--alternatives a --alternatives b]` | Record a decision |
| `sas goal_rebuild` | Rebuild every goal from its log |
| `sas memory_write --statement "…" --kind K [--source user_said]` | Remember something lasting |
| `sas memory_query [--kind K] [--tags a --tags b]` | Find memories (read-only) |
| `sas memory_retire --memory M` | Retire a memory |

`--goal` takes a goal id or a unique prefix of at least 4 characters. See
[Goals and memory](./for-agents.md#goals-and-memory).

## Measure and verify

```bash
sas sas_measure --scene-id Chorus                 # tempo, key, loudness, clipping, parts
sas sas_verify_outcome --scene-id Chorus --json "$(cat outcome.json)"   # {"outcome": {…}}
```

Both run in one call, with one render (no `jobId`). See
[Measure and verify](./for-agents.md#measure-and-verify) for the measurements
and the outcome spec.

## Runs

| Command | Does |
|---|---|
| `sas run_start [--goal-id G] [--label "…"]` | Open a run; prints its `runId` |
| `sas run_end --run-id R [--status completed\|failed\|aborted] [--note "…"]` | Close it |
| `sas run_get --run-id R [--timeline] [--since N]` | One run and its timeline (read-only) |
| `sas run_list` | Runs, newest first (read-only) |

```bash
RUN=$(sas run_start --label "first pass" | jq -r '.changes.runId')
export SAS_RUN_ID="$RUN"      # every later call is recorded in this run
# … work …
sas run_end --run-id "$RUN"
```

## Deck, export and this release

| Command | Does |
|---|---|
| `sas deck_play --deck-id loop-a` · `sas deck_stop --deck-id loop-a` | Start or stop the scene deck |
| `sas deck_stop_all` | Stop everything the UI's Stop does: the scene deck, the transport, a MIDI panic (not the arrangement: `sas arrangement_stop`) |
| `sas export_audio --output <file>` | Render a scene to a WAV |
| `sas app_preview_limitations` · `sas app_update_status` | What this release does not do yet; what the update check last saw |

Deck B (`loop-b`, the performance deck) is retired: the app refuses a `loop-b`
call with `DECK_B_RETIRED`. Use `sas play_scene` to hear a scene. Recording is
not in the 6.0 preview: `sas recording_start` returns the app's refusal,
`unsupported_in_core_project`.

## Visible commands

The `ui_*` tools, which have the app do things on screen the way a click does.
Every command takes `--performance narrated` (the default: a cursor glides to
each step) or `--performance instant`.

| Command |
|---|
| `sas ui_scene_select --scene-id S` · `sas ui_scene_create` |
| `sas ui_scene_play_toggle [--scene-id S] [--playing]` |
| `sas ui_panel_open --panel-id P` · `sas ui_panel_close --panel-id P` |
| `sas ui_panel_prompt_type --panel-id P --text "…"` · `sas ui_panel_generate_click --panel-id P` |
| `sas ui_track_reveal --track-id T` · `sas ui_track_fader_set --track-id T --value V` |
| `sas ui_track_mute --track-id T` · `sas ui_track_solo --track-id T` |
| `sas ui_deck_play` · `sas ui_deck_stop` |
| `sas ui_transport_toggle [--context auto\|arrangement\|scene]` |
| `sas ui_arrangement_play` · `sas ui_arrangement_stop` · `sas ui_arrangement_toggle` |
| `sas ui_view_state` · `sas ui_find --test-id …` · `sas ui_screenshot` |

See [Visible commands](./for-agents.md#visible-commands).

## Skills

```bash
sas skill_search --query "bpm detection"    # an empty query lists every skill
sas skill_load --name sas-terminology
```

## Plan-as-artifact surface

Granular tools (`scene_create`, `dsl_track_create`, …) remain available
and stable, but the **recommended path for agents** is the six-verb
plan-as-artifact loop:

```
inspect → plan → validate → apply → preview → undo
```

Each step is one tool; together they let an agent reason about
the project, propose a typed change, check it against current state,
mutate the world reversibly, hear the result, and roll back without
losing data.

### Inspect: read-only views

```bash
sas sas_inspect_project                     # everything: scenes, tracks, context, history
sas sas_inspect_project --include scenes --include tracks
sas sas_inspect_scene                       # active scene
sas sas_inspect_scene --scene-id <sceneId>  # one scene, by id or name
sas sas_inspect_track --track-id <trackId>  # one track's surface state
sas sas_inspect_history --limit 10          # recent undo steps
```

These never change anything. Names are resolved from UUIDs so agents can chain
conversationally without a second lookup.

### Plan: `sas_create_plan`

```bash
# Free text to a typed plan
sas sas_create_plan --intent "make me a chill lo-fi beat" | jq '.changes.plan'

# Keep it in a file, in the form that validate and apply take: {"plan": …}
sas sas_create_plan --intent "make me a chill lo-fi beat" \
  | jq '{plan: .changes.plan}' > beat.plan.json

# Say which type of plan you want (when the router would guess wrong)
sas sas_create_plan --intent "add a sub bass" --type track_revise
```

The plan is the **contract**: a JSON document the agent can read, edit,
explain to the user, and hand to `validate` / `apply`. Plan shape lives
at `src/shared/types/agent-plan.ts` and is versioned via
`metadata.plan_schema_version` (currently `1`).

Top-level shape:

```jsonc
{
  "id": "plan-scene_create-1714850000-abc123",
  "intent": "make me a chill lo-fi beat",
  "type": "scene_create",
  "preconditions": { "project_bound": true },
  "steps": [
    { "id": "plan-…0.scene_create",     "type": "scene_create",     "inputs": { "name": "lo-fi" } },
    { "id": "plan-…1.dsl_track_create", "type": "dsl_track_create", "inputs": { "name": "Bass", "role": "bass" } }
  ],
  "rollback": { "strategy": "checkpoint_undo" },
  "metadata": {
    "created_at": "2026-05-04T15:00:00.000Z",
    "created_by": "cli",
    "plan_schema_version": 1
  }
}
```

PlanTypes recognized today: `scene_create`, `scene_revise`,
`track_revise`, `transition_create`, `mix_balance`, `render_preview`,
`composite`.

### Validate: `sas_validate_plan`

```bash
sas sas_validate_plan --json "$(cat beat.plan.json)" | jq '.changes.validation'
```

Returns a `PlanValidationResult`:

```jsonc
{
  "valid": false,
  "errors": [
    {
      "path": "$.preconditions.project_bound",
      "code": "missing_precondition",
      "message": "No project is bound — open or create one first.",
      "suggestedFix": { "tool": "list_projects", "args": {} }
    }
  ],
  "warnings": [],
  "preview": {
    "wouldCreate": { "scenes": 1, "tracks": 4 },
    "riskLevel": "medium",
    "requiresConfirmation": false
  }
}
```

The exit code says whether the check **ran**, not whether the plan is valid: an
invalid plan ends with `0` too. In a script, test the answer:

```bash
if sas sas_validate_plan --json "$(cat beat.plan.json)" \
    | jq -e '.changes.validation.valid' > /dev/null; then
  echo "The plan is valid"
fi
```

`suggestedFix` is the agent's recovery hook: it points at the exact
tool + args that would unblock the failed precondition, so the agent
can self-correct without re-prompting the user.

### Apply: `sas_apply_plan`

```bash
# Apply: the whole plan is one undo step (`sas user_undo` reverts it)
JOB=$(sas sas_apply_plan --json "$(cat beat.plan.json)" | jq -r '.changes.jobId')
sas jobs wait "$JOB"

# Only check and show what would happen, change nothing
sas sas_apply_plan --json "$(cat beat.plan.json)" --dry-run
```

Default behavior:

1. Validate the plan. If invalid, fail with `plan_validation_failed` and the error list.
2. Execute steps sequentially, as **one undo step**. Each step's
   `outputs` resolve `${steps.<id>.outputs.<key>}` references in later
   step `inputs`.
3. On any step failure, roll the plan back by undoing its step (the
   default `checkpoint_undo` strategy) and return `failed_step_id`. If
   someone else's edit landed in the middle, only the plan's own changes
   are undone and the reply names the steps that were kept.
   `compensate_per_step` is refused.

No checkpoint is made in Lab 6.0: `--checkpoint-name <name>` and
`--skip-checkpoint` are accepted and reported as ignored.

Idempotent: re-running an interrupted plan replays from the last
non-completed step. Step ids are deterministic (`${plan.id}.${idx}.${type}`).

### Preview: `sas_render_preview`

```bash
sas sas_render_preview                              # active scene
sas sas_render_preview --scene-id Chorus            # a scene by name or id
sas sas_render_preview --track-id <trackId>         # bounce just this track
sas sas_render_preview --scene-id Chorus --refresh  # force re-render (skip cache)
sas sas_render_preview --scene-id Chorus --bpm 120 --bars 8   # render-time overrides
```

Returns:

```jsonc
{
  "audio": {
    "url": "file:///…/render-cache/<hash>.wav",
    "durationSeconds": 7.74,
    "sampleRate": 48000,
    "contentHash": "sha256:…",
    "summary": "4 tracks · 4 bars @ 90 BPM",
    "cacheHit": true,
    "staleness": "fresh"
  }
}
```

Backed by the content-addressable render cache. `staleness` values:

| Value | Meaning |
|---|---|
| `fresh` | Render cache hit; the WAV reflects current state |
| `stale_render` | Cache exists but content hash drifted; pass `--refresh` to rebuild |
| `no_render` | First render request: `--refresh` not needed, we'll build it |
| `rendered_now` | We just rendered for this call |

Per-track preview uses the engine's `trackIds` filter
to bounce one track in isolation, handy for A/B-ing a `track_revise`
plan before applying it.

### History and undo

```bash
sas sas_history_list --limit 10                       # the undo steps, newest first
sas user_undo                                 # undo the newest step
sas user_redo                                 # bring it back
```

In Lab 6.0 every project keeps **one undo history**: every edit, yours
and an agent's, lands on it, and it survives reopening the project.
`sas_apply_plan` makes a whole plan one step of it. Named checkpoints are not in
the 6.0 preview. Render cache entries are content-addressable
and survive undo, so `sas sas_render_preview` after an undo hits the cache when the
state matches.
