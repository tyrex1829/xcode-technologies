# Budget-Aware Expense Tracker

Tech stack: **Express + TypeScript + MongoDB (Mongoose) + JWT + Zod** for the API, **Next.js (App Router) + TypeScript + Tailwind CSS v4** for the UI. Full-stack app to set monthly budgets by category, log expenses quickly, and instantly see if you are over or under budget.

## Why this helps
- Clear monthly snapshot of spending vs. limits to prevent overspending.
- Quick, mobile-friendly expense capture with immediate budget status feedback.
- Simple reports and settings pages so users can control categories and budgets without spreadsheets.

## Tech Stack
- **Backend:** Node.js, Express, TypeScript, MongoDB with Mongoose, JWT auth, Zod validation.
- **Frontend:** Next.js (App Router) with TypeScript and Tailwind CSS v4.
- **Auth:** Email/password with hashed passwords and JWT bearer tokens.

## Project Structure
```
backend/        Express API (TypeScript)
frontend/       Next.js app (Tailwind)
.env.example    Sample environment variables for both apps
```

## Setup (local)
Prereqs: Node 20+, npm, and a running MongoDB instance.

1) **Install**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

2) **Environment variables**
Copy `.env.example` to `.env` (root or per app) and update values:
- `MONGO_URI` - MongoDB connection string.
- `JWT_SECRET` - random secret for JWT signing.
- `PORT` - API port (default 4000).
- `NEXT_PUBLIC_API_BASE_URL` - frontend API base (e.g. `http://localhost:4000/api`).

3) **Run the backend**
```bash
cd backend
npm run dev        # or npm run build && npm start
```

4) **Run the frontend**
```bash
cd frontend
npm run dev
# visit http://localhost:3000
```

5) **Seed basics (optional)**
- Add a few categories in Settings, set budgets for the current month, then add expenses to see dashboard/report updates.

## API Overview
Base URL: `${PORT}/api`

- **Auth**
  - `POST /auth/signup` - `{ email, password, name? }` -> `{ token, user }`
  - `POST /auth/login` - `{ email, password }` -> `{ token, user }`
- **Categories** (auth required)
  - `GET /categories` - list categories for the user
  - `POST /categories` - `{ name, color }`
  - `PUT /categories/:id` - update name/color
  - `DELETE /categories/:id` - deletes category + related budgets/expenses
- **Budgets** (auth required)
  - `GET /budgets?month=YYYY-MM`
  - `POST /budgets` - `{ categoryId, month, limit }` (upsert)
  - `DELETE /budgets/:id`
- **Expenses** (auth required)
  - `GET /expenses?month=YYYY-MM&categoryId=...`
  - `POST /expenses` - `{ categoryId, amount, date }` -> returns `withinBudget` flag
  - `DELETE /expenses/:id`
- **Reports** (auth required)
  - `GET /reports/monthly?month=YYYY-MM` - per-category spent, budget, remaining, overBudget.

Include the bearer token in `Authorization: Bearer <token>` for protected routes.

## Frontend Walkthrough
- **Auth Page:** Tabbed login/signup (email + password). Redirects after success.
- **Dashboard:** Month selector, budget/spend/remaining stats, category cards with progress bars and over-budget badges, floating "Add Expense" button.
- **Expense Modal:** Category dropdown, amount, date picker; shows green/red status from API response.
- **Settings:** Manage categories (add/delete) and month-specific budgets (create/update/delete per category).
- **Reports:** Month selector with table of budget vs. spend and remaining (red when negative).
- **Navigation:** Mobile-friendly bottom nav with quick Add Expense, desktop-friendly header with logout.

## Deployment Notes
- **Backend:** Supply environment vars, build with `npm run build`, start with `npm start`. Connect to your hosted MongoDB (e.g., Atlas).
- **Frontend:** Set `NEXT_PUBLIC_API_BASE_URL` to your deployed API URL before building (`npm run build && npm start`).
- Use HTTPS and strong `JWT_SECRET` in production. Never commit `.env`.

## Deployment on a VM with Docker
- Build images:
  - Backend: `docker build -t budget-backend:latest ./backend`
  - Frontend: `docker build -t budget-frontend:latest ./frontend`
- Create a bridge network: `docker network create budget-net`
- Run backend: `docker run -d --name budget-api --network budget-net -p 4000:4000 -e MONGO_URI=... -e JWT_SECRET=... -e PORT=4000 budget-backend:latest`
- Run frontend: `docker run -d --name budget-web --network budget-net -p 3000:3000 -e NEXT_PUBLIC_API_BASE_URL=http://budget-api:4000/api budget-frontend:latest`
- Check status/logs: `docker ps`, `docker logs budget-api`, `docker logs budget-web`

## CI/CD with GitHub Actions (Docker builds)
Workflow file: `.github/workflows/deploy.yml`
- Validates backend (TypeScript build) and frontend (lint + build).
- Builds Docker images for both services.
- Optional push to GHCR; set secrets:
  - `GHCR_USERNAME` (typically your GitHub username)
  - `GHCR_TOKEN` (a PAT with `write:packages`)
- Example image tags used: `ghcr.io/<owner>/budget-backend:latest`, `ghcr.io/<owner>/budget-frontend:latest`

To deploy from CI to a VM, pull and run images on the VM (after docker login ghcr.io):
```bash
docker pull ghcr.io/<owner>/budget-backend:latest
docker pull ghcr.io/<owner>/budget-frontend:latest
docker network create budget-net || true
docker stop budget-api budget-web 2>/dev/null || true
docker rm budget-api budget-web 2>/dev/null || true
docker run -d --name budget-api --network budget-net -p 4000:4000 -e MONGO_URI=... -e JWT_SECRET=... -e PORT=4000 ghcr.io/<owner>/budget-backend:latest
docker run -d --name budget-web --network budget-net -p 3000:3000 -e NEXT_PUBLIC_API_BASE_URL=http://budget-api:4000/api ghcr.io/<owner>/budget-frontend:latest
```

## Scripts
- Backend: `npm run dev`, `npm run build`, `npm start`
- Frontend: `npm run dev`, `npm run build`, `npm start`, `npm run lint`

## Quick demo steps
1. Start backend + frontend locally.
2. Sign up a new user.
3. Add a couple of categories (e.g., Food, Rent).
4. Set budgets for the current month.
5. Add expenses and see the instant "within/over budget" toast and dashboard updates.
