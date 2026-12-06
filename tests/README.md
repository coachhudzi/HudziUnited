# Hudzi United Main Site Tests

Run the focused tests and coverage report from the repository root:

```powershell
npm test
npm run test:coverage
```

The HTML report is written to `coverage/index.html` and is ignored by Git. Coverage includes maintained source under `app/`; generated output, dependencies, declarations, and test files are not counted.

## Latest measurement

The four current tests cover the homepage, founders page, layout, and metadata. The latest report meets the 75% target:

| Metric | Baseline | Target |
| --- | ---: | ---: |
| Statements | 100% | 75% |
| Branches | 100% | 75% |
| Functions | 100% | 75% |
| Lines | 100% | 75% |

This is a measured passing report for the current app source. Vitest and the GitHub Actions workflow fail if any metric falls below 75%. Configure the `main` branch rule to require both app status checks before merging. Do not use real student/player details or private data in fixtures.

Update [`CHANGELOG.md`](./CHANGELOG.md) whenever the suite or coverage rules change.
