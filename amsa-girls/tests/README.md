# AMSA Girls Tests

Run the focused tests and coverage report from the `amsa-girls/` directory:

```powershell
npm test
npm run test:coverage
```

The HTML report is written to `coverage/index.html` and is ignored by Git. Coverage includes the Next.js app and the maintained behavior script, `public/assets/site.js`. The data-only `public/assets/data.js` payload is excluded because statement or branch coverage is not meaningful for its data object; a smoke test separately verifies its collection shape without snapshotting or printing player details. Generated output, dependencies, declarations, and tests are not counted.

## Latest measurement

| Metric | Current | Target |
| --- | ---: | ---: |
| Statements | 100% | 100% |
| Branches | 100% | 100% |
| Functions | 100% | 100% |
| Lines | 100% | 100% |

All maintained executable code is covered: 851/851 statements, 677/677 branches, 213/213 functions, and 705/705 lines. Vitest enforces 100% for every metric locally and in GitHub Actions. Tests exercise all eight page renderers, including the Next.js layout and metadata, plus focused edge cases for empty data, alternate profile/roster states, malformed league records, schedule results, and document fallbacks. Fixtures use fictional player data.

The only coverage exclusion is `public/assets/data.js`, a data-only payload with no executable behavior; a shape smoke test validates its collections. During the final coverage pass, two unreachable fallback paths were removed from `public/assets/site.js`: the standings-place fallback contradicted the lookup that established the standing, and the stat-detail fallback was unnecessary because all generated stat cards define `detailHtml`.

Update [`CHANGELOG.md`](./CHANGELOG.md) whenever tests or coverage rules change.
