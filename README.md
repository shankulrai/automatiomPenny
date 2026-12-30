# Playwright Enterprise Framework

UI and API test automation built on **Playwright + TypeScript** (strict mode), using Page Objects, typed fixtures, schema-validated API clients and multi-environment configuration.

The UI suite tests [JCPenney](https://www.jcpenney.com). The sample API suite targets [JSONPlaceholder](https://jsonplaceholder.typicode.com).

## Quick start

```bash
nvm use                         # Node 20.19+ / 22 (see .nvmrc)
npm ci
npx playwright install --with-deps
cp environments/dev.env.example environments/dev.env
npm test
npm run report                  # open the HTML report
```

## Project structure

```
├── environments/          # <env>.env.example templates (real .env files are git-ignored)
├── src/
│   ├── config/            # env.ts (Zod-validated config), timeouts.ts
│   ├── core/              # BasePage, BaseComponent — shared abstractions
│   ├── pages/             # Page Objects (+ components/ for reusable fragments)
│   ├── api/               # ApiClient, schemas/ (Zod contracts), services/ (per resource)
│   ├── fixtures/          # Custom Playwright fixtures — the single import for tests
│   └── utils/             # Logger, DataFactory
├── test-cases/            # Manual BDD test cases (*.feature)
├── tests/
│   ├── jcpenney/          # UI specs (*.spec.ts)
│   └── api/               # API specs (*.api.spec.ts)
├── playwright.config.ts
└── .github/workflows/     # CI: lint + typecheck gate, then 4-way sharded tests
```

## Scripts

| Command                   | Purpose                                   |
| ------------------------- | ----------------------------------------- |
| `npm test`                | Run every project                         |
| `npm run test:api`        | API tests only                            |
| `npm run test:jcpenney`   | JCPenney tests (live site, local only)    |
| `npm run test:smoke`      | Tests tagged `@smoke`                     |
| `npm run test:regression` | Tests tagged `@regression`                |
| `npm run test:qa`         | Run against `environments/qa.env`         |
| `npm run test:debug`      | Playwright Inspector                      |
| `npm run validate`        | Typecheck + lint + format check (CI gate) |
| `npm run clean`           | Remove reports and results                |

Run one module: `npx playwright test --project=jcpenney search`.

## Configuration

`TEST_ENV` (`dev` | `qa` | `staging`, default `dev`) picks `environments/<TEST_ENV>.env`. Variables already set in the shell or CI override the file. `src/config/env.ts` validates everything at startup, so a missing or malformed variable stops the run with a clear message instead of failing halfway through.

| Variable       | Description                            |
| -------------- | -------------------------------------- |
| `BASE_URL`     | UI application URL                     |
| `API_BASE_URL` | API base URL                           |
| `LOG_LEVEL`    | `debug` \| `info` \| `warn` \| `error` |

## Coding standards

**TypeScript**

- `strict` plus `noUncheckedIndexedAccess`, `noImplicitOverride` and `noUnusedLocals/Parameters`.
- Explicit return types and access modifiers on class members.
- `import type` for type-only imports. Use path aliases (`@pages/*`, `@api/*`, …), not deep relative paths.
- No `console.*`. Use `createLogger(scope)`.
- Never read `process.env` directly. Import `env` from `@config/env`.

**Page Objects**

- One class per page, extending `BasePage`. Reusable fragments extend `BaseComponent`.
- Locators are `private readonly` and built in the constructor. Tests never touch selectors.
- Locator priority: `getByRole` > `getByLabel` > `getByTestId` > CSS. Avoid XPath.
- Public methods describe user intent (`addToCart`, not `clickButton`) and are wrapped in `this.step()` so they show up in reports.
- Assertions that belong to the page live in `expect*` / `assert*` methods.

**Tests**

- Import `test` and `expect` from `@fixtures/index` only.
- Keep tests independent and parallel-safe. Use `DataFactory` for unique data.
- Tag every test (`@smoke`, `@regression`, `@api`, …).
- Use web-first assertions (`await expect(locator).toBeVisible()`). No `waitForTimeout`, `force: true` or `test.only` (ESLint enforces these).
- File names: `*.spec.ts` (UI), `*.api.spec.ts` (API), `*.setup.ts` (setup).

**API**

- Tests call domain services (`PostsService`), not raw HTTP.
- Every response is parsed with a Zod schema, which doubles as a contract test.
- Use `apiClient.raw()` only for status-code and negative-path checks.

**Naming**

- Files: `kebab-case` plus a role suffix (`login.page.ts`, `header.component.ts`, `posts.service.ts`).
- Classes and types: `PascalCase`. Variables and methods: `camelCase`. Constants and enum members: `UPPER_CASE`.

**Git hooks** (Husky)

- `pre-commit` runs ESLint and Prettier on staged files (lint-staged).
- `pre-push` runs `tsc --noEmit`.

## QA workflow with Claude

Run `/qa-workflow` in Claude Code. It asks which module or area to cover, explores the site, writes manual BDD cases in `test-cases/<site>/<module>.feature`, automates them, runs the suite, opens a PR and reviews it. You can also pass the module directly: `/qa-workflow Product details`.

The JCPenney tests run against the live site in a visible browser because it refuses headless Chromium. They are left out of CI. Trace and video are off for them because recording these heavy pages causes timeouts; add `--trace on` to debug a failure.

## Adding a page

1. Create `src/pages/<name>.page.ts` extending `BasePage`. Set `path` and `pageReadyLocator`.
2. Register it in `src/fixtures/index.ts`.
3. Use it in a spec through the fixture: `async ({ myPage }) => { … }`.

## Adding an API resource

1. Define its Zod schema in `src/api/schemas/<resource>.schema.ts`.
2. Create `src/api/services/<resource>.service.ts` that wraps `ApiClient`.
3. Register the service as a fixture.

## Reports and debugging

- HTML: `reports/html`. JUnit: `reports/junit/results.xml`. JSON: `reports/json/results.json`.
- Failed tests keep their trace, screenshot and video in `test-results/`. Open a trace with `npx playwright show-trace <trace.zip>`.
