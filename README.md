# ApplyTrack

A single-user job application tracker. Paste a job description, extract the key fields
(manually or with Gemini), and track each application from "not applied" through offer
or rejection. Includes a dashboard, filters/search, deadline urgency, and salary/CGPA
eligibility checks.

## Stack

- **Frontend:** React 19 + Vite 6 + Tailwind CSS
- **Backend:** Express 5 + TypeScript (run with `tsx`)
- **Database:** MongoDB Atlas via Mongoose
- **AI parsing:** Gemini API (optional — manual entry works without it)

## Run locally

```powershell
cd D:\codes3-apne\frigga-labs\applytrack
npm install
npm install --prefix client
npm run build
npm start
```

Open `http://localhost:5000` and log in with the `APP_PASSWORD` from `.env`.

For auto-reload while developing, run `npm run dev` and `npm run dev:client` in two
terminals and open `http://localhost:5173`.

Copy `.env.example` to `.env` and fill in `MONGODB_URI`, `APP_PASSWORD`, and
`SESSION_SECRET`. `GEMINI_API_KEY` is optional. `npm run seed` inserts 9 sample
applications into the configured database.

Useful commands: `npm run typecheck`, `npm run build`, `npm run seed`.

## Deploy

See [DEPLOY.md](./DEPLOY.md) for the Render + GitHub steps.
