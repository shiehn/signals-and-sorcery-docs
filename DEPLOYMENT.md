# Documentation Deployment Guide

> **Deployment is handled by CI.** Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds VuePress and publishes the site at [signalsandsorcery.com](https://signalsandsorcery.com). **Do NOT run `npm run deploy`**; that script is legacy and bypasses CI.

This guide covers how the docs source is structured and how new app releases update the download links on the site.

## Architecture Overview

The documentation system uses two Git repositories:

1. **signals-and-sorcery-docs/** (this repo): VuePress source files. **The single source of truth.**
   - Contains markdown documentation in `src/`
   - Static assets, including `downloads.json`, in `src/.vuepress/public/`
   - Build configuration in `src/.vuepress/`
   - **Push to `main` here → GitHub Actions builds and deploys the site**

2. **dawnet-docs-gh-pages/**: Built HTML output, served by GitHub Pages
   - Written exclusively by the `Deploy Docs` GitHub Action via deploy key
   - **Never edit files here directly**; they are overwritten on the next deploy
   - Each deploy replaces everything: a page removed from the source goes offline
   - **Never push from a script directly**; the release pipeline pushes to `signals-and-sorcery-docs` source only

## Studio downloads

The homepage links to [Download Studio](https://signalsandsorcery.com/downloads/). The page source is `src/downloads/README.md`. Its `StudioDownload` components render installer links at build time from `src/.vuepress/public/downloads.json` via `config.js` and `client.js`.

The manifest is also published as [downloads.json](https://signalsandsorcery.com/downloads.json). Check each platform independently. The Mac page uses `mac.arm64`, Windows uses `windows.x64`, and Linux uses `linux.x64` and `linux.x64AppImage`. The historical `mac.x64` entry is retained for older clients. Keep versioned installer URLs out of the Markdown.

A documentation deployment does not require a new app release. Update the manifest only as part of an approved installer release.

## Verify and publish

1. Use a clean source worktree with dependencies installed from the lockfile. Run `npm run dev` for a local preview or `npm run build` to check the generated site in `src/.vuepress/dist`.
2. Verify the homepage, platform download links, schema files and any changed routes. Check that `CNAME` contains `signalsandsorcery.com`.
3. Commit the reviewed paths individually. For an approved deployment, push to the source repository’s `main` branch. The workflow runs on qualifying pushes. A commit marked `[skip ci]` will not deploy.
4. Confirm **Deploy Docs** succeeded for the exact source commit. Check the resulting **pages build and deployment** run on the output repository’s `main` branch. GitHub Pages serves the root of that branch.
5. Verify the custom domain after publication. Compare the live manifest with the source and check the page content before considering a retry. A CDN may briefly serve the preceding version.

If the downloads page shows a stale version, compare the platform entry in the source manifest with the deployed JSON and rendered HTML. Check both workflow results and the published commit before changing any files.
