# Design notes

Why the suite is built the way it is.

## Structure

Four layers, each with one job:

1. **Specs** (`tests/api/...`) say what is being tested, in Arrange, Act, Assert order. They contain no URLs or headers.
2. **Fixtures** (`fixtures/api-fixture.ts`) hand each test ready-made clients and, only when asked for, a fresh token.
3. **Clients** (`lib/clients`) know the paths, headers and body formats. If an endpoint changes, I change one file.
4. **The data factory** (`lib/datafactory`) builds valid bookings, so a test only states the fields it cares about.

## Every test creates its own data

Restful-booker is shared and resets regularly, so ids are never stable. A unique surname on each booking means a test always finds its own record, never depends on another test, and can run in parallel. The one exception is the lifecycle spec, which is serial on purpose because its steps form a single story.

## Clients return the raw response

So the test, not the client, decides what correct looks like. A negative test needs to see a 403 or 404 rather than have the client throw. Helpers that must succeed, such as `createBookingOk` and `login`, throw a clear error instead, because there they are setting up data, not testing.

## Known bugs are tracked with `test.fail()`

It marks a test for a known open bug. The test asserts the correct behaviour (for example 401 for a bad login), and Playwright expects it to fail. The suite stays green, the bug is visible in the report, and when the bug is fixed the test turns red and reminds me to remove the marker. That is better than skipping the test or asserting the buggy behaviour as if it were right.

## Assertions check the body, not just the status

Because a status code can lie. Restful-booker answers a failed login with 200, and a SOAP service reports errors as a `<Fault>` in the body. The login helper checks that a token is present, and the SOAP client parses faults explicitly.

## REST and SOAP

REST uses different methods and paths per operation, with JSON bodies. SOAP always uses POST to one URL, sends an XML envelope, and names the operation in the `SOAPAction` header. Errors come back as SOAP faults. The calculator client hides the envelope, so the specs look like the REST ones.

## How the bugs were found

By testing each endpoint's negative paths, then reading the service's source to confirm what the code really does compared with what the docs say. For example, the docs say the date filters include the boundary date, but the code uses strict comparisons (BUG-03).

## Next steps

- JSON schema validation of responses, for example with `ajv`.
- Contract tests against an OpenAPI description.
- A small k6 load test on `GET /booking`.
- Run Restful-booker in Docker inside CI, so the pipeline does not depend on a public sandbox.
