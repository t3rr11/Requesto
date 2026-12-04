---
title: Requesto vs Hoppscotch
description: Looking for a Hoppscotch alternative? These are the two open source API clients you can self-host. Compare CORS handling, storage, git support, what ships free and what is paid. Checked December 2026.
head:
  - - script
    - type: application/ld+json
    - |-
      {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"How is Requesto different from Hoppscotch?","acceptedAnswer":{"@type":"Answer","text":"Both are open source and self-hostable. Requesto makes API requests from its backend, so CORS restrictions never block calls, and stores data as JSON files. Hoppscotch is browser-first, so it needs a browser extension or agent for APIs without permissive CORS headers, and stores data in a database. Requesto also includes a git UI and a mock server free, where Hoppscotch puts mocking and team features on its Business plan."}},{"@type":"Question","name":"Why does Hoppscotch fail with CORS and Requesto does not?","acceptedAnswer":{"@type":"Answer","text":"In the Hoppscotch web app, requests are made by your browser, so any API that does not send permissive CORS headers is unreachable, and localhost endpoints often need the extension or agent. Requesto requests are made by its backend server, either the desktop app process or your self-hosted server, so CORS never applies."}},{"@type":"Question","name":"What does Hoppscotch cost?","acceptedAnswer":{"@type":"Answer","text":"The free cloud plan covers a personal workspace. Business costs 6 US dollars per user per month and adds team workspaces, shared collections, published docs and mocking. Enterprise at 11 adds SSO, SCIM, RBAC and audit logs. Self-hosted enterprise pricing is not published. Requesto is free with no tiers."}},{"@type":"Question","name":"Does Requesto support WebSocket or MQTT like Hoppscotch?","acceptedAnswer":{"@type":"Answer","text":"Not yet. Requesto supports HTTP, GraphQL and Server-Sent Events today; WebSocket support is a natural future addition but is not there at the moment. Hoppscotch supports HTTP, GraphQL, WebSocket, SSE, Socket.IO and MQTT, though not gRPC."}},{"@type":"Question","name":"Is Requesto or Hoppscotch easier to self-host?","acceptedAnswer":{"@type":"Answer","text":"Both ship Docker images. Requesto is a single container with JSON file storage, so backups are a folder copy. Hoppscotch self-hosting runs a database-backed web app with more moving parts. Neither is hard, Requesto is lighter."}}]}
---

# Requesto vs Hoppscotch

Last updated: December 2026.

Hoppscotch and Requesto are the two tools in this comparison series that are both open source and genuinely self-hostable. If "I want an API client my team can self-host" is the requirement, these are the two shortlisted candidates, so this page gets specific.

**TL;DR**

- Hoppscotch is browser-first: nothing to install, which is a great start, until an API without permissive CORS headers says no. Requesto's backend makes the requests, so CORS never applies.
- Requesto stores everything as JSON files with built-in git support. Hoppscotch stores collections in a database (cloud or self-hosted) with JSON export, and in-app team sharing is a paid feature with no git support.
- Hoppscotch wins on protocols (WebSocket, Socket.IO, MQTT). Requesto wins on what ships free: git UI, mock server, collection runner, CLI, all un-metered.

## At a glance

| | Requesto | Hoppscotch |
|---|---|---|
| Licence | MIT | MIT (Community Edition) |
| Where data lives | JSON files on your machine or server | Cloud or self-hosted database |
| Account | None | Not needed for local use |
| Desktop app | Windows, macOS, Linux | Windows, macOS, Linux |
| Web app | Self-hosted, or desktop | Free at hoppscotch.io, or self-hosted |
| CORS handling | Backend makes requests, CORS never applies | Browser makes requests; extension or agent needed |
| Protocols | HTTP, GraphQL, SSE | HTTP, GraphQL, WebSocket, SSE, Socket.IO, MQTT |
| Built-in git | Commit, push, pull, branches, conflicts | No |
| Mock server | Free, static and dynamic CRUD | Business plan |
| CLI | Free, JUnit reports | Free CLI |
| Price | Free | Free personal; Business $6, Enterprise $11 |

Prices are per user per month billed annually, checked in December 2026.

## The browser problem

This is the most practical difference between the two tools, so it goes first.

In the Hoppscotch web app, the request is made by your browser. Browsers enforce CORS, which means an API that does not send permissive CORS headers is unreachable, regardless of whether you are entitled to call it. Calling `localhost` from a browser has its own restrictions. Hoppscotch's mitigations are a browser extension, the Hoppscotch Agent, or using the desktop app. Those work, but it is one more thing to install and explain to every new team member.

Requesto is architected the other way round. The frontend talks to Requesto's own backend, and the backend makes the API requests. CORS is a non-issue by construction: the backend is not a browser, so it does not care what headers your target API sends. This holds whether you run the desktop app or a self-hosted server your whole team shares. See [Docker Deployment](/deployment/docker).

## Self-hosting, compared

Both ship Docker images and both are legitimately self-hostable, so the differences are in weight and storage.

Requesto is one container. Data is JSON files in a mounted volume, organised per workspace. Back up by copying the folder, restore by putting it back. There is no database to run or maintain. The mock server gets its own port so it can serve stable URLs to the team.

Hoppscotch's Community Edition is MIT licensed and self-hosting is documented, but it is a web application with a database behind it. You get more scale headroom and team features, and in exchange you manage more moving parts. Hoppscotch's Enterprise Edition adds features like SSO, and its pricing is not published.

A fair one-line summary: Hoppscotch self-hosting gives you a platform, Requesto self-hosting gives you a client that is trivially light to run and back up.

## What costs money

Hoppscotch's free cloud plan covers a personal workspace with REST, GraphQL and realtime testing, collection runner and environments. The Business plan ($6 per user per month) adds team workspaces, shared collections, published API docs and mocking. Enterprise ($11) adds SSO, SCIM, role-based access and audit logs.

Requesto has no plan structure. Mock server, git UI, collection runner, CLI, environments, GraphQL explorer: all included, all free, because there is no cloud service to fund. The trade is that Requesto also has no hosted services today, which the next section covers.

## Sharing and git

In Hoppscotch, collections live in its cloud workspace or in your self-hosted database, and can be exported as JSON. Team sharing happens inside the product on the Business plan. Your requests live in a database, yours or theirs.

In Requesto, sharing means git, the same way you share code. Collections, environments and OAuth configs are plain JSON files in the workspace, so there is nothing to sync: push the workspace to the repo your team already has, and a teammate clones it. No server to run, no logins to hand out, and the access rules you already have in git apply: branch protection and review requirements decide who can change environment config or a request, exactly as they decide who can change code. Request changes get reviewed in pull requests exactly like code changes. If git is already how your team works, this is the natural model. If your team is QA or product people who will never touch git, Hoppscotch's in-app sharing (or Postman) will land better.

## Protocols

Hoppscotch wins this one, clearly. It covers WebSocket, SSE, Socket.IO and MQTT alongside HTTP and GraphQL, which makes it a strong choice for realtime and IoT work. gRPC is not on its list.

Requesto covers HTTP, GraphQL and SSE. If your APIs are REST or GraphQL, that is everything you need. If you are testing WebSockets or MQTT, it is not there yet, and no amount of nice JSON storage fixes that.

## Where Hoppscotch is ahead

- Protocols, as above. Realtime support is a genuine differentiator.
- Zero-install start: open a browser tab and send a request, no deployment needed.
- Team and enterprise features: SSO, RBAC, audit logs and published docs are real products.
- A large community and GitHub presence.

## Where Requesto is ahead

- CORS never blocks a request, because the browser is not the one sending it.
- Git-native storage: everything is a plain file in the repo your team already has, with your git policies acting as access control, and the git UI included, free.
- Mock server included, free, with dynamic CRUD from a dataset.
- JSON files instead of a database: copy a folder to back up, no infra to babysit.
- No tiers at all, for anyone, ever.

## Which should you choose

**Choose Hoppscotch if:**

- You want a zero-install client people can open anywhere.
- You test WebSocket, Socket.IO or MQTT endpoints.
- You want in-app team sharing, SSO or published docs, and are happy to pay for them.

**Choose Requesto if:**

- CORS and localhost restrictions keep getting in the way.
- You want collections as git-versioned JSON files, not rows in a database.
- You want the mock server and CI runner included with no plan gates.
- You want the lightest possible thing to run on your own server.

## FAQ

### How is Requesto different from Hoppscotch?

Both are open source and self-hostable. Requesto makes API requests from its backend, so CORS restrictions never block calls, and stores data as JSON files. Hoppscotch is browser-first, so it needs a browser extension or agent for APIs without permissive CORS headers, and stores data in a database. Requesto also includes a git UI and a mock server free, where Hoppscotch puts mocking and team features on its Business plan.

### Why does Hoppscotch fail with CORS and Requesto does not?

In the Hoppscotch web app, requests are made by your browser, so any API that does not send permissive CORS headers is unreachable, and localhost endpoints often need the extension or agent. Requesto requests are made by its backend server, either the desktop app process or your self-hosted server, so CORS never applies.

### What does Hoppscotch cost?

The free cloud plan covers a personal workspace. Business costs 6 US dollars per user per month and adds team workspaces, shared collections, published docs and mocking. Enterprise at 11 adds SSO, SCIM, RBAC and audit logs. Self-hosted enterprise pricing is not published. Requesto is free with no tiers.

### Does Requesto support WebSocket or MQTT like Hoppscotch?

Not yet. Requesto supports HTTP, GraphQL and Server-Sent Events today; WebSocket support is a natural future addition but is not there at the moment. Hoppscotch supports HTTP, GraphQL, WebSocket, SSE, Socket.IO and MQTT, though not gRPC.

### Is Requesto or Hoppscotch easier to self-host?

Both ship Docker images. Requesto is a single container with JSON file storage, so backups are a folder copy. Hoppscotch self-hosting runs a database-backed web app with more moving parts. Neither is hard, Requesto is lighter.

## Sources

- Hoppscotch pricing page, hoppscotch.io/pricing, checked December 2026
- Hoppscotch README and documentation: web app, desktop apps, CLI, self-hosting, checked December 2026
- Requesto feature documentation, requesto.com.au, December 2026
