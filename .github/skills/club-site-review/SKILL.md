---
name: club-site-review
description: Review Hudzi United website changes for brand consistency, accessibility, responsive behavior, content accuracy, and Cloudflare Pages static-export compatibility.
---

# Hudzi United website review

Use this checklist when reviewing a proposed website change:

1. Confirm the change fits the club's navy, gold, and white visual identity and feels welcoming to players and families.
2. Check that the page remains usable on a narrow phone screen and at desktop widths.
3. Check semantic headings, accessible names, keyboard focus, contrast, and reduced-motion behavior where applicable.
4. Ensure unconfirmed contact details, social profiles, schedules, and registration are not presented as live services.
5. Confirm the implementation works with Next.js static export and does not rely on server-only runtime features that Cloudflare Pages cannot serve from `out/`.
6. Run the relevant project checks and report any that could not be completed.
7. Confirm the reviewed change is recorded in the affected project's changelog; if tests, fixtures, coverage rules, or CI changed, also verify `tests/CHANGELOG.md` and the current measured metrics.
