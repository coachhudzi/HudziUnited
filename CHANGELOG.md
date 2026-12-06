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
- Verified the main app at 100% statements, branches, functions, and lines across maintained `app/` source; documented the four-test result.

## 1.1.3 — 2026-12-06

- Added 75% minimum coverage thresholds for statements, branches, functions, and lines.
- Added GitHub Actions quality checks for both apps on pull requests and pushes to `main`.
- Documented the required GitHub branch rule needed to gate Cloudflare production deployments.
- Strengthened workspace and project guidance, review/creation skills, and the commit agent to record changes in both changelogs and use repository history for complete work summaries.

## 1.1.4 — 2026-12-06

- Updated GitHub publishing guidance to use feature branches and pull requests, with Cloudflare production deployment triggered by merges to `main`.
- Documented the authorized end-to-end Commit and Push agent workflow, including merge only after required checks and reviews pass.
- Documented secure Windows OpenSSH Agent usage without storing SSH passphrases.
- Clarified the distinct Hudzi and AMSA coverage thresholds and the required checks for website changes.
