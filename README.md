# IGNITIA '26 — PSIT Kanpur Techno-Cultural Fest

Interactive 3D scroll-choreographed showcase + full-stack pass registration backend for **IGNITIA**, the annual techno-cultural fest of **PSIT Kanpur** (`NH-19 Bhauti, Kanpur, UP 209305`).

## Tech Stack
- **Frontend:** Vite + React + TypeScript, Three.js + `@react-three/fiber` + `@react-three/drei` + `@react-three/postprocessing`, GSAP (`ScrollTrigger`, `SplitText`), Lenis, Zustand, Tailwind CSS v4, `vite-plugin-glsl`
- **Backend:** Unified TypeScript API handlers (`server/handlers.ts` + `server/store.ts`) mounted automatically inside Vite dev/preview (`server/viteApiPlugin.ts`) and deployed as Vercel Serverless Functions (`api/router.ts` + `vercel.json`)

## Media Assets
- `public/logo.svg` — Vectorized Ignitia emblem extruded into 3D `ExtrudeGeometry`
- `public/media/hero-bg.mp4` — Full-bleed Hero background video behind the bold `IGNITIA` wordmark and floating 3D emblem
- `public/media/psit-stage.jpg` — PSIT Kanpur stage photo framed between the two speakers in the **Elevate** section

## Backend API Endpoints
- `GET /api/health` — Live fest status, ignition count, and registered pass count
- `GET /api/fest-config` — Pass tiers with live remaining availability & campus testimonials
- `POST /api/register` — Validates attendee info, generates a unique `IGN26-XXXXXX` pass ID, and persists registration
- `GET /api/registrations/verify?passId=IGN26-...` — Looks up and verifies an issued pass ID
- `POST /api/newsletter` — Validates & subscribes email addresses to fest dispatches
- `GET / POST /api/testimonials` — Reads and publishes student quotes to the Testimonials section
- `POST /api/telemetry` — Records live ignition hover surges in the Powered section

> **Persistence:** Locally, submissions fall back to `os.tmpdir()/ignitia-psit-db.json`. On Vercel, add **Upstash Redis** from Vercel Marketplace (which injects `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) so every issued `IGN26-XXXXXX` pass, Razorpay order, newsletter email, and testimonial is saved permanently across all serverless instances. Check `GET /api/health` (`"storage": "upstash-redis"`) to confirm.

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Preview (with API enabled)
```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Push this repository to GitHub/GitLab/Bitbucket, or install the Vercel CLI (`npm i -g vercel`).
2. `vercel.json` is preconfigured to build Vite (`dist/`) and rewrite `/api/*` to `/api/router`.
3. In **Vercel Project → Storage / Marketplace**, add **Upstash Redis** (free tier) to attach `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. In **Vercel Project → Settings → Environment Variables**, add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
5. Run `vercel --prod` or deploy directly in the Vercel Dashboard.
