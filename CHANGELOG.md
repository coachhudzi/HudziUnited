# Changelog

This changelog records project-level changes. Versions follow Semantic Versioning (`MAJOR.MINOR.PATCH`) and are kept in sync with `package.json` and `config/project.json`.

## 1.0.0 — 2026-12-06 (baseline)

- Recorded the existing Hudzi United main website version when adopting the shared project scaffold.
- Earlier individual changes are not reconstructed here.

## 1.1.0 — 2026-12-06

- Added the shared-workspace project structure and project metadata.
- Added project-specific input, output, logs, scripts, temporary, config, and tests documentation.
- Established SemVer and a 75% unit-test coverage target for statements, branches, functions, and lines.
- Recorded that unit-test tooling and measured coverage remain a follow-up gap.

## 1.1.1 — 2026-12-06

- Added a Vitest/V8 coverage baseline and a focused homepage smoke test.
- Added test and coverage commands and documented the measured baseline.
- Kept the test toolchain compatible with the project's existing Node.js support.

## 1.1.2 — 2026-12-06

- Added focused tests for the founders page, dynamic footer year, root layout, SEO metadata, and interior navigation styling.
- Updated the main app's measured coverage baseline and test documentation.

## 1.1.3 — 2026-12-06

- Added 75% minimum coverage thresholds for statements, branches, functions, and lines.
- Added GitHub Actions quality checks for both apps on pull requests and pushes to `main`.
- Documented the required GitHub branch rule needed to gate Cloudflare production deployments.
