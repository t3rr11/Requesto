---
title: Writing effective tests
description: What makes an API test worth keeping in Requesto, with worked examples covering status and shape assertions, collection variables inside tests, and chaining a token from one request to the next.
---

# Writing effective tests

A test is worth keeping when it fails the day the API breaks and stays green every other day. That sounds obvious, and it is, but it rules out most of what people write first: tests that restate the happy path, tests that pin values nobody promised, and timing tests so tight they fail on a bad wifi day.

This page is about that judgement. Every matcher, global and limitation is documented on [Tests](/features/tests); here we work through examples and the reasoning behind them.

## Where tests live

Open a saved request and click the **Tests** tab. The script runs after every send, and results appear in the **Test Results** tab of the response panel.

<ThemeImage src="/tests/editor.png" alt="Test script editor" />

<ThemeImage src="/tests/results.png" alt="Test results in the response panel" />

A test passes if it throws no errors and fails if an assertion throws, so a failing request is always visible at a glance, in the response panel, in the [Collection Runner](/features/collection-runner) and in CI.

## What makes a test worth keeping

The request is the contract. An endpoint that returns a user has promised an `id` and probably an `email`; it has not promised that the name will be "Leanne Graham" forever. The rules of thumb below all follow from that:

- **Assert the promise, not the data.** Status code, field presence and field shape survive a database reseed. Exact response values do not.
- **Prefer shape over exact values.** `expect(user.email).toContain('@')` outlives `expect(user.email).toBe('john@example.com')`.
- **Assert what you sent.** Query parameters, headers and body fields can be checked against what actually went out with `request.params` and friends. This catches the silent-variable-wrong-value class of bug that a status check never sees.
- **Give timing tests room.** A ceiling of two seconds catches a hung endpoint without failing every time the office wifi hiccups.

## Worked examples

### Status and shape

The two assertions nearly every request deserves:

```js
test('status is 200', () => {
  expect(response.status).toBe(200);
});

test('user has the promised fields', () => {
  const user = response.json();
  expect(user.id).toBeDefined();
  expect(user.email).toContain('@');
});
```

`response.json()` parses the body and throws if it is not valid JSON, which makes the test fail loudly when an endpoint starts returning an error page instead of data.

### Asserting what you sent

```js
test('sends the page size we asked for', () => {
  expect(request.params.per_page).toBe('30');
});

test('sends the auth header', () => {
  expect(request.headers.Authorization).toBeDefined();
});
```

Query parameters arrive as strings in `request.params`, so compare against the string form even when the value is a number.

### Collection variables in assertions

When a value belongs to the collection rather than to any one environment, assert against the variable instead of hardcoding it, and the test keeps passing wherever the collection runs:

<ThemeImage src="/writing-tests/collection-variables.png" alt="Test script using a collection variable" />

```js
// defaultPerPage is a Number variable on the collection (value 30)
test('the page size matches the collection default', () => {
  expect(request.params.per_page).toBe(String(collection.get('defaultPerPage')));
});
```

This example assumes the request URL ends in `?per_page={{defaultPerPage}}`, so the assertion checks that the variable actually reached the wire. `collection.get()` returns the value typed, so the number `30` comes back as a number, and `String()` puts it on the same footing as `request.params`. If the active environment defines a variable with the same name, the environment wins, which is the whole precedence model in one sentence.

Collection variables live in the collection's JSON file and are committed to git, so the whole team's tests assert against the same default. See [Collection Variables](/features/collection-variables) for the full picture.

### Chaining a token from one request to the next

Most APIs want an authenticated request after a login. The login request's test script captures the token into an environment variable, and later requests reference it as <code v-pre>{{authToken}}</code> in a header or an auth field.

<ThemeImage src="/writing-tests/chaining-values.png" alt="Test script chaining a token into the environment" />

```js
// A login request whose response body carries the token
test('capture the token for later requests', () => {
  const data = response.json();
  environment.set('authToken', data.token);
});
```

`environment.set()` writes the variable's current value and inherits the value's type, so a string token stays a string and is quoted correctly when you build a JSON body from it later. Run the login request once and every other request in the environment can use <code v-pre>{{authToken}}</code>.

In the [Collection Runner](/features/collection-runner) this chains automatically: the login runs first, the value carries forward, and the authenticated requests that follow resolve it without any manual step.

### Timing

```js
test('responds within two seconds', () => {
  expect(response.duration).toBeLessThan(2000);
});
```

`response.duration` is milliseconds. Two seconds is a ceiling that catches hung or degraded endpoints; ceilings under about 500ms mostly test your network connection.

## Tests that age badly

- **Pinning exact response values.** `expect(user.name).toBe('Leanne Graham')` fails the first time a test database is reseeded, and the failure teaches you nothing.
- **Tight timing ceilings.** A 200ms budget fails on shared wifi and passes on fibre, which makes it a network test, not an API test.
- **Asserting nothing.** The sneakiest of the lot, because nothing ever fails. The Collection Runner has a backstop here: a request with no tests still gets an amber warning when the response is a 4xx or 5xx, but a warning is advice, and an assertion is a contract. Write the assertion.
- **Copying yesterday's test to a new request.** If the endpoint returns something different, the test needs rewriting, not pasting. Two minutes now, fewer red herrings later.

## The limits

Worth knowing before you design a suite around the feature:

- Scripts time out after **5 seconds**
- No network access (`fetch` and `XMLHttpRequest` are not available)
- No `require` or `import`, and no `async`/`await`; scripts are synchronous and run in an isolated sandbox
- Tests do not run for streaming (SSE) responses

Anything heavier than that belongs in your codebase's test suite, with Requesto supplying the requests and the contract checks. See [Tests](/features/tests) for the complete API reference.

## Next Steps

- [Automating tests with the Collection Runner](/guide/automating-with-the-runner)
- [Tests](/features/tests)
- [Collection Variables](/features/collection-variables)
- [Environments](/features/environments)
