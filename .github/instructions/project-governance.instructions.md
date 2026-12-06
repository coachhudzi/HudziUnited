---
applyTo: "**"
---

# HudziUnited Project Governance

- Follow the shared standards in `C:\Development\.github\copilot-instructions.md` when the parent workspace is open.
- Keep this repository's main app and its separately deployed AMSA subsite documented as two apps in one Git repository. Do not split or change Cloudflare roots without the user's approval.
- Preserve Next.js-required root package and configuration files; do not move `package.json`, the lockfile, or Next configuration into `config/`.
- Bump the root app SemVer version and keep `config/project.json` and `package.json` synchronized when changing this app. Record the change in `CHANGELOG.md`.
- Maintain `tests/CHANGELOG.md`; the 75% coverage target is enforced by Vitest thresholds and GitHub Actions for both apps.
- In the same task, record app/structure/documentation/configuration changes in the affected app's `CHANGELOG.md`, and test/fixture/coverage/CI changes in its `tests/CHANGELOG.md`. Update both where applicable; verify metric entries against the latest report, README, and metadata.
- For daily or historical summaries, inspect Git history, current worktree, both apps' changelogs, workspace notes, and available session checkpoints or PR state. Include work across the workspace and both apps, not only the latest subtask.
- Invoking the HudziUnited Commit and Push agent authorizes the complete routine workflow, including checks, changelog verification, scoped staging, commit, push, PR creation, and merge only after required checks/reviews pass. Pause for ambiguous scope, unrelated work, failures, conflicts, unmet reviews, or missing authentication.
- Never bypass branch protection or force-push. Use a feature branch/PR when `main` is protected; never save SSH passphrases, PINs, passwords, or tokens in project files, screenshots, scripts, or logs. Recommend Windows `ssh-agent` for SSH-key caching.
- For website changes, preserve static export, responsive behavior, accessibility, and the project's existing build/lint/typecheck patterns.
