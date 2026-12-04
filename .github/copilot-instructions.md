# Hudzi United project instructions

- This repository contains the Hudzi United public website, built with Next.js 16, TypeScript, Tailwind CSS, and the App Router.
- Keep both sites welcoming, clear, mobile-first, and accessible. The Hudzi United main page uses a Manchester United-inspired red `#DA291C`, yellow `#FBE122`, black, and white palette; the AMSA Girls site keeps navy `#0A2240`, gold `#D4AF37`, and white. Use colors only; do not copy Manchester United logos or imply an affiliation.
- Prefer small, focused changes that preserve the current static-export deployment to Cloudflare Pages. The production build must write deployable files to `out/`.
- Use semantic HTML, descriptive link text, keyboard-visible focus states, and reduced-motion support. Do not add a dependency for functionality that can be handled with existing platform features.
- Keep club information accurate. Treat contact details, social profiles, schedules, and registration as placeholders until the club confirms them.
- The user is new to software development. Explain technical tasks in plain language and give clear, ordered steps, with exact commands and settings when useful.
- The GitHub repository is `https://github.com/coachhudzi/HudziUnited`, with `main` as the production branch. Check the existing Git setup before trying to initialize a repository or change its remote.
- Cloudflare Pages deployment and the `hudziunited.com` custom domain still need to be verified/configured; do not imply that a successful local build or GitHub push means the site is live. Once GitHub integration is configured, pushes to `main` should deploy automatically.
- `info@hudziunited.com` is the intended contact address, but email forwarding/mail hosting has not been configured or verified. Social links are platform placeholders, not official club profiles.
- Before finishing code changes, run the relevant checks. For site changes, prefer `npm run typecheck`, `npm run lint`, and `npm run build`.
- Update `README.md` when a change affects local development, repository setup, domain/email configuration, or deployment.
