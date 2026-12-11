---
sidebar: auto
title: Automating Signals & Sorcery Studio
---

# Automating Signals & Sorcery Studio

Studio ships with a public programmatic surface, the same one the
in-app assistant uses. Anything the app can do, an agent (Claude Code, OpenClaw,
Cursor, …) or your own script can drive from the outside.

::: tip Part of Signals & Sorcery Studio
This section automates [Studio](/app/). The same headless-first rule shapes the open-source components: [Grimoire](/components/grimoire-daw-engine/) ([repo](https://github.com/signalsandsorcery/grimoire-daw-engine)), the planned assembled engine, will expose every feature over a JSON-RPC protocol so scripts and agents are first-class clients. See [For agents](/#for-agents).
:::

## How it works

Agents control Studio by calling the `sas` CLI from shell scripts: bash,
Python, or any language the agent can write. Each action is a single
`sas <command>` invocation, and every call prints JSON on stdout.

```bash
# Create a scene with bass, kick, keys, and pad parts.
SCENE=$(sas scene_create --name "Verse" --json | jq -r '.data.changes.sceneId')
for ROLE in bass kicks keys pads; do
  sas add_instrument --name "$ROLE" --role "$ROLE" --prompt "chill lo-fi"
done
sas play_scene
```

Each step is a separate CLI call, so the script can be run end-to-end or
one line at a time.

## Three ways to integrate

Pick the path that matches your agent's capabilities:

### 1. Shell-capable agents → use the `sas` CLI

**Examples:** Claude Code, OpenClaw, your terminal, a CI job, a cron.

The agent writes shell scripts. Every action is one `sas <action> [flags]`
call. JSON out on stdout; pipe through `jq` for details. See the
[CLI reference](./cli-reference.md) and [Examples](./examples.md).

**Installing the CLI (macOS):** on first launch the app offers to add
`sas` to your PATH: one admin prompt, wrapper installed to
`/usr/local/bin/sas`. No Node.js required; the wrapper runs the CLI
through the app's own bundled runtime. You can toggle it any time in
**Settings → Developer Tools → sas CLI**.

**If `sas` isn't found on PATH** (after install, or for users who
skipped the checkbox), you have three fallbacks, in order of
convenience:

1. **Open a new terminal window.** Existing shells don't pick up
   PATH changes; a fresh one does.
2. **Re-run the install** from the app: *Settings → Developer Tools →
   sas CLI → Install* (or *Reinstall* if it's stale).
3. **Skip the CLI entirely** and call the local HTTP API directly:
   ```bash
   curl -s -X POST http://localhost:7655/api/v1/execute \
     -H 'Content-Type: application/json' \
     -d '{"action":"scene_create","params":{"name":"Verse"}}'
   ```
   Every CLI command maps one-to-one to a `POST /api/v1/execute`
   request; option 2 below (MCP) and option 3 (HTTP-direct) both
   work without any CLI install.

**Windows / Linux users**: the CLI auto-installer is macOS-only
today. Drive the app via the HTTP or MCP paths below; they work
uniformly across platforms.

### 2. MCP-capable agents → use the MCP tool server

**Examples:** Cursor Agent, Claude Desktop, any MCP client.

Studio runs a native MCP server in-process (SSE on port 19100) that exposes the
same tool surface. Connect your MCP client to it; the tools register
automatically. See [For agents](./for-agents.md) for per-client setup.

### 3. HTTP-direct → use the local REST API

**Examples:** Python notebooks, curl scripts, custom web UIs.

Every tool is callable via `POST /api/v1/execute` on `localhost:7655`.
Stream events via SSE on `/api/v1/events/stream`. This is what both the
CLI and the MCP server wrap.

## What an agent has to work with

- **A six-verb plan-as-artifact loop**:
  [`inspect → plan → validate → apply → preview → undo`](./plan-loop.md).
  Every mutation begins life as a typed JSON Plan the agent can read,
  edit, and validate before touching the engine. An applied plan is one
  undo step (`user_undo` reverts it).
- **More than 300 typed tools**: scene/track CRUD, FX, MIDI generation, transport,
  composition, arrangement, lyrics, rendering, samples, export, goals. Every tool has a
  4-section description (`WHEN TO USE` / `WHEN NOT TO USE` / `INPUTS` /
  `OUTPUTS`) the agent reads to pick the right one.
- **What is installed, before any project is open**: `plugin_list` names
  the app's panel plugins (`plugin_get_skills` says what each one offers an
  agent), and `list_effects` lists the effect plugins installed on this
  machine, the same list the FX pickers show, with the `pluginId` that
  `fx_add_plugin` takes. None of them needs an open project.
- **Composite tools** that wrap multi-step flows: `compose_scene`,
  `compose_contract`, `add_instrument`, `generate_track`, `play_scene`.
- **[Arrangement tools](./for-agents.md#arrangement-tools)**: the
  `arrangement_*` tools lay your scenes out as a song, edit it, mute and
  solo its tracks, add effects, match its scene levels, loop it, play it,
  export it and sync it, the same things you do in [Arrange mode](/arrange/).
- **[A list of what this release does not do yet](./for-agents.md#the-new-engine-6-0-preview)**:
  Studio 6.0 is a preview on the new audio engine. `app_preview_limitations`
  names what is not ported yet (recording, cloud sync, arrangement effects,
  takes and Match scene levels, among others), and a tool that cannot run here
  answers `unsupported_in_core_project` instead of failing silently.
- **[Goals and memory](./for-agents.md#goals-and-memory)**: a request that
  takes many steps becomes a goal kept with the project (the user's words, what
  "done" means, the decisions made, what to remember), so any agent can pick it
  up later from a short briefing.
- **[Measure and verify](./for-agents.md#measure-and-verify)**: `sas_measure`
  reads a scene's tempo, key, loudness, clipping and parts from an honest
  render, and `sas_verify_outcome` checks the work against the user's request
  before the agent says it's done.
- **[Visible commands](./for-agents.md#visible-commands)**: the `ui_*` tools
  have the app do things on screen the way a click does (select a scene, move a
  fader, press Play), so you can watch an agent work.
- **[Song lyrics](./for-agents.md#song-lyrics)**: the `lyrics_*` tools read and
  write the song's words section by section, the same words the arrangement's
  Lyrics tab shows.
- **[Runs and the intent log](./for-agents.md#runs-and-the-intent-log)**: every
  change records who made it, and a run collects an agent's work into one
  timeline you can review.
- **Failures that say what to do**: a refused call carries a `remediation`
  (older tools: a `suggestion`) with the reason and the fix, and where it
  matters a `retryable` flag that says whether the same call is worth making
  again. A
  busy moment, such as Play while tracks are being frozen or audio is
  rendering, is retryable; a lost race for the audio output, or an operation
  the audio engine doesn't offer, is not. See
  [When a tool fails](./for-agents.md#when-a-tool-fails).
- **[Async-by-default execution](./status-and-jobs.md)**: every
  state-mutating tool returns a `jobId` immediately and finishes in the
  background. Agents call `wait_for_job` (MCP) or `sas job wait` (CLI)
  before depending on the result. No more dropped sockets, no more
  silent in-flight state.
- **Typed domain events** streamed over SSE so agents (and the app UI)
  react to state changes in real time. Includes `jobProgress`,
  `jobComplete`, and `jobFailed` alongside business events like
  `scene:created` and `track:fx-changed`.
- **Idempotency keys** so retrying a failed call is safe: no duplicate
  tracks, no corrupted state.
- **Progressive disclosure**: about 100 tools are always visible (about
  70 of them scene-scoped, the in-app assistant's starting view); the rest
  are deferred and discoverable via `sas tool_search`. The CLI and the
  in-app chat-plugin agent share a single discovery filter, so adding a
  tool exposes it on both surfaces atomically.

## Quick start

```bash
# 1. Launch Signals & Sorcery Studio (the app must be running; the CLI is a thin
#    wrapper around a local HTTP server that only exists while the app is up).
#
# 2. On macOS first launch the app offers to install `sas` to your PATH;
#    approve the admin prompt. If you skipped it, open:
#       Settings → Developer Tools → sas CLI → Install
#    Then open a NEW terminal window so your shell picks up the PATH change.

# 3. Verify health
sas health                    # is the API server reachable?
sas status                    # engine, database, sign-in, open project

# 4. See what you can do
sas list-actions
sas help compose_scene

# 5. Kick off async work. Every state-mutating tool returns a jobId.
JOB=$(sas make beat --vibe "lo-fi 90 BPM" --json | jq -r '.data.changes.jobId')
sas job wait "$JOB" --timeout 180   # block until done
```

**Can't run `sas`?** The CLI isn't strictly required; everything it
does is a wrapper around `POST http://localhost:7655/api/v1/execute`.
If the CLI install failed or you're on Windows/Linux, use `curl`:

```bash
# Same as `sas health`
curl -s http://localhost:7655/api/v1/health

# Same as `sas list-actions`
curl -s http://localhost:7655/api/v1/actions | jq

# Same as `sas scene_create --name Verse`
curl -s -X POST http://localhost:7655/api/v1/execute \
  -H 'Content-Type: application/json' \
  -d '{"action":"scene_create","params":{"name":"Verse"}}' | jq
```

Then either:
- **Go manual:** write the bash yourself and call `sas` as needed.
- **Point an agent at it:** open Claude Code in a terminal, tell it what
  you want, let it discover tools with `sas help <name>`.

## Where to next

- **[Plan-as-artifact loop](./plan-loop.md)**: the six-verb pattern
  (`inspect → plan → validate → apply → preview → undo`), Plan schema,
  and checkpoint contract. **Start here if you're an agent.**
- **[Status & async jobs](./status-and-jobs.md)**: the universal async
  job contract: `sas health` / `sas status`, the `/api/v1/jobs*`
  endpoints, SSE `jobProgress`/`jobComplete`/`jobFailed` events, the
  `wait_for_job` MCP tool, and the list of async-wrapped tools. **Read
  this if you're writing scripts or agents that mutate state.**
- **[CLI reference](./cli-reference.md)**: `sas` install, flags, exit
  codes, argument conventions, every verb.
- **[Capability tools](./capability-tools.md)**: filesystem + shell
  access from the agent, gated by per-call user consent and consent classes.
- **[Examples](./examples.md)**: worked bash scripts for common flows.
- **[For agents](./for-agents.md)**: integration notes for Claude Code,
  OpenClaw, Cursor, Claude Desktop, and custom MCP clients.
