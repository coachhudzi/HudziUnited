---
applyTo: "app/**/*.{ts,tsx,css}"
---

# Website-specific guidance

- Keep page content and shared layout in the Next.js App Router under `app/`.
- Use server components by default; only add client components when browser-only interaction is necessary.
- Keep metadata accurate for `https://hudziunited.com`; do not claim that placeholder social accounts or email routes are active.
- Preserve responsive behavior at mobile, tablet, and desktop sizes, and honor `prefers-reduced-motion`.
- Use the CSS custom properties and established visual language in `app/globals.css` before introducing new colors or one-off styling.
