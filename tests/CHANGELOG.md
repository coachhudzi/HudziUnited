# Unit Test Changelog

This log records changes to unit tests, test fixtures, and coverage configuration for the Hudzi United main website. It is linked from the [project README](../README.md).

## 1.0.0 — 2026-12-06 (baseline)

- No unit-test runner, suite, or coverage report existed when the scaffold was adopted.

## 1.1.0 — 2026-12-06

- Documented the required minimum of 75% statements, branches, functions, and lines coverage.
- No unit tests were added and coverage is not measured yet. This remains an explicit project-audit gap.

## 1.1.1 — 2026-12-06

- Configured Vitest 4 with V8 coverage and added a Hudzi United homepage smoke test.
- Recorded the initial per-metric coverage baseline; the 75% target is not yet met.

## 1.1.2 — 2026-12-06

- Added tests for founder content, the interior header variant, dynamic footer year, root layout markup, and page metadata.
- Verified 100% statements (16/16), branches (6/6), functions (9/9), and lines (16/16) across maintained app source with four passing tests.

## 1.1.3 — 2026-12-06

- Configured Vitest to fail when any of the four coverage metrics falls below 75%.
- Added both-app GitHub Actions checks for typechecking, lint, test coverage, and static production builds; documented the distinct coverage thresholds and requiring both status checks in the `main` branch rule.
