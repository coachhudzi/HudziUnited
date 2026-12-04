# Hudzi United project instructions

- This repository contains the Hudzi United public website, built with Next.js 15, TypeScript, Tailwind CSS, and the App Router.
- Keep the experience welcoming, clear, mobile-first, accessible, and consistent with the club colors: navy `#0A2240`, gold `#D4AF37`, and white.
- Prefer small, focused changes that preserve the current static-export deployment to Cloudflare Pages. The production build must write deployable files to `out/`.
- Use semantic HTML, descriptive link text, keyboard-visible focus states, and reduced-motion support. Do not add a dependency for functionality that can be handled with existing platform features.
- Keep club information accurate. Treat contact details, social profiles, schedules, and registration as placeholders until the club confirms them.
- Before finishing code changes, run the relevant checks. For site changes, prefer `npm run typecheck`, `npm run lint`, and `npm run build`.
- Update `README.md` when a change affects local development, repository setup, domain/email configuration, or deployment.
