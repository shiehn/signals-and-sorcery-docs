# Signals & Sorcery Studio 6.0.1 (preview)

Signals & Sorcery Studio runs on its own new audio engine. It is a preview: the list below names what it does not do yet. Porting continues after this release.

## What's new in 6.0.1

- **A new name.** The app is now called Signals & Sorcery Studio: in its windows, menus, About box and installer, and in the command-line tool and the Ableton Live extension. The app stays where it is installed, and your projects, settings and other data are unchanged.
- **Steady bus meters.** The level meters on each panel's bus keep a fixed height, so the panel no longer shifts when levels appear or the clip warning lights up.
- **Engine fix.** Fixes a rare case where the engine could signal an unrelated process after a plugin host exited.

## Requirements

- macOS 13 or later, Apple silicon.

## Licence

Some built-in audio processing (mixer levels, fades, the sampler, the compressor) is adapted from Tracktion Engine's GPL-3.0 code, so this release is licensed GPL-3.0. Tracktion and JUCE are no longer bundled or linked. We are rewriting those parts from scratch.

## Not in this preview yet

- **Recording.** Recording is coming in the next update. This preview cannot record audio or use the microphone: the Recorder panel, auto-set input gain, latency calibration, choosing an input device, input gain, input monitoring and the input level meter are off.
- **Sample library.** Downloading sample packs and importing your own packs into the library are not available yet. Import a file straight into the project instead.
- **Arranger cloud.** Syncing, sharing and pushing the arrangement to the cloud (and cloud drafts and proposals) are not available yet. Play, edit and export the arrangement on this Mac instead.
- **Arrangement treatments, takes and Match.** Placing treatments, choosing takes and Match scene levels in the arrangement are not available yet.
- **Ableton Live hand-off.** Sending scenes or the arrangement to Ableton Live is not available yet. Export audio instead.
- **Parameter sweeps.** Sweeping an instrument or effect parameter over a scene is not available yet.
- **Output routing.** Everything plays on outputs 1-2 of one output device. Other output pairs, more than one device at once, following the system default device and changing the buffer size are not available yet.
- **Restore points.** Named restore points (checkpoints) are not available yet. Undo and Redo keep one history that survives reopening a project.
- **Project export to one file.** Exporting a project as a single file is not available yet. Save As makes a copy of a project.
- **Projects from earlier versions.** Projects made with version 5.1 and earlier (.sasproj) do not open in this preview.
- **Some agent tools.** Some agent tools for the old music database (database queries, out-of-sync track checks and undoing a plan step by step) do not apply to this project format. Agents read the project and undo a plan as one step instead.

## Removed

- **Deck B.** The second deck (Deck B, the performance deck) and the performance stack have been removed.

## Known issues

- **zod 3 advisory.** A bundled library (zod 3.x) has a published high-severity advisory with no 3.x fix. It is accepted for this preview; the move to zod 4 follows the release.
