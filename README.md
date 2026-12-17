# ApplyTrack

**Live demo:** https://apply-track-q57o.onrender.com/login  
**GitHub:** https://github.com/ShubhAgarwal-03/Apply-Track

ApplyTrack is a full-stack MERN job-application tracker for a single user. It solves a practical problem: job opportunities, deadlines, and application status are usually scattered across emails, messages, and notes. ApplyTrack keeps them in one place, extracts key fields from a job description, and shows what needs attention next.

## Problem

When applying to many roles, it is easy to lose track of deadlines, forget which applications were already submitted, and repeatedly re-enter the same job details. ApplyTrack centralizes the workflow so a user can capture a job, review the extracted details, track status changes, and monitor upcoming deadlines from one dashboard.

## Features and functionality

### Core user workflows

- **Sign in** with a single app password.
- **Add an application manually** or paste a job description and let Gemini extract fields for review.
- **Review extracted data** before saving (company, role, location, deadline, CGPA cutoff, salary, scale, summary).
- **Track applications** in a table/card view with search, filters, and sorting.
- **Update status** as the application progresses (`Not Applied` → `Ready to Apply` / `Drafting` → `Applied` → `Interviewing` → `Offer` / `Rejected` / `Expired`).
- **Open application details** to edit fields, view the original JD, and delete a record.
- **Monitor deadlines** on the dashboard and avoid false “overdue” warnings after an application has already been submitted/closed.
- **Maintain a profile** (name, batch, branch, degree, CGPA, citizenship) used for eligibility context.

### Functional highlights

- Password login with signed JWT session cookie (httpOnly).
- Protected app routes and protected API routes (unauthenticated API requests return `401`).
- CRUD APIs for applications.
- Dashboard summary (totals, status counts, upcoming deadlines, recent activity).
- Filters/search: status, company scale, needs-review, text search, sort.
- Job parsing endpoint (`/api/parse`) using Gemini when a key is configured; manual entry still works without it.
- Validation and error handling for invalid payloads, unauthorized access, missing records, and parse failures.
- Auth guard: accessing protected pages without login redirects back to `/login`.
- MongoDB persistence via Mongoose models.
- Production build serves the React app from Express.

## Technologies used (MERN)

- **MongoDB Atlas** — database
- **Express.js 5** — backend API/framework
- **React 19 + Vite 6** — frontend SPA
- **Node.js** — runtime
- **Mongoose** — MongoDB ODM
- **TypeScript / tsx** — typed backend/frontend and TS execution
- **Tailwind CSS** — styling
- **jsonwebtoken + cookie-parser** — session auth
- **Zod** — request validation
- **Multer** — upload handling for parse flow
- **Gemini API** — optional job-description extraction

## Application architecture

```text
applytrack/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # UI, tracker, dashboard, AI-input components
│   │   ├── hooks/          # data/fetch hooks
│   │   ├── lib/            # utilities (deadline logic, constants)
│   │   ├── pages/          # Login, Dashboard, AI Input, Review, Tracker, Detail, Profile, Settings
│   │   └── types/          # shared frontend types
├── server/                 # Express backend
│   └── src/
│       ├── config/         # env + MongoDB connection
│       ├── controllers/    # auth, applications, dashboard, parse, profile
│       ├── middleware/     # auth, upload, error handling
│       ├── models/         # Mongoose models/constants
│       ├── routes/         # /api route registration
│       ├── services/       # Gemini parsing + eligibility helpers
│       ├── validators/      # Zod schemas
│       └── scripts/        # seed script
├── .env.example
├── DEPLOY.md
└── package.json            # root scripts (runs server + builds client)
```

### Request flow

1. React UI calls `/api/*`.
2. In development, Vite proxies `/api` to the Express server.
3. Express validates input, applies auth where required, and runs controller logic.
4. Mongoose reads/writes MongoDB Atlas.
5. JSON response is returned to the UI.
6. In production, Express serves the built React app from `client/dist` and also handles `/api/*`.

### Auth / access control

- `POST /api/login` checks `APP_PASSWORD` and sets a signed httpOnly JWT cookie (`applytrack_session`).
- Server-side protection: `server/src/routes/index.ts` applies `requireAuth` to all API routes after login/logout/health.
- Client-side protection: `client/src/App.tsx` checks `/api/profile`; unauthenticated users are redirected to `/login` before protected pages render.
- If a user tries to access protected pages (dashboard/tracker/settings etc.) without logging in, the app redirects them back to `/login`.
- Direct API access without a session returns `401` (verified on the deployed app).

## API overview

| Method | Route | Auth | Purpose |
|---|---|---:|---|
| GET | `/api/health` | No | Health check |
| POST | `/api/login` | No | Login with app password |
| POST | `/api/logout` | No | Clear session |
| GET | `/api/applications` | Yes | List applications (filters/search/sort) |
| POST | `/api/applications` | Yes | Create application |
| GET | `/api/applications/:id` | Yes | Get one application |
| PATCH | `/api/applications/:id` | Yes | Update application |
| DELETE | `/api/applications/:id` | Yes | Delete application |
| GET | `/api/dashboard` | Yes | Dashboard stats and priority items |
| POST | `/api/parse` | Yes | Parse job description (Gemini) |
| GET | `/api/profile` | Yes | Get profile |
| PUT | `/api/profile` | Yes | Update profile |

## Setup and installation

### Prerequisites

- Node.js 22+
- npm
- MongoDB Atlas connection string (or a MongoDB URI)

### Install

```bash
git clone https://github.com/ShubhAgarwal-03/Apply-Track.git
cd Apply-Track
npm install
npm install --prefix client
```

### Environment variables

Create a `.env` file in the project root (same level as `package.json`):

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

| Variable | Required | Description |
|---|---:|---|
| `MONGODB_URI` | Yes | MongoDB connection string. Add `/applytrack` before `?` to use a dedicated DB name. |
| `APP_PASSWORD` | Yes | Password used to log into the app. |
| `SESSION_SECRET` | Yes | Long random string used to sign the session cookie. |
| `GEMINI_API_KEY` | No | Gemini API key for AI JD parsing. Manual entry works without it. |
| `PORT` | No | Server port (defaults to `5000`). |
| `NODE_ENV` | No | Set to `production` in deployment (enables secure cookies). |

## Run the application

### Production-like local run

```bash
npm run build
npm start
```

Open http://localhost:5000 and log in with `APP_PASSWORD`.

### Development mode

Terminal 1 (API):

```bash
npm run dev
```

Terminal 2 (client):

```bash
npm run dev:client
```

Open http://localhost:5173.

### Useful commands

```bash
npm run seed       # insert 9 sample applications (skips if data exists)
npm run typecheck  # typecheck server + client
npm run build      # build client for production
```

## Testing and debugging

The major workflows were tested locally:

- `npm run typecheck` — passed.
- `npm run build` — passed (Vite production build generated).
- `npm run seed` — connected to MongoDB Atlas and inserted/validated sample data.
- Auth — login succeeded with correct password; unauthenticated/invalid session returned `401`.
- Applications API — list/get/dashboard/profile returned `200` when authenticated.
- CRUD flow — create → patch → get → delete → verify deleted (`201/200/200/200/404`).
- Validation/error cases — empty create returned `400`; unknown route returned `404`.
- Production serving — `/`, `/tracker`, `/api/health` returned `200` on local production run.
- AI parse — verified after fixing env-key precedence; parse endpoint returned `200` and extracted fields.
- Deployment smoke check — live `/login` loads; protected API routes return `401` without a session.

## Known limitations

- Single-user app (password-based access, no multi-user accounts/roles).
- Gemini parsing requires a valid `GEMINI_API_KEY` and available API quota; manual entry remains available.
- If `MONGODB_URI` has no database name, MongoDB uses the default `test` database.
- `npm audit` reports vulnerable `mongodb/mongoose` and `zod` versions; fixes require breaking major upgrades, so they were not applied during this submission.
- Vite dev server was unstable on a low-RAM machine; production build/run worked reliably.
- Render/Vite builds may need a plan with enough RAM (512 MB can be tight for the client build).

## Screenshots / demo

Live demo: https://apply-track-q57o.onrender.com/login

| Dashboard | Tracker |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Tracker](docs/screenshots/tracker.png) |

## AI development experience (Code0)

I used the **Code0 VS Code extension** (`frigga.code0`) during development to understand issues faster, locate relevant code paths, and assist with debugging/fixes. I treated Code0 suggestions as drafts: for every change, I independently verified behavior by running the app, checking API responses, and/or running typecheck/build before keeping the result.

### Code0 tasks (3–5)

#### 1. Debugged Atlas connection failure
- **How Code0 helped:** Helped inspect the MongoDB Atlas connection failure and pointed to TLS/SRV/IP allowlist (CIDR) as the likely cause.
- **What I independently verified:** I added `103.86.3.0/24` (and later `0.0.0.0/0` for Render access) in Atlas Network Access and reran `npm run seed`.
- **Outcome:** Seed connected successfully and inserted sample applications (`Connected to MongoDB ...`, seed completed).

#### 2. Fixed broken root scripts
- **How Code0 helped:** Identified that root `package.json` scripts were pointing to incorrect `src/...` paths instead of the actual server/client locations.
- **What I independently verified:** I ran the scripts after the fix: `npm run dev`, `npm run start`, `npm run seed`, `npm run typecheck`, and `npm run build`.
- **Outcome:** The project could be started, seeded, typechecked, and built from the repo root.

#### 3. Fixed Gemini key precedence bug
- **How Code0 helped:** Traced why the new `.env` Gemini key was not being used and identified environment-variable precedence/loading behavior as the issue.
- **What I independently verified:** I tested `/api/parse` after the fix and confirmed a valid parse response.
- **Outcome:** `/api/parse` returned `200` and extracted job fields correctly.

#### 4. Fixed deadline/status UX bug
- **How Code0 helped:** Helped locate the deadline logic and UI call sites (`deadline-utils` and deadline badge/table/card/detail components) where status was not considered.
- **What I independently verified:** I ran `npm run typecheck` and `npm run build`, then checked the UI behavior for applications marked as Applied/Offer/Rejected.
- **Outcome:** Closed statuses no longer show misleading “overdue”; the UI shows the status-appropriate label while keeping the deadline date visible.

#### 5. Deployment troubleshooting and auth-flow verification
- **How Code0 helped:** Explained the Render build failure (`Cannot find type definition file for 'vite/client'`) and helped review the authentication flow (password login, signed session cookie, protected API routes, and client-side redirect for unauthenticated users).
- **What I independently verified:** I used the corrected build command `npm install && npm install --prefix client && npm run build` for deployment. I also verified that trying to access protected pages without login redirects back to `/login`, and unauthenticated API requests return `401`.
- **Outcome:** The Render build/deploy succeeded, and the authentication/access-control behavior worked as intended.

## Deployment

The app is deployed on Render as a Node web service.

- Build command: `npm install && npm install --prefix client && npm run build`
- Start command: `npm start`
- Required env vars: `MONGODB_URI`, `APP_PASSWORD`, `SESSION_SECRET`, `NODE_ENV=production`
- Optional env var: `GEMINI_API_KEY`

See [DEPLOY.md](./DEPLOY.md) for the full manual deployment checklist.
