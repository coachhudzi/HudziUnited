# AMSA Girls Soccer Website

The AMSA Girls site is a separately deployed static website in the HudziUnited repository. Its homepage is rendered through the AMSA Next.js app using the legacy homepage markup. Schedule, roster, rankings, handbook, resources, coach printables, and player profiles are delivered from static HTML, CSS, JavaScript, and data files.

## Project records and standards

- [Project changelog](./CHANGELOG.md)
- [Unit-test changelog](./tests/CHANGELOG.md)
- [Project metadata](./config/project.json)
- Project-specific AI guidance: [`.github/copilot-instructions.md`](./.github/copilot-instructions.md) and [`.github/instructions/amsa-site.instructions.md`](./.github/instructions/amsa-site.instructions.md)

The app's version uses Semantic Versioning and must match both `package.json` and `config/project.json`. Preserve this app as a separate build/deployment root inside the existing Git repository unless the owner explicitly requests a repository split.

## Requirements

- Node.js `>=20.9.0`
- npm
- The project packages installed in this folder

## Run locally

In VS Code, open the repository or `C:\Development` workspace, then open a terminal and run:

```powershell
cd C:\Development\projects\HudziUnited\amsa-girls
npm install
npm run dev -- --port 3001
```

Open [http://localhost:3001](http://localhost:3001). If that port is in use, choose another available port and use the URL printed in the terminal. Stop the server with `Ctrl+C`.

## Checks and production export

Run these commands from this folder:

```powershell
npm run typecheck
npm run lint
node --check public\assets\site.js
npm test
npm run test:coverage
npm run build
```

The coverage command prints the four metrics and creates an HTML report at `coverage/index.html`. The static website is exported to `out/`. The AMSA Cloudflare Pages project should use this folder as its build root and `out` as the build output directory. It is deployed independently from the main Hudzi site at `https://amsagirls.hudziunited.com`.

## Data and assets

- `legacy/index.html` — source markup used by the Next.js homepage.
- `public/assets/site.css` and `public/assets/site.js` — shared styles and page behavior.
- `public/assets/data.js` — current season and historical site data.
- `public/*.html` — static schedule, roster, rankings, handbook, resources, printables, and player page shells.
- `public/26-27/` and `public/YearOverYearDocuments/` — season documents included in the export.
- `input/` — local, project-specific incoming files; its contents are ignored by Git except this README.
- `output/` — local outputs; its contents are ignored by Git except this README. Deployable files remain in `out/`.
- `logs/` and `temp/` — local-only diagnostics and scratch space.
- `scripts/` — scripts specific to this AMSA app. Put multi-project scripts in `C:\Development\Helper_Scripts\`.

Use only authorized data sources. Keep credentials and private player/family information out of source control, logs, prompts, and test fixtures. Link to newspaper coverage rather than copying full articles.

## Testing status

The target is at least 75% statements, branches, functions, and lines coverage for maintained executable code. The latest Vitest report measures 90.12% statements, 76.50% branches, 89.67% functions, and 92.34% lines; all four meet the target. Coverage includes the Next.js app and `public/assets/site.js`. The data-only `public/assets/data.js` payload is excluded from executable-code coverage and separately checked by a collection-shape smoke test. Renderer and interaction tests use fictional player data. See [`tests/README.md`](./tests/README.md) for commands and detailed results.

Vitest enforces the 75% minimum locally and in GitHub Actions. The repository's `main` branch must require both the Hudzi United and AMSA Girls status checks before merging; see the [repository CI and branch protection guide](../README.md#5-ci-checks-and-protecting-main).
