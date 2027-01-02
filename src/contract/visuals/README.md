---
title: Pictures and video in a song (runepact.visual.v1)
description: The optional .sasplay extension that gives a scene its own picture or video, for authors of players and writers.
---

# Pictures and video in a song (`runepact.visual.v1`)

A [`.sasplay`](/contract/interactive/) song can say which picture or video belongs to each of its scenes. This is an
optional extension: **a player that does not know it plays the same song, with the same sound.** The extension is a
**draft**, like the format.

The definition is in the format's own repository: [runepact.visual.v1](https://github.com/signalsandsorcery/runepact-contract/blob/main/docs/extensions/runepact.visual.v1.md), with a schema and
examples that must pass and fail. This page explains it. Where the two differ, the definition is right.

## Where it works today

[Minstrel on the web](/minstrel/#songs-with-a-film) shows the pictures and the film. It loads them from the server the song
came from and from a few places of Signals & Sorcery's own, so **a film at any other address is not shown there yet**, and
the music site takes no films as an upload. A player of your own can choose other places. Studio has no button for films
yet: the fields are written into the song file after the export.

## The three promises

1. **The sound never depends on it.** The extension is listed in `extensionsUsed`, never in `extensionsRequired`. A writer
   that lists it as required makes a song that other players must refuse.
2. **The sound is the clock.** Video has no sound of its own, follows the music, and is never waited for. When it is late or
   missing, the player shows less: the loop, then the poster, then what it shows for a scene without pictures.
3. **Unknown is ignored.** A player skips a field it does not know, and treats a value it does not know as the default. A
   scene without the extension is normal, also beside scenes that have it.

## Where it stands in the file

The same object, under the key `"runepact.visual.v1"`, in three places:

| What it describes | Runepact 1.0 (`protocolVersion`) | Version 3 (`proposalVersion: 3`) |
|---|---|---|
| The whole song | top level | top level |
| A scene | on the entry in `nodes` | on the entry in `song.scenes` |
| The way from one scene to another | on the entry in `edges` | on the entry in `edits.treatments` |

## Fields

**The whole song**

| Field | Meaning | When absent |
|---|---|---|
| `stageAssets` | The large videos, by a name of your choice. At most 16 | no video, posters and loops only |
| `defaultJoinStyle` | `"dissolve"` or `"cut"`, for each way that says nothing itself | `"dissolve"` |
| `defaultDissolveTicks` | A hint for how long a dissolve takes. A player may choose its own length | the player's choice |

**A video in `stageAssets`**

| Field | Meaning |
|---|---|
| `uris` | Where it is: 1 to 4 addresses, tried in order. Each is `https`, or relative to the place the song came from. Required |
| `durationMs` | Its length. Needed when a scene has no `outMs` |
| `mime` | `video/mp4` or `video/webm` |
| `codecs`, `width`, `height`, `bytes` | What a player needs to choose before it loads |
| `gopMs` | The longest way between two key frames. 1000 or less, so that a jump is quick |
| `sha256` | The hash of the file, so that a publisher can check that the address still holds it. A player need not check it before it shows the video |

**A scene**

| Field | Meaning | When absent |
|---|---|---|
| `posterUri` | The address of a still picture | no still |
| `posterSha256` | The hash of the picture at `posterUri` | not checked |
| `nodeLoopUri` | The address of a short silent video for a small view | the poster |
| `nodeLoopSha256` | The hash of the video at `nodeLoopUri` | not checked |
| `focalPoint` | `[x, y]`, 0 to 1 from the top left: what stays in view when the picture is cropped | `[0.5, 0.5]` |
| `stage.asset` | A name from `stageAssets`. An unknown name: the scene has no video | |
| `stage.inMs`, `stage.outMs` | The part of the video that is this scene's. At least 100 ms | 0, and the video's end |
| `stage.tailHandleMs` | Footage after `outMs` that may be shown while the next scene comes in | 0 |
| `stage.overflow` | What to do when video and scene differ in length, see below | `"crossfade-loop"` |

Several scenes can share one video, each with its own part, or each have a video of its own.

**A way between two scenes:** `joinStyle`, `"dissolve"` or `"cut"`, and `dissolveTicks`, a hint like the one above.

## Video and scene of different length

- **`crossfade-loop`**: the part starts again from `inMs`, with a short fade. So a listener can stay in a scene for as
  long as they like.
- **`fit-rate`**: the video runs faster or slower so that it ends with the scene, between 0.75 and 1.25 times its speed.
  Outside of that, and while the listener stays, it loops as above.

Between two scenes, `dissolve` blends the pictures so that the new one is fully there when its scene begins. `cut`
changes the picture at that moment.

## Pictures stay outside the archive

The archive holds the sound and the manifest. Posters, loops and videos stand at addresses, in both formats. So the music
starts as early as before, and readers that refuse an unexpected file still take the song.

## For a writer: what to check

- Every `stage.asset` is a name in `stageAssets`.
- `outMs` is at least 100 ms after `inMs`, and `outMs` with `tailHandleMs` is not past the video's end.
- The song lists the extension in `extensionsUsed` when it uses it, and only then.

## For a player: whose addresses to load

An address in a song file is written by whoever made the song. Load it only from the place the song came from, or from
places you have chosen. Anything else tells a stranger who listens, and when.

## An example

Two scenes that share one video. The way between them is a cut, and the second scene's 9 seconds of video are fitted to
its 8 seconds of music.

```json
{
  "protocolVersion": "1.0.0",
  "workId": "night-train",
  "title": "Night Train",
  "ticksPerQuarter": 960,
  "entryNode": "platform",
  "extensionsUsed": ["runepact.visual.v1"],
  "runepact.visual.v1": {
    "defaultJoinStyle": "dissolve",
    "stageAssets": {
      "film": {
        "mime": "video/mp4",
        "codecs": "avc1.640028",
        "width": 1280,
        "height": 720,
        "durationMs": 20000,
        "gopMs": 1000,
        "bytes": 5242880,
        "sha256": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
        "uris": ["./visuals/film.mp4"]
      }
    }
  },
  "nodes": [
    {
      "id": "platform",
      "milliBpm": 120000,
      "meter": { "numerator": 4, "denominator": 4 },
      "lengthTicks": 15360,
      "realizations": [
        {
          "kind": "baked-audio",
          "busLayout": "stereo-master",
          "sampleRateHz": 48000,
          "assets": [
            {
              "assetId": "platform",
              "uri": "audio/platform.flac",
              "codec": "flac",
              "firstSample": 0,
              "frameCount": 384000,
              "sha256": "123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0"
            }
          ]
        }
      ],
      "runepact.visual.v1": {
        "posterUri": "./visuals/platform-poster.webp",
        "nodeLoopUri": "./visuals/platform-loop.mp4",
        "focalPoint": [0.5, 0.4],
        "stage": { "asset": "film", "inMs": 0, "outMs": 8000, "tailHandleMs": 2000 }
      }
    },
    {
      "id": "tunnel",
      "milliBpm": 120000,
      "meter": { "numerator": 4, "denominator": 4 },
      "lengthTicks": 15360,
      "realizations": [
        {
          "kind": "baked-audio",
          "busLayout": "stereo-master",
          "sampleRateHz": 48000,
          "assets": [
            {
              "assetId": "tunnel",
              "uri": "audio/tunnel.flac",
              "codec": "flac",
              "firstSample": 0,
              "frameCount": 384000,
              "sha256": "23456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef01"
            }
          ]
        }
      ],
      "runepact.visual.v1": {
        "posterUri": "./visuals/tunnel-poster.webp",
        "stage": { "asset": "film", "inMs": 10000, "outMs": 19000, "overflow": "fit-rate" }
      }
    }
  ],
  "edges": [
    {
      "id": "platform-to-tunnel",
      "from": "platform",
      "to": "tunnel",
      "quantization": { "kind": "bar" },
      "realizations": [{ "kind": "parametric-join", "curve": "hard-cut", "overlapTicks": 0 }],
      "runepact.visual.v1": { "joinStyle": "cut" }
    }
  ]
}
```

What a player does with it, by what it can:

| The player | What the listener gets |
|---|---|
| does not know the extension | the song |
| shows pictures, no video | the song, and each scene's poster |
| shows video | the song and the film. When the listener stays in the first scene, its 8 seconds loop |

In version 3 the scene's part is the same, with addresses:

```json
{
  "asset": "clip-scene-1",
  "displayName": "Intro",
  "bpm": 120,
  "lengthTicks": 15360,
  "runepact.visual.v1": {
    "posterUri": "./visuals/scene-1-poster.webp",
    "nodeLoopUri": "./visuals/scene-1-loop.mp4",
    "stage": { "asset": "film", "inMs": 0, "outMs": 8000 }
  }
}
```
