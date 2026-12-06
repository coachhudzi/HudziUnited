---
applyTo: "**"
---

# HudziUnited Project Governance

- Follow the shared standards in `C:\Development\.github\copilot-instructions.md` when the parent workspace is open.
- Keep this repository's main app and its separately deployed AMSA subsite documented as two apps in one Git repository. Do not split or change Cloudflare roots without the user's approval.
- Preserve Next.js-required root package and configuration files; do not move `package.json`, the lockfile, or Next configuration into `config/`.
- Bump the root app SemVer version and keep `config/project.json` and `package.json` synchronized when changing this app. Record the change in `CHANGELOG.md`.
- Maintain `tests/CHANGELOG.md`; the current 75% coverage target is not yet measured. Never report it as passing without a coverage report.
- For website changes, preserve static export, responsive behavior, accessibility, and the project's existing build/lint/typecheck patterns.
