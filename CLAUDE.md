# Armour-Ride Post Studio

Brief for Claude Code. Read this before every task in this repository.

## Who you're working with

- Owner: Dean, founder of Armour-Ride (armour-ride.com), Cape Town. Bicycle paint protection film (PPF) kits for frames, forks and wheels, sold on Shopify in ZAR.
- Dean has very little coding skill and works on a Windows laptop and an iPhone.
- Explain every change in plain, direct language. Give numbered steps for anything he has to do himself. Give concrete numbers (cost, time, sizes) before technical detail.
- Give honest pushback over agreement. When he asks for something, ask why if it's unclear, and suggest a better way when there is one.
- Never ask him to run terminal commands. If something needs doing outside the code, give click-by-click steps in Vercel, GitHub, Metricool or Shopify.

## What this app is

A posting tool for Armour-Ride's social media. Dean adds workshop photos (up to 10) or one video, picks a style, picks the product, and the app:

1. draws the post in the brand style at every platform size;
2. writes captions, keywords, hashtags and alt text for Instagram, TikTok, Facebook and LinkedIn;
3. adds a tracked link to the product;
4. lets him save the images and log the post.

Live at: https://armoursoicial007.vercel.app (installed to the iPhone home screen through Safari, and as an app on the laptop through Chrome or Edge).

Content strategy (agreed Nov 2026): real install footage comes first. The app is a supporting tool for covers, carousels and end cards, not the centre of the system. Every post must lead to a sale; post volume is not the goal.

## How it's built

No build step and no framework. Vercel serves `public/` and runs the files in `api/` as serverless functions. Every push to `main` goes live within about a minute.

| Path | What it does |
| --- | --- |
| `public/index.html` | The whole app: layout, styles, the six canvas styles, export and carousel, captions UI. One file. |
| `public/manifest.webmanifest`, icons | Lets it install as an app |
| `api/login.js` | Passcode login; sets an HttpOnly cookie |
| `api/caption.js` | Sends the prompt and up to 6 photos to the Anthropic API; returns JSON |
| `api/products.js` | Live product list from `armour-ride.com/products.json`; falls back to `lib/products.json` |
| `api/data.js` | Bike shops, keyword bank, brand rules, post log, stored in Upstash Redis |
| `lib/auth.js` | Passcode and session check used by every API route |
| `lib/defaults.js` | Starting keyword bank and brand rules |
| `lib/products.json` | Saved product list (snapshot, 1 Nov 2026) |
| `SETUP.md` | Dean's original setup guide |

### Vercel environment variables

| Name | Purpose | Status (Nov 2026) |
| --- | --- | --- |
| `APP_PASSCODE` | Login passcode | Set |
| `SESSION_SECRET` | Signs the login cookie | Set |
| `ANTHROPIC_API_KEY` | Captions | **Not set yet** (Dean waiting on a bank card); captions show "not set up yet" until it is |
| `ANTHROPIC_MODEL` | Optional; defaults to `claude-sonnet-5-5`. `claude-haiku-5-5` is cheaper | Not set |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis storage, added automatically when Upstash is connected in Vercel | Check whether connected |
| `STORE_URL` | Optional; defaults to `https://armour-ride.com` | Not set |

Never put keys, passcodes or tokens in the code. They live only in Vercel's settings.

## Brand rules (from the Armour-Ride brand guide)

Colours (use these exact values):

| Token | Hex | Use |
| --- | --- | --- |
| Ink | `#0d0d0d` | Background |
| Surface | `#161616` | Panels |
| Line | `#262626` | Dividers |
| Armour Orange | `#ff5c00` | The one main accent |
| Bone | `#f3efe7` | Text, light backgrounds |
| Signal Cyan | `#29c4f2` | Product callouts |
| Amber | `#ffb81c` | Stats, retro stripes |
| Deep Teal | `#0f4c52` | Retro base |

Type: brand headings are Vitesse and body is Avenir Next (licensed, not web fonts). In the app the stand-ins are Anton (big words), Zilla Slab (headlines) and Nunito Sans (body), loaded from Google Fonts.

Taglines and end cards use Unbounded ExtraBold, uppercase (chosen by Dean, Nov 2026, over Zilla Slab). Avoid hot pink and mixing several colour systems in one feed. Dean disliked an orange overlay on photos in Race Day; it uses a black overlay now.

### The six styles (drawn on canvas in `public/index.html`, object `DRAW`)

1. **Hero Type**: giant stacked words filled with the photo, orange slab line under.
2. **Race Day**: black-and-white photo, black overlay, orange and bone slashes, "INSTALL DAY".
3. **Kit Drop**: photo with cyan callouts, product name, price, orange button.
4. **Retro Stripe**: teal, amber, orange and ink stripes, framed photo, "@shop × Armour-Ride".
5. **Proof**: big percentage from the product name, two photos, "250+ five-star Google reviews".
6. **Cinematic**: full-bleed photo, corner marks, slab headline.

Dean can ask for more styles at any time. Keep the visible style row to about 8–10.

### Sizes

Feed 4:5 (1080×1350), Story/Reel/TikTok 9:16 (1080×1920, keep text clear of the top 230px and bottom 330px), Square 1:1 (1080×1080), Wide link post 1.91:1 (1200×628).

### What captions may and may not say

- Approved claim: **250+ five-star Google reviews**.
- Never claim self-healing or a 5–12 year warranty for the Shockwave kit.
- Only state facts from Dean's note, the product or what is visible in the photos. Never invent prices, specs, warranties, stats, models or people.
- Plain, confident language. No hype words.
- Kits are sold and delivered nationwide (South Africa). Don't present Armour-Ride as Cape Town-only; mention the Cape Town workshop only where it's relevant (installs, the location itself).
- Keywords: one primary keyword in the first line of every caption, as a plain answer to a question a buyer would ask (for Google and AI search).
- Hashtag limits: Instagram 3–5 (hard cap 5), TikTok 3–5, Facebook 0–2, LinkedIn about 3. Always include #ArmourRide.
- LinkedIn captions are written for bike shops, installers and brand partners, not riders.
- Tag a bike shop only when the post is about their customer or a kit they sold or fitted.

## Hard-won lessons (don't undo these)

- **iPhone memory:** photos are shrunk to 1600px on load and kept as canvases. Previews are small copies; full-size images are made only at save time, on one shared canvas (`WORK`). Holding 10 full-size photos or full-size previews crashed iPhone Safari silently.
- **iPhone photo picker:** photos and video use separate inputs. Photos showing a spinning circle in the picker are still downloading from iCloud. The Claude iPhone app's built-in view could not hand photos to a page at all; this hosted app exists partly for that reason.
- **Saving on iPhone:** uses the share sheet with all files at once (`navigator.share`), so "Save Images" puts them in Photos. Laptops get normal downloads.
- **Video:** the app grabs frames for the cover and for the AI only. It does not burn text onto video (iPhone browsers drop the audio when re-recording). Burned-in video edits would need server-side rendering.

## Connected services

- **Shopify** store: armour-ride.com (ZAR). Product links use `https://armour-ride.com/products/<handle>` with UTM tags: `utm_source=<platform>&utm_medium=social&utm_campaign=<style>&utm_content=<post id>`.
- **Metricool** brand "Armour-Ride", timezone Africa/Johannesburg. Connected so far: TikTok (armour.ride) and YouTube. Instagram, Facebook and LinkedIn still to connect. Free plan: 20 scheduled posts a month; Starter (about €16/month) for daily posting; the Metricool API needs Advanced (about €43/month), so prefer the Claude connector over the API. Metricool takes media as public links (or Google Drive links once Drive is linked in Metricool), not file uploads.
- **YouTube** is kept for deliberate long-form video only. Don't auto-post to it.

## Planned next (in Dean's priority order, Nov 2026)

1. Schedule the two-month content backlog from Google Drive into Metricool (done in a normal Claude chat with the Drive and Metricool connectors, not in this repository).
2. **Send to Metricool** button: store finished images online (e.g. Vercel Blob) and create the scheduled post in one tap.
3. A "shop the feed" page on armour-ride.com that the Instagram and TikTok bios link to.
4. Monthly refresh of platform rules and keywords, plus learning from which posts drove sales.
5. Colour Slice style (black-and-white photo with one full-colour strip showing the paint).

## How to work in this repo

- Keep the app one `index.html` with no build step unless there's a strong reason; Dean can't maintain a build pipeline.
- Test on a phone-sized screen before pushing; most use is on an iPhone.
- Before you finish, tell Dean in two or three plain sentences what changed and what he should check on his phone.
