# Armour-Ride Post Studio — setup guide

Your own posting app at your own web address. It works on your iPhone and your Windows laptop, with no Claude login. About 30–45 minutes, once. No coding.

## What it costs

| Item | Cost |
| --- | --- |
| Vercel hosting (Hobby plan) | Free |
| Upstash storage (free tier) | Free |
| AI captions (Anthropic API, pay per use) | About R1 per post, so about R150 a month at 5 posts a day |
| GitHub | Free |

You set a hard monthly spending limit on the Anthropic account, so the AI cost can never run away.

## Step 1 — Unzip the project (Windows)

1. Right-click `armour-ride-post-studio.zip` → **Extract All** → Extract.
2. You now have a folder `armour-ride-post-studio` with `api`, `lib`, `public` and a few files inside.

## Step 2 — Put it on GitHub

1. Go to github.com and sign up or log in.
2. Click **+** (top right) → **New repository**.
   - Name: `post-studio`
   - Choose **Private**
   - Click **Create repository**
3. On the next page click **uploading an existing file**.
4. Open the extracted folder in File Explorer, select **everything inside it** (Ctrl+A), and drag it into the browser window. Keep the folders as they are.
5. Wait for all files to finish uploading, then click **Commit changes**.

## Step 3 — Get the AI key (Anthropic)

1. Go to console.anthropic.com and sign up or log in.
2. **Billing** → add a card and buy a small amount of credit (USD 10 is plenty to start).
3. **Limits** → set a **monthly spend limit** (for example USD 15).
4. **API Keys** → **Create Key** → name it `post-studio` → copy the key (starts with `sk-ant-`). Keep it somewhere safe for Step 5. You only see it once.

## Step 4 — Put it online with Vercel

1. Go to vercel.com → **Sign Up** → **Continue with GitHub**.
2. Click **Add New… → Project** → find `post-studio` → **Import**.
3. Leave Framework Preset as **Other**. Don't deploy yet; open **Environment Variables** first (Step 5).

## Step 5 — Add the settings (Environment Variables)

Add these three, one at a time (Name, Value, Add):

| Name | Value |
| --- | --- |
| `APP_PASSCODE` | A passcode you will type once per device, e.g. a phrase only you know |
| `SESSION_SECRET` | Any long random text, e.g. mash the keyboard for 40 characters |
| `ANTHROPIC_API_KEY` | The `sk-ant-…` key from Step 3 |

Then click **Deploy**. After about a minute you get a web address like `post-studio-xxxx.vercel.app`.

## Step 6 — Connect storage (for bike shops, keywords and the post log)

1. In your Vercel project, open the **Storage** tab → **Create Database** → **Upstash for Redis** (free plan) → create it.
2. **Connect** it to the `post-studio` project (all environments).
3. Go to **Deployments** → the three dots on the latest one → **Redeploy**.

Without this step the app still makes posts and captions; it just can't save shops, keyword edits or the post log.

## Step 7 — Install it on your phone and laptop

**iPhone**
1. Open the Vercel address in **Safari**.
2. Enter your passcode.
3. Tap **Share → Add to Home Screen → Add**. It now opens full screen like an app.

**Windows laptop**
1. Open the address in **Chrome or Edge** and enter the passcode.
2. Chrome: the install icon in the address bar (or menu **⋮ → Cast, save and share → Install page as app**). Edge: **⋯ → Apps → Install this site as an app**.
3. It gets its own icon on the desktop and taskbar.

## Optional — a clean address

In Vercel → **Settings → Domains**, add `studio.armour-ride.com`. Vercel shows one DNS record to add wherever armour-ride.com's DNS is managed (Shopify: **Settings → Domains → armour-ride.com → DNS settings**).

## Using it

- Products load live from armour-ride.com, so new products appear on their own.
- Saving on iPhone opens the share sheet: tap **Save Images** to put them all in Photos at once.
- To make captions cheaper later, add `ANTHROPIC_MODEL` = `claude-haiku-5-5` in Vercel settings and redeploy.

## If something goes wrong

| What you see | Fix |
| --- | --- |
| "That passcode is not right" | Check `APP_PASSCODE` in Vercel settings, then redeploy |
| "The caption service is not set up yet" | `ANTHROPIC_API_KEY` is missing or wrong; fix it and redeploy |
| "Storage is not set up yet" | Do Step 6 |
| Captions stopped working | Anthropic credit ran out or hit your spend limit: top up in the console |
