---
title: Requesto vs Bruno
description: Looking for a Bruno alternative? Requesto is also open source, offline and git-native, but self-hostable, with a free git UI and a shipped mock server. Compare deployment, pricing and storage. Checked December 2026.
head:
  - - script
    - type: application/ld+json
    - |-
      {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"How is Requesto different from Bruno?","acceptedAnswer":{"@type":"Answer","text":"Bruno is a desktop-only application. Requesto runs as a desktop app and as a web app you can self-host with Docker, so anyone on the team can open it in a browser. Requesto also includes the in-app git UI, conflict resolution and a mock server for free, where Bruno puts GUI git operations on paid plans and ships local mock servers as a beta."}},{"@type":"Question","name":"Is Bruno really free?","acceptedAnswer":{"@type":"Answer","text":"The core Bruno client is free and MIT licensed. The free edition is limited to two workspaces and public git repositories. GUI commit, push, branch management and private git providers require a paid plan: Pro at 6 US dollars per user per month, Ultimate at 11, Enterprise at 18, billed annually."}},{"@type":"Question","name":"Can I use Requesto in a browser like Hoppscotch?","acceptedAnswer":{"@type":"Answer","text":"Yes, if you self-host it. Requesto is a web app backed by a Fastify server that makes the actual HTTP requests, so browser CORS restrictions never apply. You can also run it as a desktop app for Windows, macOS and Linux."}},{"@type":"Question","name":"Does Requesto store collections as one file per request like Bruno?","acceptedAnswer":{"@type":"Answer","text":"No. Requesto stores one JSON file per collection, with environments and OAuth configs as separate JSON files. Both tools store plain text that git can diff and merge, but Bruno's granularity is per request and Requesto's is per collection."}},{"@type":"Question","name":"Which has better protocol support, Bruno or Requesto?","acceptedAnswer":{"@type":"Answer","text":"Bruno. It supports HTTP, GraphQL, gRPC and WebSocket. Requesto covers HTTP, GraphQL and SSE, and does not yet support gRPC, WebSocket, Socket.IO or MQTT."}}]}
---

# Requesto vs Bruno

Last updated: December 2026.

Bruno is the tool most often recommended when someone says "I want a Postman alternative that does not need the cloud", and the recommendation is deserved. It is open source, offline by design, and stores collections as plain files in git.

Requesto agrees with Bruno on the fundamentals: open source, no accounts, no cloud, plain files, git for sharing. Where Bruno and I differ is the shape of the app, what ships for free, and who can reach it.

**TL;DR**

- Bruno is a desktop app only. Requesto is a desktop app and a self-hostable web app, so the whole team can use it from a browser pointed at your own server.
- Requesto includes the in-app git UI, conflict resolution and a full mock server for free. Bruno puts GUI commit and push on a paid plan, and its local mock servers are in beta.
- Bruno has the bigger community, broader protocols and a more mature ecosystem. Requesto is built by one developer and is earlier in its life. That cuts both ways, and I say so.

## At a glance

| | Requesto | Bruno |
|---|---|---|
| Licence | MIT | MIT |
| Where data lives | JSON files on your machine or server | Plain text files on disk (.bru or OpenCollection YAML) |
| Account | None | None |
| Desktop app | Windows, macOS, Linux | Windows, macOS, Linux |
| Self-hosted web app | Yes, Docker | No |
| Protocols | HTTP, GraphQL, SSE | HTTP, GraphQL, gRPC, WebSocket |
| Built-in git UI | Commit, push, pull, branches, conflicts, free | Clone, diff and pull free; commit, push and branches paid |
| Mock server | Free, static and dynamic CRUD | Local mock servers, beta |
| CLI | Free, JUnit reports | Free, mature, official Docker images |
| Community | Small, growing | Millions of users |
| Price | Free | Free core; Pro $6, Ultimate $11, Enterprise $18 |

Prices are per user per month billed annually, checked in December 2026.

## What Bruno and I agree on

Worth stating up front, because these are the reasons people leave Postman:

- No accounts and no login. The concept does not exist in either tool.
- No cloud sync and no telemetry. Your data stays on your hardware.
- Collections as plain text files, versioned with git, reviewed in pull requests like code.
- Environments, variables, pre-request scripts, test scripts and a collection runner.
- A CLI that runs collections in CI and reports failures with a non-zero exit code.

If you have picked Bruno for these reasons, Requesto will feel immediately familiar. The question is what sits on top.

## The difference that matters: desktop only versus self-hostable

Bruno is a desktop application, and its README is unambiguous: "Bruno is offline-only. There are no plans to add cloud-sync to Bruno, ever." That is a strength, and it also means every person who wants to use Bruno installs it. QA, a partner, or someone on a locked-down machine? Everyone installs the app.

Requesto runs the same product in two modes: a desktop app, and a web app served by its Fastify backend. Self-host it with Docker and anyone on the team opens a browser tab to your server. The backend makes the actual HTTP requests, which also means browser CORS restrictions never apply, so localhost APIs and third-party endpoints behave the same for everyone. Sharing one deployment is often what tips a team from "everyone installs their own client" to "there is one place our API collections live".

## Git: the same philosophy, different packaging

Both tools share the same philosophy here, and it is the right one: your collections are plain text files, versioned with git, shared by pushing to the repo your team already has. No server to run, no logins to hand out, and the access rules you already have in git apply: branch protection and required reviews decide who can change environment config or a request, exactly as they govern code.

The difference is only how much of git lives inside the app. Bruno's free edition keeps collections in public git repositories and includes clone, diff and pull. GUI commit, push, branch management and private git providers sit on paid plans (Pro, $6 per user per month). Nothing stops you using git in a terminal for free, and many Bruno users prefer it that way.

Requesto includes all of it in the app, free: commit, push, pull, branch checkout and creation, rename and delete, plus conflict resolution when a pull brings in changes, and cloning a repository as a new workspace. See [Git Integration](/features/git). And since everything is ordinary files, the terminal works just as well here too, the in-app git UI is a convenience layer either way, not the model.

## Mock servers

Bruno shipped local mock servers in v4.1, currently in beta. Requesto's [mock server](/mock-server/) is shipped and free: static responses for simple cases, dynamic CRUD endpoints backed by a dataset when your frontend needs a working API, and a live request log for debugging. Self-hosted, it gets its own port (4748) so mock URLs stay stable for the team.

## Storage format

Bruno writes one file per request in its own `.bru` format (neat), with OpenCollection YAML as the default for new collections since v3.1. That granularity makes git diffs beautifully small: change one request, see one file.

Requesto writes one JSON file per collection (folders and requests inside), with environments, OAuth configs and mock endpoints as separate files. Change one request and one collection file shows up in the diff. It is more coarse than Bruno's model, and both approaches keep everything readable and diffable.

It is worth saying plainly: JSON versus `.bru` is a small difference. Both are plain text files on disk that git can diff and merge, the same model at different granularity. The format is not where these tools really diverge; deployment and what ships free are.

Bruno's format is its own. Requesto's format is its own too. Neither imports the other's files directly.

## Where Bruno is ahead

- **Community.** Bruno reports millions of developers and rapid growth. More users means more answers when something breaks, more extensions and more confidence the project will be maintained.
- **Protocols.** Bruno supports gRPC and WebSocket. Requesto supports HTTP, GraphQL and SSE today; gRPC and WebSocket are not there yet.
- **Scripting maturity.** Bruno's Chai-style test scripting is familiar to Postman users and widely documented.
- **Team tiers.** If you want vendor-style paid team features, Bruno sells them.

And to be fair about Requesto's situation: I build it alone. Development moves quickly and the roadmap is driven by what users ask for, but there is no guarantee, no SLA, and a much smaller body of community knowledge. If that risk matters to your team, pick the tool with the bigger crowd.

## Which should you choose

**Choose Bruno if:**

- You are an individual developer who lives in the terminal and wants the largest community and ecosystem.
- You need gRPC or WebSocket requests.
- You want per-request file granularity in your diffs.
- You are happy to pay a small per-seat cost for the in-app git GUI, or prefer doing git in the terminal.

**Choose Requesto if:**

- You want the same privacy model, but the whole team should reach the client from a browser without installing anything.
- You want your API work versioned in the same repo as your code, shared by pushing to a repo with no server or logins in between.
- You want the git UI, conflict resolution, mock server and CI CLI included free, with no feature gates.
- Your mock server needs are real today, not in beta.
- You like supporting small, independent open source projects.

## FAQ

### How is Requesto different from Bruno?

Bruno is a desktop-only application. Requesto runs as a desktop app and as a web app you can self-host with Docker, so anyone on the team can open it in a browser. Requesto also includes the in-app git UI, conflict resolution and a mock server for free, where Bruno puts GUI git operations on paid plans and ships local mock servers as a beta.

### Is Bruno really free?

The core Bruno client is free and MIT licensed. The free edition is limited to two workspaces and public git repositories. GUI commit, push, branch management and private git providers require a paid plan: Pro at 6 US dollars per user per month, Ultimate at 11, Enterprise at 18, billed annually.

### Can I use Requesto in a browser?

Yes, if you self-host it. Requesto is a web app backed by a server that makes the actual HTTP requests, so browser CORS restrictions never apply. You can also run it as a desktop app for Windows, macOS and Linux.

### Does Requesto store collections as one file per request like Bruno?

No. Requesto stores one JSON file per collection, with environments and OAuth configs as separate JSON files. Both tools store plain text that git can diff and merge, but Bruno's granularity is per request and Requesto's is per collection.

### Which has better protocol support, Bruno or Requesto?

Bruno. It supports HTTP, GraphQL, gRPC and WebSocket. Requesto covers HTTP, GraphQL and SSE, and does not yet support gRPC, WebSocket, Socket.IO or MQTT.

## Sources

- Bruno pricing page, usebruno.com/pricing, checked December 2026
- Bruno README and documentation: offline-only statement, git features by plan, OpenCollection format, checked December 2026
- Bruno v4.0 and v4.1 release notes, checked December 2026
- Requesto feature documentation, requesto.com.au, December 2026
