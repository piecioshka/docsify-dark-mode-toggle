# Contributing to docsify-dark-mode-toggle

How the plugin is built and how to try changes locally. For installation and configuration, see the [README](README.md).

## Getting started

Prerequisites: Node.js version from `.nvmrc` (`lts/krypton`). The package declares `node >= 20`.

The plugin has no runtime dependencies and no build step. `index.js`, `index.css` and `boot.js` are published as they are. Dev dependencies (Playwright, Prettier) are only for tests and formatting.

```bash
git clone https://github.com/piecioshka/docsify-dark-mode-toggle
cd docsify-dark-mode-toggle
npm install
npx playwright install chromium
```

## Project structure

```
index.js          - the plugin: reads window.$docsify.darkMode, creates or reuses the toggle button, stores the choice in localStorage
index.css         - button styles and CSS custom properties for the light and dark palettes
boot.js           - tiny <head> script that sets the dark-mode class before the first paint
demo/index.html   - Docsify site that renders this README with the plugin loaded
e2e/              - Playwright tests run against the demo, plus a tiny static server
```

Only `index.js`, `index.css`, `boot.js` and `LICENSE` go into the npm package (the `files` field in `package.json`).

## Tests

- `npm test` - Playwright e2e tests (headless Chromium) against `demo/index.html`, served by `e2e/server.mjs`. The demo loads Docsify from unpkg.com, so the tests need network access to that CDN.
- `npm run format:check` - Prettier check.
- `npm run ci` - both, the same as the GitHub Actions workflow.

## Trying changes in the demo

`demo/index.html` loads Docsify from unpkg and the plugin from `../index.js` and `../index.css`, with `basePath: "../"` so it renders the repo's `README.md`. Docsify fetches Markdown over HTTP, so serve the repository root with any static HTTP server and open `/demo/` (opening the file directly from disk does not work). The demo config adds a German (`de`) label set to exercise the `messages` option.

## Releasing

Bump the version with `npm version <patch|minor|major>`, which creates the version commit (for example `1.0.2`) and the tag.

## Conventions

- Format with Prettier: `npm run format`.
- Commit messages follow Conventional Commits (`fix:`, `docs:`, `chore:`); release commits are the bare version number.
