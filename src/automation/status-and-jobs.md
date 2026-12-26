---
sidebar: auto
title: Status & async jobs
---

# Status & async jobs

Every state-mutating tool in Signals & Sorcery Lab now runs as an **async job**.
The HTTP call returns immediately with a `jobId`; the work continues in the
background; you (or your agent) poll or long-poll for the result. This page
covers the full contract (the endpoints, the CLI verbs, the MCP tools, and
the SSE event stream) plus how to read the structured status envelopes.

## Why async

Long-running tools (`compose_scene`, `make_beat`,
`sas_split_stems`, `export_audio`, `dsl_generate_midi`, …) routinely take
30 – 120 s. Pre-async, agents waited on a single HTTP socket and got killed
by 30 s subprocess timeouts while the workflow finished invisibly on the
server. The agent then acted on stale state.

The async wrapper is a single fix:

1. The tool returns `{ jobId, status, operation }` in **under a second**.
2. The workflow keeps running.
3. The caller polls (`sas jobs wait <id>` / `GET /jobs/:id/wait`) or
   subscribes (SSE) for terminal state.
4. Downstream tools that depend on the work block on the `jobId` first.

The contract is identical across CLI, HTTP, MCP, and the in-app chat-plugin.

## The agent recovery rule

> **If any tool response carries `changes.jobId`, you MUST call
> `wait_for_job` (or `sas jobs wait`) before invoking any tool that depends
> on that result.**

The async tool's response also includes a `nextSteps` array whose first
entry is the `wait_for_job` call pre-substituted with the job id; agents
that follow `nextSteps` are async-correct by construction.

## Quick start

```bash
# 1. Liveness check: does the API server respond?
sas health
# → { "status": "ok", "timestamp": "2026-05-13T…" }

# 2. Kick off async work. The tool returns a jobId immediately.
JOB=$(sas make_beat --vibe "punchy 4-bar techno" \
  | jq -r '.changes.jobId')
echo "Job: $JOB"

# 3. Block until the job reaches a terminal state.
sas jobs wait "$JOB" --timeout 120000
# Exits 0 when the job completed, 1 when it failed or is still running.

# 4. Or peek without blocking.
sas jobs get "$JOB"

# 5. Or list everything running.
sas jobs list --status running
```

## CLI surface

Two commands matter here: `sas health`, and the `sas jobs` family for async
jobs.

### `sas health`: is the API up?

```bash
sas health
# { "status": "ok", "timestamp": "2026-05-13T13:24:55.000Z" }
```

Hits `GET /api/v1/health`. Exits `0` on success and `1` when the
app can't be reached.

If `sas health` fails, launch the app and retry. The CLI is a thin HTTP client; it
needs the in-app API server (`localhost:7655`) to be listening.


### `sas jobs`: manage running jobs

```bash
sas jobs list                          # every job, newest first
sas jobs list --status running         # filter by status
sas jobs list --status failed          # …
sas jobs get <jobId>                # one job's full state
sas jobs wait <jobId> [--timeout 300000]  # long-poll until terminal
sas jobs cancel <jobId>                # cancel a running job
```

| Subcommand | HTTP equivalent | Notes |
|---|---|---|
| `sas jobs list` | `GET /api/v1/jobs[?status=…]` | Newest-first JobState array |
| `sas jobs get <id>` | `GET /api/v1/jobs/:id` | One job; `404` if unknown |
| `sas jobs wait <id>` | `GET /api/v1/jobs/:id/wait?timeout=<ms>` | Long-poll; returns when terminal |
| `sas jobs cancel <id>` | `POST /api/v1/jobs/:id/cancel` | `404` if unknown or already terminal |

Status values: `queued`, `running`, `completed`, `failed`, `cancelled`.

Filtering accepts any of those literal strings: `--status queued`,
`--status running`, `--status completed`, `--status failed`,
`--status cancelled`.

### Exit codes

| Code | Meaning |
|---|---|
| `0` | Success; for `sas jobs wait`, the job completed |
| `1` | The tool failed or the app isn't running; for `sas jobs wait`, the job failed, was cancelled, or was still running at the timeout |
| `2` | Bad input; nothing was sent |

To tell a failed job from one that is still running, ask for its state:

```bash
if sas jobs wait "$JOB" --timeout 120000 > /tmp/job.json; then
  echo "Job completed"
else
  sas jobs get "$JOB" | jq -r '.status'   # failed, cancelled or running
fi
```

## HTTP endpoints

Every CLI verb is a thin wrapper over a stable HTTP route on
`http://localhost:7655/api/v1`. Hit them directly from Python, curl, or any
HTTP client.

### `GET /api/v1/health`: liveness

```bash
curl -s http://localhost:7655/api/v1/health
# { "success": true, "data": { "status": "ok", "timestamp": "…" } }
```

The simplest "is the server up?" probe. Returns immediately, no engine
RPC.

### `GET /api/v1/status`: service by service

```bash
curl -s -H "Authorization: Bearer $SAS_API_TOKEN" http://localhost:7655/api/v1/status
# { "success": true, "data": { "api": {"ok": true}, "engine": {"ok": true, "connected": true},
#   "database": {"ok": true}, "auth": {"ok": true, "signedIn": false},
#   "project": {"ok": true, "name": "My Song", "id": "…"} } }
```

Every check is a quick look (the engine is never started by it), and one
failing check never hides the others. With no project open, `project` reads
`{"ok": false, "bound": "none"}`.

### `GET /api/v1/jobs`: list jobs

```bash
curl -s 'http://localhost:7655/api/v1/jobs'
curl -s 'http://localhost:7655/api/v1/jobs?status=running'
```

Returns `{ success: true, data: JobState[] }` newest-first.

### `GET /api/v1/jobs/:id`: one job

```bash
curl -s "http://localhost:7655/api/v1/jobs/$JOB"
# { "success": true, "data": { id, operation, status, progress, … } }
```

Returns `404` if the job id is unknown (e.g. expired from in-memory store).

### `GET /api/v1/jobs/:id/wait?timeout=<ms>`: long-poll

```bash
curl -s "http://localhost:7655/api/v1/jobs/$JOB/wait?timeout=60000"
```

Blocks server-side until the job reaches `completed` / `failed` /
`cancelled`, then returns its final state. If `timeout` elapses first (or the
job id is unknown), the server returns HTTP `408` with an error message;
read the job's current state with `GET /api/v1/jobs/:id`. Default timeout:
300 000 ms (5 min).

### `POST /api/v1/jobs/:id/cancel`: cancel

```bash
curl -s -X POST "http://localhost:7655/api/v1/jobs/$JOB/cancel"
# { "success": true, "data": { "cancelled": true } }
```

Transitions the job to `cancelled` only if it hasn't reached a terminal
state. `404` otherwise.

### `POST /api/v1/execute`: invoke a tool

```bash
curl -s -X POST http://localhost:7655/api/v1/execute \
  -H 'Content-Type: application/json' \
  -d '{"action":"make_beat","params":{"vibe":"chill lo-fi"}}'
```

Returns an `OperationResult` envelope. When the tool is async-wrapped,
the response includes `changes.jobId`; call `wait_for_job` (or
`/jobs/:id/wait`) before assuming the work is done.

## SSE event stream

Subscribe to a live event feed via `GET /api/v1/events/stream`:

```bash
sas events stream
# {"event":"mutation","data":{"action":"make_beat","result":{…},"timestamp":…}}
# {"event":"jobProgress","data":{"jobId":"…","percent":42,"message":"Generating drums…"}}
# {"event":"jobComplete","data":{"jobId":"…","result":{…}}}
# {"event":"jobFailed","data":{"jobId":"…","error":"…"}}
# {"event":"domainEvent","data":{"type":"scene:created","sceneId":"…"}}
```

| SSE event | Payload | When |
|---|---|---|
| `mutation` | `{ action, result, timestamp }` | Any `/execute` call (success or failure) |
| `jobProgress` | `{ jobId, percent, message? }` | A wrapped tool called `reportProgress(pct, msg)` |
| `jobComplete` | `{ jobId, result }` | Async job reached `completed` |
| `jobFailed` | `{ jobId, error, remediation? }` | Async job reached `failed` |
| `domainEvent` | Typed business event (e.g. `scene:created`) | State changed in the engine or DB |

Use SSE when you want real-time progress without polling: a GUI progress
bar, a Slack notification on failure, a live dashboard. Use polling (`sas
jobs wait`) when you just want the final answer.

Subscribe with curl or `sas events stream`; filter with `grep`:

```bash
sas events stream | grep -E 'jobProgress|jobComplete|jobFailed'
sas events stream | jq 'select(.event == "jobProgress") | .data'
```

## The job envelope

Every `JobState` returned by the endpoints has this shape:

```jsonc
{
  "id": "job_01HN…",            // uuid
  "operation": "make_beat",      // tool name
  "status": "running",           // queued|running|completed|failed|cancelled
  "progress": 42,                // 0-100, optional
  "progressMessage": "Generating drums…",
  "startedAt": "2026-05-13T13:24:55.000Z",
  "completedAt": null,           // ISO string once terminal
  "error": null,                 // error string when status='failed'
  "metadata": {                  // tool-supplied correlation hints
    "projectId": "…",
    "sceneId": "…"
  },
  "dependsOn": null,             // optional jobId array
  "result": null,                // workflow output, present when 'completed'
  "elapsedMs": 12345
}
```

`result` carries the original tool's `changes`/`data` payload, the same
shape it would have returned synchronously pre-async. Read it from
`sas jobs wait`, `sas jobs get`, or the `jobComplete` SSE event.

### Job dependencies (`dependsOn`)

A job may declare `dependsOn: [otherJobId, …]`. It stays in `queued` state
until every dependency reaches `completed`. If a dependency `fails` or is
`cancelled`, the dependent job auto-fails with a cascade reason. This is
how composite tools (e.g. `generate_scene_midi_bulk`) coordinate per-track
generation without exposing the orchestration to callers.

## MCP: `sas_wait_for_job` and the async tools

MCP clients have a top-level tool for this, **`sas_wait_for_job`**: pass
the `jobId` (and optionally `timeoutMs`, default 5 minutes). It returns the
finished job, or the job's current state if it hasn't finished yet.

The registered tool **`wait_for_job`** works too, through the meta-tool
`sas_run`:

```jsonc
// MCP tool call
{
  "tool": "sas_run",
  "params": {
    "action": "wait_for_job",
    "params": { "jobId": "job_01HN…", "timeoutSeconds": 60 }
  }
}
```

`wait_for_job` polls the JobManager every 250 ms and returns when the job
reaches terminal state, or after `timeoutSeconds` (default 25, capped at
60). On timeout it returns `success: true` with `status: 'running'` and
`stillWaiting: true`. That's **not an error**; the agent retries.

Among the six default MCP primitives, **`sas_apply_plan`** is the one that
returns an async `jobId`. Other primitives (`sas_inspect`,
`sas_create_plan`, `sas_validate_plan`, `sas_render_preview`,
`sas_undo`) are fast enough to stay synchronous. Tools reached
via `sas_run` follow the wrapped-tool contract below.

## Which tools are async-wrapped

Wrap status (May 2026):

| Category | Wrapped tools |
|---|---|
| **Scene composition** | `scene_create`, `create_project`, `compose_contract`, `make_beat` |
| **MIDI generation** | `dsl_generate_midi`, `dsl_generate_drums`, `generate_scene_midi_bulk` |
| **Revision** | `revise_track`, `revise_scene` |
| **FX** | `dsl_load_fx_chain`, `dsl_shuffle_preset` |
| **Rendering & export** | `export_audio`, `arrangement_export` |
| **Arrangement** | `arrangement_start` |
| **Audio analysis** | `sas_analyze_audio`, `sas_split_stems` |
| **Sample library** | `scan_audio_directory`, `import_samples_by_criteria` |
| **Planning** | `sas_apply_plan` |

Synchronous tools (read-only or sub-second) include `sas_inspect_*`,
`sas_create_plan`, `sas_validate_plan`, `summarize_project`,
`dsl_list_tracks`, `dsl_track_mute`, `dsl_play`, etc. They return the
result directly, no `jobId`.

If you're unsure whether a tool is async, look at its response: if
`changes.jobId` is present, treat it as async.

## Worked example: Python

```python
import requests, time

API = "http://localhost:7655"

def execute(action, **params):
    r = requests.post(f"{API}/api/v1/execute",
                      json={"action": action, "params": params})
    r.raise_for_status()
    return r.json()["data"]

def wait(job_id, timeout_ms=120_000):
    """Long-poll until terminal."""
    r = requests.get(f"{API}/api/v1/jobs/{job_id}/wait",
                     params={"timeout": timeout_ms},
                     timeout=(timeout_ms + 5000) / 1000)
    return r.json()["data"]

# 1. Kick off async work.
res = execute("make_beat", vibe="chill lo-fi", sceneName="Verse")
job_id = res["changes"]["jobId"]
print(f"Job: {job_id}")

# 2. Block until terminal.
final = wait(job_id, timeout_ms=120_000)
if final["status"] == "completed":
    print(f"Done in {final['elapsedMs']}ms")
    print("Result:", final["result"])
elif final["status"] == "failed":
    print("FAILED:", final["error"])
elif final.get("stillWaiting"):
    print("Still running, re-poll")
```

## Worked example: bash

```bash
#!/usr/bin/env bash
set -euo pipefail

# Compose a scene asynchronously, render it, wait again.
SCENE=$(sas compose_scene \
  --description "moody dub techno" \
  --scene-name "Intro" \
  --bar-length 8 \
  --json '{"tracks": [
    {"name":"Bass","role":"bass","prompt":"deep sub"},
    {"name":"Kick","role":"kicks","prompt":"laid back 90 BPM"}
  ]}' \
 )

# compose_scene returns a jobId; block before downstream calls.
JOB=$(echo "$SCENE" | jq -r '.changes.jobId')
sas jobs wait "$JOB" --timeout 180000

# Now safe to export. export_audio is also async; the app asks you first.
RENDER=$(sas export_audio --scene-name "Intro" --output ~/Desktop/intro.wav)
RJOB=$(echo "$RENDER" | jq -r '.changes.jobId')
sas jobs wait "$RJOB" --timeout 300000

echo "Composed and rendered."
```

## Troubleshooting

**`sas jobs wait` ends at once with exit 1**
The CLI's `--timeout` is in **milliseconds**: `--timeout 60` waits 0.06 s,
`--timeout 60000` a minute. If the time is right, the job has failed or its id
is unknown: `sas jobs get <id>` tells which.

**`/api/v1/jobs/:id` returns 404 for a job I just kicked off**
Jobs live in-memory inside the app process. Completed jobs are
garbage-collected after ~1 h, and **all jobs are lost on app restart**. If
you need persistent results, capture them from `sas jobs wait` while the
app is alive.

**A job is stuck in `queued` forever**
It's waiting on a `dependsOn` that hasn't completed. Inspect with
`sas jobs get <id>` and look at `dependsOn`; chase those job ids with
`sas jobs list` to see which dependency is blocking.

**My downstream tool fails saying "track not found" but the upstream job's
`changes` showed a `trackId`**
You skipped `wait_for_job`. The upstream call returned a `jobId`; the
track wasn't created until later. Always block on the `jobId` before
running a tool that depends on the work.

**`sas events stream` keeps disconnecting**
SSE connections drop on app restart and through some reverse-proxy
configurations. The stream is fire-and-forget; restart the subscriber on
disconnect. The polling endpoints (`/jobs/:id`, `/jobs/:id/wait`) are the
durable option when reliability matters.

## See also

- [CLI reference](./cli-reference.md): every `sas` verb in detail.
- [For agents](./for-agents.md): integration patterns for Claude Code,
  Cursor, Claude Desktop, and custom MCP clients.
- [Plan-as-artifact loop](./plan-loop.md): the recommended six-verb
  pattern: `inspect → plan → validate → apply → preview → undo`. `apply`
  is async-wrapped, so plan execution follows the same `wait_for_job`
  rule.
