---
applyTo: "**/*.{ts,tsx,js,html,css}"
---

# AMSA Girls Site Guidance

- Preserve the existing legacy site presentation and its data-driven behavior unless a change is requested.
- Keep source and deployment paths stable: `public/assets/` contains the live styles, scripts, and data; root-level static HTML pages are exported alongside the Next.js homepage.
- Do not move `public/assets/site.js` or `public/assets/data.js` without updating all dependent pages and validating the static export.
- Use only authorized/public data sources. Do not add private school, player, or family information to the repository.
- Run this app's typecheck, lint, JavaScript syntax check, and production build after source changes.
