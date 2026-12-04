---
title: What is Requesto?
description: Requesto is an open-source, self-hostable API client. Everything is stored as JSON files you commit to git, there is no cloud and no accounts, and it runs as a desktop app, in Docker, or from source.
---

# What is Requesto?

Requesto is an open-source API client that runs locally on your machine or on your own server. It stores everything as plain JSON files under one data directory: no cloud, no accounts, no telemetry, and no caps because there is no cloud metering them.

You can run it as a desktop app (Electron), in Docker, or straight from source.

<ThemeImage src="/introduction/app-overview.png" alt="Requesto app overview" />

## What it does

The list below is organised the way you actually work: build the request, feed it data, prove it works, then share it. Each item links to a full guide.

**Building requests**

- **HTTP requests.** Send GET, POST, PUT, PATCH, DELETE, HEAD and OPTIONS requests. Requests are made by the backend, not your browser, so CORS restrictions never apply, and every request and response is logged in the [Console panel](/features/console) with headers, bodies and timing.
- **[GraphQL](/features/graphql).** Send queries and mutations with variables, a schema-aware editor with IntelliSense, a schema explorer, introspection and reusable schema profiles.
- **Authentication.** Basic, Bearer, API Key, Digest, or [OAuth 2.0](/features/oauth): Authorization Code with PKCE, Client Credentials, Implicit and Password grants, automatic token refresh, and templates for Microsoft, Google, GitHub, Auth0 and Okta. Client secrets stay server-side and out of git.
- **Server-Sent Events.** Stream SSE responses and watch events arrive live in the response panel.

**Data and variables**

- **[Environments](/features/environments).** Define variable sets for dev, staging and production and swap between them without editing requests. Variable types, secret masking and local-only current values are supported.
- **[Collection Variables](/features/collection-variables).** Shared variables that live in the collection file itself and are committed to git for the whole team. Environment variables win when both define the same name.
- **[Pre-request Scripts](/features/pre-request-scripts).** Run JavaScript before each request to set tokens, timestamps or computed values dynamically.

**Testing**

- **[Tests](/features/tests).** JavaScript test scripts with `test()` and `expect()` to assert on response status, body, headers and timing.
- **[Collection Runner](/features/collection-runner).** Run every request in a collection or folder sequentially and see pass/fail results, live variable values and script changes across the whole run.
- **[CLI](/cli/).** Run the same collections and tests headless from a terminal or CI pipeline, with JUnit reports and non-zero exit codes on failure. Installable as an npm package or a Docker image.

**Organising and sharing**

- **[Workspaces](/features/workspaces).** One workspace per project, each with its own collections, environments, OAuth configs and mock endpoints in its own directory. Create, clone, import and export.
- **[Collections and folders](/features/collections).** Drag-and-drop ordering, nested folders, search filtering and bulk operations.
- **[Request Documentation](/features/documentation).** A Docs tab on every saved request, so what the endpoint is for lives next to the request and diffs cleanly in git.
- **[Git integration](/features/git).** Version-control the whole workspace from inside the app: init, clone, commit, push, pull, branches and conflict resolution, free. Sharing means git, the same way you share code.
- **[OpenAPI import and sync](/features/openapi).** Import OpenAPI v2 (Swagger) or v3 specs to generate collections, then keep the collection in sync as the spec changes.
- **Import and export.** Collections and environments as JSON, plus paste-a-cURL-command import.

**Extras**

- **[Mock server](/mock-server/).** Spin up mock APIs inside the app: static responses by hand, or dynamic CRUD endpoints backed by a dataset, so your frontend never has to wait on a backend.
- **[Settings](/features/settings).** Application-wide options, such as ignoring SSL certificate errors for self-signed certs in local development.

## What it does not do (yet)

The roadmap is driven by user requests, but the gaps today are real, so they are listed here rather than buried:

- No gRPC, WebSocket, Socket.IO, MQTT or SOAP. HTTP, GraphQL and SSE are covered. If you are testing WebSockets or MQTT, this page was over quickly; the [comparison pages](/alternative/) say which tool has the thing you need.
- No hosted anything. There is no cloud behind Requesto, so there is also no hosted service, no managed sync and no SaaS version. That is the trade, not an oversight.
- Tests do not run for streaming (SSE) responses.
- One developer builds this. No SLA, no support team and a much smaller community knowledge base than the established tools. That cuts both ways: nobody is contractually obliged to answer you, but there is also no roadmap committee, so the feature you need is one GitHub issue away from a to-do list rather than a quarter of prioritisation meetings. If that risk matters to your team, pick the tool with the bigger crowd.

If one of the gaps is the thing you actually need, open a GitHub issue and say so: that is how the roadmap gets written.

## How it's built

- **Frontend**: React, TypeScript, TailwindCSS, Zustand for state management
- **Backend**: Node.js with Fastify. It makes the actual HTTP requests, so CORS never applies, and it manages collections, environments, workspaces, git operations, OpenAPI importing, OAuth token exchange and all data storage
- **Desktop**: Electron wrapper that bundles the backend as a child process
- **Storage**: JSON files on disk organised by workspace. No database.

```
data/
├── workspaces.json        # Workspace registry and active workspace
├── Default/               # Built-in workspace (named "Local Workspace")
│   └── .requesto/         # Requesto data for this workspace (git-tracked)
│       ├── order.json     # Display order of collections, environments and configs
│       ├── collections/   # One JSON file per collection (folders and requests included)
│       ├── environments/  # One JSON file per environment and its initial variables
│       ├── oauth-configs/ # One JSON file per OAuth configuration (no client secrets)
│       ├── graphql-schemas/ # One JSON file per saved GraphQL schema profile
│       ├── mock-endpoints/ # One JSON file per mock server endpoint
│       └── local/         # Local-only data (excluded from git)
│           ├── history.json
│           ├── oauth-secrets.json
│           ├── oauth-tokens.json
│           ├── collections.local.json   # Current values of collection variables
│           ├── environments.local.json  # Current values of environment variables
│           ├── active-environment.json
│           └── mock-data/ # Dynamic mock server datasets
└── workspaces/            # Additional workspaces (created or git-cloned)
```

Data writes use a temp-file + rename pattern to avoid corruption. Storing each collection in its own file keeps git diffs small and merge conflicts rare.

## Why it's built this way

The goal is to be easy to self-host. Whether you run it as a desktop app or deploy it in Docker, there is no database to set up or maintain, just JSON files in a data directory. Back up by copying a folder. Restore by putting it back.

Each workspace is its own directory, so different projects stay isolated. Workspaces that are git repositories can be committed, pushed, and pulled directly from the UI, making it straightforward to share API collections across a team without any external sync service: no server to run, no logins to hand out, and the access rules you already have in git apply. Branch protection and review requirements decide who can change an environment or a request, exactly as they decide who can change code.

## Next Steps

- [Get Started](/guide/getting-started)
- [Download](/guide/download)
- [CLI Overview](/cli/)
- [Requesto Alternatives](/alternative/)
- [GitHub](https://github.com/t3rr11/Requesto)
