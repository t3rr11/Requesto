---
layout: home
description: Requesto is a self-hostable, open-source API client. No accounts, no cloud, no telemetry. Run it as a desktop app or self-host with Docker.

hero:
  name: Requesto
  text: Local API Client
  tagline: A self-hostable API client. No accounts, no cloud, no telemetry.
  image:
    light: /logo-blue.svg
    dark: /logo.svg
    alt: Requesto Logo
  actions:
    - theme: brand
      text: Install Requesto
      link: /guide/download
    - theme: alt
      text: Get Started
      link: /guide/getting-started
    - theme: alt
      text: GitHub
      link: https://github.com/t3rr11/Requesto

features:
  - title: Overview
    details: Read more about all the features Requesto supports or click the other cards for more focused reading.
    link: /features
    linkText: Read more

  - title: Workspaces
    details: Isolate projects into separate workspaces, each with their own collections, environments, and OAuth configs. Switch between them instantly.
    link: /features/workspaces
    linkText: Read more

  - title: Git Integration
    details: Workspaces are separate files your team shares through a git repo, no server, no logins. Commit, push, pull, and resolve conflicts without leaving the app.
    link: /features/git
    linkText: Read more

  - title: Collections & Folders
    details: Organize requests into collections and folders with drag-and-drop. Import and export collections and environments as JSON.
    link: /features/collections
    linkText: Read more

  - title: GraphQL
    details: Send GraphQL queries and mutations with a built-in schema explorer, introspection, and saved schema profiles.
    link: /features/graphql
    linkText: Read more

  - title: Mock Server
    details: Spin up mock APIs in seconds. Write static responses by hand or serve a full CRUD API from a dataset, so your frontend never has to wait on a backend.
    link: /mock-server/
    linkText: Read more

  - title: OpenAPI Import & Sync
    details: Import OpenAPI v2/v3 specs to auto-generate collections. Link a spec and sync changes as the API evolves.
    link: /features/openapi
    linkText: Read more

  - title: Environment Variables
    details: Define variables per environment and reference them in URLs, headers, and bodies. Switch environments instantly.
    link: /features/environments
    linkText: Read more

  - title: OAuth 2.0
    details: Supports authorization code (with PKCE), client credentials, implicit, and password grant flows. Client secrets stay server-side.
    link: /features/oauth
    linkText: Read more

  - title: Console Logging
    details: Every request and response is logged in the console panel with status codes, timing, and full payloads.
    link: /features/console
    linkText: Read more

  - title: Security
    details: How Requesto handles your data and what to be aware of when deploying it.
    link: /security
    linkText: Read more
---

<div class="hero-image">
  <ThemeImage src="/home/hero-screenshot.png" alt="Hero image" />
</div>
