# DSH Wide Screen

[简体中文](README.md) | [English](README.en.md)

[![Validate](https://github.com/kyle1154/dsh-wide-screen/actions/workflows/validate.yml/badge.svg)](https://github.com/kyle1154/dsh-wide-screen/actions/workflows/validate.yml)

Three quality-of-life fixes for the DSH Web GUI, especially on large displays:

- **Font sizes without the built-in ceiling.** Adds three rows to
  **Settings → General**: *Text and UI*, *Code*, and *Terminal*. Pick a preset,
  or choose **Custom…** and type any integer in range. The value is applied to
  the content CSS variables (`--dsh-content-font-size`,
  `--dsh-code-font-size`, `--dsh-terminal-font-size`) through the public theme
  service, so it works beyond the built-in 22 / 16 / 20 px limits.
- **Discoverable content width.** The conversation already supports dragging its
  content width, but the handle only appeared on hover. This plugin keeps the
  handle faintly visible (and fully visible on hover) so the resize affordance
  can be found.
- **Draggable composer height.** The input box auto-grows only up to 14 lines.
  A subtle grip on the top edge of the composer can be dragged up to make long
  prompts easier to review; double-click the grip to return to auto-grow.

The plugin is a **client-only bundle**: no native code, no background process,
no network access, no host configuration. That makes the same package work on
DSH Desktop (macOS, Windows, Linux) and in a browser through `dsh web`.

## Behavior

- **Follow built-in** (default) keeps the theme's setting untouched.
- Presets: text 14 / 18 / 22 / 28 / 32 / 40 / 48 / 64 px; code 11–32 px;
  terminal 13–32 px. Custom: text 10–200 px, code and terminal 8–96 px.
- Values are stored per browser in `localStorage`
  (`dsh.wide-screen.font-sizes.v1`) and survive reloads.
- The built-in **Appearance → Font size** row and the `Cmd/Ctrl +/−`
  shortcuts still cap themselves at 22 px; this plugin overrides the rendered
  variables rather than those controls, so the built-in row has no visible
  effect while a custom value is active.
- The sidebar is deliberately untouched; its width still stops at the built-in
  420 px.
- **Composer height** is set by dragging the grip at the top edge of the input
  card. Range: 48 px to min(70% of the viewport, 1200 px). The height is stored
  per browser in `dsh.wide-screen.composer-height.v1`. Double-click the grip to
  remove the override and return to the built-in 14-line auto-grow cap.
- The composer grip appears only in the active conversation and is disabled for
  touch input; drag with a mouse or pen.
- Very large text can overflow tables or the composer; no hard layout limit is
  imposed, and comfortable values are generally below ~64 px.

## Install

End-user instructions for every platform are in [INSTALL.md](./INSTALL.md).

**From GitHub** — open **Plugins → Install third-party plugin** in DSH and paste
the repository URL, or use the CLI:

```sh
dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen
```

Pin a release when you want a fixed version:

```sh
dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen#v1.2.0
```

**From a local checkout** — paste the absolute path to this folder, or use the
CLI with the folder or a `.tgz`:

```sh
dsh plugin --profile desktop add /absolute/path/to/wide-screen
```

GUI install needs no terminal. The GUI and CLI both install into a DSH profile;
the copy in the profile keeps working even if the checkout moves later.

## Distribution

GitHub releases carry the same artifacts built from this folder:
`local-wide-screen-1.2.0.tgz` (npm-compatible tarball) and
`wide-screen-1.2.0.zip` (unpack-and-install folder). Both contain the same
files. The package is still marked `private` so it cannot be published to npm
by accident; npm publication is a separate step and would also rename
`@local/wide-screen` to a public package name.

## Compatibility

- Tested against DSH `0.2.2-rc.5`; `engines.dsh` is
  `>=0.2.2-rc.5 <0.3.0`.
- No `dsh.bundle.platforms` restriction, so every OS is allowed.
- Settings rows use native `<select>` / `<input type="number">` elements and
  stack on narrow screens; they do not rely on Electron-only APIs.
- The content-width handles and the composer seat are supplied by the DSH
  conversation UI; this plugin only changes their visibility/height and relies
  on the stable `data-composer-card`, `data-input-scroll`, and
  `data-content-phase` attributes. A future DSH UI refactor could require an
  update.

## Repository

<https://github.com/kyle1154/dsh-wide-screen>

Issues and pull requests are welcome. For a bug report, include the DSH version
(shown in **Settings → About**), the OS, and whether the GUI runs in Desktop or
through `dsh web`.

## License

MIT — see [LICENSE](./LICENSE).
