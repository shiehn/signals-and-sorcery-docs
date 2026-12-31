# Signals & Sorcery Website & UI Style Guide

This guide defines the text-color hierarchy, CSS tokens (`src/.vuepress/styles/index.scss` and `_interactive.scss`), contrast rules, and typography pairing for `signalsandsorcery.com` and cross-surface brand consistency with Studio Lab and Minstrel.

---

## 1. Brand House Accents

Every Signals & Sorcery surface shares the dark **Engraved Slate & Clockwork Woodcut** aesthetic (`Rye` display headers, `JetBrains Mono` code/kicker typography, obsidian-slate panels), with accents mapped clearly by product domain:

- **Studio Lab (Interactive Authoring):** **Alchemical Brass** (`--sas-brass` `#e0a958`, `--sas-brass-bright` `#f2c074`) — Web Lab launch pills, Lab portal cards, uppercase section kickers, etched heading underlines, blockquotes, and warning callouts.
- **Minstrel & Rune Charms (Interactive Player):** **Arcane Jade** (`--sas-jade` `#8aebbd`, `--sas-jade-bright` `#a9f5d1`) — Minstrel launch pills, documentation hyperlinks, navigation hover states, tip callouts, and live/connected/success badges.
- **Audio & DAW Components (SDK & Blueprints):** **Engraved Silver & Parchment** (`#d8dee9` / `#e5dcc5`) — neutral engineering badges and Blueprint cards.

---

## 2. The Four-Color Text Hierarchy (White, Grey, Brass, Green)

| Color | Docs CSS Tokens (`index.scss`) | Primary Role | Always Use For (DO) | Never Use For (DON'T) |
|---|---|---|---|---|
| **White**<br>*(Alabaster Ink & Soft Prose Ink)* | Headings/UI: `var(--sas-ink)` (`#f3f4f1`)<br>Body prose: `var(--sas-text)` (`#d7e0e4`) | **Titles, Prose & Values**<br>*What the visitor reads* | • `Rye` brand wordmark, `H1`–`H3` headings, active sidebar item text (paired with Brass left border)<br>• Primary article paragraphs, list items, table data, and code values | • Uppercase kickers or metadata captions (use **Brass** or **Grey**) |
| **Grey**<br>*(Muted Slate)* | `var(--sas-muted)` (`#9eb0b8`)<br>`--c-text-light` (`#a9bac2`)<br>`--c-text-lighter` (`#8699a3`) | **Labels, Captions & Secondary Chrome** | • Figure captions, table column headers, secondary metadata, footer notes, resting inactive nav/sidebar links, code line numbers | • Primary headings or primary body paragraphs |
| **Brass**<br>*(Alchemical Brass)* | `var(--sas-brass)` (`#e0a958`)<br>`var(--sas-brass-bright)` (`#f2c074`) | **Kickers, Lab Accents & Warnings** | • Uppercase monospace kickers (`H4`, `.navbar-dropdown-subtitle`, card eyebrows, `✦` badges)<br>• Wordmark `&` (`.sas-brand-amp`) and heading anchor `#` symbols<br>• Web Lab launch pills (`a[href*='/lab']`) and Lab portal actions<br>• Warning callout titles (`--c-warning-title`) | • Standard inline prose hyperlinks (use **Green / Jade**)<br>• Live/connected/success indicators (use **Green / Jade**)<br>• Long multi-sentence paragraphs<br>• Light text on solid Brass hover fills (invert to `#0d1319`!) |
| **Green**<br>*(Arcane Jade)* | `var(--sas-jade)` (`#8aebbd`)<br>`var(--sas-jade-bright)` (`#a9f5d1`) | **Hyperlinks, Minstrel Accents & Live/Success Status** | • Inline documentation links (`--c-text-accent`), dropdown/sidebar hover highlights<br>• Minstrel launch pills and Minstrel portal CTAs<br>• Tip callout titles (`--c-tip-title`), live/playing/connected/verified status indicators | • Warning or error callouts<br>• Light text on solid Jade hover fills (invert to `#0d1319`!) |

### Supporting Tokens

- **Celestial Mist** (`var(--sas-mist)` `#b5dfde`): Blockquote copy (`--c-text-quote`) and subtle inline code tint.
- **Danger Red** (`var(--sas-danger)` `#ff5c7a`): Breaking/danger callouts (`--c-danger`).

---

## 3. Contrast & Typography Rules

1. **Invert on solid accent fills (WCAG AA):** Whenever a Brass or Jade pill/button fills solid on `:hover` or active state (`background: var(--sas-brass)` or `var(--sas-jade)`), its text color **must** invert to dark obsidian (`#0d1319`), never White.
2. **Self-hosted fonts only:** Load `Rye` (`/fonts/Rye-Regular.ttf`) and `JetBrains Mono` (`/fonts/JetBrainsMono-*.woff2`) from `src/.vuepress/public/fonts/` — never add external Google Fonts requests.
3. **Typography roles:**
   - `Rye`: Always **White** (`var(--sas-ink)`), weight `400`, normal case, for `H1`, `H2`, sidebar group headings, and brand wordmark (with Brass `&`).
   - `JetBrains Mono`: Code blocks, inline code, `tabular-nums` benchmarks, and uppercase **Brass** kickers (`H4`, dropdown subtitles).
   - System sans: Body copy (`var(--sas-text)`) and secondary captions (`var(--sas-muted)`).
4. **Editorial rule:** Pages present current state and optional roadmap only — no historic *"how we got here"* commentary.
