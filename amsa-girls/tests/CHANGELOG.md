# Unit Test Changelog

This log records changes to AMSA unit tests, test fixtures, and coverage configuration. It is linked from the [AMSA project README](../README.md).

## 1.0.0 — 2026-12-06 (baseline)

- No unit-test runner, suite, or coverage report existed when the scaffold was adopted.

## 1.1.0 — 2026-12-06

- Documented the required minimum of 75% statements, branches, functions, and lines coverage.
- No tests were added and coverage is not measured yet. The page rendering code and `public/assets/site.js` still require a test plan and are an explicit audit gap.

## 1.1.1 — 2026-12-06

- Configured Vitest 4 with V8 coverage for the Next.js app and both first-party browser scripts.
- Added smoke tests for the legacy homepage, missing-data fallback, and shipped data shape.
- Recorded the initial coverage metrics; all four remain below the 75% target.

## 1.1.2 — 2026-12-06

- Added shared fictional fixtures and DOM tests for home, schedule, roster, player, handbook, resources, rankings, and printables behavior.
- Re-measured coverage: statements, functions, and lines exceed 75%; branches remain below target.

## 1.1.3 — 2026-12-06

- Added layout/metadata coverage and focused edge tests for fallback and alternate data states.
- Recorded verified coverage above 75% for statements, branches, functions, and lines.
- Clarified that the data-only JavaScript payload is validated with a shape smoke test and excluded from executable-code coverage.

## 1.1.4 — 2026-12-06

- Added enforced 75% thresholds for statements, branches, functions, and lines.
- Added the coverage command to the GitHub Actions workflow for AMSA pull requests and production-branch pushes.

## 1.1.5 — 2026-12-06

- Added fictional edge-case coverage for missing homepage markup, sparse roster records, empty career statistics, and season-specific roster search.
- Reached 100% statements, branches, functions, and lines coverage; updated the reports and Vitest thresholds to enforce 100%.
- Documented that only the data-only `public/assets/data.js` payload is excluded and separately smoke-tested.
