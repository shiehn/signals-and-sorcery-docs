# Signals & Sorcery Studio 6.0.4 (beta)

Signals & Sorcery Studio 6.0.4 is the first build for Linux: a beta for 64-bit Intel and AMD computers, as a Debian/Ubuntu package (.deb) or an AppImage. It runs the same new audio engine as the macOS preview, with sound through your system's audio output and VST3 plugins with their editors. It is a beta: the list below names what it does not do yet.

## What's new in 6.0.4

**Studio on Linux.** Install the .deb (it goes to /opt/signals-and-sorcery and appears in your app menu as Signals & Sorcery) or run the AppImage. VST3 plugins in the standard Linux VST3 folders are found and load with their own editors.

**Samples play out of the box with the .deb.** The engine keeps samples ready in locked memory, and a stock Ubuntu limit is too small for long clips, which then played silently. The .deb raises the audio group's memory-lock limit and adds you to the audio group (or shows the command that does). Log out and back in once after installing. If the limit is still low, the app tells you so and how to fix it; with the AppImage, the notice says how to raise the limit.

**The AppImage explains when it can't run safely.** Where the system blocks the AppImage's security sandbox (Ubuntu 24.04 and newer, by default), the AppImage says why and points you to the .deb instead of running without the sandbox.

**Choose your output device.** Settings → Audio lists your hardware outputs. Pick one, or choose System default. Your choice is saved; if that device is missing next time, Studio plays on the default and keeps your choice for when it is back.

**Settings → Audio speaks Linux.** "Open the sound settings" opens your desktop's sound settings (GNOME, KDE or PulseAudio Volume Control), and audio problems (a refused, lost or unsteady output device) are explained in Linux terms.

**Surge XT setup on Ubuntu.** The setup wizard opens Ubuntu's package installer for the Surge XT 1.3.4 package and waits until the engine confirms Surge XT is ready.

**Instruments ready on first launch.** On a first launch, the instrument tracks Studio prepares in the background no longer stay empty when they start before the plugin scan finishes; they fill again once it is done. Plugins now show their names (for example "Surge XT") instead of a long code.

**Update notices on Linux.** The in-app update check knows the Linux downloads and offers the same format you installed (.deb or AppImage).

**Run Studio without a screen.** The .deb includes `sas-server`, which runs Studio headless for agents through its token-protected local API, plus a systemd user service (installed, not turned on).

## Requirements

- Linux x86_64 (64-bit Intel or AMD).
- .deb: Ubuntu 22.04 or newer, or another Debian-based system with glibc 2.34 or newer.
- AppImage: a system that allows unprivileged user namespaces; on Ubuntu 24.04 and newer use the .deb.

## Licence

Some built-in audio processing (mixer levels, fades, the sampler, the compressor) is adapted from Tracktion Engine's GPL-3.0 code, so this release is licensed GPL-3.0. Tracktion and JUCE are no longer bundled or linked. We are rewriting those parts from scratch.

## Not in this beta yet

- **Recording.** This beta cannot record audio or use the microphone: the Recorder panel, auto-set input gain, latency calibration, choosing an input device, input gain, input monitoring and the input level meter are off.
- **Sample library.** Downloading sample packs and importing your own packs into the library are not available yet. Import a file straight into the project instead.
- **Arranger cloud.** Syncing, sharing and pushing the arrangement to the cloud (and cloud drafts and proposals) are not available yet. Play, edit and export the arrangement on this computer instead.
- **Arrangement treatments, takes and Match.** Placing treatments, choosing takes and Match scene levels in the arrangement are not available yet.
- **Ableton Live hand-off.** Sending scenes or the arrangement to Ableton Live is not available yet. Export audio instead.
- **Parameter sweeps.** Sweeping an instrument or effect parameter over a scene is not available yet.
- **Output routing.** Everything plays on outputs 1-2 of one output device. Other output pairs, more than one device at once and changing the buffer size are not available yet.
- **Restore points.** Named restore points (checkpoints) are not available yet. Undo and Redo keep one history that survives reopening a project.
- **Project export to one file.** Exporting a project as a single file is not available yet. Save As makes a copy of a project.
- **Projects from earlier versions.** Projects made with version 5.1 and earlier (.sasproj) do not open in this beta.
- **Some agent tools.** Some agent tools for the old music database (database queries, out-of-sync track checks and undoing a plan step by step) do not apply to this project format. Agents read the project and undo a plan as one step instead.

## Known issues

- **zod 3 advisory.** A bundled library (zod 3.x) has a published high-severity advisory with no 3.x fix. It is accepted for this beta.
