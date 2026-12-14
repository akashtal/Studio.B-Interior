# Instagram connection: setup

Once this is set up, the admin panel's **Instagram Reels** page shows the studio's latest reels with an **Add to website** button. When you press it, the site copies that reel's cover image and video to Cloudinary, and the website plays its own copy. If you paste a reel link without choosing a thumbnail, the site fetches it the same way.

This uses Meta's **Instagram API with Instagram Login** at **Standard Access**. The app only reads the studio's own account, so it stays in **development mode**: no App Review and no business verification.

The app should belong to the studio. The studio creates it, and the developer is added as a helper. That way the website keeps working if the developer is no longer involved.

---

## What the studio needs

- A **Business** or **Creator** Instagram account. Switching is free: Instagram app → Settings → *Account type and tools* → *Switch to professional account*. No Facebook Page is needed.
- A Facebook account to sign in to Meta for Developers.

## 1. Create the Meta app (studio's Facebook login)

1. Go to <https://developers.facebook.com/>, log in, and accept the developer terms if asked.
2. **My Apps → Create app**.
3. Name it something like *Studio.B Website*, and enter the studio's email.
4. For **use case**, pick **Manage messaging & content on Instagram**.
5. If asked about a business portfolio, choose not to connect one for now.
6. Press **Create app**.

> Meta renames these screens from time to time. If a label differs, look for "Instagram API" and "API setup with Instagram login".

## 2. Add the developer (optional, recommended)

To let the developer finish the setup: **App roles → Roles → Add people → Developer**, then enter the developer's Facebook name or email. The developer accepts the invite at <https://developers.facebook.com/requests/>.

## 3. Make the studio's Instagram account a tester

A development-mode app only works for accounts that have been added to it.

1. In the app: **App roles → Roles → Add people → Instagram Tester**, then enter the studio's Instagram username.
2. The studio accepts the invite. On the web, go to <https://www.instagram.com/accounts/manage_access/> → **Tester invites** → **Accept**. In the app, it's under Settings → *Website permissions* → *Apps and websites* → *Tester invites*.

## 4. Turn on Instagram login and set the return address

1. In the app: **Use cases → Manage messaging & content on Instagram → Customize → API setup with Instagram login**.
2. Under **Set up Instagram business login**, open **Business login settings**.
3. In **OAuth redirect URIs**, enter the website's callback address exactly:
   ```
   https://YOUR-DOMAIN/admin/instagram/callback
   ```
   It must be `https` and must match `NEXT_PUBLIC_SITE_URL` (or `INSTAGRAM_REDIRECT_URI`) in `.env` character for character.
4. If Meta also requires a *Deauthorize callback URL* or *Data deletion request URL*, entering the website's privacy or contact page is enough for a development-mode app.
5. Save.
6. Permissions: only **instagram_business_basic** is needed. It's included by default.

## 5. Put the keys on the server

On the same page (*API setup with Instagram login*), copy the **Instagram app ID** and **Instagram app secret**. These are **not** the "App ID" shown at the top of the dashboard. Add them to the server's `.env`:

```
NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN
INSTAGRAM_APP_ID=...
INSTAGRAM_APP_SECRET=...
```

Then restart the site (`npm run build && npm start`, or however the server restarts it).

## 6. Connect

1. Sign in to the admin panel → **Instagram Reels** → **Connect Instagram**.
2. Instagram asks the studio to log in and approve. The website never sees the password.
3. You're sent back to the admin panel, which now shows *Connected to @username* and the latest reels.
4. To fill in the reels that are already on the website, press **Fill in missing thumbnails & videos**.

Connecting has to happen on the live `https` site. Instagram won't return to `http://localhost`.

---

## Keeping it running

- **The login key lasts 60 days.** The site renews it every few days by itself: twice a day while the server runs, and whenever the admin panel is opened.
- **If renewal fails**, the Reels page shows a red message. When the key is within 14 days of running out, an email goes to `CONTACT_TO`, at most every 3 days. The fix is **Reconnect Instagram**, which takes about a minute.
- **Things that end the connection:**
  - the Instagram password is changed;
  - Instagram runs a security check on the account;
  - the account is switched back to a personal account;
  - the studio is removed as a tester;
  - the Meta app is deleted;
  - the site is offline for more than 60 days.
- **Meta sometimes emails the app's owner** (for example, a yearly data-use check). Someone should read the email of the Facebook account that owns the app and answer these.
- **Reels already on the website keep working regardless.** They play from Cloudinary. Only adding new reels automatically needs the connection, and a link plus an uploaded thumbnail always works as a fallback.

## Limits to know

- **Some reels have no video available.** Instagram doesn't share the video file of some reels, often ones with licensed music. Those get the automatic thumbnail and play in Instagram's own player on the website.
- **The link search covers the newest 300 posts.** Pasting a link finds the reel only if it's one of the connected account's newest 300 posts. Reels from other accounts need an uploaded thumbnail.
- **Big videos may be refused by Cloudinary.** On Cloudinary's free plan, a video over 100 MB is refused, and that reel falls back to Instagram's player.
- **The login key file stays private.** It's kept in `storage/instagram.json`, which is git-ignored and never served by the website. Keep `STORAGE_DIR` backups private.
