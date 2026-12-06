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
| Statements | 90.12% | 75% |
| Branches | 76.50% | 75% |
| Functions | 89.67% | 75% |
| Lines | 92.34% | 75% |

All four metrics meet the 75% target, and Vitest is configured to fail if any metric drops below it. GitHub Actions runs this coverage check for pull requests and pushes to `main`. Tests exercise all eight page renderers, including the Next.js layout and metadata, plus focused edge cases for empty data, alternate profile/roster states, malformed league records, schedule results, and document fallbacks. Fixtures use fictional player data.

Update [`CHANGELOG.md`](./CHANGELOG.md) whenever tests or coverage rules change.
