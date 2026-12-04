# Hudzi United — Coming Soon

A responsive, single-page launch site for Hudzi United in Marlborough, Massachusetts. It is built with Next.js 15, TypeScript, Tailwind CSS, and the App Router. The production build is a static website that Cloudflare Pages can host.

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
npm run build
```

The production build is written to the `out/` folder.

## 2. Put the project in a GitHub repository

1. Sign in to [GitHub](https://github.com/) and select **New repository**.
2. Name it `hudzi-united-website`. Choose **Private** or **Public** according to your preference. Do not initialize it with a README because this folder already contains one.
3. In VS Code, open **Source Control** (the branch icon), choose **Initialize Repository**, and stage the project files.
4. Commit the files with a message such as `Create Hudzi United coming soon site`.
5. Choose **Publish to GitHub** and select the repository you just created. Sign in to GitHub if VS Code asks.
6. Confirm the first push is on the `main` branch. In VS Code, you can use **… → Push** whenever you want to send later changes.

If Git or GitHub asks you to identify yourself, configure your name and email in VS Code's terminal as Git requests. Never put passwords, API keys, or other secrets in this repository.

## 3. Deploy on Cloudflare Pages

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/).
2. Open **Workers & Pages**, choose **Create application → Pages → Connect to Git** (the dashboard wording may vary slightly).
3. Connect GitHub and authorize Cloudflare to access the `hudzi-united-website` repository.
4. Select the repository and configure the build:
   - **Production branch:** `main`
   - **Framework preset:** Next.js (Static HTML Export), or **None** if that preset is unavailable
   - **Build command:** `npm run build`
   - **Build output directory:** `out`
   - **Root directory:** `/` (the repository root)
   - **Node.js version:** `20` or newer, if the setting is shown
5. Select **Save and Deploy**. Cloudflare will build the site and give you a preview URL ending in `pages.dev`.

This project uses Next.js static export (`output: "export"`). Use `npm run build` and `out` as the output directory; do not use the older `next export` command.

## 4. Connect `hudziunited.com`

You need to control the domain's DNS. If the domain is not already using Cloudflare DNS, add it to Cloudflare and follow Cloudflare's instructions at your domain registrar to change its nameservers.

1. In your Pages project, open **Custom domains** and choose **Set up a custom domain**.
2. Enter `hudziunited.com` and follow the prompts. Add `www.hudziunited.com` as a second custom domain if you want visitors to be able to use the `www` address too.
3. If prompted to add a DNS record, let Cloudflare create it, or add the exact record Cloudflare shows in the domain's **DNS** settings. Allow time for DNS and TLS certificates to finish provisioning.
4. Return to the Pages custom-domain screen and wait for both the domain and certificate to show as active.

Add the domain from the Pages project's **Custom domains** screen before creating a DNS record manually. Do not remove existing DNS records unless you know what they are used for—email and other services may depend on them.

## 5. Automatic deployments

After GitHub is connected, every push to `main` starts a production build and deployment automatically. Pull requests and other branches can get preview deployments. To publish an update, edit the project in VS Code, test it, commit the change, then push it to GitHub:

```bash
git add .
git commit -m "Describe your website update"
git push origin main
```

Cloudflare shows the build status and deployed URL in **Workers & Pages → your project → Deployments**. If a deployment fails, open that deployment to read its build log.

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
  globals.css       Site styles and responsive layouts
  layout.tsx        Root layout and SEO/social metadata
  page.tsx          Coming-soon page
public/
  favicon.svg       Hudzi United crest favicon
.github/
  copilot-instructions.md
  instructions/     Website-specific Copilot guidance
  skills/           Reusable Hudzi United site-review skill
```

The crest is an original placeholder, not a final club logo. Social links currently lead to the platforms' home pages, not official Hudzi United accounts. Update them only after the club creates its official profiles.
