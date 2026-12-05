---
title: Automating tests with the Collection Runner
description: Run a whole collection of requests with their tests in one go, feed the run with collection variables and script chaining, then move the identical run into CI with the Requesto CLI.
---

# Automating tests with the Collection Runner

Sending requests one at a time is fine while you are exploring an API. Once requests are saved and carry tests, sending them individually stops scaling: you forget one, you skip the slow one, and the suite quietly stops reflecting reality. The runner solves that by executing every request in a collection or folder in order, applying pre-request scripts, running test assertions and reporting every result in a single view. The same collection then runs headless in CI with the [CLI](/cli/), with identical behaviour.

## Run a collection

Right-click a collection in the sidebar and choose **Run Collection**. To run only part of one, right-click a folder and choose **Run Folder**. To run every collection in the workspace in one go, click the **Test** button in the sidebar action bar.

<ThemeImage src="/collection-runner/dialog.png" alt="Collection runner dialog" />

The dialog lists every request under its folder header. **Run Collection** starts from the top, **Stop** aborts the in-flight request and marks the rest as skipped, and **Reset** clears the results for another pass.

## Reading the results

Each request row reports one of a handful of statuses: **passed**, **failed** (a test failed), **warned** (no test failed, but the response looks suspicious), **error** (the request itself failed) or **skipped**. Click a row to expand the response, the individual test results and, when its scripts changed variables, a **Variables** tab showing exactly which script set which value.

<ThemeImage src="/collection-runner/results.png" alt="Runner results with the variables rail" />

While the run is in progress, a **Variables** rail beside the results shows the live value of every variable the run can see, with script-made changes highlighted and the pre-run value struck through. It is the quickest way to answer "what did the login actually set?"

<ThemeImage src="/collection-runner/request-variables.png" alt="Per-request variables tab in the runner" />

### The warning that catches the classic trap

A request with no tests that receives a 4xx or 5xx response still shows an amber **warned** status, and so does a GraphQL request that answers HTTP 200 with an `errors` envelope. This is deliberate: the classic failure mode of API test suites is a request that asserts nothing and "passes" a server error. The warning makes sure green always means the run actually made sense. Your test is the contract, so a deliberate contract test on a 500 stays green, and a failing test always outranks a warning.

## Feed the run with variables

<ThemeImage src="/collection-variables/dialog.png" alt="Collection Variables dialog" />

Two mechanisms supply values across a run, and they cover most real suites:

1. **[Collection variables](/features/collection-variables).** Defined once on the collection (the dialog above), committed to git, and available to every request in it. They work even with no environment selected, so a freshly cloned collection runs out of the box. When the active environment defines the same key, the environment wins.
2. **Script chaining.** A pre-request script or test script that calls `environment.set()` (or `collection.set()`) makes the value available to every later request in the run. Login first, capture the token, and the authenticated requests after it resolve <code v-pre>{{authToken}}</code> without any manual step. See [Writing effective tests](/guide/writing-effective-tests#chaining-a-token-from-one-request-to-the-next) for the worked example.

One thing to know about isolation. Every run executes inside a temporary scratch workspace that inherits your environments and OAuth configs, and your real workspace is restored afterwards, even when the run fails or is stopped. Script-set values chain through the run and are saved back, but collections or environments created by a run disappear with the scratch workspace. The details are on [Collection Runner](/features/collection-runner#isolation).

## The same run in your CI pipeline

Nothing about the collection needs to change for CI. The [CLI](/cli/) reads the same `.requesto` directory the app writes, resolves variables the same way (including local current values), and runs the same tests:

```bash
npm i -D @requesto/cli
npx requesto run
```

The exit code is `0` when everything passes and `1` on any failure or error, so a pipeline gates on it directly. Point the run at a target with `--environment` and pass secrets from the pipeline with `--var`:

```bash
npx requesto run \
  --environment staging \
  --var "apiToken=$API_TOKEN" \
  --reporter junit:test-results/junit.xml
```

Add the JUnit report to your pipeline's test reporter and failures show up as regular test results:

```yaml
      - name: Run Requesto tests
        run: npx requesto run --environment staging --reporter junit:test-results/junit.xml

      - name: Publish test report
        uses: dorny/test-reporter@v1
        if: always()
        with:
          name: Requesto tests
          path: test-results/junit.xml
          reporter: java-junit
```

The [CLI Quickstart](/cli/quickstart) walks the whole path from repo to pipeline, [CI Authentication](/cli/ci) covers OAuth in pipelines, and the [Docker image](/cli/docker) runs the identical suite in a container.

## What the runner does not do

- **No scheduling.** There is no timer in the app. The runner runs when you click; regular runs are what your CI pipeline is for.
- **One request at a time.** Requests execute sequentially in collection order, so a run takes as long as the sum of its requests. There is no parallel execution.
- **Warnings do not fail the run.** The amber warning tier is advisory. If you want warnings to fail a CLI run, pass `--fail-on-warn`; in the app the tier can be turned off entirely in Settings.

If something you need is missing, open a GitHub issue and say so, that is how the roadmap gets written.

## Next Steps

- [Writing effective tests](/guide/writing-effective-tests)
- [CLI Quickstart](/cli/quickstart)
- [CI Authentication](/cli/ci)
- [CLI Reference](/cli/reference)
- [Collection Runner](/features/collection-runner)
