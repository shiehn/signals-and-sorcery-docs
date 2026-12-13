---
sidebar: auto
---

![Grimoire DAW engine illustration for About Signals & Sorcery](/images/components/daw-engine-md.webp)

# About

## What is Signals & Sorcery?

Signals & Sorcery is two things:

- **[Rust audio building blocks](/components/)**: twelve MIT-licensed components for building audio apps, plugins, players and DAWs with platform support documented per component. Start with [Grimoire](/components/grimoire-daw-engine/) or browse the [GitHub organization](https://github.com/signalsandsorcery).
- **[Signals & Sorcery Studio](/app/)**: the desktop DAW, available as [platform-specific installers](/downloads/) and [GPL-3.0-only contributor source](https://github.com/signalsandsorcery/studio).

Studio is a **Generative Audio Workstation (GAW)**, a new category of music tool built around contract-based composing. Define musical contracts (key, chords, tempo, bars), then generate MIDI with **Gemini** and audio with **Stable Audio** and **Lyria**. All generators run on an extensible **Plugin SDK**, and an Arrange mode turns your scenes into full songs.

## The Vision

We believe generative music should keep you *in* the creative process, not replace it. Where one-shot tools hand you a finished song, Studio generates infinite MIDI and audio layers within the contract you define, so you stay in control to compose, preview, and perform generated music in real-time. Intuitive and immediate, with the barriers between your ideas and their realization removed.

## Community

### Discord Server

Join our active Discord community for:
- Technical support and troubleshooting
- Feature requests and suggestions
- Development discussions
- Sharing your music and workflows
- Connecting with other generative music performers

**[Join the Discord](https://discord.gg/UcHCjfpRkV)**

### Contributing

Forever grateful for any feedback:
- **Feature Ideas**: Where should I take this project?
- **Bugs**: Bugs, system compatibility issues
- **Design**: Open to all UI/UX improvements
- **Community**: Helping other users, sharing knowledge

## Download

### Latest Release

<DownloadLinks />

### System Requirements

- macOS (Apple Silicon) or Windows 10/11 (64-bit)
- 4GB RAM minimum (8GB recommended)
- Internet connection for generative features
- Any stereo audio output (built-in audio, headphones or an interface)

## Support

### Getting Help

1. **Documentation**: Start with our [Getting Started Guide](/getting-started/)
2. **Video Tutorials**: Watch the [Tutorial Videos](/tutorials/) to see features in action
3. **Discord**: Ask questions in our [Discord server](https://discord.gg/UcHCjfpRkV)
4. **Email**: Contact me at stevehiehn at gmail.com

### Frequently Asked Questions

**Q: Is it free to use?**
A: Yes, you just need a Google account and Surge XT (free synthesizer, auto-installed).

**Q: What audio interfaces work best?**
A: Any Core Audio (macOS) or WASAPI (Windows) device works, and built-in audio is fine. On a multi-output interface you can pick which stereo pair Studio plays on.

**Q: Can I use it offline?**
A: No, the app requires an internet connection for music generation.

**Q: Is my data secure?**
A: I'm not doing anything weird. May add basic analytics for crash reporting.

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
- **Discord**: [Join our server](https://discord.gg/UcHCjfpRkV)
- **GitHub**: [@shiehn](https://github.com/shiehn)

---

Made with ❤️ for generative music performers
