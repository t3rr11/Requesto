---
title: Security
description: How Requesto handles your data, with local-only JSON storage, no telemetry, no outbound requests beyond the APIs you test, and how to report a vulnerability.
---

# Security


How Requesto handles your data and what to be aware of when deploying it. There is nothing to sell here, no paid tiers, no accounts, no affiliate links, which is part of why the surface area is this small.

## What Requesto does

- Runs entirely on your machine. The web client and API server are bundled together and talk to each other locally
- Stores all data locally in JSON files, with no cloud and no external database
- Makes no outbound network requests except to the API endpoints you explicitly test
- Sends no telemetry or analytics
- Is fully open source under the MIT licence, so you can audit the code

## Website analytics

This documentation site (requesto.com.au) is separate from the Requesto app you run. To understand how the docs are used, the website collects anonymous, sampled usage data (page views, performance, JavaScript errors) via [OpenObserve](https://openobserve.ai) RUM.

The Requesto application itself still sends no telemetry or analytics and will never collect telemetry or analytics.

## Data storage

All data lives in plain JSON files on disk, organised by workspace. Each workspace keeps its data inside a `.requesto/` folder:

```
data/
├── workspaces.json                       # Workspace registry and active workspace
├── Default/                              # Built-in workspace (named "Local Workspace")
│   └── .requesto/                        # Requesto data for this workspace (git-tracked)
│       ├── .gitignore                    # Auto-generated - ignores local/
│       ├── order.json                    # Display order of collections, environments, and configs
│       ├── collections/                  # One JSON file per collection
│       ├── environments/                 # One JSON file per environment (initial values)
│       ├── oauth-configs/                # One JSON file per OAuth configuration (no secrets)
│       ├── graphql-schemas/              # One JSON file per GraphQL schema profile
│       └── local/                        # Local-only data (excluded from git)
│           ├── history.json              # Last 100 request/response records
│           ├── environments.local.json   # Current environment variable values
│           ├── collections.local.json    # Current collection variable values
│           ├── active-environment.json   # Your active environment selection
│           ├── oauth-secrets.json        # OAuth client secrets
│           └── oauth-tokens.json         # OAuth access/refresh tokens
└── workspaces/                           # Additional workspaces (created or git-cloned)
```

Older layouts (data files at the workspace root, local files directly inside `.requesto/`, or the previous monolithic `collections.json`/`environments.json`/`oauth-configs.json`/`graphql-schemas.json` files) are migrated automatically the next time the app starts.

**Data locations:**
- **Desktop (Windows)**: `%APPDATA%\requesto-electron\data`
- **Desktop (macOS)**: `~/Library/Application Support/requesto-electron/data`
- **Desktop (Linux)**: `~/.config/requesto-electron/data`
- **Docker**: `/app/data` (mount a volume for persistence)

### What is stored in plaintext

- Environment variable values (API keys, tokens, etc.) and their current values
- Collection variable values and their current values
- OAuth client secrets (server-side in `.requesto/local/oauth-secrets.json`, excluded from git)
- OAuth access and refresh tokens (server-side in `.requesto/local/oauth-tokens.json`, excluded from git)
- Request/response history including headers and bodies
- Saved request authentication configs

There is no built-in encryption at rest. If your data directory contains sensitive credentials, use OS-level or volume-level encryption to protect it.

If you need encrypted secret storage or OS keychain integration out of the box, another tool is the honest answer. If that is a hard requirement, open a GitHub issue and say so, that is how the roadmap gets written.

### What is kept separate

- OAuth **client secrets** are stored in `.requesto/local/oauth-secrets.json`, which is excluded from git via the auto-generated `.requesto/.gitignore`. They are never sent to the frontend.
- OAuth **access and refresh tokens** are persisted server-side in `.requesto/local/oauth-tokens.json` (also excluded from git). The frontend only receives a non-secret token status (expiry and a preview). The tokens themselves never reach the browser.
- Request **history** is stored in `.requesto/local/history.json` so it stays local and is not committed to version control.
- Environment **current values** (the values written at runtime, e.g. by pre-request scripts) live in `.requesto/local/environments.local.json`, separate from the initial values committed in `.requesto/environments/`. Collection variable **current values** work the same way and live in `.requesto/local/collections.local.json`, separate from the initial values committed with the collection.
- Your **active environment** selection is stored locally in `.requesto/local/active-environment.json` and is not committed. A fresh clone defaults to the first environment in the workspace order. You can make an environment the workspace default by moving it to the top.

Everything in `.requesto/local/` is gitignored automatically; the rest of `.requesto/` (collections, environments, OAuth configs) is what gets committed when you use Requesto's git features.

## Electron security

The desktop app uses Electron with these settings:

- **Context isolation** enabled, so the renderer cannot access Node.js APIs
- **Node integration** disabled, which sandboxes web content
- **Web security** enabled
- **Preload script** uses `contextBridge` for controlled IPC
- **External links** open in the default browser, not in the app window

## Network

- The desktop app makes no inbound connections. Its backend binds to `localhost` only
- Docker deployments expose only the configured port (default 4747)
- The only outbound connections are:
  - The API endpoints you send requests to
  - OAuth provider URLs during token exchange
  - Git remotes, when you clone, push, or pull a workspace (desktop and web, only when you use git features)
  - GitHub releases, from the desktop app, to check for updates

## Authentication

Requesto itself has no built-in user authentication. Anyone who can reach the web UI can use it.

For shared deployments, put it behind a reverse proxy with auth:

```nginx
server {
    listen 80;
    server_name requesto.internal.example.com;

    auth_basic "Requesto";
    auth_basic_user_file /etc/nginx/.htpasswd;

    location / {
        proxy_pass http://localhost:4747;
    }
}
```

Or deploy on an internal network / behind a VPN.

## Atomic writes

All file writes use a temp-file + rename pattern to prevent corruption if the process crashes mid-write.

## Dependency auditing

If you build Requesto from source, run `npm audit` to check dependencies for known vulnerabilities.

## Vulnerability reporting

See [SECURITY.md](https://github.com/t3rr11/Requesto/blob/main/SECURITY.md) on GitHub for the vulnerability disclosure policy.
