---
title: Requesto Features - What Is In The App
description: 'Every feature in Requesto on one page: collections, environments, variables, pre-request scripts, tests, the collection runner, git integration, OpenAPI sync, GraphQL, OAuth 2.0, the mock server and more, with a link to the full guide for each.'
---

# Requesto Features

Requesto is one app with no paid tiers, so every feature on this page ships to everyone. The list below is organised the way you actually work: build the request, feed it data, prove it works, then share it. Each link goes to a full guide for that feature.

## Building requests

- **[GraphQL](/features/graphql)**: send queries and mutations with variables, schema-aware IntelliSense, reusable schema profiles and structured error handling.
- **[OAuth 2.0](/features/oauth)**: Authorization Code, PKCE, Client Credentials and more, with automatic token refresh and templates for Microsoft, Google, GitHub, Auth0 and Okta.

## Data & variables

- **[Environments](/features/environments)**: define variable sets for dev, staging and production and swap between them without editing requests. Secrets can be masked.
- **[Collection Variables](/features/collection-variables)**: shared variables that live in the collection file itself, committed to git for the whole team. Environment variables win when both define the same name.
- **[Pre-request Scripts](/features/pre-request-scripts)**: run JavaScript before each request to set tokens, timestamps or computed values dynamically, without polluting git history.

## Testing

- **[Tests](/features/tests)**: JavaScript test scripts with `test()` and `expect()` to assert on status codes, response bodies, headers and timing.
- **[Collection Runner](/features/collection-runner)**: run every request in a collection sequentially and see pass/fail results, live variable values and script changes across the whole run.

## Organising & sharing

- **[Workspaces](/features/workspaces)**: one workspace per project, each with its own collections, environments and OAuth configs in its own directory. Create, clone, import and export.
- **[Collections & Folders](/features/collections)**: drag-and-drop ordering, nested folders, search filtering and bulk operations.
- **[Request Documentation](/features/documentation)**: a markdown Docs tab on every saved request, so what the endpoint is for lives next to the request and diffs cleanly in git.
- **[Git Integration](/features/git)**: version-control the whole workspace from inside the app. Init, clone, commit, push, pull, branches and conflict resolution, free.
- **[OpenAPI Import & Sync](/features/openapi)**: import OpenAPI v2 (Swagger) or v3 specs to generate collections, then keep the collection in sync as the spec changes.

## The app

- **[Console & Logging](/features/console)**: a log of every request and response with headers, bodies, timing and script output, so you can see exactly what was sent.
- **[Settings](/features/settings)**: application-wide options such as ignoring SSL certificate errors for self-signed certs in local development.

## Related sections

- The built-in [Mock Server](/mock-server/) has its own section, covering static responses and dynamic CRUD endpoints backed by a dataset.
- Running collections in CI with the [CLI](/cli/) is covered in CLI & CI, including JUnit reports and authentication for pipelines.
- How Requesto is deployed (desktop app, Docker, or from source) is covered in [Deployment](/deployment/docker).
