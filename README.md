# API Testing Portfolio

![API tests](https://github.com/dipamilshah7/api-testing-portfolio/actions/workflows/api-tests.yml/badge.svg)

Automated REST and SOAP API tests written in **Playwright** and **TypeScript**, with a professional defect report and continuous integration on **GitHub Actions**.

The suite tests [Restful-booker](https://restful-booker.herokuapp.com), a hotel-booking API built for testers with deliberate bugs, and the public [DNE Online calculator](http://www.dneonline.com/calculator.asmx) SOAP service.

## Highlights

- **42 automated tests**: 33 REST (CRUD, authentication, filtering, a full lifecycle), 8 SOAP, and my first JSONPlaceholder test.
- **Positive, negative and edge cases**, tagged `@smoke`, `@regression` and `@edge` so each pack can run on its own.
- **Six defects documented** in [docs/BUG_REPORT.md](docs/BUG_REPORT.md). The four that can be automated are tracked by tests marked `test.fail()`: the suite stays green while a bug is open and turns red when it is fixed.
- **A layered design**: specs → fixtures → API clients → data factory. Specs read as plain steps (Arrange, Act, Assert).
- **Independent tests**: each test creates its own data with a unique name, so tests run in parallel on a shared public sandbox.
- **CI on every push and daily**, with the HTML report uploaded as a build artefact.

## Coverage

| Area | Endpoint(s) | What is tested |
| --- | --- | --- |
| Health | `GET /ping` | Service is up |
| Authentication | `POST /auth` | Valid login, unique tokens, wrong password, empty body, status code (BUG-01) |
| Create | `POST /booking` | Valid create, full echo of fields, duplicates, missing field (BUG-02) |
| Read | `GET /booking`, `GET /booking/{id}` | Read by id, unknown id, list, name filter, date filter boundaries (BUG-03) |
| Update | `PUT`, `PATCH /booking/{id}` | Token and Basic auth, no or bad credentials, missing field, partial update |
| Delete | `DELETE /booking/{id}` | Delete then 404, no credentials, unknown id (BUG-04) |
| Lifecycle | All of the above | Create → update → patch → read → delete → gone, in order |
| SOAP | `Add`, `Subtract`, `Multiply`, `Divide` | Results, negatives, integer division, divide by zero, invalid input |

## Project structure

```
├── .github/workflows/api-tests.yml   CI: typecheck and tests on push, pull request and daily
├── docs/
│   ├── BUG_REPORT.md                 Defects found, with steps, expected and actual results
│   └── notes.md                      Design notes: why the suite is built this way
├── fixtures/api-fixture.ts           Gives every test ready-made API clients and a token
├── lib/
│   ├── clients/booker-client.ts      Restful-booker REST client
│   ├── clients/calculator-client.ts  SOAP client: builds envelopes, parses results and faults
│   ├── datafactory/booking-factory.ts Builds unique, valid test bookings
│   └── types.ts                      Typed request and response shapes
├── tests/api/
│   ├── restful-booker/               REST specs, one file per area
│   ├── soap/                         SOAP calculator specs
│   └── jsonplaceholder/              My first API test
└── playwright.config.ts              Projects, base URLs, retries, reporters
```

## Running the tests

Requires Node.js 20 or later.

```bash
npm install
npm test                 # everything
npm run smoke            # quick health pack
npm run regression       # full functional pack
npm run edge             # edge cases and known bugs
npm run soap             # SOAP only
npm run report           # open the last HTML report
```

No configuration is needed: the public sandbox URLs and practice credentials are defaults in `playwright.config.ts`. To test a local copy instead, copy `.env.example` to `.env` and change `BOOKER_URL`. Restful-booker can run locally with Docker from [its repository](https://github.com/mwinteringham/restful-booker).

The public sandboxes are shared and community-run. Data resets regularly, and they can be slow or briefly offline, so CI retries a failed test once.

## Approach

1. **Explore** each endpoint by hand, then read Restful-booker's source to compare documented and actual behaviour.
2. **Design** cases for every endpoint: happy path, missing or bad credentials, bad input, unknown ids, boundaries.
3. **Automate** with a thin client per API, so specs assert on real responses and stay readable.
4. **Report** every difference between expected and actual behaviour, and keep it tracked by a test.

## Tools

Playwright Test · TypeScript · Node.js · fast-xml-parser · GitHub Actions · Bruno for manual exploration
