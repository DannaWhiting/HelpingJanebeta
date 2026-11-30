# Helping Jane

The Helping Jane caregiving app, packaged as a Vite + React project for Vercel.

## What's inside

| Path | What it is |
|---|---|
| `index.html` | Page shell. Vite injects the app here. |
| `src/main.jsx` | Starts React. |
| `src/App.jsx` | React shell: creates the screen containers and starts the app engine once. |
| `api/jane.js`, `api/tts.js` | Server functions for the real AI and natural voice (need keys, see below). |
| `src/legacy/helpingJane.js` | The complete app engine: every screen, popup, hub, tour, the Visiting CNA portal and the Care Navigator console. |
| `src/styles.css` | All styles and colors. |
| `public/` | Logo images and the sample family photo. |
| `vite.config.js` | Build settings (modern browser targets so the CSS stays as written). |
| `vercel.json` | Tells Vercel to run `npm run build` and serve `dist/`. |

The screens live in one engine file today, the same code as the claude.ai prototype. They can be split into individual React components over time without changing how they look.

## How updates go live

This repository is connected to Vercel. Every change pushed to the `main` branch is built and deployed automatically, usually within a minute or two. Changes are tried first in the claude.ai preview, then pushed here once approved. Repository: DannaWhiting/HelpingJanebeta.

## Turn on the real AI and Jane's natural voice

The app talks to two small server functions in the `api/` folder. They use secret keys that live only in Vercel, never in the code.

| Function | What it powers | Key it needs | Get a key |
|---|---|---|---|
| `api/jane.js` | Ask Jane and Chatty Jane answers (real AI instead of canned replies) | `ANTHROPIC_API_KEY` | https://console.anthropic.com → API Keys |
| `api/tts.js` | Jane's natural, calm female voice (instead of the robotic built-in voice) | `OPENAI_API_KEY` | https://platform.openai.com/api-keys |

1. In Vercel, open your project → **Settings → Environment Variables**.
2. Add `ANTHROPIC_API_KEY` and `OPENAI_API_KEY` with your keys. Tick Production, Preview and Development.
3. Go to **Deployments**, open the latest one, and choose **Redeploy** (new keys only take effect after a redeploy).
4. Open the site and ask Jane something. You should get a real answer, and on the Parent screen she should sound natural.

If a key is missing or wrong, the app quietly falls back to canned answers or the device voice, so nothing breaks. To check: visit `/api/jane` and `/api/tts` on your site. `{"ok":true}` means the key is set.

Both services charge per use. Set a monthly spending limit in each account's billing settings. Use sample data only until the HIPAA agreements (BAAs) are signed; see the developer brief.

Optional settings (see `.env.example`): `ANTHROPIC_MODEL`, `ANTHROPIC_MODEL_QUICK`, `OPENAI_TTS_MODEL`, `OPENAI_TTS_VOICE`.

## Run it on your computer

Install Node.js 20.19 or newer (https://nodejs.org), then:

```
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). `npm run dev` doesn't run the `api/` functions, so Jane uses canned answers locally. To test the real AI on your computer, install the Vercel CLI (`npm i -g vercel`), put your keys in a `.env.local` file, and run `vercel dev` instead.

## Deploy to Vercel

1. Create a GitHub repository and upload this folder (or run `git init`, commit and push).
2. Sign in at https://vercel.com, choose **Add New → Project**, and import the repository.
3. Vercel detects Vite automatically. Keep the defaults (Build command `npm run build`, Output directory `dist`) and click **Deploy**.
4. To use HelpingJane.com, open the project's **Settings → Domains**, add the domain, and follow the DNS steps Vercel shows.

## Good to know

- All data is sample data saved in the browser (localStorage). Nothing is sent anywhere yet.
- Ask Jane and Chatty Jane use real AI once `ANTHROPIC_API_KEY` is set (above). Texting, email, payments and the other services are listed in the developer brief under "Placeholders and demo features to make real."
- The demo bar at the bottom (Plan and View As) is for demos only and should be removed before launch.
