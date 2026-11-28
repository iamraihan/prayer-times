# Prayer Times

[![CI](https://github.com/iamraihan/prayer-times/actions/workflows/ci.yml/badge.svg)](https://github.com/iamraihan/prayer-times/actions/workflows/ci.yml)
[![Release](https://github.com/iamraihan/prayer-times/actions/workflows/release.yml/badge.svg)](https://github.com/iamraihan/prayer-times/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Downloads](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fiamraihan%2Fprayer-times%2Fbadges%2Fdownloads.json)](https://github.com/iamraihan/prayer-times/releases)

A cross-platform (Windows, macOS, Ubuntu/Linux) prayer-times app built with
Tauri 2, using the [Aladhan API](https://aladhan.com/prayer-times-api) for
prayer times and the [Open-Meteo geocoding API](https://open-meteo.com/en/docs/geocoding-api)
for city search. A masjid or organization can also publish its own jamaat
times for the app to follow.

**Website:** [raihanali.com/prayer-times](https://raihanali.com/prayer-times) —
feature overview and downloads for Windows, macOS & Linux.

- **System tray status** — next prayer, countdown and window end time in the
  tray tooltip/menu (Windows taskbar corner, macOS menu bar, Ubuntu app
  indicator). Left-click the tray icon to open the app; closing the window
  keeps the app running in the tray.
- **Alarms that follow the whole prayer window** — see the table below.
- **First-run wizard** — pick a country, then search and pick your city (times
  are calculated for its exact coordinates), calculation method and Asr
  school; a live preview is fetched before anything is saved.
- **Follow your masjid or organization** — paste the API link it shares and
  the prayers it lists use its jamaat times; see below.
- **Offline-friendly** — each month's timetable is cached on disk
  (one API call per month in the happy path).
- **In-app auto-updates** — the app checks for updates on launch and from
  Settings; see below.

## Video tutorial

New to the app? This full guide covers setup, alarms and reminders.

[![Watch the Prayer Times tutorial on YouTube](https://img.youtube.com/vi/35BldPFeyjc/maxresdefault.jpg)](https://youtu.be/35BldPFeyjc)

## Install

Grab the latest installer for your OS from the
[Releases page](https://github.com/iamraihan/prayer-times/releases/latest):

| OS            | File to download |
| ------------- | ---------------- |
| Windows       | `Prayer Times_x.y.z_x64-setup.exe` (recommended — supports in-app updates) or the `.msi` |
| macOS         | `_aarch64.dmg` (Apple Silicon) or `_x86_64.dmg` (Intel) |
| Ubuntu/Linux  | the `.AppImage` (supports in-app updates), or `.deb` / `.rpm` |

## Auto-updates

The app checks for updates on every launch and on demand from
**Settings → Updates**.

- **Windows and Linux (AppImage)**: updates download and install inside the
  app, which then restarts into the new version — no manual download.
- **macOS**: the app detects updates and links to the release page (silent
  self-updates on macOS require an Apple Developer ID certificate).
- Updates are cryptographically signed — the app refuses anything not
  signed with the maintainer's key.

## Alarm behavior

Settings → **When alarms ring** has three alarms, each with its own switch,
applied to every prayer (Fajr, Dhuhr, Asr, Maghrib, Isha). Tap a prayer under
**Ring for** to turn its alarms off.

If you pray later than the start (say with your mosque's jamaat), set
Settings → **When you pray** → "N min after start" for that prayer. Get ready
and Prayer time follow it, and it moves with the start time every day
(Dhuhr starts 11:45 + 75 min → 1:00 PM; next month 12:05 → 1:20 PM). It is
never placed in the window's last 5 minutes.

| Alarm          | When it fires                                                  | Default |
| -------------- | -------------------------------------------------------------- | ------- |
| Get ready      | N minutes before you pray — "Asr in 10 minutes" (5–60 min)     | off, 10 min |
| Prayer time    | when you pray: the start time, or your own time (see When you pray)        | on      |
| Don't miss it  | N minutes before the window closes, if not marked done — "you will miss it" | on, 10 min |
| Snooze         | when a "Remind me again in N minutes" answer is due            | user-set minutes |

Each alarm shows **all three channels** (each can be toggled in Settings):

1. a system notification (Windows/macOS notification center, Ubuntu daemon),
2. a looping alarm sound — the built-in chime, or your own audio file
   (Settings → **Alarm tone → Choose file…**, mp3/wav/ogg/flac up to 20 MB;
   the file is copied into the app's data folder so it persists) — it
   auto-stops after 2 minutes if unanswered,
3. a small always-on-top popup with the actions below.

**Play tone** (next to the volume) plays the alarm sound for a couple of seconds.

From the popup, the in-app banner, or the tray menu you can:

- **✓ Mark as done** — silences *all remaining alarms for that prayer today*
  (e.g. marking Dhuhr done stops its reminder and before-end warning).
- **Remind me again in N minutes** — preset chips (5/10/15/30) or a custom
  number of minutes; the alarm re-fires then.
- **Dismiss for now** — stops the sound; later reminders still fire because
  the prayer isn't marked done.
- **Got it** — on a Get ready, or any alarm that rings before the prayer has
  started: stops the alarm without marking anything done; the later alarms
  still fire. Once the prayer has started, a Get ready also offers a smaller
  **Mark as done**.

A prayer window closes at: Fajr → sunrise, Dhuhr → Asr, Asr → Maghrib,
Maghrib → Isha, Isha → midnight.

## Follow a masjid or organization

A masjid or any other organization can publish its jamaat times as a small
JSON file at an `https://` link. In **Settings → Masjid / Organization**, paste
that link (and the access key, if they gave you one), press **Check link** to
see its times, then **Follow**. No account is needed.

- The prayers the organization lists use its time for the Get ready and
  Prayer time alarms, and you can't change them while you follow it. The
  others keep your own "when you pray" setting.
- Each prayer's time window and the "Don't miss it" alarm still come from the
  calculated timetable.
- The app checks for new times when you follow or save, then every day at
  1:00 PM (or at the next start if it was closed then). **Refresh now** checks
  at once. If the link can't be reached, the last times it got keep working.
- **Leave** brings your own settings back.

Publishing times for your masjid or organization: see
[docs/organization-feed.md](docs/organization-feed.md), with ready-made
examples in [docs/examples/](docs/examples/).

## History and backup

The **History** tab shows a month of Prayer Days: one mark per prayer (filled = done, hollow ring = missed, dash = no
record, readable without colour), how many days in a row every recorded
prayer was done, and this month's totals. Click a day to fix it.

- A prayer can be marked **done** only once its time has started (from the
  Today list, the popup, the tray or History); before that it couldn't have
  been prayed yet.
- A prayer is **missed** only if its time ended while the app was running.
  If the app was closed or the computer asleep, that prayer shows **no
  record**, never missed.
- History lives in `history.db` (SQLite) in the app's data folder.
- **Settings → General → Backup**: *Export…* writes your history and settings
  to one JSON file; *Import…* on another computer merges the history (nothing
  is deleted; done beats missed) and can also apply the settings. The custom
  alarm tone file and the followed masjid or organization (with its access key)
  aren't included. The same buttons sit at the bottom of the
  History tab; importing there brings in history only and never changes
  settings.

## Tech stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4, zustand store,
  lucide icons. Two pages builds: `index.html` (main window) and
  `alarm.html` (popup window).
- **Backend**: Rust (Tauri 2) — scheduling, tray, alarms, caching.
  `chrono-tz` for location-timezone-correct math, `rodio` for a synthesized
  chime (no audio assets), `reqwest` (rustls) for the Aladhan API.

See **ARCHITECTURE.md** for the module map and how to extend the app.

## Getting started

Prerequisites: [Node](https://nodejs.org) 20+, [pnpm](https://pnpm.io), and a
Rust toolchain per the [Tauri prerequisites](https://tauri.app/start/prerequisites/).

### One-time setup on Windows

```powershell
winget install Rustlang.Rustup
winget install Microsoft.VisualStudio.2022.BuildTools --override "--wait --passive --add Microsoft.VisualStudio.Workload.VCTools --includeRecommended"
```

(WebView2 is pre-installed on Windows 10/11.)

### One-time setup on Ubuntu

```bash
sudo apt update
sudo apt install -y build-essential curl libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev libwebkit2gtk-4.1-dev libasound2-dev
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### One-time setup on macOS

```bash
xcode-select --install
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### Run in dev mode

```bash
pnpm install      # once, after cloning / pulling new dependencies
pnpm tauri dev
```

What happens and what to expect:

- Vite starts on `http://localhost:1420` and Cargo compiles the Rust backend
  in **debug** mode, then the app window opens.
- The **first** `pnpm tauri dev` (or the first after dependency changes)
  compiles everything — allow 5–10 minutes. After that, startup is seconds.
- **Frontend changes** (TS/TSX/CSS) hot-reload instantly in the open window.
- **Rust changes** (`src-tauri/src/**`) recompile and restart the app
  automatically (~1–2 minutes).
- Stop it with `Ctrl+C` in the terminal. The tray icon and background
  scheduler only run while dev mode is running.
- Debug builds include devtools: right-click in the app → *Inspect Element*
  for the web console (frontend errors, IPC failures).
- `pnpm dev` (frontend only, in a browser) does **not** work — the app calls
  Tauri IPC commands that only exist inside the desktop shell.

Fast feedback while coding Rust (no window, much quicker than a full build):

```bash
cd src-tauri
cargo check        # type-check the backend in seconds
```

### Building a release

```bash
pnpm tauri build
```

This compiles the frontend, builds Rust in **release** mode (optimized,
slower — allow ~10–15 minutes on a cold cache, ~2–3 minutes incremental) and
produces the installers for the OS you run it on:

| Platform | Standalone app | Installers |
| -------- | -------------- | ---------- |
| Windows  | `…\release\prayer-times.exe` | `bundle\nsis\Prayer Times_x.y.z_x64-setup.exe`, `bundle\msi\Prayer Times_x.y.z_x64_en-US.msi` |
| macOS    | `…/release/bundle/macos/Prayer Times.app` | `bundle/dmg/Prayer Times_x.y.z_aarch64.dmg` |
| Linux    | `…/release/prayer-times` | `bundle/deb/…_amd64.deb`, `bundle/appimage/….AppImage`, `bundle/rpm/…` |

Notes:

- **Output location**: by default everything lands in `src-tauri/target/`.
  On this machine `.cargo/config.toml` redirects it to
  `E:\cargo-target\prayer\` to protect the nearly-full C: drive — don't
  delete that file.
- Build only one installer type to save time:
  `pnpm tauri build --bundles nsis` (or `msi`, `dmg`, `deb`, `appimage`).
- **Releasing a new version**: see [RELEASING.md](RELEASING.md) — bump the
  version in three files, push, then tag `vX.Y.Z`; GitHub Actions builds all
  three platforms and publishes the release with signed update files.
- **Custom app icon** (replaces the placeholder):
  `pnpm tauri icon path/to/icon.png` regenerates all sizes in
  `src-tauri/icons/`, then rebuild.
- You must build **on** each target OS (Windows exe on Windows, dmg on macOS,
  deb/AppImage on Linux). For automatic multi-platform builds from one
  checkout, use the official
  [tauri-action](https://github.com/tauri-apps/tauri-action) GitHub Actions
  workflow later.

## Notes

- **Data lives in** the OS config dir (e.g.
  `%APPDATA%\com.prayertimes.app` / `~/.config/com.prayertimes.app`):
  `settings.json`, `runtime.json` (fired alarms / done marks for today),
  `history.db` (prayer history), `app.db` (which Tour tips you've seen) and
  `cache/` (one timetable file per month + method, and `organization.json`,
  the last times from a followed masjid or organization).
- **Windows dev notifications**: `pnpm tauri dev` may show plain toast
  notifications; installed builds use the proper app identity.
- **Tray icon**: replace the placeholder icons in `src-tauri/icons/` with
  your own (`pnpm tauri icon path/to/icon.png`).
- Times are computed for the **selected city's timezone** (from the API), so
  alarms are correct even if the device clock timezone differs.
