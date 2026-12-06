# AMSA Girls Project Instructions

- This is the separately deployed AMSA Girls app inside the HudziUnited Git repository; preserve its independent Cloudflare Pages build root and static `out/` export.
- Keep its app version in `package.json` synchronized with `config/project.json` and record every version change in `CHANGELOG.md`.
- Link this project's `CHANGELOG.md` and `tests/CHANGELOG.md` from this folder's `README.md`.
- The unit-test target is 100% statements, branches, functions, and lines coverage for maintained executable code. Vitest thresholds and GitHub Actions enforce this target. The data-only `public/assets/data.js` payload is excluded and separately smoke-tested.
- Record app, structure, documentation, and configuration changes in this app's `CHANGELOG.md`; record test, fixture, coverage, and CI changes in `tests/CHANGELOG.md` during the same task. Update both when both areas change, and verify coverage figures against the latest report and metadata.
- For work-summary requests, inspect repository history/worktree state, both app changelogs, and available session checkpoints or PR state so the summary includes all relevant Hudzi and AMSA work for the requested period.
- Invoking the HudziUnited Commit and Push agent authorizes the routine workflow end-to-end for this app too, including checks, changelog verification, scoped staging, commit, push, PR creation, and merge only after required checks/reviews pass. Pause for ambiguity, failures, conflicts, unmet reviews, or missing authentication.
- Respect branch protection and never force-push or bypass checks. Never save SSH passphrases or other credentials in files, screenshots, scripts, or logs; use Windows `ssh-agent` instead.
- Add focused tests when behavior changes. Never use real player data or secrets in test fixtures.
- For AMSA changes, run `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:coverage`, `npm run build`, and `node --check public/assets/site.js` from this app's directory.
- Preserve the AMSA navy/gold/white identity, semantic and accessible markup, keyboard focus, responsive layouts, and reduced-motion behavior.
- Keep external schedules and rankings accurate; do not invent facts or republish full copyrighted newspaper articles.
- Read the installed Next.js guide under `node_modules/next/dist/docs/` before changing Next.js APIs or conventions.
