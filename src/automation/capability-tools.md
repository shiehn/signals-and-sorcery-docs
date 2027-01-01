---
title: "Capability tools: filesystem & shell"
---

# Capability tools: filesystem & shell

The Signals & Sorcery Lab agent surface includes a small set of **capability
tools** that reach *outside* the music app: they read and write files
on your machine and run external commands like `ffmpeg`. They're how
the in-app chat-plugin agent fulfils requests like:

- *"What files are in my `~/Music` folder?"*
- *"Make a recording checklist at `~/Desktop/checklist.md` with these items."*
- *"Convert this WAV to MP3 with ffmpeg."*
- *"Install ffmpeg."*

Every capability tool is gated by a **per-call consent dialog**. The
agent never accesses your filesystem or runs a shell command without
you explicitly approving each operation in a modal.

## The consent contract

When the agent calls a capability tool, you see a native dialog showing:

- **What the agent wants to do** ("Read directory", "Write file", "Run shell command").
- **A short reason** the agent provided.
- **The exact details**: full path, args list, byte counts, timeout, cwd. Args are shown as a list (`["-i", "in.wav", "out.mp3"]`), never concatenated into a shell string.

You click **Allow** or **Cancel**. Cancel returns a structured failure
to the agent; it can ask you a different way or move on.

**No persistent allowlist.** Every call prompts every time. There is no
"always allow" setting, and an agent can never grant itself consent.

### Consent classes

Each tool that needs your consent belongs to a **consent class**, and the app
checks the class before the tool runs:

| Class | Tools here |
|---|---|
| `read_local` | `fs_list_directory`, `fs_read_file`, `fs_search` (other tools that read your own files outside the project, such as audio analysis of a file you name, are in it too) |
| `destructive` | `fs_write_file` |
| `shell` | `shell_exec` |

The full list of classes is `download`, `install`, `paid`, `destructive`,
`shell`, `screen`, `web`, `read_local` and `capture`. Each tool's entry in
`/api/v1/actions` names its `consentClass`, and `GET /api/v1/consent` shows the
classes and the current policy (read-only).

For a scripted or headless launch (an evaluation run, a CI job), the app can be
started with `SAS_HEADLESS_CONSENT`, for example
`SAS_HEADLESS_CONSENT="allow:read_local;deny:shell,destructive"`: an allowed
class runs without the dialog, a denied class is refused before the tool runs.
A class in both lists is denied, and `paid` always asks. Without it, every call
shows the dialog, as above. Every consent decision is recorded in the app's
intent log.

## Tools

### `fs_list_directory`

List a directory's contents.

```bash
sas fs_list_directory --path ~/Music
sas fs_list_directory --path ~/Documents --depth 2
```

| Input | Notes |
|---|---|
| `path` | Required. `~` and `~/` expand to your home directory. |
| `depth` | Optional integer 1–3, default 1. |
| `maxEntries` | Optional cap, default 1000. |

Returns `{ resolvedPath, entries: [{ name, type, size?, modifiedMs? }], truncated }`.

### `fs_read_file`

Read a text file.

```bash
sas fs_read_file --path ~/Desktop/notes.md
sas fs_read_file --path ~/notes.md --max-bytes 1000000
```

| Input | Notes |
|---|---|
| `path` | Required. Tilde-expanded. |
| `maxBytes` | Optional cap, default 1 MB. Files larger than this are rejected without prompting (`error: "too_large"`). |

Returns `{ resolvedPath, size, content }`.

### `fs_search`

Recursive name/glob search.

```bash
sas fs_search --root-path ~/Music --name-pattern "*.wav"
sas fs_search --root-path ~/Documents --name-pattern todo
```

| Input | Notes |
|---|---|
| `rootPath` | Required. Tilde-expanded. |
| `namePattern` | Required. Supports `*` and `?` globs; otherwise case-insensitive substring. |
| `extensions` | Optional `["wav","mp3"]` allowlist. |
| `maxResults` | Optional cap, default 100. |

Searches up to 6 folder levels below `rootPath`. Returns
`{ resolvedRoot, matches: [{ path, size, modifiedMs }], truncated }`.

### `fs_write_file`

Create, overwrite, or append a text file. Atomic write: produces a
`.tmp` sibling then renames.

```bash
sas fs_write_file --path ~/Desktop/todo.md --content "..."
sas fs_write_file --path ~/notes.txt --content "hello" --mode append
```

| Input | Notes |
|---|---|
| `path` | Required. Tilde-expanded. Parent directories created if missing. |
| `content` | Required string. (For binary writes, use a different tool.) |
| `mode` | Optional, `"overwrite"` (default) or `"append"`. |

If the target file exists, the consent dialog warns explicitly that the
file will be **overwritten and its current contents lost**, with the
existing file size shown.

Returns `{ resolvedPath, bytesWritten, mode, replacedSize? }`.

### `shell_exec`

Run an external command. Uses `execFile`-style invocation: args are
passed positionally to the OS, never through a shell interpreter.
This means there is **no shell-injection vector**: even if the agent
tries to pass `; rm -rf /` as an arg, it lands as a literal arg to the
named command, which almost certainly errors out.

```bash
sas shell_exec --json '{"command":"ffmpeg","args":["-version"]}'
sas shell_exec --json '{"command":"brew","args":["install","ffmpeg"]}'
```

`args` is an array, so pass the whole input as JSON with `--json-body`
(the global `--json` flag only switches the output to JSON), or give the
array as JSON to the generated command:
`sas shell_exec --command ffmpeg --json '{"args": ["-version"]}'`.

| Input | Notes |
|---|---|
| `command` | Required. Executable name (on `PATH`) or absolute path. |
| `args` | Optional `string[]`. No shell parsing. |
| `cwd` | Optional working directory. Tilde-expanded. |
| `timeoutMs` | Default 30 s; max 10 min. Process killed (`SIGKILL`) on timeout. |
| `maxOutputBytes` | Default 1 MB; stdout/stderr beyond this is truncated and a `truncated: true` flag returned. |

Returns `{ command, args, cwd, exitCode, stdout, stderr, durationMs, truncated }`.

A non-zero exit code is reported with `success: true`; the agent has
the exit code and decides whether to retry. Only timeouts, spawn
failures, a cancelled consent dialog and the deny list below return
`success: false` (with `error` set to `timeout`, `consent_denied` or
`denied_by_safety_rule`).

#### Built-in safety: the deny list

A short pre-consent denylist refuses obviously-malicious commands
**before any dialog fires**:

- `rm -rf /` or `rm -rf ~`
- `dd of=/dev/sda` (and any raw block device)
- `mkfs*` (any filesystem reformat tool)
- The classic fork bomb (`:(){ :|:& };:`)
- On Windows: `format`, `cipher /w`, a recursive `rd /s` or `del /s`
  of a drive root through `cmd`, and `Remove-Item -Recurse -Force` of a
  drive root through `powershell` or `pwsh`

If you ever need to run one of these legitimately, you'll have to do it
outside the chat-plugin.

## What these tools refuse

Each answers `success: false` with one of these in `error`. Nothing was read,
written or run, except after a `timeout`.

| `error` | Tools | Why, and what to do |
|---|---|---|
| `consent_denied` | all | The user pressed Cancel, or the policy denies the class. Ask what they want instead |
| `denied_by_safety_rule` | `shell_exec` | The command is on the [deny list](#built-in-safety-the-deny-list). No dialog was shown |
| `timeout` | `shell_exec` | It ran longer than `timeoutMs` and was ended. What it did until then stays; `changes` has its output so far |
| `write_inside_core_package` | `fs_write_file`, `shell_exec` | The path is inside the open project's own folder (`.sasproject`), which only the engine writes. For `shell_exec` the working folder and every argument count, also for a command that only reads. No dialog was shown. Use a path outside it, or change the project with its tools |
| `too_large` | `fs_read_file` | More than `maxBytes`; `changes.size` says how much. Pass a larger `maxBytes` |
| `not_a_file` | `fs_read_file`, `fs_write_file` | The path is a folder or something else |
| `missing_path`, `missing_command`, `invalid_args`, `invalid_content`, `invalid_mode` | the one called | A field is missing or of the wrong kind |

A path that doesn't exist, or that the app may not open, gives the operating
system's own words in `error`. How refusals look in all tools:
[When a tool fails](./for-agents.md#when-a-tool-fails).

## Tools the v1 surface deliberately omits

| Not included | Why |
|---|---|
| `fs_delete` | No good undo path without a trash-folder mechanism. The agent doesn't get to delete files in v1. |
| `package_install` (wrapper) | Already covered by `shell_exec("brew", ["install", "X"])`. Keeping a single consent surface is cleaner than two parallel paths. |
| Persistent "always allow" allowlist | v1 design choice: always-prompt. Will revisit based on real friction. |

## How the consent dialog feels

For a read:

```
┌────────────────────────────────────────────────────────────┐
│  Read directory                                            │
│                                                            │
│  The chat-plugin agent wants to list the contents of a     │
│  directory on your machine.                                │
│                                                            │
│    path: /Users/you/Music                                  │
│    depth: 1                                                │
│    maxEntries: 1000                                        │
│                                                            │
│              [ Cancel ]   [ Allow ]   ← default            │
└────────────────────────────────────────────────────────────┘
```

For a shell call, the dialog uses warning styling and **Cancel is the
default button**; accidental `Enter` denies:

```
┌────────────────────────────────────────────────────────────┐
│  ⚠  Run shell command                                       │
│                                                            │
│  The chat-plugin agent wants to run an external command on │
│  your machine.                                             │
│                                                            │
│    command: ffmpeg                                         │
│    args: ["-i","input.wav","output.mp3"]                   │
│    cwd: (current process cwd)                              │
│    timeoutMs: 30000                                        │
│                                                            │
│              [ Cancel ]  ← default     [ Allow ]           │
└────────────────────────────────────────────────────────────┘
```

## Discovery from your agent

The capability tools are part of the default `/api/v1/actions` curated
surface. They're project-scoped, so the chat-plugin's scene-default
view (`?scope=scene`) doesn't list them by default; the chat-plugin
internally queries without a scope filter, so it sees them too.

```bash
# Confirm they're registered
sas list-actions | grep -E 'fs_|shell_exec'
```

"Project-scoped" here names the discovery view, not a need for an open
project. `plugin_list` sits in the same view and answers before any
project is open, as does the deferred `list_effects` (the effect plugins
installed on this machine).

If you're writing your own agent integration, just call these like any
other action. The consent dialog will pop on the user's machine; your
agent receives the structured result when they decide.
