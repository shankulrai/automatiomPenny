---
name: qa-workflow
description: End-to-end QA workflow for this Playwright framework. Asks which module or area to cover, explores the website as a user, writes manual BDD test cases, automates them, runs the suite, opens a PR and reviews it. Use when the user asks to create test cases or automation for a website module.
argument-hint: '[module or area] [website URL]'
---

# QA workflow

Arguments given: `$ARGUMENTS`

## 1. Ask for the scope first

If the arguments do not name a module, ask before doing anything else:

> Which module or area do you want to create test cases for?

Offer Home & navigation, Product details, Bag and Store locator as choices, and accept any other
answer. Leave out modules that already have a file in `test-cases/`, unless the user wants to extend
one. The default website is https://www.jcpenney.com/; use another only if the user gives its URL.
Wait for the answer, then run the steps below without stopping, except where a step says to ask.

## 2. Analyze the website as a user

- Read `README.md`, then the existing page objects, fixtures and specs. Reuse them.
- Walk through the module in a real browser: main path, alternatives, validation and edge cases.
- Record actual behaviour, URLs and stable selectors. Never invent behaviour you did not see.
- Check that a standard Playwright browser can load the pages.

Safety rules for live websites:

- Never place an order, submit payment, create an account or enter real personal data.
- Never bypass a CAPTCHA or bot protection, or disguise the browser. If blocked, stop and report it.
- Keep traffic low: at most 2 workers, and no load testing.

## 3. Write the manual test cases in BDD

Create `test-cases/<site>/<module>.feature` in Gherkin:

- One `Feature` with a user story, and one `Scenario` per behaviour, with an ID such as
  `JCP-SEARCH-001`.
- Tag priority (`@smoke` or `@regression`) and status (`@automated` or `@manual`).
- Cover positive, negative and edge cases with observable `Then` results.
- If the expected result is unclear, tag it `@manual @needs-clarification` and describe what the site
  does today in a comment. Do not automate a guess.

## 4. Automate them in the framework

- Create a branch `test/<site>-<module>` from the up-to-date default branch.
- Add page objects in `src/pages/<site>/`, register them in `src/fixtures/index.ts`, and put specs in
  `tests/<site>/<module>.spec.ts`. Follow the coding standards in `README.md`.
- Start each test title with its scenario ID, so every `@automated` scenario has exactly one test.
- A new website needs its own base URL in `src/config/env.ts` and project in `playwright.config.ts`.

## 5. Run the suite

1. `npm run validate`
2. The new spec: `npx playwright test --project=<site> <module>`
3. The new spec again with `--repeat-each=2`, to expose flaky tests
4. The full suite: `npm test`

Run these one after another: two suites at once overload the machine and cause false timeouts. If a
test times out, check the machine load and rerun it alone before changing any code.

Fix the cause of test failures. Never hide one with a skip, a retry, a longer wait or a weaker
assertion. If the website itself is wrong, keep the test failing and report it as a defect.

## 6. Create the pull request

- Commit only this module's files and push the branch.
- Open the PR against the default branch with `gh pr create`: scope, scenario table, real test
  results, defects and open questions.
- If there is no remote, or it is unclear which GitHub account to use, ask the user.

## 7. Review the pull request

Read the full PR diff as a reviewer and check that:

- each scenario matches its test, and each assertion would fail if the feature broke
- selectors are stable, tests are independent, and nothing depends on today's prices or stock
- coding standards are met and no secrets are included

Fix real problems, rerun the affected tests and push. Post review comments on GitHub only if the user
asks. Never approve or merge the PR.

## 8. Report

Give the PR link, scenarios written and automated, pass/fail counts, defects, and open questions.
