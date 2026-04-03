# Finance Dashboard

## Overview

A **role-based financial management** web app: **admin** (full CRUD + users + analytics), **analyst** (read-only records + analytics), **viewer** (summary totals only). The API uses **JWT (Bearer tokens)** and **policy-based RBAC**; data lives in **MongoDB** with **aggregation** for dashboard metrics.

## Features

| Area | Details |
|------|---------|
| **Auth** | Register (defaults to `viewer`), login, JWT access + refresh tokens; optional HTTP-only cookies. |
| **RBAC** | Policies in `user.policy.js` / `record.policy.js`; `authorize(policy, getResource?)` for resource checks. |
| **Records** | Admin: create / update / delete. All roles: list with **type**, **category** (partial, case-insensitive), **date range**, **pagination**. `createdBy` set server-side; cannot be reassigned via update. |
| **Dashboard** | Income, expense, net balance; category totals; monthly trends; last 5 transactions (admin & analyst). Viewers get **summary only**. |
| **Users (admin)** | List, create with role, toggle active (not self). |
| **UI** | React + Vite + Tailwind, sidebar layout, Recharts, responsive, protected + role routes. |

## Tech stack

| Layer | Stack |
|-------|--------|
| API | Node.js, Express 5 |
| Data | MongoDB, Mongoose |
| Auth | JWT (`jsonwebtoken`), bcrypt password hashing |
| Client | React 19, Vite, Tailwind CSS, Axios, React Router, Recharts |

## Assignment criteria (final checklist)

- [x] Modular backend: controllers → services → policies  
- [x] Role-based access (admin / analyst / viewer) enforced on routes  
- [x] Financial records: CRUD, filters, pagination  
- [x] Dashboard APIs: totals, category breakdown, monthly trends, recent transactions  
- [x] Joi validation + global error handler + consistent JSON errors  
- [x] JWT Bearer authentication (not session-only)  
- [x] Frontend: login, role-based dashboards, responsive UI, charts for privileged roles  
- [x] README with setup and API overview  

## API endpoints

Base URL: **`http://localhost:8000/api`** (Vite proxies `/api` → backend in dev).

**Auth** (same handlers as versioned user routes):

| Method | Path | Auth |
|--------|------|------|
| POST | `/auth/login` | No |
| POST | `/auth/register` | No |

**Versioned** (`v1` configurable via `API_VERSION`):

| Method | Path | Roles |
|--------|------|--------|
| GET | `/v1/users/me` | Any |
| GET / POST | `/v1/users` | Admin |
| PATCH | `/v1/users/toggle-status/:userId` | Admin |
| GET | `/v1/records` | Admin, Analyst, Viewer |
| POST / PATCH / DELETE | `/v1/records` … | Admin |
| GET | `/v1/dashboard` | Any (payload scoped by role) |

**Response shapes**

- Success: `{ success, statusCode, message, data }`  
- Error: `{ success: false, statusCode, message, errors: [] }`  

## Default users & demo data

After MongoDB connects, **unless `SKIP_SEED=true`**:

| Role | Email | Password |
|------|--------|----------|
| Admin | `admin@gmail.com` | `Admin@123` |
| Analyst | `analyst@gmail.com` | `Analyst@123` |

If the **`records` collection is empty**, demo transactions are inserted for charts (attributed to the seeded admin). Clear `records` and restart to re-seed.

## Setup

### Prerequisites

- Node.js 18+
- MongoDB (local, Docker, or Atlas)

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then edit MONGODB_URI and JWT secrets
npm run dev
```

API: `http://localhost:8000` — logs show `(API /api/v1)`.

Optional manual admin seed: `npm run seed:admin`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App: `http://localhost:5173` — requests use `/api` (proxied to port 8000).

### Production (frontend)

```bash
cd frontend
npm run build
```

Serve `frontend/dist` behind a reverse proxy; forward `/api` to the Node server (or set `VITE_API_BASE_URL`).

## Environment variables

Create **`backend/.env`** (see **`backend/.env.example`**):

| Variable | Purpose |
|----------|---------|
| `PORT` | HTTP port (default `8000`) |
| `MONGODB_URI` | Full MongoDB URI (Atlas `mongodb+srv://...` or local). DB name `finance-dashboard` is appended when missing. |
| `CORS_ORIGIN` | e.g. `http://localhost:5173` |
| `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET` | JWT signing (long random values in production) |
| `API_VERSION` | Route prefix, default `v1` |
| `LOG_LEVEL` | Morgan format, e.g. `dev` |
| `SKIP_SEED` | `true` to skip default users + demo records |

Restart the backend after changing `.env`.

## Architecture notes

- **Controllers** only handle HTTP; **services** hold business logic; **policies** decide access; **Joi** validates input (`stripUnknown` drops fields like `createdBy` on create). Validated query/params are attached as **`req.validatedQuery`** / **`req.validatedParams`** because **`req.query` is read-only** in Express 5.  
- **JWT**: access token payload includes `_id`, `email`, `name`, `role`; verified with `Authorization: Bearer <token>`.  
- **Dashboard**: `GET /api/v1/dashboard` returns `{ summary }` for viewers; `{ summary, analytics }` for admin/analyst.  

## Design decisions

- **JWT + Bearer** for stateless SPA auth (cookies optional).  
- **MongoDB aggregations** for dashboard metrics and trends.  
- **Policy-based RBAC** so rules stay testable and centralized.  
- **Single dashboard endpoint** with role-shaped responses to keep the client simple while enforcing data minimization for viewers.  

## Project layout

```
Financial Dashboard/
├── backend/
│   ├── scripts/
│   ├── src/
│   │   ├── app.js, server.js, env.js
│   │   ├── config/, middleware/, validation/, utils/
│   │   └── modules/user|record|dashboard/
│   └── package.json
├── frontend/
│   ├── src/ (api, components, pages, context)
│   └── package.json
├── docker-compose.yml    # optional local MongoDB
└── README.md
```

## Security notes

- Rotate default seed passwords and JWT secrets for any public deployment.  
- Restrict `CORS_ORIGIN` in production.  
- Never commit real `.env` files or database credentials to git.  
