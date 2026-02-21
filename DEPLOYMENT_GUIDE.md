# ZedChat - Deployment Guide

## Overview
This guide helps you deploy the **ZedChat** application:
- **Frontend**: React app deployed to GitHub Pages
- **Backend**: Node.js/Express API deployed to Railway

---

## Step 1: Deploy Frontend to GitHub Pages

### Prerequisites
- GitHub account
- Project pushed to GitHub on `main` branch

### Steps
1. **Push code to GitHub** (if not already done):
   ```bash
   git add .
   git commit -m "Initial commit with ZedChat frontend and backend"
   git push -u origin main
   ```

2. Go to your GitHub repo → **Settings** → **Pages**

3. Under "Source", select **"Deploy from a branch"** (or **GitHub Actions**)

4. Branch: select `gh-pages` (will be created after first deploy)

5. Wait for GitHub Actions to complete (check **Actions** tab)

6. Your frontend will be live at:
   ```
   https://<username>.github.io/streamify-video-calls-master/
   ```

---

## Step 2: Deploy Backend to Railway

### Prerequisites
- Railway account (https://railway.app) - free tier available
- Backend environment variables ready

### Steps

1. **Sign up on Railway.app** and link GitHub

2. **Create a New Project** → **Deploy from GitHub repo**

3. Select this repo (`streamify-video-calls-master`)

4. Select the deploy option (will prompt to deploy the detected backend)

5. **Add Environment Variables** in Railway dashboard:
   - Go to **Variables** tab
   - Add these variables:
     ```
     MONGODB_URI=<your-mongodb-url>
     JWT_SECRET_KEY=<generate-a-random-secret>
     STREAM_API_KEY=<your-stream-io-api-key>
     STREAM_API_SECRET=<your-stream-io-api-secret>
     NODE_ENV=production
     ```

6. **Set PORT** to `5002` (or let Railway auto-assign and note the public URL)

7. Once deployed, Railway will give you a public URL like:
   ```
   https://<project-name>.up.railway.app
   ```

---

## Step 3: Connect Frontend to Backend

### Update Frontend API URL

1. Open `frontend/src/lib/axios.js`

2. Update the `BASE_URL` to use your Railway backend URL:
   ```javascript
   const TUNNEL_API = import.meta.env.VITE_TUNNEL_API || "https://<your-railway-url>";
   const BASE_URL = import.meta.env.MODE === "development"
     ? (TUNNEL_API || "http://localhost:5002") + "/api"
     : (import.meta.env.VITE_API_URL || "https://<your-railway-url>") + "/api";
   ```

3. Update `frontend/.env` (optional, for local dev):
   ```
   VITE_TUNNEL_API=https://<your-railway-url>
   VITE_API_URL=https://<your-railway-url>
   ```

### Update Backend CORS

1. Open `backend/src/server.js`

2. Update `allowedOrigins` to include your GitHub Pages URL:
   ```javascript
   const allowedOrigins = new Set([
     "http://localhost:5173",
     "https://k2lt3mlh-5173.inc1.devtunnels.ms",
     "https://k2lt3mlh-5002.inc1.devtunnels.ms",
     "https://<username>.github.io",  // GitHub Pages frontend
     "https://<username>.github.io/streamify-video-calls-master/",
   ]);
   ```

3. Push changes to GitHub:
   ```bash
   git add .
   git commit -m "Update API URLs for production deployment"
   git push
   ```

4. GitHub Pages and Railway will automatically redeploy

---

## Step 4: Verify Everything Works

1. **Open your frontend URL:**
   ```
   https://<username>.github.io/streamify-video-calls-master/
   ```

2. **Create a test account** and sign up

3. **Check metadata is saved:**
   - Go to Browser DevTools → Network tab
   - Look for POST request to `/api/userdata/snapshots`
   - Should return `201 Created`

4. **Check backend logs** in Railway dashboard

---

## Environment Variables Summary

### Backend (.env)
```
PORT=5002
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/zedchat
JWT_SECRET_KEY=your-super-secret-key-here
STREAM_API_KEY=xxxxx
STREAM_API_SECRET=xxxxx
NODE_ENV=production
```

### Frontend (.env)
```
VITE_TUNNEL_API=https://<your-railway-url>
VITE_API_URL=https://<your-railway-url>
```

---

## Getting Stream.io API Keys

1. Sign up at https://getstream.io
2. Create a new app
3. Copy **API Key** and **API Secret** from the dashboard
4. Add to Railway environment variables

---

## Getting MongoDB Connection String

1. Sign up at https://www.mongodb.com/cloud/atlas (free tier)
2. Create a cluster
3. Create a database user
4. Get the connection string (URI)
5. Update in Railway environment variables

---

## Troubleshooting

### "502 Bad Gateway" on Frontend
- Backend URL in frontend is incorrect → update `.env`
- Backend not responding → check Railway logs

### CORS errors in browser console
- Backend `allowedOrigins` doesn't include frontend URL → update `server.js`
- Restart backend after updating CORS

### Metadata not saving
- Backend database not connected → check MongoDB URI in Railway
- API endpoint not called → check frontend network requests

---

## Quick Redeploy After Changes

Frontend (automatic via GitHub):
```bash
git add .
git commit -m "Description of changes"
git push
```

Backend (automatic on push if linked to GitHub):
```bash
git add .
git commit -m "Description of changes"
git push
# Railway will auto-redeploy
```

---

## Support
For issues, check:
- GitHub Actions logs (for frontend build errors)
- Railway logs (for backend runtime errors)
- Browser DevTools console (for frontend errors)
