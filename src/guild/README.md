---
sidebar: auto
---

![Grimoire DAW engine illustration for About Signals & Sorcery](/images/components/daw-engine-md.webp)

# About

## What is Signals & Sorcery?

Signals & Sorcery is a platform for creating and playing interactive music. An artist can write a verse, chorus and break, then decide how each part should lead into the others. A listener can choose a path while the song plays. [Explore the example](/#interactive-music).

## Who it's for

- **Musicians and producers.** [Studio](/app/) is the desktop app available today. Set a key, chords and tempo, generate MIDI and audio parts that fit, then arrange and export the song.
- **Artists who want listeners to shape a song.** The Lab and Minstrel workflow below is in development. You author the parts and the transitions between them, and each listener chooses a path.
- **Game and app developers who need adaptive music.** Start with [Wayfinder](https://github.com/signalsandsorcery/wayfinder-interactive-music) for timed transitions, the [`.sasplay` format](https://github.com/signalsandsorcery/runepact-contract) and [Minstrel](https://github.com/signalsandsorcery/minstrel-audio-player), the player.
- **Audio developers working in Rust.** Take one library or the whole engine from the [component catalog](/components/).
- **People automating music work with scripts or agents.** Studio is scriptable through [its CLI and local HTTP API](/automation/).

## The Vision

- **Author in Lab.** Define the key, chords, tempo and length. Generate MIDI and audio, then refine the parts and the transitions between them.
- **Share one file.** The [draft `.sasplay` format](https://github.com/signalsandsorcery/runepact-contract) carries the scenes of a song, the transitions between them and the order the artist chose.
- **Listen in Minstrel.** The [player](https://github.com/signalsandsorcery/minstrel-audio-player) opens a `.sasplay` file, plays its scenes with their transitions, and can stay in a scene or start from another one. It is a developer preview for the web and the desktop; Android and iOS are being built.

The [desktop app](/app/) is available today as Studio. It exports linear audio. Lab is its planned name. The [shared audio components](/components/) are open source and available to other developers, too.

## Community

### GitHub Discussions

Use our public GitHub forum to ask for help, suggest features, discuss development, and share your music or workflow.

**[Open GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions)**

### Contributing

Forever grateful for any feedback:
- **Feature Ideas**: Where should I take this project?
- **Bugs**: Bugs, system compatibility issues
- **Design**: Open to all UI/UX improvements
- **Community**: Helping other users, sharing knowledge

## Download

[Download Studio](/downloads/) for macOS on Apple silicon, Windows x64 (beta) or Linux x86_64 (beta). The downloads page lists the current version for each platform.

### System Requirements

Check the [platform requirements](/system-requirements/) for operating system versions, stem splitting, memory and disk space. You need a stereo audio output and an internet connection for generation.

## Support

### Getting Help

1. **Documentation**: Start with our [Getting Started Guide](/getting-started/)
2. **Video Tutorials**: Watch the [Tutorial Videos](/tutorials/) to see features in action
3. **Community support**: Ask questions in [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions)
4. **Email**: Contact me at stevehiehn at gmail.com

### Frequently Asked Questions

**Q: Is it free to use?**
A: It is free to try, and no credit card is required. The Free plan includes a daily allowance of generations. You need a free account (email or Google sign-in). Surge XT, a free synthesizer, is installed for you.

**Q: What audio interfaces work best?**
A: Any Core Audio (macOS) or WASAPI (Windows) device works, and built-in audio is fine. The [Mac 6.0.1 preview](/release-notes/6.0.1.html) uses outputs 1 and 2.

**Q: Can I use it offline?**
A: No, the app requires an internet connection for music generation.

**Q: Is my data secure?**
A: Signals & Sorcery collects the minimum needed to run your account and the generative features, and does not sell or share personal information with advertisers. The [Privacy Policy](/privacy-policy/) lists what is collected and why.

**Q: What synthesizers are supported?**
A: Surge XT ships as the default. Any VST3/AU instrument plugin can be loaded per track.

**Q: What models power the generation?**
A: **Gemini** for MIDI generation, and **Stable Audio** and **Lyria** for audio generation.

## Credits

### Core Team
- **Steve Hiehn** - Creator / Developer

### Technologies
- Built with [Electron](https://www.electronjs.org/) and [React](https://react.dev/)
- MIDI generation powered by [Gemini](https://deepmind.google/technologies/gemini/)
- Audio generation powered by [Stable Audio](https://stability.ai) and [Lyria](https://deepmind.google/technologies/lyria/)
- Native audio engine written in Rust since 6.0.0. The related [Signals & Sorcery components](/components/) have public source repositories. Earlier versions were built on [Tracktion Engine](https://github.com/Tracktion/tracktion_engine), and some built-in DSP is still adapted from it (see the [6.0.0 release notes](/release-notes/6.0.0.html))
- Default synthesizer: [Surge XT](https://surge-synthesizer.github.io/)
- Extensible via [Plugin SDK](/plugin-sdk/)

### Special Thanks
- Google for Gemini and Lyria, and Stability AI for Stable Audio
- The Tracktion team for the amazing audio engine
- The Surge XT team for the best free synth
- Anthropic for the MCP protocol

## Contact

- **Email**: stevehiehn@gmail.com
- **Community**: [GitHub Discussions](https://github.com/orgs/signalsandsorcery/discussions)
- **GitHub**: [signalsandsorcery](https://github.com/signalsandsorcery)

---

Made by Steve Hiehn with ❤️
