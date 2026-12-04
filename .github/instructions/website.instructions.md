---
applyTo: "{app,amsa-girls/app}/**/*.{ts,tsx,css}"
---

# Website-specific guidance

- Keep page content and shared layout in the Next.js App Router under `app/`.
- Use server components by default; only add client components when browser-only interaction is necessary.
- Keep metadata accurate for `https://hudziunited.com`; do not claim that placeholder social accounts or email routes are active.
- The intended public contact address is `info@hudziunited.com`, but its email routing is not configured or verified. Do not describe it as a working inbox until confirmed.
- The club is based in Marlborough, Massachusetts. Treat the crest as a placeholder and do not invent club history, schedules, teams, registration details, or official social profiles.
- Preserve responsive behavior at mobile, tablet, and desktop sizes, and honor `prefers-reduced-motion`.
- Use the CSS custom properties and established visual language in `app/globals.css` before introducing new colors or one-off styling.
- Keep static-export compatibility: production output goes to `out/` for Cloudflare Pages. Avoid server-only features unless deployment architecture is intentionally changed and documented.
