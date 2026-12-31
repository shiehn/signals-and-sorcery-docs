# CLAUDE.md: signals-and-sorcery-docs (`signalsandsorcery.com`)

VuePress v2 documentation and 3-door brand portal (`src/`). `AGENTS.md` contains the same instructions for all coding harnesses.

## UI & Visual Style Guide (Mandatory)

Before editing `src/.vuepress/styles/`, Vue components in `src/.vuepress/components/`, or custom HTML/CSS in Markdown pages, read [STYLE-GUIDE.md](STYLE-GUIDE.md):

- **White** (`var(--sas-ink)` `#f3f4f1` headings / `var(--sas-text)` `#d7e0e4` prose): `Rye` titles, `H1`–`H3` headings, active sidebar title, body paragraphs, and code/table values.
- **Grey** (`var(--sas-muted)` `#9eb0b8`): captions, secondary metadata, column labels, footer notes, and inactive nav items.
- **Brass** (`var(--sas-brass)` `#e0a958` / `--sas-brass-bright` `#f2c074`): uppercase monospace kickers (`H4`, dropdown headers, card eyebrows), wordmark `&` (`.sas-brand-amp`), Web Lab launch pills, etched heading underlines, and warning callouts.
- **Green / Arcane Jade** (`var(--sas-jade)` `#8aebbd` / `--sas-jade-bright` `#a9f5d1`): prose hyperlinks, nav hover states, Minstrel launch pills, tip callouts, and live/connected/verified indicators.
- **Solid-fill contrast:** Solid Brass or Jade buttons/pills must invert text to dark obsidian (`#0d1319`), never White.
- **Self-hosted fonts:** Use bundled `/fonts/Rye-Regular.ttf` and `/fonts/JetBrainsMono-*.woff2` only — zero external font requests.
- **Editorial rule:** Show current capabilities and optional roadmap only — no historic *"how we got here"* commentary.

## Commands

- Site tests: `node --test scripts/*.test.mjs`
- Local dev server: `npm run dev`
- Production static build: `npm run build`
