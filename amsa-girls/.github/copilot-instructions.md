# AMSA Girls Project Instructions

- This is the separately deployed AMSA Girls app inside the HudziUnited Git repository; preserve its independent Cloudflare Pages build root and static `out/` export.
- Keep its app version in `package.json` synchronized with `config/project.json` and record every version change in `CHANGELOG.md`.
- Link this project's `CHANGELOG.md` and `tests/CHANGELOG.md` from this folder's `README.md`.
- The unit-test target is 100% statements, branches, functions, and lines coverage for maintained executable code. Vitest thresholds and GitHub Actions enforce this target. The data-only `public/assets/data.js` payload is excluded and separately smoke-tested.
- Add focused tests when behavior changes. Never use real player data or secrets in test fixtures.
- Preserve the AMSA navy/gold/white identity, semantic and accessible markup, keyboard focus, responsive layouts, and reduced-motion behavior.
- Keep external schedules and rankings accurate; do not invent facts or republish full copyrighted newspaper articles.
- Read the installed Next.js guide under `node_modules/next/dist/docs/` before changing Next.js APIs or conventions.
