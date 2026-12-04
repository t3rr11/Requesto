---
title: Requesto vs Postman
description: Requesto is a free, self-hosted Postman alternative. Compare storage, accounts, git, mock servers, CLI and pricing. Checked December 2026.
head:
  - - script
    - type: application/ld+json
    - |-
      {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Is Requesto a free Postman alternative?","acceptedAnswer":{"@type":"Answer","text":"Yes. Requesto is free and open source under the MIT licence with no paid tiers, no accounts and no usage caps. It covers HTTP requests, GraphQL, environments, collections, test scripts, a mock server and a CLI for CI."}},{"@type":"Question","name":"Can I self-host Postman?","acceptedAnswer":{"@type":"Answer","text":"No. Postman is a cloud service and there is no self-hosted edition at any price. Requesto runs as a web app you can self-host with Docker, or as a desktop app for Windows, macOS and Linux."}},{"@type":"Question","name":"Can I import my Postman collections into Requesto?","acceptedAnswer":{"@type":"Answer","text":"Not directly yet. Requesto imports OpenAPI v2 and v3 specs and syncs collections against them as the spec changes. Export an OpenAPI spec from Postman and import that. Native JSON import and export covers collections and environments between Requesto instances."}},{"@type":"Question","name":"Does Requesto need an account or cloud sync?","acceptedAnswer":{"@type":"Answer","text":"No. Requesto has no accounts, no cloud sync and no telemetry. Collections, environments and OAuth configs are stored as JSON files on your machine or your own server, and shared through git."}},{"@type":"Question","name":"How much does Postman cost in 2026?","acceptedAnswer":{"@type":"Answer","text":"As of December 2026 the Postman free plan covers one user with usage caps, Solo costs 9 US dollars per month, and Team costs 19 US dollars per user per month, billed annually. Enterprise pricing is on request. Since March 2026 team collaboration requires a paid plan."}}]}
---

# Requesto vs Postman

Last updated: December 2026.

Postman is the default answer to "how do I test an API", and it is a genuinely capable product. It is also a platform with a sales function, and since March 2026 the free plan is single-player: one user, no team workspace, and collaboration moved behind paid tiers.

It is also an account-first product, and that starts on day one: you cannot have saved collections or environments without signing in, because they live in your Postman account rather than on your machine, and the product keeps steering you toward a sign-in. From your first saved request you are building inside their cloud, which is exactly the dependency Requesto removes.

Requesto is the opposite bet. It is a client, not a platform, it is free with no tiers, and it runs as a desktop app or as a web app you host yourself.

**TL;DR**

- Postman is worth paying for if you want hosted mocks, monitors, published docs, governance and AI features in one place, and you are comfortable with collections living in Postman's cloud.
- Requesto is the better fit if you want to just open the app and start working: no login, no sign-up, no trial clock. From day dot your requests are JSON files on your own machine or server, shared through git, with nothing leaving your network.
- You cannot self-host Postman at any price. You can self-host Requesto with one Docker command.

## At a glance

| | Requesto | Postman |
|---|---|---|
| Licence | MIT, open source | Proprietary |
| Where data lives | JSON files on your machine or server | Postman cloud, Native Git optional |
| Account | None | Required |
| Desktop app | Windows, macOS, Linux | Windows, macOS, Linux |
| Web app | Yes, self-hosted (Docker) | Yes, hosted by Postman |
| Self-hosting | Yes | No |
| Protocols | HTTP, GraphQL, SSE | HTTP, GraphQL, gRPC, WebSocket, Socket.IO, MQTT, SOAP, SSE |
| Built-in git | Commit, push, pull, branches, conflicts | Native Git on v12 |
| Mock server | Free, static and dynamic CRUD | Hosted, plan-based quotas |
| CLI | Free, JUnit reports, no caps | Postman CLI (Newman deprecated) |
| Price | Free | Free for 1 user; Solo $9/mo; Team $19/user/mo |

Prices are billed annually and were checked in December 2026.

## The main difference

The two tools disagree about what an API client should be, and everything else on this page follows from that one disagreement.

Postman is a platform. Sending requests is one feature among API design, documentation, monitors, governance and an AI assistant. That is genuinely useful when you want one vendor to run your whole API lifecycle. It also has a cost built into the design: the platform features are cloud services, so your collections live in Postman's cloud whether or not you asked for them, there has to be an account to tie you to that cloud, and the platform is funded through tiers. The free plan now covers one user, and Postman's own FAQ describes the Free and Solo plans as single-player.

Requesto is a client. It does one job: send requests, organise collections, mock APIs, test, share through git. There is no cloud behind it, so there is nothing to log in to and nothing to meter, you just install it or run the Docker image and just start working. Every collection, environment and OAuth config is a JSON file in your workspace, which is why sharing is git and why there are no tiers to run into.

## Storage and privacy

With Postman, your collections, environments, saved tokens and history live on Postman's servers by default. Requests to real APIs often contain data you would not put in a public repo, and with a cloud-first tool that data sits in someone else's tenant. Signed-out use is limited to a lightweight local client, and the old Scratch Pad is deprecated.

With Requesto, nothing leaves your machine unless you push it to git. Back up by copying a folder. There is no telemetry either. If a security review, a regulated environment or an air-gapped network rules out cloud tools, this is the whole argument.

## What Postman does better

To be fair, because these matter:

- **Protocols.** Postman covers gRPC, WebSocket, Socket.IO, MQTT and SOAP alongside HTTP, GraphQL and SSE. Requesto covers HTTP, GraphQL and SSE today; gRPC and WebSocket are the most obvious future additions, but they are not there yet.
- **Ecosystem.** Postman's community, public API network, integrations and learning material are vastly larger. Search any API error and you will find a Postman answer.
- **Hosted services.** Monitors, scheduled runs, hosted mocks and published API documentation, all running on Postman's infrastructure. Requesto has none of these. Some of them could in principle be built to run locally, but the hosted convenience depends on a cloud, and no cloud is the point.
- **AI features.** Postman ships an AI assistant and Agent Mode. Requesto does not yet.
- **Import.** Postman collections import directly, obviously. Requesto imports OpenAPI v2/v3 and native Requesto JSON.

If your organisation already standardises on Postman and uses its platform features, leaving is not obviously right. Exports carry your requests and scripts, but not the monitors, mocks and docs built around them.

## Mock servers

Postman's mock servers are convenient, especially for frontend teams building against an API that does not exist yet. They are hosted, quota-metered, and tied to your plan.

Requesto's [mock server](/mock-server/) runs wherever Requesto runs. Static responses for simple cases, or dynamic CRUD endpoints backed by a dataset when your frontend needs a working API. There is a live request log for debugging, and it is all free because there is no cloud metering it. Self-hosted, it exposes a second port (4748) so mocks live at a stable URL for the whole team.

## Git and collaboration

In Postman, sharing means inviting people to a workspace, which is where the Team plan starts. Native Git helps developers keep collections in a repo, but colleagues who do not live in git still need Postman accounts.

In Requesto, sharing means git, the same way you share code. Collections, environments and OAuth configs are already plain JSON files in the workspace, so there is nothing to sync: push the workspace to the repo your team already has and a teammate pulls it. No server to run, no logins to hand out, and the access rules you already have in git apply: branch protection and review requirements decide who can change environment config or a request, exactly as they decide who can change code.

Requesto also ships a git panel (commit, push, pull, branch management, conflict resolution, clone a repo as a new workspace), but that is a convenience, not the argument. The argument is that your API work lives in the same repo, under the same policies, as the code it tests. See [Git Integration](/features/git).

## CLI and CI

Postman replaced Newman with the Postman CLI. Both tools run collections headlessly with environments and test scripts, and both can emit JUnit XML for your pipeline. The difference is metering: Postman's free plan caps collection runs, Requesto's CLI has no caps because there is no cloud counting them. Requesto's CLI even boots its own ephemeral server for collections that target a Requesto instance. See the [CLI Overview](/cli/).

## Moving from Postman

1. Export an OpenAPI spec from your Postman API, or point Requesto at the spec URL.
2. Import it. Requesto generates collections from OpenAPI v2/v3 and can keep them in sync as the spec changes. See [OpenAPI Import and Sync](/features/openapi).
3. Recreate environments. Requesto environments are JSON files, so they copy around easily.
4. Port test scripts. The assertion model differs: Requesto test scripts check status, body, headers and timing. Budget some time for this.
5. Start using git for sharing instead of Postman workspaces.

Honest note: there is no one-click Postman collection importer yet, and if that is the one thing holding back your switch, open an issue, it is exactly the kind of request that moves up the roadmap. Until then, if your collections are large and script-heavy, an afternoon is a realistic estimate.

## Which should you choose

**Choose Postman if:**

- You want monitoring, hosted mocks, published docs and governance in one vendor.
- Non-developer teammates need to work with your APIs without touching git.
- Your organisation already runs on Postman and the platform features earn their keep.

**Choose Requesto if:**

- You want your collections as files you own, on your machine or your own server.
- You want to self-host, for data residency or because you simply can.
- Your team shares through git and you do not want per-seat pricing.
- You want your API work versioned in the same repo as your code, with your existing git policies deciding who can change what.
- You want a mock server, git UI and CI runner included, with no plan gates.

## FAQ

### Is Requesto a free Postman alternative?

Yes. Requesto is free and open source under the MIT licence, with no paid tiers, no accounts and no usage caps. It covers HTTP requests, GraphQL, environments, collections, test scripts, a mock server and a CLI for CI.

### Can I self-host Postman?

No. Postman is a cloud service and there is no self-hosted edition at any price. Requesto runs as a web app you can self-host with Docker, or as a desktop app for Windows, macOS and Linux.

### Can I import my Postman collections into Requesto?

Not directly yet. Requesto imports OpenAPI v2 and v3 specs and syncs collections against them as the spec changes. Export an OpenAPI spec from Postman and import that. Native JSON import and export covers collections and environments between Requesto instances.

### Does Requesto need an account or cloud sync?

No. Requesto has no accounts, no cloud sync and no telemetry. Collections, environments and OAuth configs are stored as JSON files on your machine or your own server, and shared through git.

### How much does Postman cost in 2026?

As of December 2026 the Postman free plan covers one user with usage caps, Solo costs 9 US dollars per month, and Team costs 19 US dollars per user per month, billed annually. Enterprise pricing is on request. Since March 2026 team collaboration requires a paid plan.

## Sources

- Postman pricing page, postman.com/pricing, checked December 2026
- Postman Learning Center: Native Git, Scratch Pad deprecation, Postman CLI, checked December 2026
- Requesto feature documentation, requesto.com.au, December 2026
