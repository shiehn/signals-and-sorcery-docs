# Signals & Sorcery Studio 6.0.5 (beta)

Signals & Sorcery Studio 6.0.5 is the first Windows build on the new audio engine, which the macOS and Linux builds have as well: a beta for 64-bit Windows 10 and 11, with a standard installer. It follows version 5.1.0 on Windows. This release also makes stem splitting more dependable and explains problems more clearly. It is a beta: the list below names what it does not do yet. The [system requirements](https://signalsandsorcery.com/system-requirements/) say what your computer needs.

## What's new in 6.0.5

**A new name.** The app is now called Signals & Sorcery Studio.

**Studio on Windows.** Install it with the Windows installer (64-bit). The Windows installer is not signed, so Windows SmartScreen warns before the first start. VST3 plugins are found and load, and the app plays through your Windows audio output. On a Windows version older than 10, the installer stops and tells you what is needed instead of installing an app that cannot start.

**Audio advice for Windows.** "Open the sound settings" in Settings → Audio opens Windows Sound settings, and when Windows refuses or loses the audio output, the message points you to Windows Sound settings.

**Instrument editors open when the track is ready.** An instrument's editor opened right after you create its track now waits for the track to finish loading and then opens, showing the plugin's name instead of a long code.

**Stem splitting runs to the end.** A split keeps going as long as it is making progress, instead of stopping after a fixed 15 minutes, and a notice tells you about how many minutes are left on your computer. If the split stalls, it stops and says where.

**A clear answer when your processor can't split stems.** Stem splitting needs a processor with AVX2 and FMA. On an older processor Studio now says so before it starts, instead of failing partway.

**Clearer messages when something is missing.** When the disk is too full to export, render, bounce or split stems, Studio says how much space it needs and how much is free. If a file the app needs for compressing audio is missing from the installation, it says to reinstall. Both link to the System requirements page.

**Engine fix.** Fixes a case where Studio could mistake a running engine for a stopped one, or refuse it, while starting up.

## Requirements

- Windows 10 or 11, 64-bit (x64).
- Stem splitting needs a processor with AVX2 and FMA (Intel Haswell, AMD Excavator or newer, from about 2013).

## Licence

Some built-in audio processing (mixer levels, fades, the sampler, the compressor) is adapted from Tracktion Engine's GPL-3.0 code, so this release is licensed GPL-3.0. Tracktion and JUCE are no longer bundled or linked. We are rewriting those parts from scratch.

## Not in this beta yet

- **Recording.** This beta cannot record audio or use the microphone: the Recorder panel, auto-set input gain, latency calibration, choosing an input device, input gain, input monitoring and the input level meter are off.
- **Sample library.** Downloading sample packs and importing your own packs into the library are not available yet. Import a file straight into the project instead.
- **Arranger cloud.** Syncing, sharing and pushing the arrangement to the cloud (and cloud drafts and proposals) are not available yet. Play, edit and export the arrangement on this computer instead.
- **Arrangement treatments, takes and Match.** Placing treatments, choosing takes and Match scene levels in the arrangement are not available yet.
- **Ableton Live hand-off.** Sending scenes or the arrangement to Ableton Live is not available yet. Export audio instead.
- **Parameter sweeps.** Sweeping an instrument or effect parameter over a scene is not available yet.
- **Output routing.** Everything plays on outputs 1-2 of one output device. Other output pairs, more than one device at once, following the system default device and changing the buffer size are not available yet.
- **Restore points.** Named restore points (checkpoints) are not available yet. Undo and Redo keep one history that survives reopening a project.
- **Project export to one file.** Exporting a project as a single file is not available yet. Save As makes a copy of a project.
- **Projects from earlier versions.** Projects made with version 5.1 and earlier (.sasproj) do not open in this beta.
- **Some agent tools.** Some agent tools for the old music database (database queries, out-of-sync track checks and undoing a plan step by step) do not apply to this project format. Agents read the project and undo a plan as one step instead.

## Removed

- **Deck B.** The second deck (Deck B, the performance deck) and the performance stack, which 5.1.0 had, have been removed.

## Known issues

- **zod 3 advisory.** A bundled library (zod 3.x) has a published high-severity advisory with no 3.x fix. It is accepted for this beta.
