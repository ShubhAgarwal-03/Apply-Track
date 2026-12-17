# Deploying ApplyTrack to Render

The repository root **is** this `applytrack` folder. Do not create the repo in the
parent `frigga-labs` folder — that folder also contains a Python `.venv` and a stray
empty `package-lock.json` that are unrelated to this app.

## 1. Push to GitHub

Create an **empty** repository on GitHub first (no README, no `.gitignore`, no license —
GitHub would create files that conflict with the push). Then, from this folder:

```powershell
cd D:\codes3-apne\frigga-labs\applytrack
git init
git add .
git commit -m "Initial ApplyTrack"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Confirm the secret file is not being committed:

```powershell
git check-ignore -v .env
```

It should print the matching rule from `.gitignore` (`.env`). If it prints nothing,
stop and fix `.gitignore` before pushing.

Note: `client/dist` and all `node_modules` are gitignored and will be recreated by
Render during the build. The two lockfiles **should** be committed:
`package-lock.json` and `client/package-lock.json`.

## 2. MongoDB Atlas

Network Access must allow `0.0.0.0/0` (done), because Render does not have fixed
outbound IPs.

## 3. Render Web Service

Render Dashboard → **New +** → **Web Service** → connect the GitHub repo.

| Setting | Value |
|---|---|
| Root Directory | leave blank (repo root is `applytrack`) |
| Runtime | Node |
| Node version | `22` (read from `.nvmrc`) |
| Build command | `npm install && npm install --prefix client && npm run build` |
| Start command | `npm start` |
| Plan | **1 GB RAM or more** — the 512 MB plan can OOM during the Vite build |

### Environment variables

Add these under **Environment** in Render:

| Key | Value |
|---|---|
| `MONGODB_URI` | Your Atlas SRV connection string. Add `/applytrack` before the `?` to use a dedicated database; leaving it unchanged uses MongoDB's default `test` database. |
| `APP_PASSWORD` | Same password you use locally. |
| `SESSION_SECRET` | A long random string. |
| `GEMINI_API_KEY` | Copy the current working value from `applytrack/.env`. |
| `NODE_ENV` | `production` |

Do **not** set `PORT` — Render supplies it automatically.

`NODE_ENV=production` enables secure cookies, so use the HTTPS `onrender.com` URL.
The Windows `GEMINI_API_KEY` variable on your machine does not exist on Render, so
the value you paste into the dashboard is the one that will be used.

## 4. Verify the deployment

1. Wait for the log line `Server running on http://localhost:10000` (or similar).
2. Open `https://<your-service>.onrender.com` — the login page should load.
3. Log in with `APP_PASSWORD`.
4. Check `https://<your-service>.onrender.com/api/health` → `{"status":"ok"}`.
5. Open `/tracker` directly in the browser to confirm SPA deep links work.

The database starts empty on a fresh database name. You can add applications through
the UI, or run `npm run seed` locally against the same Atlas database if you want the
9 sample rows.

## Why no `render.yaml`?

You're creating the service manually in the dashboard. A `render.yaml` blueprint would
ask Render to create/overwrite a service from the repo and can conflict with a service
you already configured by hand. These settings are the source of truth instead.
