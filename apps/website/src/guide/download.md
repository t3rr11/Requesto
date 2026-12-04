---
title: Download & Install
description: Three ways to install Requesto, the desktop app for Windows, macOS and Linux, a single Docker container for a shared server, or straight from source. No accounts, no telemetry and no paid tiers on any of them.
---

# Download & Install

There are three ways to run Requesto, and all three are free with no account anywhere. Pick by deployment, not by feature set, because the features are the same:

- **Desktop app.** One download for Windows, macOS or Linux. The all-in-one client, and the way I run it day to day.
- **Docker.** One container on a server your whole team points a browser at.
- **From source.** Clone, install, run. The build-it-yourself option, and the one that sidesteps trusting a pre-built binary entirely.

## Desktop App

The desktop app is an Electron wrapper around the same web UI, with the backend bundled as a Node.js child process. Everything runs locally, and because requests are made by that local backend rather than a browser, CORS never gets in the way.

This is how I use Requesto. I like the client-like feel of it, one install, one window, the whole package, and I accept the trade-off that comes with it. That trade-off is the unsigned-binary warning below, which is stated in detail rather than buried, because it is the one thing worth actually reading before you install.

Download the latest release for your platform from GitHub:

**[View Releases on GitHub →](https://github.com/t3rr11/Requesto/releases)**

Available formats:

- **Windows**: `.exe` installer or portable `.exe`
- **macOS**: `.dmg` (plus `.zip`)
- **Linux**: `.AppImage`, `.deb`

::: warning Unsigned Binaries
The desktop installers are **not code-signed**. Windows SmartScreen and macOS Gatekeeper will show warnings when you run them.

Code signing requires purchasing a certificate from a trusted Certificate Authority, which is a cost this project doesn't have the backing for. The binaries are built directly from the public source code, but without a signature your OS has no way to verify that.

**On macOS**, Gatekeeper's first-launch prompt can delete the app if you pick the wrong button. Click **Cancel**, then allow the app via **System Settings → Privacy & Security → Open Anyway**. Full steps are on the [Desktop App](/deployment/desktop#macos) page.

If you'd rather not trust a pre-built binary:

- **Review the source** - The full codebase is on [GitHub](https://github.com/t3rr11/Requesto)
- **Run with Docker** - No executable to trust, just `docker run` ([instructions](/deployment/docker))
- **Run in dev mode** - Clone the repo, `npm install`, `npm run dev`
- **Build your own binary** - Follow the [Building from Source](/deployment/building) guide to package the `.exe` yourself from code you can audit
  :::

See the [Desktop App](/deployment/desktop) page for platform-specific setup, the macOS Gatekeeper steps, how updates work and where your data lives.

## Docker

If you would rather share one instance across a team, run it as a single container. There is no database behind it, just JSON files in a volume, so the ops burden is about as low as self-hosting gets.

```bash
docker run -d \
  --name requesto \
  -p 4747:4747 \
  -p 4748:4748 \
  -v requesto-data:/app/data \
  terrii/requesto:latest
```

Open [http://localhost:4747](http://localhost:4747). See the [Docker Deployment](/deployment/docker) page for compose files and configuration.

## From Source

The third option is to run it straight from the repository, which is also the fastest way to get a fix or an unmerged change into your hands.

```bash
git clone https://github.com/t3rr11/Requesto.git
cd Requesto
npm install
npm run dev
```

This starts the backend on port 4747 and the frontend dev server on port 5173. See [Building from Source](/deployment/building) for packaging your own installer if you want a binary you have audited yourself.

## Next Steps

- [Getting Started](/guide/getting-started)
- [Desktop App](/deployment/desktop)
- [Docker Deployment](/deployment/docker)
- [Report an Issue](https://github.com/t3rr11/Requesto/issues)
