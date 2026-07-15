# Deployment Guide - FinRecovery AI

This document provides step-by-step instructions for deploying the AI-Powered Debt Relief & Financial Recovery Platform for production.

---

## 🏗️ Architecture & Considerations

- **Frontend**: Vite Single Page Application (SPA) deployed to **Vercel**. Configured to rewrite route queries to index for client routing.
- **Backend**: FastAPI ASGI Python web server deployed to **Render** as a Web Service.
- **Database**: SQLite. For local deployment, it runs within the folder. On Render, since the filesystem is ephemeral, we either need a persistent disk mount or should consider migrating to a hosted PostgreSQL database (Render supports PostgreSQL natively). This guide details configuring Render Persistent Disks.

---

## 🎨 Part 1: Backend Deployment (Render)

1. **Sign in to Render** and create a new **Web Service**.
2. **Connect your GitHub Repository**.
3. Configure the following service settings:
   - **Name**: `finrecovery-api`
   - **Runtime**: `Python`
   - **Build Command**: `pip install -r app/requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Root Directory**: `.`
4. Expand the **Advanced** section to add the following **Environment Variables**:
   - `GEMINI_API_KEY`: *(Optional)* Your default system Gemini key.
   - `JWT_SECRET`: A long secure random string.
   - `DATABASE_URL`: `sqlite:////var/data/debtrelief.db` *(Absolute path to database on our mounted disk)*
   - `PYTHON_VERSION`: `3.11.5`
5. **Persistent Disk (Critical for SQLite)**:
   - To prevent database wipes on service restarts, go to the **Disks** section.
   - Click **Add Disk**.
   - **Name**: `sqlite-data`
   - **Mount Path**: `/var/data`
   - **Size**: `1 GB` (More than sufficient for thousands of user profiles)
6. Click **Deploy Web Service**. Render will install requirements, create the database tables automatically on startup, and provide a public HTTPS URL (e.g., `https://finrecovery-api.onrender.com`).

---

## 🌐 Part 2: Frontend Deployment (Vercel)

### Option A: Vercel Dashboard (Recommended)
1. **Sign in to Vercel** and click **Add New** > **Project**.
2. **Import your GitHub Repository**.
3. Configure the following project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Expand the **Environment Variables** section and add:
   - `VITE_API_URL`: `https://finrecovery-api.onrender.com` *(Make sure to omit the trailing slash)*
5. Click **Deploy**. Vercel will build the React bundles and host them on a fast global CDN.

### Vercel Routing Configuration (`vercel.json`)
The repo already includes `client/vercel.json` configured as follows to support SPA client-side routing and prevent 404 errors on browser reloads:
```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ],
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

---

## 🔄 Migrating SQLite to PostgreSQL (Optional)
If you decide to scale the application or run multiple server instances (which prevents SQLite due to concurrent writes / local lockouts), you can seamlessly migrate to PostgreSQL on Render:

1. Create a **Render PostgreSQL database**.
2. Copy the **External Database URL**.
3. Update the `DATABASE_URL` environment variable on your FastAPI Render Web Service:
   - Replace `sqlite:////var/data/debtrelief.db` with `postgresql://user:password@hostname/dbname`.
4. Render automatically manages dependencies since SQLAlchemy translates ORM queries to PostgreSQL. (Note: You may need to run `pip install psycopg2-binary` by adding it to `requirements.txt`).
