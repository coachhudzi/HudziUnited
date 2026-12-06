# Hudzi United Main Site Tests

Run the focused tests and coverage report from the repository root:

```powershell
npm test
npm run test:coverage
```

The HTML report is written to `coverage/index.html` and is ignored by Git. Coverage includes maintained source under `app/`; generated output, dependencies, declarations, and test files are not counted.

## Latest measurement

The four passing tests cover the homepage, founders page, layout, and metadata. The latest report is:

| Metric | Current | Required minimum |
| --- | ---: | ---: |
| Statements | 100% (16/16) | 75% |
| Branches | 100% (6/6) | 75% |
| Functions | 100% (9/9) | 75% |
| Lines | 100% (16/16) | 75% |

This is a measured passing report for the current app source. Vitest and the GitHub Actions workflow fail if any metric falls below 75%. The Hudzi main app currently measures 100%; the AMSA app enforces a 100% target. Configure `main` to require both app status checks before merging; see the project README's CI section. Do not use real student/player details or private data in fixtures.

Update [`CHANGELOG.md`](./CHANGELOG.md) whenever the suite or coverage rules change.
