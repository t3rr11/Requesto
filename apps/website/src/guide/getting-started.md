---
title: Getting Started
description: A first session with Requesto, from a blank tab to a saved request with environments and OAuth set up. Send a request, save it to a collection and take a quick tour of the interface, with no account anywhere in the process.
---

# Getting Started

::: tip Not Installed Yet?
Head to the [Download & Install](/guide/download) page first.
:::

This page walks through a first session with Requesto, from a blank tab to a saved request with environments and OAuth set up. It takes about ten minutes, and there is no signup or setup step anywhere in it, because there is nothing to sign up for.

## Make Your First Request

<ThemeImage src="/getting-started/blank-request-tab.png" alt="Blank request tab" />

1. Open Requesto. You land on a blank request tab.
2. Enter a URL in the address bar, e.g. `https://api.github.com/users/octocat`
3. Pick an HTTP method from the dropdown (defaults to GET)
4. Click **Send**
5. The response appears in the right (or bottom) panel with status code, time, size, and formatted body

<ThemeImage src="/getting-started/first-request.png" alt="First GET request with response" />

## Save It to a Collection

1. Click **Save**
2. Enter a name for the request
3. Select a collection (or create a new one)
4. Optionally choose a folder within the collection
5. The request now appears in the sidebar. Click it anytime to reopen it.

<ThemeImage src="/getting-started/save-dialog.png" alt="Save request dialog" />

One thing worth knowing this early. That saved request is a plain JSON file in the workspace's data directory, so it can be diffed, committed and shared through git like any other file. See [Git Integration](/features/git) when you are ready to work as a team.

## Organize with Folders

Once you have more than a handful of requests, folders keep the sidebar sane. Right-click a collection to create folders, then drag and drop requests between them to reorganize.

```
My API
  Auth
    Login
    Refresh Token
  Users
    Get User
    Create User
```

## Set Up Environment Variables

Environments let you swap between configs (dev, staging, prod) without editing requests.

1. Open the **environment switcher** in the header (next to the workspace switcher) and choose **Manage Environments...**
2. Create a new environment (e.g. "Development")
3. Add variables as key-value pairs:
   - `base_url` → `http://localhost:3000`
   - `api_key` → `your-key-here`
4. Select the environment from the switcher in the header
5. Use variables in requests with <code v-pre>{{base_url}}</code> syntax, and they are substituted before the request is sent

Variables work in URLs, headers, query parameters, request bodies, form-data entries, and auth fields.

## Set Up OAuth 2.0

1. Open a request's **Auth** tab and select **OAuth 2.0**
2. Click **New** (or **Manage** → **New Config**) to open the configuration wizard
3. Fill in your provider details (client ID, auth URL, token URL, etc.)
4. Client secrets are stored server-side in the workspace's `.requesto/local/` folder and never exposed to the browser
5. Click **Authenticate** to run the OAuth flow
6. Select your saved config in any request's Auth tab

See [OAuth 2.0](/features/oauth) for the full guide.

## Interface Layout

<ThemeImage src="/getting-started/interface-overview.png" alt="Full interface overview" />

- **Header.** Workspace switcher and environment switcher, a **Collections / Mock Server** switch, settings (gear icon), theme toggle, console toggle, layout toggle (horizontal/vertical split), sidebar toggle, update badge, and help. Collections and the [Mock Server](/mock-server/) are the two main views.
- **Sidebar** (left). Your collections, folders, and saved requests, with a Git status bar along the bottom. The search box filters by name and URL.
- **Tabs bar.** Open request tabs. An orange dot means unsaved changes.
- **Request panel.** URL bar, method dropdown, and tabs for Params, Headers, Body (Monaco editor), Auth, Tests, Pre-request Script, and Docs (markdown documentation for the endpoint).
- **Response panel.** Status code, response time, size. Tabs for response Body (formatted), Headers, and Test Results.
- **Console panel** (bottom, toggleable). Shows request/response logs grouped by request, with expandable details and copy-to-clipboard.

## Next Steps

- [Workspaces](/features/workspaces)
- [Collections & Folders](/features/collections)
- [Environments](/features/environments)
- [Git Integration](/features/git)
- [OAuth 2.0](/features/oauth)
- [Collection Variables](/features/collection-variables)
- [OpenAPI Import & Sync](/features/openapi)
- [Mock Server](/mock-server/)
- [Docker Deployment](/deployment/docker)
