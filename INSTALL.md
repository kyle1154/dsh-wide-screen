# Installing Wide screen

Wide screen is a **client-only DSH bundle**. It has no native dependencies, no
lifecycle install scripts, and no network access, so the same package works on
macOS, Windows, and Linux, in DSH Desktop and in a browser through `dsh web`.

Requirements: DSH `>= 0.2.2-rc.5 < 0.3.0` (declared in `engines.dsh`).

## Which install path should I use?

| You use | Recommended install |
| --- | --- |
| DSH Desktop (macOS / Windows / Linux) | **Plugins → Install third-party plugin** in the app |
| `dsh web` in a browser | Same Plugins screen, or `dsh plugin --profile web add <path>` |
| Terminal / automation | `dsh plugin --profile <name> add <path>` |
| GitHub (this repository) | Paste the repository URL in Plugins, or `dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen` |

The GUI is the safest option on Desktop because it installs into the profile the
app is actually running. The `dsh` command may not be on `PATH` for Desktop
installs; if it is missing, use the GUI.

## Option A — one step in the GUI (all platforms)

1. Unzip `wide-screen-1.2.0.zip` (or keep the `wide-screen` folder).
2. In DSH open **Plugins** (`插件`) → **Install third-party plugin**
   (`安装第三方插件`).
3. Paste the **absolute path** to the unzipped `wide-screen` folder and install:
   - macOS: `/Users/you/Downloads/wide-screen`
   - Linux: `/home/you/Downloads/wide-screen`
   - Windows: `C:\Users\you\Downloads\wide-screen`
4. Reload the page (or restart the app). The three rows appear under
   **Settings → General**.

The GUI installs from the unzipped folder. The tarball is the same bundle for
terminal/automation use (Option B); use it there if you prefer a single file.

Keep the folder or tarball where it is after installing. DSH records the local
path, so moving or deleting it breaks a future reinstall (the copy already in
the profile keeps working until then).

## Option B — one command from a terminal

Use the profile that runs your GUI. DSH Desktop uses the `desktop` profile;
`dsh web` uses the `web` profile (or whichever profile you passed to
`--profile`). The CLI requires an explicit profile name.

### macOS / Linux

```sh
# directory
dsh plugin --profile desktop add /Users/you/Downloads/wide-screen

# or the tarball
dsh plugin --profile desktop add /Users/you/Downloads/local-wide-screen-1.2.0.tgz
```

Quote paths that contain spaces:

```sh
dsh plugin --profile desktop add "/Users/you/My Plugins/wide-screen"
```

### Windows (PowerShell or cmd)

```powershell
dsh plugin --profile desktop add "C:\Users\you\Downloads\wide-screen"
dsh plugin --profile desktop add "C:\Users\you\Downloads\local-wide-screen-1.2.0.tgz"
```

For `dsh web`, replace `desktop` with `web`.

## Option C — install from GitHub

The repository is public, so no GitHub account or token is needed on the
installing machine.

1. In DSH open **Plugins** → **Install third-party plugin** and paste:

   ```text
   https://github.com/kyle1154/dsh-wide-screen
   ```

2. Or from a terminal:

   ```sh
   dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen
   ```

   For `dsh web`, replace `desktop` with `web`. To pin the release instead of
   tracking the default branch:

   ```sh
   dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen#v1.2.0
   ```

3. Reload the page or restart the app, then open **Settings → General**.

## Option D — helper scripts

The `scripts/` folder contains thin wrappers around `dsh plugin add`. They take
the profile name, detect a missing CLI, and print the GUI path instead.

```sh
# macOS / Linux
sh scripts/install.sh desktop      # DSH Desktop
sh scripts/install.sh web          # dsh web

# Windows cmd
scripts\install.bat desktop
scripts\install.bat web

# Windows PowerShell
powershell -ExecutionPolicy Bypass -File scripts\install.ps1 desktop
```

On macOS, if the downloaded files are quarantined, use the GUI or run
`xattr -d com.apple.quarantine scripts/install.sh` once.

## Upgrade

Uninstall the old copy, then install the new one. Font preferences live in
browser `localStorage`, so they survive the reinstall.

```sh
dsh plugin --profile desktop remove @local/wide-screen
dsh plugin --profile desktop add /path/to/new/wide-screen
```

## Uninstall

- GUI: **Plugins → installed plugins → Uninstall**.
- CLI: `dsh plugin --profile desktop remove @local/wide-screen`.

Removing the plugin removes its overrides, its visible-handle CSS, and the
composer grip. The stored preference keys `dsh.wide-screen.font-sizes.v1` and
`dsh.wide-screen.composer-height.v1` are left behind; clear site data if you
want them gone.

## Troubleshooting

- **No new rows in Settings → General.** Reload the page, confirm the plugin is
  enabled in **Plugins**, and check that DSH is at least `0.2.2-rc.5`. The client
  bundle is loaded lazily; a hard reload is sometimes needed after install.
- **The built-in Appearance → Font size row does nothing.** Expected while a
  custom value is active: the plugin overrides the rendered CSS variables, so
  the built-in 22 px control is shadowed. Choose **Follow built-in** to release
  the override.
- **No width handles.** They belong to the conversation UI and appear inside the
  active conversation, in the gutters beside the message column. This plugin
  only makes the existing 2 px handle visible; it does not add a new one.
- **Windows path not accepted.** Use an absolute path and wrap it in quotes when
  it contains spaces. Forward slashes are also accepted.
- **CLI says `dsh: command not found`.** Use the GUI path (Option A); Desktop
  does not always put `dsh` on `PATH`.
- **Compatibility.** The bundle declares `engines.dsh`
  `>=0.2.2-rc.5 <0.3.0` and no OS restriction. It uses only the public client
  plugin APIs (`slots`, `theme`, `locale`) and native HTML controls.
