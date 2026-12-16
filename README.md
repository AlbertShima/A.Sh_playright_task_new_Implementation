# QA Automation Test Task: Playwright + TypeScript + Cucumber (playwright-bdd)

| Part | Where |
|---|---|
| 1. Automation framework (UI: saucedemo, API: jsonplaceholder) | `tests/features/` (Gherkin), `src/` |
| 2. Postman collection + environment | `postman/` |
| 3. SQL queries | `sql/queries.sql` |

## Install and run

Requires Node.js 20 or 22 (LTS). The commands work in bash, cmd and PowerShell. Arguments after `--` go to `playwright test`.

```bash
npm install
npx playwright install chromium

npm test                                    # full suite: bddgen + setup + ui + api
npm run test:ui                             # UI scenarios only
npm run test:api                            # API scenarios only
npm run test:smoke                          # scenarios tagged @smoke
npm test -- --grep @POSTS-001               # one feature (by its tag)
npm test -- -g "unknown user"               # one scenario (by title)
npm run test:ui-mode                        # Playwright UI mode (same as test:debug)
```

`npx bddgen` turns the `.feature` files into Playwright tests in `.features-gen/` (git-ignored). The npm scripts run it for you.
Run it again after you change a `.feature` file.

Configuration comes from environment variables. Defaults are in `.env.example`.
To override them, copy it to `.env` (git-ignored) or set real env vars (e.g. CI secrets), which take priority.

## Report

```bash
npx playwright show-report      # opens playwright-report/index.html
```

In CI (GitHub Actions, `.github/workflows/playwright.yml`) the HTML report is uploaded as the `playwright-report` artifact.

Postman: import both files from `postman/`, select the "JSONPlaceholder" environment and run the collection,
or from the command line: `npm run postman` (uses newman).

## Structure

```
tests/
  features/ui/*.feature    Gherkin scenarios (steps written as: Step "1.1" : ...)
  features/api/*.feature
  setup/auth.setup.ts      "setup" project: logs in once per user, saves storageState to .auth/<username>.json
src/
  steps/ui                 UI step definitions, one file per page (LoginSteps, InventorySteps, CartSteps, CheckoutInfoSteps,
                           CheckoutOverviewSteps, CommonSteps); each step contains its own Playwright code
  steps/api                API step definitions (await request...)
  pages/                   page object model: one file per page, a plain constant with that page's selectors (no actions);
                           CommonPage holds the selectors shared by every page, such as the page title
  api/models.ts            types of the API payloads
  api/schemas/             JSON schemas used by the contract step
  fixtures/index.ts        custom test with `scenarioData`, the per-scenario data shared between steps; exports Given/When/Then
  config/env.ts            base URLs, credentials, tax rate from env vars
```

## Design decisions

- **Cucumber (playwright-bdd) on top of Playwright Test:** scenarios are readable by non-developers and match the `Step "x.y" :` style my current team uses. playwright-bdd generates real Playwright tests, so fixtures, parallel runs, storageState, traces and the HTML report all work as usual.
- **Self-contained steps:** each step definition holds its own `await page...` / `await request...` calls and calculations, with no API clients or helper functions. The selectors are plain constants in `src/pages` (one file per page), so no raw selector text is written in the steps; the step itself calls `fill`, `click` and the checks. Reading one step shows exactly what it does on the page, with no jumping between files. A changed selector is fixed in one place, its page file. The trade-off: the same actions (for example parsing a price) are written again in each step that needs them. The feature files still only describe behaviour, and base URLs and credentials still come only from configuration.
- **Authentication:** the step `I login : as "<user>" user` fills in the login form: the username comes from the Examples table and the password from configuration (`SAUCE_PASSWORD`). The scenario shows the login the way a real user does it. (The `setup` project that saves `storageState` to `.auth/` still runs, but the scenarios no longer use its files.)
- **Isolation:** every scenario gets its own browser context and its own `scenarioData` object (a Playwright fixture, created new for every scenario), so nothing leaks between scenarios and `fullyParallel` is on. The "Add product" steps save each product's catalogue price there; the overview steps check that each product is listed with that price and calculate the expected item total, tax (rounded to cents) and total from it. Prices are compared with `toBeCloseTo(x, 2)` because adding decimals in JavaScript gives tiny errors (29.99 + 49.99 = 79.97999…).
- **problem_user (known defect):** it is the same Scenario Outline, with a second Examples block tagged `@fail` (playwright-bdd maps that tag to `test.fail()`) and a comment that explains the defect. The report shows it as an expected failure, so it doesn't hide other regressions and the suite stays green. If the bug is fixed, the test "unexpectedly passes" and turns red, which forces someone to remove the marker. I didn't use `test.skip`, because a skipped test runs nothing and would never tell us the bug was fixed (or got worse).
- **Non-persisting POST:** jsonplaceholder returns `201` and a new id (101), but it stores nothing, so `GET /posts/101` returns `404`. The test checks the create contract in full (status, schema, payload echoed back). For the read-back step it asserts the observed `404`. The feature file has a comment with the real assertion (`200` + same fields) and the tag `@service-limitation`. A separate scenario proves the read path works on an existing post. Asserting `200` on the read-back would only test our assumptions, not the service.
- **Contract:** responses are validated against a JSON Schema with ajv, and all errors are reported at once. Extra fields are allowed (tolerant reader), so adding a field is not a breaking change, but removing or retyping one is.
- **Deliberately skipped:** cross-browser projects (Chromium is enough to show the design), a cart pre-filled through `localStorage`, and data-driven login tests. Saucedemo's tax rate isn't shown anywhere, so it is configuration (`SAUCE_TAX_RATE`).
- **At 500 tests and 5 engineers:** split the fixtures and steps per domain and combine them with `mergeTests`. Keep a shared step library with review rules, to avoid near-duplicate steps. Generate API types and schemas from an OpenAPI spec. Run sharded in CI with a merged blob report. Track known defects with real ticket ids in annotations. Add per-environment config files and code owners per area.

## Assumptions

- Saucedemo charges 8% tax on the item total, rounded to cents (this matches the values the app displays).
- The two items are Sauce Labs Backpack and Sauce Labs Fleece Jacket, named in the feature file. Their prices are not hardcoded: the test reads them from the catalogue when it adds them to the cart.
- The saucedemo credentials are public demo values, so committing them in `.env.example` is acceptable. In a real project they would come only from CI secrets.
- For problem_user, the expected behaviour is the same as for standard_user, so any deviation counts as the known defect.
- Postman: the user in request 1 is picked at random (and logged), because every jsonplaceholder user has posts. `missingPostId` is `999999`, well above the 100 posts that exist.
- SQL: "United Package" is matched by `ShipperName`, not by its id. The order value is `Quantity × Products.Price` (the database has no historical price per line).

## Not finished / next steps

- None of the required parts is missing. Optional items not done are listed under "Deliberately skipped" above.
