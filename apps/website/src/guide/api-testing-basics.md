---
title: New to API testing?
description: What an API test client is for, how to send your first requests and read the responses, and the habits that turn a one-off request into a collection you reuse every day.
---

# New to API testing?

An API test client is a tool for talking to an API directly, without going through your own code first. Instead of clicking a button in your app and hoping the right request went out, you build the request by hand, send it, and see exactly what came back. Status code, headers, body and timing, all laid out in the open.

That directness is the whole point. It is how you find out what an API actually does, as opposed to what its documentation claims it does, and the difference between those two things is where most integration bugs are born.

## What you use one for

Three situations cover most of the work:

- **You are building an API.** As you write each endpoint, you send real requests against it to check the status code, the shape of the response and the error cases, before your frontend ever touches it.
- **You are integrating with someone else's API.** You work out the authentication, the response shape and the rate limits in the client first, where a mistake costs one request, not a deploy.
- **Something is broken.** A page loads empty or a request fails somewhere in your code. You replay the failing request by hand and inspect the full response, which usually finds the problem in minutes.

A client is not a replacement for automated tests in your codebase. It is where you *work out* what an endpoint does and *prove* the tricky cases, and (as you will see further down) the requests you build can carry tests of their own so the proof keeps running.

## Send your first request

If you have not installed Requesto yet, the [Download & Install](/guide/download) page covers the three ways to run it. Then:

1. Open Requesto. You land on a blank request tab.
2. Enter a URL, e.g. `https://api.github.com/users/octocat`
3. Pick the HTTP method (GET is the default, and GET is what you want for reading)
4. Click **Send**

The response appears in the panel opposite, usually within a second.

<ThemeImage src="/getting-started/first-request.png" alt="First GET request with response" />

## Read what came back

Before you even look at the body, the response panel reports what happened:

<ThemeImage src="/api-basics/anatomy-of-a-response.png" alt="Anatomy of the response panel" />

- **Status code.** The one-line verdict on the request. The table below decodes it.
- **Time.** How long the request took, in milliseconds. Useful for noticing that the staging server is slow long before anyone complains.
- **Size.** How much came back, which matters more than people expect when you are about to call the same endpoint in a loop.
- **Body.** The response content, formatted. JSON is pretty-printed so you can read it without a formatter.

### Status codes in plain English

| Range | Meaning |
|-------|---------|
| 2xx | It worked. `200` is the all-purpose success, `201` means something was created, `204` means success with no body |
| 3xx | Redirected. The client followed it for you, so mostly you just note it and move on |
| 4xx | Your request was the problem. `401` authentication, `403` permissions, `404` wrong URL, `422` the server understood but rejected the data |
| 5xx | Their server was the problem. Retrying might help, changing your request will not |

The 4xx row is where new API testers spend their time, and it is worth learning the 401, 403, 404 and 422 codes by heart, because they diagnose most first-attempt failures on their own.

### Headers

The **Headers** tab shows the response's metadata, the stuff that travels alongside the body:

<ThemeImage src="/api-basics/response-headers.png" alt="Response headers tab" />

- **Content-Type.** Confirms you actually got JSON and not an HTML error page wearing a 200 status.
- **Rate-limit headers.** Many APIs report how many requests you have left (`X-RateLimit-Remaining` and friends). Checking this before a loop is a habit that saves afternoon-long debugging sessions.
- **Caching headers.** `Cache-Control` and `ETag` explain why an API keeps returning the same stale data.

## When it goes wrong

Open the console panel and every request and response is logged, grouped by request, with the full detail behind an expandable row:

<ThemeImage src="/console/expanded-panel.png" alt="Console panel with request logs" />

The console shows the request as it was actually sent, after variables were substituted, which is the version you want when you are debugging. Two everyday failures worth meeting early:

- **401 or 403.** The request reached the API and was refused. Missing auth header, expired token, or the key you are sending does not have the permission it needs.
- **404 on a URL that looks right.** Nine times out of ten a variable did not substitute. Hover any <code v-pre>{{placeholder}}</code> in the URL bar and a tooltip shows the value it resolves to and which scope supplied it, so the wrong <code v-pre>{{baseUrl}}</code> is visible immediately.

Because Requesto's backend makes the request rather than your browser, CORS restrictions never apply, so an endpoint that fails in your frontend code but works here is telling you something about the browser, not about the API. See [Console & Logging](/features/console) for the full detail.

## Save it, then organise it

Click **Save**, give the request a name, and file it in a collection.

<ThemeImage src="/getting-started/save-dialog.png" alt="Save request dialog" />

A saved request is a plain JSON file in the workspace's data directory, so it diffs and commits cleanly like any other file. Once you have more than a handful, folders keep the sidebar sane:

<ThemeImage src="/collections/sidebar-with-collections.png" alt="Collections organised with folders" />

Sharing means git, the same way you share code. See [Git Integration](/features/git) when you are ready to work as a team.

## Feed requests with variables

Hardcoded URLs work until the day you switch from localhost to staging, and then you are editing a dozen requests. Variables fix that. Define them once per environment (dev, staging, production) and swap between them from the header switcher without touching a single request.

<ThemeImage src="/environments/autocomplete.png" alt="Variable autocomplete in the URL bar" />

Type <code v-pre>{{</code> in any URL, header, query parameter or body field and the matching variables are offered. The response screenshots above came from <code v-pre>{{baseUrl}}/users/1</code> with the Development environment active, so pointing the same request at staging is a switch in the header, not an edit.

Two scopes exist, and the distinction matters as collections grow:

- **[Environment variables](/features/environments)** change per target. `baseUrl`, keys, anything that differs between dev and production.
- **[Collection variables](/features/collection-variables)** travel with the collection itself and are committed to git. Defaults and API versions that belong to the collection wherever it runs.

When both define the same name, the environment wins.

## Prove it still works

Once a request is saved and behaving, add a test. Test scripts run after every send and assert on the response:

```js
test('status is 200', () => {
  expect(response.status).toBe(200);
});
```

From there the next two guides take over. [Writing effective tests](/guide/writing-effective-tests) covers what is worth asserting, and [Automating tests with the Collection Runner](/guide/automating-with-the-runner) runs a whole collection in one go and moves the identical run into CI.

## Habits worth building early

- **Name requests after what they do.** "Get User" ages well, "test 2" does not. Future you reads these names in the runner and in git history.
- **Never hardcode secrets.** Put keys in variables and mark them secret, so they are masked in the UI and kept out of screenshots and shared files.
- **Commit the collection.** The request that reproduced the bug is worth as much to your team as the fix, and it is already sitting in a git-friendly file.
- **Write the test when you fix the bug.** The replay that diagnosed it becomes a regression check that the Collection Runner and CI keep running for free.

## Where Requesto fits, and where it does not

This documentation belongs to a free, open-source client, and there is nothing to sell here: no paid tiers, no affiliate links, and where Requesto cannot do something, the docs say so plainly. Requesto covers HTTP, GraphQL and Server-Sent Events, with no gRPC, WebSocket or MQTT support. If your work centres on those protocols, the [alternatives pages](/alternative/) name the tools that have them. There is also no hosted anything, and that is the trade, not an oversight. Everything lives in JSON files on your machine and in your git history, and nothing is metered because there is no cloud to meter it.

## Next Steps

- [Writing effective tests](/guide/writing-effective-tests)
- [Automating tests with the Collection Runner](/guide/automating-with-the-runner)
- [Getting Started](/guide/getting-started)
- [Environments](/features/environments)
- [Console & Logging](/features/console)
