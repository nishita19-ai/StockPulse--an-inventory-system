# Production Deployment Guide (Free Hosting Platforms)

This guide walks you through deploying the **StockPulse Inventory System** to public free-tier cloud platforms.

## Architecture Architecture

- **Database**: **Neon PostgreSQL** (neon.tech)
- **Backend API**: **Render** (render.com)
- **Frontend SPA**: **Vercel** (vercel.com)

---

## Step 1: Commit and Push Code to GitHub (Prerequisite)

Before starting the deployment, you must push your local code repository to a GitHub repository:
1. Initialize git and commit your files:
   ```bash
   git init
   git add .
   git commit -m "feat: complete inventory system with testing, CI/CD, and premium design"
   ```
2. Create a new repository on GitHub (e.g. `inventory-system`).
3. Link and push your code:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/inventory-system.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 2: Set Up Free serverless PostgreSQL on Neon

1. Register for a free account at **[Neon](https://neon.tech)**.
2. Create a new project named `stockpulse-db`. Select **PostgreSQL 15** or **16**.
3. Once the database is ready, you will see a **Connection String** dashboard.
4. Copy the connection string. It will look like this:
   `postgresql://yourusername:yourpassword@ep-cool-snowflake-1234.us-east-2.aws.neon.tech/neondb?sslmode=require`

---

## Step 3: Deploy the Backend API on Render

1. Register for a free account at **[Render](https://render.com)**.
2. Click **New > Web Service**.
3. Under "Connect a repository", select your GitHub repository.
4. Set the following parameters:
   - **Name**: `stockpulse-backend`
   - **Region**: Select the closest region to you (e.g., Singapore, Oregon, Frankfurt)
   - **Branch**: `main` (or `master`)
   - **Runtime**: `Docker`
   - **Docker Context Path**: `./backend`
   - **Dockerfile Path**: `./backend/Dockerfile`
   - **Instance Type**: `Free`
5. Click **Advanced** and add the following **Environment Variables**:
   - `DATABASE_URL`: *[Paste your Neon Connection String]*
   - `POSTGRES_USER`: `postgres` (placeholder)
   - `POSTGRES_PASSWORD`: `postgrespassword` (placeholder)
   - `POSTGRES_DB`: `inventory_db` (placeholder)
6. Click **Create Web Service**.
7. Once deployed (may take 2–3 minutes to build the Docker image), Render will show a public URL in the top-left (e.g. `https://stockpulse-backend.onrender.com`). **Copy this URL**.

---

## Step 4: Run Migrations on the Neon Database

Now, your database tables need to be created on Neon. You can run Alembic migrations from your local terminal:
1. Temporarily open your local `.env` file in the root folder.
2. Replace `DATABASE_URL` with your **Neon Connection String**.
3. Run the migrations:
   ```bash
   make migrate
   ```
4. Seed mock data to your live database:
   ```bash
   make seed
   ```
5. **CRITICAL**: Revert your local `.env` file to its original settings so you don't overwrite your cloud database during local development.

---

## Step 5: Deploy the Frontend SPA on Vercel

1. Register for a free account at **[Vercel](https://vercel.com)**.
2. Click **Add New > Project**.
3. Connect your GitHub repository.
4. Configure the Vite project details:
   - **Framework Preset**: Select `Vite` (usually auto-detected)
   - **Root Directory**: `frontend`
5. Expand **Environment Variables** and add:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://stockpulse-backend.onrender.com` (Your Render backend URL)
6. Click **Deploy**.
7. In less than a minute, Vercel will build your React application and provide you with a public URL (e.g. `https://inventory-system-six.vercel.app`).

---

## Step 6: Verify the Live Deployment

1. Open your Vercel public URL.
2. Navigate to **Customers** and click **Add Customer**. Fill out a new customer (e.g., `tester@example.com`).
3. Verify they show up in the table. (This confirms frontend-to-backend and backend-to-Neon connectivity is functional!).
