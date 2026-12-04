---
title: Why is Requesto free?
description: The honest answer to why Requesto is free with no tiers, no caps and no telemetry, written by the person who built it, why it exists, what the catch is, and what the risk means for your team.
---

# Why is Requesto free?

Last updated: December 2026.

It is a fair question, and one that should make you wonder what the catch is. Free tools usually have one. So here is the whole picture, including why I built it, why it costs nothing, what the catch actually is, and what the risk means if you adopt it.

Full disclosure up front, because on this page the conflict of interest is the subject. I build Requesto, and everything here is my opinion and my experience, written by the person who benefits from you trying it. There are no paid tiers, no affiliate links and nothing to sell, which is exactly why this page exists instead of a pricing page.

## Why I built it

Two reasons, one professional and one practical.

The first is that I have a vested interest in understanding how data moves over the web. REST is the day job, but GraphQL and Server-Sent Events were new to me, and the best way I know to learn a protocol properly is to build a client for it. Requesto is that client. Building it lets me explore in detail the inner workings of every method of data transfer it supports, from the ordinary to the ones I had to read spec documents for.

The second is that I could not find a tool that worked exactly the way I needed. I tried the obvious candidates:

- **Postman.** Capable, and I do not dispute that, but it kept moving heavier into cloud and accounts, and my collections ended up somewhere that was not my machine (eek).
- **Bruno.** Works for me, genuinely. The problem was recommending it to my team, because the licence puts what we needed behind a paid plan and we did not have the budget.
- **Hoppscotch.** Looked like a good fit, and the self-hosting story is real. In practice, the browser-based tool's authentication flows did not work with my authentication provider, and it did not handle the way we use Server-Sent Events. I posted about both on their Discord and GitHub and heard nothing for months.

That last point is personal experience, not a verdict on anyone's roadmap. Plenty of teams use Hoppscotch happily; my requirements were the mismatch. But each mismatch pushed me further toward the thing I had wanted to do for a while anyway, building my own.

## So what's the catch?

There is one, and it is not hidden in a footnote. Requesto is held up by a single developer and my interests, and that is the entire business model. There is no cloud, no subscription, no metering, so there is nothing to charge for. The free version is the only version.

The hope is that open source changes the rest. The code is MIT licensed, so if it is useful to other people, they can build on it, and a community can grow into a team and make Requesto a staple. That is the plan, stated plainly, and it is a hope, not a forecast.

## The risk

You should know this before adopting it. There is no money to be made here. Nothing funds Requesto except my willingness to keep working on it, in the hope of growing a community that shares the same values. That is not sustainable in the way a company with a pricing page is sustainable, and pretending otherwise would be the opposite of what this page is for.

What that means in practice:

- No SLA and no support team. Bug reports and feature requests get answered by me, when I can.
- Continuity depends on one person. If I stop, the project stops, unless someone else picks it up, which the MIT licence allows.
- The community knowledge base is small. When you search for an error message, you will not find ten Stack Overflow answers.

If that risk matters to your team, pick the tool with the bigger crowd, be that [Postman](/alternative/requesto-vs-postman), [Insomnia](/alternative/requesto-vs-insomnia) or [Hoppscotch](/alternative/requesto-vs-hoppscotch). Free is only a good deal if the tool keeps working for you, and only you can weigh that.

## What free actually means here

- **No tiers, no caps, no telemetry.** There is no cloud metering usage, so there is nothing to gate, and the [mock server](/mock-server/), the [git UI](/features/git) and the [CLI](/cli/) are all included, all free.
- **Everything is plain JSON files you commit to git.** Collections, environments and OAuth configs live in the repo your team already has. Even if the project disappeared tomorrow, your collections are already on your disk and in your git history. That is the strongest answer to the risk above, and it is structural, not a promise.
- **MIT licence.** You can fork it, fix it, or run it inside your intranet and never update it again.

## If something is missing

Open a request. A GitHub issue, an email, anything. I am open to anything, and user requests are how the roadmap gets written. There is no feature committee to convince, just me, and I read all of it.