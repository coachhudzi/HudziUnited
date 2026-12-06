# Changelog

This changelog records changes to the AMSA Girls app. Versions follow Semantic Versioning (`MAJOR.MINOR.PATCH`) and are kept in sync with this folder's `package.json` and `config/project.json`.

## 1.0.0 — 2026-12-06 (baseline)

- Recorded the existing AMSA app version when adopting the shared project scaffold.
- Earlier individual changes are not reconstructed here.

## 1.1.0 — 2026-12-06

- Added project metadata, app-specific Copilot guidance, and input/output/logs/scripts/temp/config/tests documentation.
- Established a 75% unit-test coverage target for statements, branches, functions, and lines.
- Recorded that test tooling and measured coverage remain a follow-up gap, including the custom legacy JavaScript.

## 1.1.1 — 2026-12-06

- Added a Vitest/V8 coverage baseline for the app and maintained browser scripts.
- Added homepage, missing-data fallback, and data-shape smoke tests.
- Documented the measured baseline and kept the test toolchain compatible with the existing Node.js support.

## 1.1.2 — 2026-12-06

- Added fictional-data DOM tests for all eight AMSA page renderers and key interactions.
- Increased statements, functions, and lines coverage above 75%; branch coverage remains below target.
- Documented the latest four-metric report and the remaining coverage gap.

## 1.1.3 — 2026-12-06

- Added AMSA layout/metadata tests and fictional edge-case tests for fallbacks, profiles, roster filtering, standings, and schedule results.
- Raised measured branch coverage above the 75% target; all four coverage metrics now meet the target.
- Clarified that the data-only payload is checked with a shape smoke test, not executable-code coverage.

## 1.1.4 — 2026-12-06

- Configured all four 75% coverage thresholds so test runs fail if coverage regresses below target.
- Added AMSA typecheck, lint, syntax, coverage, and static-build checks to the shared GitHub Actions workflow.

## 1.1.5 — 2026-12-06

- Reached 100% statements, branches, functions, and lines coverage for maintained executable code.
- Removed two unreachable fallback branches from homepage stat rendering.
- Raised local and CI coverage thresholds to 100%; the data-only payload remains excluded and smoke-tested.
- Strengthened app guidance so future changes are logged in the correct changelogs and work summaries inspect all relevant project history.

## 1.1.6 — 2026-12-06

- Updated AMSA project guidance to authorize the routine end-to-end Commit and Push workflow, including pull requests and merging only after required checks and reviews pass.
- Clarified branch-protection, SSH credential-safety, and app-specific validation requirements.
