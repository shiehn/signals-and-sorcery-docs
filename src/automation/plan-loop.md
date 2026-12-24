---
sidebar: auto
title: The plan-as-artifact loop
---

# The plan-as-artifact loop

> *Do not expose a DAW as hundreds of low-level commands and hope the
> agent figures it out. Expose a small, typed, reversible, state-aware
> command surface that lets the agent inspect → plan → validate →
> preview → commit → undo.*

Signals & Sorcery Studio takes that pattern literally. Every mutation an agent triggers
begins life as a **typed JSON Plan**, a self-describing artifact the
agent can read, edit, validate against current state, hand to the
executor, and undo cleanly if the result misses the mark.

This page is the agent-facing reference. It covers when to use the loop,
the six verbs, the Plan and PlanValidationResult shapes, error recovery
via `suggestedFix`, and how undo works.

## When to use the loop

| Situation | Recommended path |
|---|---|
| Multi-step musical change ("make a beat", "add bass + drums + keys") | Plan loop |
| One-shot read ("what scenes exist?") | `sas_inspect_project` directly |
| One-shot mutation already covered by a composite (`compose_scene`) | Either. The creative shortcuts (`sas make_beat`, `revise_track`, `revise_scene`) run the loop for you, so the change is one undo step |
| Pure transport ("play", "stop") | Direct tool call (`sas dsl_play`). While tracks are being frozen, Play returns `FREEZE_IN_PROGRESS`; while audio is rendering, it fails with remediation `render_in_progress`. Both are retryable: wait, then call it again |
| Anything you might want to undo | Plan loop |
| State-dependent change ("revise the bass darker") | Plan loop; the validator catches missing preconditions |
| Arranging scenes into a song ("the chorus twice after the verse"), matching its scene levels ("the chorus is louder than the verse"), or choosing which take a section sings ("verse 3 should sing the first verse's words again") | The [arrangement tools](./for-agents.md#arrangement-tools) directly (`arrangement_normalize_kick_levels` for the levels, `arrangement_assign_takes` for a take; takes otherwise follow their section's position by themselves); they keep their own undo history (`arrangement_undo`) and never touch scenes or tracks. A scene's level is set like a fader, outside that history. Match scene levels and choosing takes are not in the 6.0 preview yet |
| A request that spans many turns, or that you must check before you report back | Keep a [goal](./for-agents.md#goals-and-memory) and resume it from `goal_briefing`; judge the result with [`sas_verify_outcome`](./for-agents.md#measure-and-verify) |

The non-loop tools are still there. The loop is a *higher-leverage* path
for changes the agent expects to think about: it forces a state check,
makes the whole change one undo step, and gives the agent a structured
preview of what would happen before the engine touches anything.

## The six verbs

```
        ┌───────────────────────────────┐
        │ sas_inspect_project           │  Read current state
        └──────────────┬────────────────┘
                       ▼
        ┌───────────────────────────────┐
        │ sas_create_plan               │  Intent → typed Plan
        └──────────────┬────────────────┘
                       ▼
        ┌───────────────────────────────┐
        │ sas_validate_plan             │  Schema + preconditions
        └──────────────┬────────────────┘
                       ▼
        ┌───────────────────────────────┐
        │ sas_apply_plan                │  Execute as one undo step
        └──────────────┬────────────────┘
                       ▼
        ┌───────────────────────────────┐
        │ sas_render_preview            │  Hear the result
        └──────────────┬────────────────┘
               miss    │    hit
               ┌───────┴───────┐
               ▼               ▼
           user_undo     next iteration
         (the plan undone)  (revise / add)
```

Every verb is read-only or reversible. The only step that writes is
`apply`, and the whole plan is one undo step.

## A worked example

```bash
# 1. See what we're working with
sas sas_inspect_project | jq .

# 2. Ask for a plan
sas sas_create_plan --intent "make a chill 4-bar lo-fi beat in A minor at 85 BPM" \
  | jq '{plan: .changes.plan}' > /tmp/lofi.plan.json

# 3. Sanity-check the plan against current state
sas sas_validate_plan --json "$(cat /tmp/lofi.plan.json)" | jq '.changes.validation'
# → { "valid": true, "preview": { "wouldCreate": { "scenes": 1, "tracks": 4 }, ... } }

# 4. Apply it: the whole plan is one undo step
JOB=$(sas sas_apply_plan --json "$(cat /tmp/lofi.plan.json)" | jq -r '.changes.jobId')
sas jobs wait "$JOB"
# → "Applied 5/5 steps as one undo step"

# 5. Listen
sas sas_render_preview | jq '.changes.audio.url'
# → "file:///.../render-cache/<hash>.wav"

# 6a. Happy with it? Iterate.
sas sas_create_plan --intent "make the keys jazzier" | jq '{plan: .changes.plan}' > /tmp/jazzier.plan.json
sas sas_apply_plan --json "$(cat /tmp/jazzier.plan.json)"

# 6b. Or undo the plan
sas user_undo
```

Every line is one `sas` invocation. No engine state-machine to track,
no manual cleanup if something goes wrong.

## The Plan shape

Plans are versioned JSON. The current schema is `plan_schema_version: 1`.

```jsonc
{
  // Stable id; agents key revisions by this.
  "id": "plan-scene_create-1714850000-abc123",

  // Free-text user-facing goal, mirrored from the user's input.
  "intent": "make a chill 4-bar lo-fi beat",

  // Top-level type tag. Determines validator branch + builder template.
  // One of: scene_create | scene_revise | track_revise | transition_create
  //       | mix_balance | render_preview | composite
  "type": "scene_create",

  // What the plan assumes at apply time. Validator checks before execution.
  "preconditions": {
    "project_bound": true,
    "scene_active": false,    // we're creating, not modifying
    "bpm": 85,
    "key": "A minor"
  },

  // Sequential steps. Each step's `outputs` may be referenced by later
  // steps via `${steps.<id>.outputs.<key>}` placeholders.
  "steps": [
    {
      "id": "plan-…0.scene_create",
      "type": "scene_create",
      "label": "Create scene 'lo-fi'",
      "inputs": { "name": "lo-fi" }
    },
    {
      "id": "plan-…1.dsl_track_create",
      "type": "dsl_track_create",
      "label": "Add bass track",
      "inputs": {
        "name": "Bass",
        "role": "bass",
        "sceneId": "${steps.plan-…0.scene_create.outputs.sceneId}"
      }
    }
    // … more steps
  ],

  // How to undo on partial failure. Default is checkpoint_undo.
  // compensate_per_step uses LIFO inverse hooks instead.
  // no_rollback is for pure-read plans.
  "rollback": { "strategy": "checkpoint_undo" },

  "metadata": {
    "created_at": "2026-05-04T15:00:00.000Z",
    "created_by": "cli",        // 'cli' | 'mcp' | 'workflow'
    "tool_origin": "make_beat", // composite that emitted the plan, if any
    "plan_schema_version": 1,
    "notes": "Free-form annotations from the agent"
  }
}
```

### Plan steps reference each other via `${steps.…}`

When `dsl_track_create` needs the `sceneId` produced by `scene_create`
earlier in the plan, it refers to it by step id:

```jsonc
{
  "id": "plan-…1.dsl_track_create",
  "type": "dsl_track_create",
  "inputs": {
    "name": "Bass",
    "role": "bass",
    "sceneId": "${steps.plan-…0.scene_create.outputs.sceneId}"
  }
}
```

The executor resolves these at run time, so plans stay deterministic
even before the engine has assigned IDs.

## The PlanValidationResult shape

`sas_validate_plan` answers with this under `.changes.validation`:

```jsonc
{
  "valid": false,
  "errors": [
    {
      // JSONPath into the offending Plan.
      "path": "$.preconditions.project_bound",
      // Stable error code for programmatic dispatch.
      "code": "missing_precondition",
      "message": "No project is bound — open or create one first.",
      // Concrete recovery: exactly what to call to unblock.
      "suggestedFix": { "tool": "list_projects", "args": {} }
    }
  ],
  "warnings": [
    {
      "path": "$.preconditions.bpm",
      "code": "tempo_drift",
      "message": "Plan asks for 90 BPM; scene is 85 BPM. Will use scene tempo."
    }
  ],
  "preview": {
    // Counts of net-new objects.
    "wouldCreate": { "scenes": 1, "tracks": 4, "clips": 4 },
    // Names/IDs modified in place.
    "wouldModify": { "tracks": [] },
    // Names/IDs deleted (high-risk).
    "wouldDelete": { "tracks": [] },
    // Aggregate risk: low ≤2 mods, no deletes; medium ≤5 mods OR creates;
    // high any delete OR ≥6 mods.
    "riskLevel": "medium",
    // Convenience flag: agents check before auto-applying.
    "requiresConfirmation": false
  }
}
```

Errors block `apply`. Warnings don't, but agents should surface them
to the user.

### Error and warning codes

| Code | Meaning | Typical `suggestedFix` |
|------|---------|------------------------|
| `missing_field` | A required Plan field is absent | None; fix the Plan |
| `unsupported_schema_version` | `metadata.plan_schema_version` isn't one this app reads | Re-create the plan with `sas_create_plan` |
| `empty_steps` | The Plan has no steps | None; re-plan |
| `duplicate_step_id` | Two steps share the same id | Regenerate ids; the convention is `${plan.id}.${idx}.${type}` |
| `unknown_step_type` | Step `type` not registered in ToolRegistry | None; the agent should pick a different action |
| `unresolved_reference` | `${steps.…}` placeholder references a non-existent step | Reorder steps; verify ids |
| `forward_reference` | A step refers to the output of a later step | Reorder steps |
| `unknown_output_key` | A `${steps.<id>.outputs.<key>}` names an output that step doesn't produce | Use an output the step returns |
| `missing_precondition` | A required `preconditions.*` flag isn't satisfied | Tool that creates the missing state (`list_projects`, `scene_activate`, …) |
| `scene_not_found` / `track_not_found` | The plan names a scene or track that doesn't exist | Inspect first, then use a real name or id |

Warnings (they don't block `apply`): `tempo_drift` (the plan's tempo
differs from the scene's) and `high_track_count` (the plan creates more
than 12 tracks).

## Error recovery via `suggestedFix`

The validator's `suggestedFix` is structured exactly like the Phase 3
`Remediation.mcp` shape, so an agent can pattern-match instead of
re-parsing the error message:

```bash
# Extract suggested fixes the agent would call next
sas sas_validate_plan --json "$(cat /tmp/plan.json)" | jq '.changes.validation.errors[].suggestedFix'

# Apply the first suggested fix automatically:
FIX=$(sas sas_validate_plan --json "$(cat /tmp/plan.json)" \
  | jq -c '.changes.validation.errors[0].suggestedFix // empty')
if [ -n "$FIX" ]; then
  TOOL=$(echo "$FIX" | jq -r .tool)
  sas "$TOOL" --json "$(echo "$FIX" | jq -c .args)"
  sas sas_validate_plan --json "$(cat /tmp/plan.json)"    # re-check
fi
```

The pattern is: **read errors → apply suggested fixes → re-validate →
repeat → apply when valid**. The agent never has to guess what state
the engine needs.

## Undo: the safety net

In Studio 6.0 every project runs on the new audio engine, which keeps **one
undo history** per project: every edit, the user's and the agent's, lands on
it, and it survives reopening the project. `apply` makes the whole plan **one
undo step**:

- `user_undo` (`sas user_undo`) reverts the plan in one go, and
  `user_redo` brings it back. `sas_history_list` shows
  the steps; the newest is what `user_undo` undoes.
- A plan that fails part-way is rolled back by undoing its step
  (`rollback.strategy` `checkpoint_undo`, the default). If someone else's edit
  landed in the middle, only the plan's own changes are undone and the reply
  says which steps were kept. `no_rollback` keeps the applied steps (one
  `user_undo` still reverts them), and `compensate_per_step` is refused.
- Named checkpoints are not in the 6.0 preview yet: `apply` makes none (a
  `--checkpoint-name` or `--skip-checkpoint` is reported as ignored).
- Inside an agent run (a plan in progress) `user_undo` is refused: make the
  inverse edit with the tool that made the change.

Files imported into the project and audio renders are not part of the undo:
renders are content-addressable and stay in the render cache, so a
`sas sas_render_preview` after an undo hits the cache when the state matches.

## Where each verb fits

### Read with `sas_inspect_project`

Before planning, the agent typically inspects state to ground its plan:

```bash
sas sas_inspect_project --include scenes --include tracks --include musical_context
```

Returns scenes, tracks, key/BPM/chord progression, and recent
history. Use this to fill in precondition fields when authoring a
plan by hand, or just to ground the agent's reasoning.

`inspect` reads the project. What is installed on the machine comes
from reads that need no project at all: `plugin_list` (the app's panel
plugins) and `list_effects` (the installed VST3/AU effects, each with
the exact `pluginId` that `fx_add_plugin` takes). Look an effect up
before you add it rather than guessing an id:

```bash
sas list_effects --query reverb
```

### Plan with `sas_create_plan`

```bash
sas sas_create_plan --intent "make a beat" | jq '{plan: .changes.plan}' > plan.json
```

The router maps the free-text intent to a `PlanType` and dispatches to
a builder. To override the router's guess:

```bash
sas sas_create_plan --intent "add a sub bass" --type track_revise | jq '{plan: .changes.plan}' > plan.json
```

### Validate with `sas_validate_plan`

Always validate before `apply`. Validation is fast (no engine RPCs); it
checks the schema, preconditions, step references, and that the scenes
and tracks a plan names exist.

### Apply with `sas_apply_plan`

```bash
sas sas_apply_plan --json "$(cat plan.json)"                        # one undo step
sas sas_apply_plan --json "$(cat plan.json)" --dry-run              # validate-only
```

Idempotent: re-running a partially-failed plan replays from the last
non-completed step. Step ids are deterministic so the executor can
resume safely.

### Hear with `sas_render_preview`

```bash
sas sas_render_preview                                # active scene, cache-friendly
sas sas_render_preview --scene-id Chorus --refresh    # a scene name or id; force re-render
sas sas_render_preview --track-id <trackId>           # bounce one track
```

Returns `audio.url`, `durationSeconds`, `cacheHit`, and `staleness`.
Per-track preview uses the C++ `trackIds` filter in `SceneRenderer.cpp`.

### Undo with `user_undo`

```bash
sas sas_history_list                           # the undo steps, newest first
sas user_undo                          # undo the newest step
sas user_redo                          # bring it back
```

Render cache entries are content-addressable and immutable, so
re-applying the same plan hits the cache. See
[Undo: the safety net](#undo-the-safety-net).

## Composite tools: same loop, less typing

The creative shortcuts `make_beat` (`sas make_beat`), `revise_track` and
`revise_scene` follow the same pattern under the hood: they emit a plan,
validate it, apply it as one undo step, and report. The other composites
(`compose_scene`, `compose_contract`, `add_instrument`, `play_scene`) call
the tools directly; their edits land on the same undo history.

Use composites when the workflow is well-trodden. Drop down to the
plan loop when:

- The agent needs to **show the user what it's about to do** before
  doing it.
- The agent needs to **edit a plan mid-flight** (e.g., swap one step's
  inputs).
- The agent is **iterating** ("preview, then revise, then preview
  again").
- The composite doesn't fit and you'd otherwise be writing 5+ shell
  lines.

## See also

- **[CLI reference](./cli-reference.md)**: full flag reference for
  every plan verb.
- **[Worked examples](./examples.md)**: runnable shell scripts
  including the plan loop.
- **[For agents](./for-agents.md)**: integration notes for Claude
  Code, OpenClaw, Cursor, and HTTP-direct.
- Source-of-truth Plan schema: [`agent-plan.ts`][types] in the S&S repo.

[types]: https://github.com/signalsandsorcery/studio/blob/main/sas-app/src/shared/types/agent-plan.ts
