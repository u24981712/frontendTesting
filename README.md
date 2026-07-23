# Task Console (Frontend)

A plain HTML/CSS/JS front end for testing the Express Test API. No build step,
no framework — just three files you can host anywhere that serves static files.

## Files

- `index.html` — page structure
- `style.css` — styling
- `script.js` — API calls, connection status, task rendering

## Run locally

Just open `index.html` in a browser, or serve it with any static server:

```bash
npx serve .
```

Then paste your backend's URL (e.g. `http://localhost:3000` or your Render
URL) into the **API base URL** field and click **Connect**.

## Deploying with auto-deploy on GitHub push

Both Vercel and Netlify will redeploy automatically every time you push to
your GitHub repo — no extra config needed for a plain static site like this.

### Option A: Vercel

1. Push this folder to a GitHub repo (can be the same repo as your backend,
   in a `frontend/` subfolder, or its own repo).
2. Go to [vercel.com](https://vercel.com) → **Add New** → **Project**.
3. Import the GitHub repo.
4. Framework preset: choose **Other** (it's static HTML, no build needed).
   - If the frontend is in a subfolder, set **Root Directory** to that folder.
   - Build command: leave blank.
   - Output directory: leave blank (or `.`).
5. Click **Deploy**. You'll get a URL like `https://your-app.vercel.app`.
6. From now on, every `git push` to your main branch auto-redeploys.

### Option B: Netlify

1. Push to GitHub (same as above).
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import an
   existing project**.
3. Connect the repo.
4. Build command: leave blank. Publish directory: `.` (or your subfolder).
5. Deploy. Netlify also auto-redeploys on every push.

## Connecting to your Render backend

1. Open your deployed frontend URL.
2. In the **API base URL** field, paste your Render URL, e.g.
   `https://renderapitest-6o04.onrender.com` (no trailing slash needed).
3. Click **Connect**. The status dot in the top bar turns green once it can
   reach `/health`, and shows the response time in ms.
4. The URL is saved in your browser (`localStorage`), so you won't need to
   re-enter it next time you open the page on the same device.

## Before a live demo

Render's free tier spins down after ~15 minutes idle, so the first request
can take 30-60 seconds to wake it up. To avoid that happening mid-demo:

- Open the frontend (or just visit `https://your-app.onrender.com/health`
  directly) a couple of minutes before you present. The page also pings
  `/health` automatically every 20 seconds once connected, so once it's
  awake, the status dot will stay green.
- If the dot is amber/red right before your demo, wait ~30-60 seconds and
  it should turn green.

## CORS note

This frontend will be on a different domain than your API, so make sure
your Express backend has CORS enabled. The `express-test-api` project from
earlier already includes this:

```js
const cors = require("cors");
app.use(cors());
```

If you deploy the frontend to its final domain and start seeing CORS errors
in the browser console, double check the backend is actually running that
`cors()` middleware and that you redeployed it after any changes.
