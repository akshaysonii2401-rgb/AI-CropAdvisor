# AI Crop Advisor — Mobile App (The Musketeers, SIH25030)

A 3-tab mobile app: **Crop** recommendation → **Fertilizer** plan (organic
+ inorganic) → **Seed & Cost** planner. Swipe left/right or tap the
bottom tab bar to move between them. Built as an installable
Progressive Web App (PWA) — works on both Android and iOS with no app
store review needed.

## Try it right now (no install)

Just open `index.html` in a mobile browser. All three tabs work
immediately — no server required.

## Install it as an app icon on your phone

A PWA needs to be served over **HTTPS** for the "Install"/"Add to Home
Screen" prompt and offline caching to activate (this is a browser
security rule, not something in this code). Easiest free options,
none need a credit card:

1. **GitHub Pages** — push this folder to a GitHub repo, enable Pages
   in repo Settings → Pages, and you'll get a URL like
   `https://yourname.github.io/crop-advisor/`.
2. **Netlify Drop** — go to [app.netlify.com/drop](https://app.netlify.com/drop)
   and drag this whole folder in. Gives you a live HTTPS URL in seconds.
3. **Vercel** — `vercel deploy` from this folder if you have the CLI.

Once it's live on HTTPS:

- **Android (Chrome):** open the URL → tap the **⋮** menu → **"Install app"**
  (or you'll see an automatic install banner). It installs like a normal
  app, with its own icon and no browser bar.
- **iOS (Safari):** open the URL → tap the **Share** icon → **"Add to
  Home Screen"**. iOS doesn't show an automatic prompt, so this manual
  step is required — that's an Apple restriction, not a bug here.

After install it opens full-screen, remembers the last screen you were
on per visit, and the service worker (`sw.js`) caches the app so it
still opens without signal.

## If you need a real Play Store / App Store build (.apk / .ipa)

That's a different pipeline — compiling and signing a native binary
needs Android Studio/Gradle or Xcode plus store developer accounts,
which isn't something that can be produced in a sandboxed environment
like this one. The fastest route from this exact codebase, once you
have it hosted on HTTPS:

- **PWABuilder** ([pwabuilder.com](https://www.pwabuilder.com)) — paste
  your hosted URL in, and it packages this PWA into a signed Android
  `.apk`/`.aab` for free, and gives you an Xcode project for iOS.
- **Capacitor** (`npx cap init` on this folder) — wraps this exact
  HTML/CSS/JS as a native app shell you build in Android Studio / Xcode
  yourself, if you want deeper native integration later.

Either path reuses this project as-is — nothing here needs to be rewritten.

## Editing crop, fertilizer, or price data

Everything lives in `app.js`:

- `CROPS` — the 22 crops' ideal N/P/K/pH/temperature/humidity/rainfall,
  used for the crop match and the fertilizer nutrient gap calculation.
- `PLANTING` — seed rate (kg/ha) or sapling count (plants/ha) and an
  indicative market price per crop, used on the Cost tab. These prices
  are placeholders — farmers should edit them in-app to their local
  mandi/nursery rate; the fields are editable by design.

## Files

| File | Purpose |
|---|---|
| `index.html` | The 3 pages + bottom tab bar markup |
| `style.css` | Dark soil-green theme, shared across all pages |
| `app.js` | Crop model, fertilizer math, cost math, tab + swipe navigation, service worker registration |
| `manifest.json` | App name, icons, colors — makes it installable |
| `sw.js` | Offline caching |
| `icons/` | App icon (192px, 512px) |
