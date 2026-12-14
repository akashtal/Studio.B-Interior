# Deploying on Firebase App Hosting

The live site runs on **Firebase App Hosting**: it builds and deploys the site from GitHub on every push. Admin content is saved in **Firestore**.

## What runs where

| Thing | Where |
|---|---|
| Pages and code | Firebase App Hosting (settings in `apphosting.yaml`) |
| Blog posts, projects, reels, admin sign-ins, Instagram connection | Firestore, collection `store` (`src/lib/storage.ts`) |
| Uploaded images and reel videos | Cloudinary |
| Instagram connection renewal | Each time the admin opens **Instagram Reels**, plus twice a day while the server is awake |

How it behaves:
- **The server sleeps when nobody visits.** The first visit after a quiet period takes a few seconds while it starts.
- **Public pages:** the page frame (header and design) is built ahead of time. The projects, reels and blog content are filled in on each visit from a copy kept in memory, and an admin save refreshes that copy.
- **Missing project and blog addresses get a real "404 Not Found"** (`src/proxy.ts`).
- **First start:** when Firestore is empty, the site copies the projects, reels and blog posts from the repository's `storage/` folder into it, once. After that, Firestore is the only copy, so edit content in the admin panel, not in `storage/`.

## One-time setup (Firebase console, https://console.firebase.google.com)

1. **Create a project**, or open an existing one. Google Analytics isn't needed.
2. **Switch to the Blaze plan:** click *Upgrade* in the left menu and add a card. A small site like this normally stays within the free monthly allowance. Under *Usage and billing → Details & settings*, set a **budget alert** (for example ₹500). It emails you; it does not stop the site.
3. **Create the database:** *Build → Firestore Database → Create database*.
   - Edition: **Standard**.
   - Database ID: `(default)`.
   - Location: `asia-south1` (Mumbai).
   - Start in **production mode**.

   The default rules block all access from browsers. That's what you want: only the site's server reads and writes, and its server account isn't affected by the rules.
4. **Create the App Hosting backend:** *Build → App Hosting → Get started*.
   - Region: `asia-southeast1` (Singapore), or whichever is offered closest to India.
   - Connect your GitHub account and choose the repository `akashtal/Studio.B-Interior`.
   - Root directory: `/`. Live branch: `main`. Automatic rollouts: **on**.
   - Name the backend, e.g. `studio-b`.

   The first rollout starts right away. It can fail if the settings in step 5 aren't added yet; that's fine, you'll redeploy after step 5.
5. **Add the settings:** *App Hosting → studio-b → Settings → Environment*. Add each value below. For the ones marked **secret**, choose *Secret*; the console stores them in Google Secret Manager.

| Name | Secret? | Value |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | no | The backend's address shown on the App Hosting page (e.g. `https://studio-b--yourproject.asia-southeast1.hosted.app`), or your own domain later. No `/` at the end. Make it available to the **build** and the **runtime**. |
| `ADMIN_USERNAME` | secret | |
| `ADMIN_PASSWORD_HASH` | secret | from `npm run admin:password` |
| `ADMIN_SESSION_SECRET` | secret | from `npm run admin:secret` |
| `ADMIN_TOTP_SECRET` | secret | optional, from `npm run admin:2fa` |
| `CLOUDINARY_CLOUD_NAME` | no | |
| `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | secret | |
| `EMAIL_PROVIDER` | no | `turbosmtp` or `smtp` (Gmail works here) |
| `TURBOSMTP_CONSUMER_KEY`, `TURBOSMTP_CONSUMER_SECRET` | secret | if `turbosmtp` |
| `SMTP_*` | secret | if `smtp`, as in `.env.example` |
| `CONTACT_TO`, `CONTACT_FROM` | no | |
| `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CALL_NUMBER` | no | build **and** runtime |
| `INSTAGRAM_APP_ID` | no | optional, see INSTAGRAM_SETUP.md |
| `INSTAGRAM_APP_SECRET` | secret | optional |

   `STORAGE=firestore` is already set in `apphosting.yaml`. Don't add it here.
6. **Deploy:** *App Hosting → studio-b → Create rollout* (or push a commit to `main`).
7. **Check the live site:**
   - Open it and sign in at `/admin`.
   - Edit something and check it shows on the site.
   - In *Firestore Database*, the `store` collection should now hold your content.
8. **Instagram (optional):** in the Meta app, change the OAuth redirect URI to `<NEXT_PUBLIC_SITE_URL>/admin/instagram/callback`, then press *Connect Instagram* in the admin panel.

**Own domain:** *App Hosting → studio-b → Settings → Domains → Add custom domain*. Follow the DNS steps, then change `NEXT_PUBLIC_SITE_URL` and the Instagram redirect URI to the new address and redeploy.

## Settings in `apphosting.yaml`

| Setting | Value | Why |
|---|---|---|
| `minInstances` | `0` | Sleeps when idle, so it costs nothing. Set to `1` to remove the slow first visit; it's then billed around the clock. |
| `maxInstances` | `1` | **Keep at 1.** Content is cached in the server's memory, and an admin save refreshes that one server. With two servers, the other could keep showing old content. One server easily handles a studio website's traffic. |

## Instagram connection

The 60-day Instagram login key is renewed whenever the admin opens **Admin → Instagram Reels**. Opening it once a month is enough. If nobody opens it for about two months, the key expires:
- Reels already on the site keep working; they're copied to Cloudinary.
- Adding new reels from Instagram stops until you press **Reconnect Instagram**.
