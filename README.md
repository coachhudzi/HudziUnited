# Hudzi United Website

A responsive Hudzi United website showcasing the teams it coaches and supports, plus a separate AMSA Girls soccer site. The main site has one internal page, **Get to know us**, for coach and founder profiles. Both apps use Next.js 16 and export static files for Cloudflare Pages. The AMSA site preserves its original HTML, CSS, JavaScript, and downloadable program documents.

## Project structure and quality standards

This repository is the `HudziUnited` project under `C:\Development\projects\HudziUnited`. The main Hudzi site and AMSA Girls are separate Next.js apps with independent Cloudflare Pages deployments, but they currently share this Git repository. AMSA has its own project metadata and README under `amsa-girls/`; it is not a separate Git repository.

- [Project changelog](./CHANGELOG.md)
- [Unit-test changelog](./tests/CHANGELOG.md)
- [AMSA Girls project guide](./amsa-girls/README.md)

Each app has `config/project.json`, its own Semantic Versioning value, input/output/logs/scripts/temp folders, and a test changelog. The root folders `input/`, `output/`, `logs/`, and `temp/` are local working areas; their contents are ignored by Git except for their README files. The framework-required Next.js and npm configuration files remain at the repository root.

The required test target is at least 75% for statements, branches, functions, and lines of maintained executable code. Both apps now enforce those thresholds through Vitest and the GitHub Actions workflow. The Hudzi United main app measures 100% in all four metrics; AMSA also meets all four targets. See each app's test README for exact results. To block untested changes from reaching production, configure the GitHub `main` branch rule described below.

Shared workspace instructions, the new-project scaffold, and the audit skill live in `C:\Development\.github\`. Open `C:\Development` in VS Code to load those common rules; this repository's `.github/` contains HudziUnited-specific rules.

## What you need

- Node.js 20.9 or newer (the current Node.js LTS is recommended)
- npm (included with Node.js)
- A GitHub account and a Cloudflare account for deployment

## 1. Run the site on your computer

1. Install Node.js from [nodejs.org](https://nodejs.org/) if it is not already installed.
2. Open this project folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Install the project packages:

   ```bash
   npm install
   ```

5. Start the local preview:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser. Leave the terminal running while you preview the site; press `Ctrl+C` in the terminal to stop it.

Before publishing, you can check the project with:

```bash
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
```

The coverage command prints the four metrics and creates an HTML report at `coverage/index.html`. The Hudzi United production build is written to the root `out/` folder.

### Preview the AMSA Girls site

The AMSA Girls site is a separate Next.js app inside `amsa-girls/`. Its homepage uses the legacy site's original page markup, while the schedule, roster, rankings, handbook, resources, printables, and player profile are served as static pages. To run it locally:

```bash
cd amsa-girls
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Stop the local server with `Ctrl+C`.

The AMSA app's production files are written to `amsa-girls/out/`. Its Cloudflare Pages project uses `amsa-girls` as the root directory and `out` as the build output directory.

AMSA's documents are stored under `amsa-girls/public/` so they are included in the static deployment:

- `YearOverYearDocuments/` — handbook and scholarship Word documents
- `26-27/PDFs/` — coach printables
- `26-27/Resources/` — program flyer

## 2. GitHub repository setup

The existing GitHub repository is [`coachhudzi/HudziUnited`](https://github.com/coachhudzi/HudziUnited). Do not create a duplicate repository or change the configured remote. If you need a fresh local copy, clone the existing repository:

```powershell
git clone git@github.com:coachhudzi/HudziUnited.git
cd HudziUnited
npm install
```

Keep `main` as the production branch. For ongoing changes, work on a feature branch and open a pull request to `main` as described in the automatic deployment section. Do not push directly to protected `main`.

If Git or GitHub asks you to identify yourself, configure your name and email in VS Code's terminal as Git requests. Never put passwords, API keys, or other secrets in this repository.

### Avoid repeated SSH passphrase prompts

The SSH prompt asks for the private key's passphrase. Do not save it in a screenshot, script, or project file. Windows OpenSSH Agent can keep the unlocked key in memory so you usually enter the passphrase once per Windows session:

```powershell
# Run these service commands in PowerShell as Administrator.
Set-Service -Name ssh-agent -StartupType Automatic
Start-Service ssh-agent

# Then, in a normal PowerShell terminal, load your key.
ssh-add "$env:USERPROFILE\.ssh\id_ed25519"
ssh-add -l
```

The agent caches the loaded key, not the passphrase; you may need to load it again after restarting Windows. Windows Credential Manager/Git Credential Manager is for HTTPS credentials and does not replace `ssh-agent` for an SSH key.

## 3. Deploy on Cloudflare Pages

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/).
2. Open **Workers & Pages**, choose **Create application → Pages → Connect to Git** (the dashboard wording may vary slightly).
3. Connect GitHub and authorize Cloudflare to access the `coachhudzi/HudziUnited` repository.
4. Select the repository and configure the build:
   - **Production branch:** `main`
   - **Framework preset:** Next.js (Static HTML Export), or **None** if that preset is unavailable
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Root directory:** `/` (the repository root)
   - **Node.js version:** `20` or newer, if the setting is shown
5. Select **Save and Deploy**. Cloudflare will build the site and give you a preview URL ending in `pages.dev`.

This project uses Next.js static export (`output: "export"`). Use `npm run build` and `out` as the output directory; do not use the older `next export` command.

### Deploy the AMSA Girls subsite

The AMSA Girls site is a separate app and needs its own Cloudflare Pages project:

1. Create another Pages project and connect the same `coachhudzi/HudziUnited` GitHub repository.
2. Set the **Production branch** to `main`.
3. Use **Next.js (Static HTML Export)** as the framework preset, **`npm run build`** as the build command, and **`out`** as the build output directory.
4. Expand **Root directory (advanced)** and set it to `amsa-girls`. This tells Cloudflare to build the app in its own folder rather than the Hudzi United homepage.
5. Add the build environment variable `NODE_VERSION` with value `22` if the project does not already use that Node version.
6. Save and deploy. Cloudflare will give this separate project its own `pages.dev` preview address.
7. In the new project's **Custom domains** settings, add `amsagirls.hudziunited.com` after the `hudziunited.com` domain has been added to the same Cloudflare account and its DNS is active.

Do not add `amsagirls.hudziunited.com` as a custom domain to the main Hudzi United Pages project; that would show the main site's content instead of the AMSA Girls subsite. Each Pages project can deploy from the same GitHub repository and automatically redeploy from `main`.

## 4. Connect `hudziunited.com`

You need to control the domain's DNS. If the domain is not already using Cloudflare DNS, add it to Cloudflare and follow Cloudflare's instructions at your domain registrar to change its nameservers.

1. In your Pages project, open **Custom domains** and choose **Set up a custom domain**.
2. Enter `hudziunited.com` and follow the prompts. Add `www.hudziunited.com` as a second custom domain if you want visitors to be able to use the `www` address too.
3. If prompted to add a DNS record, let Cloudflare create it, or add the exact record Cloudflare shows in the domain's **DNS** settings. Allow time for DNS and TLS certificates to finish provisioning.
4. Return to the Pages custom-domain screen and wait for both the domain and certificate to show as active.

Add the domain from the Pages project's **Custom domains** screen before creating a DNS record manually. Do not remove existing DNS records unless you know what they are used for—email and other services may depend on them.

## 5. CI checks and protecting `main`

The [GitHub Actions workflow](./.github/workflows/quality.yml) runs for pull requests targeting `main` and for pushes to `main`. It independently checks both apps: clean dependency install, typecheck, application and test lint, coverage with 75% minimums for Hudzi and 100% minimums for AMSA across all four metrics, production build, and the AMSA browser-script syntax check. A failing coverage threshold or check fails that app's status.

GitHub Actions reports failures, but Cloudflare Pages does not automatically wait for those checks. To prevent a failing change from reaching `main` and triggering a deployment, configure a branch rule after the workflow has run once:

1. In GitHub, open the repository **Settings → Rules → Rulesets** and create a branch ruleset (or use **Branches → Add branch protection rule**).
2. Target the `main` branch.
3. Require a pull request before merging.
4. Require the **Hudzi United** and **AMSA Girls** status checks to pass. If needed, wait for the first workflow run before they appear in the status-check picker.
5. Apply the rule to administrators and do not add bypass actors if you want the protection to apply to your own account.
6. Save the rule.

Until that rule is active, direct pushes can still trigger Cloudflare deployments before Actions finishes. With the rule active, passing pull requests merge to `main`, and Cloudflare's existing automatic deployment runs after the merge.

## 6. Automatic deployments

After GitHub is connected, merges to `main` start a production build and deployment automatically. For safe publishing, configure `main` to require pull requests and both app checks as described in section 5. For the end-to-end assisted workflow, invoke the [HudziUnited Commit and Push agent](./.github/agents/hudziunited-commit-push.agent.md); it reviews the intended changes, runs checks, verifies changelogs, commits, pushes a feature branch, opens a PR, and merges only after required checks and reviews pass.

To publish manually, use a feature branch and open a PR to `main`:

```bash
git switch -c feature/describe-your-change
git add path/to/changed/files
git commit -m "Describe your website update"
git push -u origin feature/describe-your-change
```

Wait for both required checks and any required reviews, then merge the PR. Cloudflare shows the build status and deployed URL in **Workers & Pages → your project → Deployments**. If a deployment fails, open that deployment to read its build log.

## Set up `info@hudziunited.com`

The site displays `info@hudziunited.com`, but an email address does not start receiving mail until you configure an email service. A beginner-friendly option for receiving messages is **Cloudflare Email Routing**, which forwards mail sent to your domain to an existing inbox:

1. In the Cloudflare dashboard, select `hudziunited.com` and open **Email → Email Routing**.
2. Start the setup and add the destination email address where you want to receive club messages. Cloudflare will send a verification email to that inbox; complete the verification.
3. Create a custom address/route for `info@hudziunited.com` and set the verified inbox as its destination.
4. Follow Cloudflare's prompts to add the required DNS records. Keep any DNS records Cloudflare says are needed for your website.
5. Send a test message to `info@hudziunited.com` and confirm it arrives in the destination inbox.

Email Routing forwards incoming messages; it is **not** a full mailbox and does not by itself let you send mail as `info@hudziunited.com`. If you want to send and receive mail using that address, choose an email-hosting provider that supports your domain and follow its instructions for MX and other DNS records. Keep the website's `mailto:` contact link updated if the club chooses a different address.

## Project structure

```text
app/
  components/
    site-chrome.tsx  Shared navigation, club mark, and footer
  get-to-know-us/
    page.tsx         Coaches and founders page
  globals.css       Site styles and responsive layouts
  layout.tsx        Root layout and SEO/social metadata
  page.tsx          Main team showcase
tests/              Hudzi United unit tests and coverage notes
vitest.config.mts   Vitest and V8 coverage configuration
amsa-girls/
  app/              AMSA Next.js homepage and metadata
  legacy/           Source homepage markup
  public/
    assets/         AMSA styles, scripts, data, and images
    *.html          AMSA schedule, roster, rankings, and resource pages
    26-27/          AMSA PDFs
    YearOverYearDocuments/  AMSA Word documents
public/
  favicon.svg       Hudzi United crest favicon
.github/
  copilot-instructions.md
  instructions/     Website-specific Copilot guidance
  skills/           Reusable Hudzi United site-review skill
  agents/           Commit-and-push workflow agent
```

The crest is an original placeholder, not a final club logo. Social links currently lead to the platforms' home pages, not official Hudzi United accounts. Update them only after the club creates its official profiles.
