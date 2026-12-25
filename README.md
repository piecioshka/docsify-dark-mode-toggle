# docsify-dark-mode-toggle

[![node version](https://img.shields.io/node/v/docsify-dark-mode-toggle.svg)](https://www.npmjs.com/package/docsify-dark-mode-toggle)
[![npm version](https://badge.fury.io/js/docsify-dark-mode-toggle.svg)](https://badge.fury.io/js/docsify-dark-mode-toggle)
[![downloads count](https://img.shields.io/npm/dt/docsify-dark-mode-toggle.svg)](https://www.npmjs.com/package/docsify-dark-mode-toggle)
[![size](https://packagephobia.com/badge?p=docsify-dark-mode-toggle)](https://packagephobia.com/result?p=docsify-dark-mode-toggle)
[![license](https://img.shields.io/npm/l/docsify-dark-mode-toggle.svg)](https://piecioshka.mit-license.org)

🔨 A small, zero-dependency dark mode toggle for [Docsify](https://docsify.js.org/).
Adds a floating button that switches the site between light and dark palettes,
respects `prefers-color-scheme`, and persists the user's choice in `localStorage`.

Works just as well in any plain HTML page - Docsify is not required.

| Light                                                                      | Dark                                                                     |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![docsify-dark-mode-toggle - demo, light](docs/screenshots/demo-light.png) | ![docsify-dark-mode-toggle - demo, dark](docs/screenshots/demo-dark.png) |

## Features ✨

- 🌓 One-click toggle between light and dark palettes
- 🪶 Zero dependencies - plain vanilla JS and CSS
- ⌨️ Keyboard shortcut - `D` switches the theme (configurable, can be turned off)
- 🖥️ Respects the system `prefers-color-scheme` preference out of the box
- 💾 Persists the user's choice in `localStorage` (configurable storage key)
- 🌍 i18n button labels - built-in English and Polish, easy to extend
- 🎨 Custom sun/moon SVG icons and themeable CSS custom properties
- 📄 Works in any plain HTML page - Docsify is not required

## Installation

### Via CDN (recommended for Docsify sites)

Add the stylesheet and the boot script to `<head>`, and the plugin **after**
`docsify.min.js`:

```html
<head>
  <!-- ...your docsify theme... -->
  <link
    rel="stylesheet"
    href="https://unpkg.com/docsify-dark-mode-toggle@2/index.css"
  />
  <script src="https://unpkg.com/docsify-dark-mode-toggle@2/boot.js"></script>
</head>
<body>
  <!-- ...your docsify config and script... -->
  <script src="https://unpkg.com/docsify-dark-mode-toggle@2/index.js"></script>
</body>
```

The URLs use the `@2` range on purpose: you get every fix released in the 2.x
line (no breaking changes by semver) without editing the URL, while a future
3.0 never lands on your site by surprise. For fully reproducible builds pin an
exact version from the
[npm versions list](https://www.npmjs.com/package/docsify-dark-mode-toggle?activeTab=versions),
e.g. `docsify-dark-mode-toggle@2.0.0`.

[jsDelivr](https://www.jsdelivr.com/) works the same way:
`https://cdn.jsdelivr.net/npm/docsify-dark-mode-toggle@2/index.js` (and
`index.css`, `boot.js`).

### Avoiding the light flash (`boot.js`)

`index.js` is loaded at the end of the page, so on a dark site the browser
could paint the light theme for a moment before the plugin runs. `boot.js` is
a tiny script that, loaded synchronously in `<head>` (no `async` or `defer`),
reads the saved choice from `localStorage` (falling back to
`prefers-color-scheme`) and sets the `dark-mode` class on `<html>` right away.

It is optional: without it the plugin works as before, only the first paint
may be light. If you use a custom `storageKey`, pass the same key to the boot
script, because it runs before your `window.$docsify` config:

```html
<script src="boot.js" data-storage-key="my-docs-theme"></script>
```

### Via npm

```bash
npm install docsify-dark-mode-toggle
```

Then serve the files from `node_modules/docsify-dark-mode-toggle/` (or copy
them into your site) and reference them locally:

```html
<link rel="stylesheet" href="vendor/docsify-dark-mode-toggle/index.css" />
<script src="vendor/docsify-dark-mode-toggle/boot.js"></script>
<!-- ...at the end of <body>, after docsify.min.js... -->
<script src="vendor/docsify-dark-mode-toggle/index.js"></script>
```

## Usage

No configuration is required - drop the tags in and a toggle button appears
in the top-left corner of the page.

The script adds the class `dark-mode` to `<html>` when dark mode is active, so
your custom CSS can target either `html.dark-mode` or any of the variables
defined in `index.css`. The button exposes its state to assistive technology
with `aria-pressed` (`"true"` while dark mode is on) and a constant accessible
name (`label`, e.g. "Dark mode"); the tooltip says what a click will do.

## Configuration

All options are optional and read from `window.$docsify.darkMode`:

```html
<script>
  window.$docsify = {
    // ...your other docsify options...
    darkMode: {
      storageKey: "color-scheme", // localStorage key (default: "color-scheme")
      messages: {
        // merged with built-in en/pl
        de: {
          label: "Dunkles Design",
          enable: "Dunkles Design aktivieren",
          disable: "Dunkles Design deaktivieren",
        },
      },
      sunIcon: "<svg ...>...</svg>", // optional SVG string (or SVGElement)
      moonIcon: "<svg ...>...</svg>",
      shortcut: "d", // toggle key (default: "d"), false turns it off
    },
  };
</script>
```

| Option       | Type                                         | Default          | Description                                                                                                                                                                                         |
| ------------ | -------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `storageKey` | `string`                                     | `"color-scheme"` | `localStorage` key under which the user's choice is stored (`"dark"` / `"light"`).                                                                                                                  |
| `messages`   | `Record<string, { label, enable, disable }>` | English + Polish | Per-locale texts: `label` is the button's accessible name (falls back to `enable`), `enable`/`disable` are the tooltips. Locale is taken from `<html lang>` (falling back to `navigator.language`). |
| `sunIcon`    | `string \| SVGElement`                       | built-in sun     | Icon shown when dark mode is **active** (click switches to light).                                                                                                                                  |
| `moonIcon`   | `string \| SVGElement`                       | built-in moon    | Icon shown when dark mode is **inactive** (click switches to dark).                                                                                                                                 |
| `shortcut`   | `string \| false`                            | `"d"`            | Key that switches the theme. Ignored in text fields, under a modal dialog and with Cmd, Ctrl or Alt held; `false` turns it off.                                                                     |

## Styling

`index.css` ships with CSS custom properties on `:root` for layout and on
`html.dark-mode` for the dark palette. Override either after loading the
stylesheet:

```css
:root {
  --dm-toggle-top: 12px;
  --dm-toggle-left: auto;
  --dm-toggle-right: 16px;
}

html.dark-mode {
  --dm-bg: #001f3f;
  --dm-code-bg: #002b5c;
}
```

You can also place your own `<button class="dark-mode-toggle">` in the markup -
if one already exists, the script reuses it instead of creating a new one.

## How it works

- On first visit, the initial mode is taken from `prefers-color-scheme: dark`.
- The user's explicit choice is saved as `"dark"` or `"light"` under
  `storageKey` and wins over the system preference.
- The script reacts to `prefers-color-scheme` changes only while the user has
  not made an explicit choice.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[The MIT License](https://piecioshka.mit-license.org) @ 2026
