# Indian Markets Screener

A screener dashboard for Nifty 50 stocks and Indian mutual funds. Live data from
Yahoo Finance (quotes/fundamentals, ~15-20min delayed), NSE (official Nifty 50
constituent list), and AMFI (official mutual fund NAV feed). Not investment
advice — see the in-app Methodology page.

## Local development

```
cd server && npm install && npm start     # http://localhost:4100 (API)
cd client && npm install && npm run dev   # http://localhost:5180 (dev server, proxies /api)
```

For a production-style local run (single port, matches what's deployed):

```
cd client && npm install && npm run build
cd ../server && npm install && npm start  # serves client/dist + API on :4100
```

## Deploying to Render.com (free tier)

1. Create a GitHub account if you don't have one: https://github.com/signup
2. Create a new **empty** GitHub repository (no README/license) — e.g. `investment-dashboard`.
3. From this folder, push this code to it:
   ```
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git branch -M main
   git push -u origin main
   ```
4. Create a Render account (free, no card needed): https://dashboard.render.com/register
5. In Render: **New > Blueprint**, connect your GitHub account, select this repo.
   Render will read `render.yaml` and configure the service automatically.
   (If you'd rather set it up manually instead of via Blueprint: **New > Web Service**,
   select the repo, set Build Command to
   `cd client && npm install && npm run build && cd ../server && npm install` and
   Start Command to `cd server && npm start`.)
6. Click **Deploy**. First build takes a few minutes. You'll get a public URL like
   `https://indian-markets-screener.onrender.com`.

**Free tier note:** the service sleeps after ~15 minutes with no traffic and takes
~30-60s to wake up on the next visit — normal for Render's free tier, not a bug.

## Architecture

- `server/` — Express API, no database. Fetches + caches live data in memory,
  refreshes stocks every 20 min and funds every 6 hours in the background.
  Serves the built React app as static files from `client/dist`.
- `client/` — React + TypeScript + Tailwind, built with Vite.
