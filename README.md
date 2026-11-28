# CaptionCraft — AI Captions for Online Sellers

**Product photo in. Selling captions out.**

CaptionCraft is a web app for small online sellers: upload a product photo (or
pick a sample), add a name and a few selling points, choose a tone and a
language (English / Bahasa Indonesia) — and get back a complete listing kit:

- 📌 a marketplace-ready product **title**
- 💬 **3 caption variants** (benefit-led, story angle, call-to-action)
- #️⃣ a ready-to-paste **hashtag set**
- 🕘 a local **history** of everything you generated (stored only in your browser)

Built for **#BuildHybridAI 2026** (Google / Firebase × Devpost), targeting
**Best Web/Chrome**. CaptionCraft uses **Firebase AI Logic** to run Gemini
from the client: when a photo is attached, the model receives it as multimodal
input and writes copy about *that actual product* — its type, colors,
materials and mood.

## How Firebase AI Logic is used

- The Firebase Web SDK (`firebase-app` + `firebase-ai`) is loaded from the
  official CDN in `firebase-ai.js`.
- `getAI(app, { backend: new GoogleAIBackend() })` creates the AI Logic
  client; `getGenerativeModel(ai, { model: "gemini-2.5-flash" })` selects
  Gemini 2.5 Flash (fast, multimodal).
- Generation sends one structured prompt (product name, description, tone,
  language) plus the product photo as `inlineData` when present, and asks for
  strict JSON (`analysis`, `title`, `captions[3]`, `hashtags[]`), which the
  app parses and renders.
- **Hybrid philosophy:** the same client-side architecture is where Firebase
  AI Logic can route supported requests to on-device Gemini Nano in Chrome
  with cloud fallback — CaptionCraft's front end is deliberately kept
  dependency-free and offline-tolerant (history, samples and UI all work
  without a network round-trip).
- **Transparent demo mode:** if no Firebase project is connected (see
  `config.js`), the app clearly labels itself "Demo mode" and generates
  realistic copy locally with `mock-ai.js`. It never pretends demo output came
  from Gemini.

## Run it locally

No build step. Any static server works:

```bash
cd captioncraft
python3 -m http.server 8080
# open http://localhost:8080
```

Opening `index.html` directly from disk also works in demo mode.

## Go live with your own Firebase project (≈5 minutes)

1. Go to the [Firebase console](https://console.firebase.google.com) and
   create a project (any name; Google Analytics optional).
2. In the project, click **Add app → Web (</>)**, register the app, and copy
   the `firebaseConfig` values it shows you.
3. Paste those values into the `firebase` object in **`config.js`**
   (`apiKey`, `authDomain`, `projectId`, `storageBucket`,
   `messagingSenderId`, `appId`).
4. In the Firebase console, open **AI Logic** (Build → AI Logic) and click
   **Get started**, choosing the **Gemini Developer API** backend. The free
   tier is enough for this project.
5. Reload the app — the header badge turns green: **"Live · Firebase AI
   Logic (Gemini)"**. Uploads are now analysed by Gemini for real.

> A web `apiKey` is a public project identifier, not a server secret — still,
> restrict it in Google Cloud Console (API key → application restrictions)
> and enable **App Check** before any production use. Never commit
> service-account keys to a client repo.

## Deploy (GitHub Pages)

This repo is a static site at its root:

1. Push the repo to GitHub (public).
2. Settings → Pages → Deploy from branch `main`, folder `/ (root)`.
3. Your live URL is `https://<username>.github.io/<repo>/` — no login, judges
   can use it immediately. (Firebase Hosting works just as well:
   `firebase deploy --only hosting`.)

## Project structure

```
index.html      UI skeleton
styles.css      All styling (original, no frameworks)
config.js       ← YOUR Firebase config + mode switch (start here)
firebase-ai.js  Live generation via Firebase AI Logic (Gemini, multimodal)
mock-ai.js      Local demo generator (clearly labelled, offline)
app.js          UI logic: upload, samples, generation flow, copy, history
LICENSE         MIT
```

## Privacy

Photos are processed in the browser, downscaled, and — in live mode — sent
only to Gemini via Firebase AI Logic when you press Generate. History lives
in `localStorage` on your own device. No analytics, no tracking, no server of
ours ever sees your products.

## License

MIT — see [LICENSE](LICENSE). CaptionCraft is 100% original code and copy,
created for the #BuildHybridAI 2026 hackathon.
