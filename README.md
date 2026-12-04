# Requesto

A self-hostable API client. No accounts, no cloud, no telemetry.

| Light Mode | Dark Mode |
|-----------|------------|
| ![Requesto Light Mode](images/example-light.png) | ![Requesto Dark Mode](images/example-dark.png) |

## Features

- **HTTP, GraphQL and SSE**: Full HTTP method support, GraphQL queries and mutations with a schema-aware editor and explorer, and live Server-Sent Events streaming
- **Authentication**: Basic, Bearer, API Key, Digest, and OAuth 2.0 (Authorization Code with PKCE, Client Credentials, Implicit, Password)
- **Environments and collection variables**: Swap variable sets per environment, share variables per collection, with local-only overrides
- **Collections and folders**: Organize requests with drag-and-drop, import and export as JSON
- **Testing**: JavaScript tests with `test()` and `expect()`, a collection runner, pre-request scripts, and a CLI for running collections in CI with JUnit reports
- **Git integration**: Built-in git support with commit, push, pull, conflict resolution, and branch tracking
- **OpenAPI import and sync**: Import OpenAPI v2/v3 specs to generate collections, then keep them in sync as the spec changes
- **Mock server**: Static responses or dynamic CRUD endpoints backed by a dataset, with a live request log
- **Workspaces**: Isolate projects, each with their own collections, environments, and OAuth configs
- **Console**: Request/response logs with status codes, timing, and full payloads
- **CORS never applies**: The backend makes the requests, not the browser
- **Deployment options**: Desktop app (Windows/macOS/Linux), Docker, or from source

## Quick Start

### Desktop App

Download for Windows, macOS, or Linux from the [releases page](https://github.com/t3rr11/Requesto/releases).

- **Windows**: `.exe` installer or portable
- **macOS**: `.dmg` (plus `.zip`)
- **Linux**: `.AppImage`, `.deb`

The installers are not code-signed, so Windows SmartScreen and macOS Gatekeeper will warn on first launch. The [docs](https://requesto.com.au/guide/download) cover what that means and how to get past it.

### Docker

```bash
docker run -d \
  --name requesto \
  -p 4747:4747 \
  -p 4748:4748 \
  -v requesto-data:/app/data \
  terrii/requesto:latest
```

Open [http://localhost:4747](http://localhost:4747).

_Port 4748 is used for the Mock Server to allow you to create Mock APIs. If you don't plan on using this feature, there is no reason to expose the port._

Or with Docker Compose (a `docker-compose.yml` is included in the repo):

```bash
docker-compose up -d
```

### From Source

```bash
git clone https://github.com/t3rr11/Requesto.git
cd Requesto
npm install
npm run dev
```

Backend runs on port 4747, frontend dev server on port 5173, and the mock server on port 4748.

## Development

### Prerequisites

- Node.js 20+
- npm
- Git

### Project Structure

```
Requesto/
├── apps/
│   ├── backend/      # Fastify backend server (port 4747)
│   ├── frontend/     # React/Vite UI (port 5173 in dev)
│   ├── electron/     # Electron desktop wrapper
│   ├── website/      # VitePress documentation site
│   └── playwright/   # End-to-end tests
└── package.json      # Root workspace config
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Backend + frontend dev servers |
| `npm run dev:electron` | All three with Electron window |
| `npm run build` | Build all apps for production |
| `npm run build:backend` | Build backend only |
| `npm run build:frontend` | Build frontend only |
| `npm run package:electron:win` | Windows installer |
| `npm run package:mac -w requesto-electron` | macOS dmg |
| `npm run package:linux -w requesto-electron` | Linux packages |
| `docker-compose up --build` | Build and run Docker image |

### Releasing a New Version

All packages share one lockstep version (root, backend, engine, CLI, frontend, electron, website, playwright). **Do not edit `package.json` files by hand**, use the bump tooling:

```bash
npm run release:minor        # 1.12.0 -> 1.13.0 (feature release)
npm run release:patch        # 1.12.0 -> 1.12.1 (bugfix release)
```

Then release as usual:

```bash
git commit -m "BUMP: Bumped package versions"
git push
```

## Documentation

Full documentation is available at [requesto.com.au](https://requesto.com.au). The essentials:

- **[Introduction](https://requesto.com.au/guide/introduction)** - What Requesto is and how it works
- **[Getting Started](https://requesto.com.au/guide/getting-started)** - First request, collections, environments
- **[Download & Install](https://requesto.com.au/guide/download)** - Desktop, Docker, and source installation
- **[Git Integration](https://requesto.com.au/features/git)** - Built-in version control for workspaces
- **[Mock Server](https://requesto.com.au/mock-server/)** - Static and dynamic mock endpoints with a request log
- **[Docker Deployment](https://requesto.com.au/deployment/docker)** - Compose files, environment variables, reverse proxy
- **[Security](SECURITY.md)** - Security policy and vulnerability reporting

## Disclosure

AI was used to assist development.

## License

MIT
