---
title: Desktop App
description: Download the Requesto desktop app for Windows, macOS, or Linux. An Electron wrapper that bundles the backend locally - no browser or separate server required.
---

# Desktop App

The desktop app is an Electron wrapper around the same web UI. It bundles the backend as a Node.js child process so everything runs locally - no browser or separate server needed.

::: warning Unsigned Binaries
The desktop installers are **not code-signed**. Windows SmartScreen and macOS Gatekeeper will show warnings when you run them.

Code signing requires purchasing a certificate from a trusted Certificate Authority, which is a cost this project doesn't have the backing for. The binaries are built directly from the public source code, but without a signature your OS has no way to verify that.

If you'd rather not trust a pre-built binary:
- **Review the source** - The full codebase is on [GitHub](https://github.com/t3rr11/Requesto)
- **Run with Docker** - No executable to trust, just `docker run` ([instructions](/deployment/docker))
- **Run in dev mode** - Clone the repo, `npm install`, `npm run dev`
- **Build your own binary** - Follow the [Building from Source](/deployment/building) guide to package the `.exe` yourself from code you can audit
:::

## Installation

Download the installer for your platform from the [GitHub releases page](https://github.com/t3rr11/Requesto/releases).

### Windows

Run the `.exe` installer, or use the portable version (no install needed).

Windows SmartScreen may warn about an unrecognized app since the binary isn't code-signed. Click "More info" → "Run anyway".

**Data location**: `%APPDATA%\requesto-electron\data`

### macOS

Open the `.dmg` and drag Requesto to Applications.

Because the app isn't code-signed, Gatekeeper will block the first launch with an *"Apple could not verify…"* prompt. Click **Cancel** (don't choose "Move to Trash", that deletes the app), then allow it:

1. Open **System Settings → Privacy & Security**
2. Scroll down to the **Security** section and click **Open Anyway** next to "Requesto.app"
3. Click **Open** in the confirmation dialog

Alternatively, strip the quarantine flag from Terminal instead:

```bash
xattr -dr com.apple.quarantine /Applications/Requesto.app
```

Both approaches are one-time only and the app launches normally after that.

**Data location**: `~/Library/Application Support/requesto-electron/data`

### Linux

**AppImage**:
```bash
chmod +x Requesto-*.AppImage
./Requesto-*.AppImage
```

**Debian/Ubuntu**: `sudo dpkg -i Requesto-*.deb`

**Data location**: `~/.config/requesto-electron/data`

## Updates

Requesto checks for a new version automatically when it launches. If one is available, a download icon with a green dot appears in the top-right of the header.

Click the icon to open the update dialog, which shows the new version number and any release notes. From there:

1. Click **Download Update** - The installer downloads in the background and a progress bar is shown.
2. Once complete, click **Restart & Install** - The app closes, installs silently, and relaunches.

On Windows the installer runs in-place using NSIS, so your taskbar and Start Menu shortcuts are preserved across updates. You can also dismiss the dialog and install later as the badge stays visible until you restart.

On macOS, silent in-place updates aren't possible for unsigned apps, so instead of installing automatically you'll be given the downloaded file and instructions to drag the new version into Applications manually. Your data is not affected.

## How It Works

When you launch the desktop app:

1. The Electron process starts the Fastify backend on port 4747 as a child process
2. The frontend loads from bundled static files
3. All API requests go through the local backend, same as the web version
4. Data is stored in JSON files in the platform-specific app data directory

## Data Files

```
data/
├── workspaces.json        # Workspace registry and active workspace
├── Default/               # Built-in workspace (named "Local Workspace")
│   └── .requesto/         # Requesto data for this workspace (git-tracked)
│       ├── order.json     # Display order of collections, environments, and configs
│       ├── collections/   # One JSON file per collection
│       ├── environments/  # One JSON file per environment and its initial variables
│       ├── oauth-configs/ # One JSON file per OAuth configuration (no client secrets)
│       ├── mock-endpoints/ # One JSON file per mock server endpoint
│       └── local/         # Local-only data (excluded from git)
│           ├── history.json
│           ├── oauth-secrets.json
│           └── mock-data/ # Dynamic mock server datasets
└── workspaces/            # Additional workspaces (created or git-cloned)
```

To back up, copy the `data` folder. To restore, copy it back and restart the app.

## Building from Source

```bash
git clone https://github.com/t3rr11/Requesto.git
cd Requesto
npm install
npm run build
npm run package:electron:win   # Windows. For other platforms: npm run package:mac -w requesto-electron or npm run package:linux -w requesto-electron
```

Output goes to `dist/` at the repository root.

## Troubleshooting

**Port 4747 conflict** - The backend uses port 4747 internally. If something else is using it, close that process and restart Requesto.

**macOS Gatekeeper** - If the app is blocked on first launch, click **Cancel** on the prompt (not "Move to Trash"), then allow it via **System Settings → Privacy & Security → Open Anyway**, or run `xattr -dr com.apple.quarantine /Applications/Requesto.app`. See the [macOS install steps](#macos) above.

**Linux AppImage needs FUSE** - Install it with `sudo apt install fuse` (Ubuntu/Debian) or `sudo dnf install fuse` (Fedora).

## Uninstalling

- **Windows**: Use "Add or Remove Programs"
- **macOS**: Delete from Applications. Optionally remove data: `rm -rf ~/Library/Application\ Support/requesto-electron`
- **Linux**: `sudo apt remove requesto` or just delete the AppImage. Optionally remove data: `rm -rf ~/.config/requesto-electron`
