# XDEV Club

The official website and admin console for **XDEV Club**, a student-run software collective.

The public site is a motion-led editorial experience built around a scroll-reactive spiral carousel, a story page, the event calendar, and the team roster. The admin console manages members, events, attendance, notifications, and ownership transfer.

**Live site:** [xdev-club.onrender.com](https://xdev-club.onrender.com)  
**API:** [xdev-club-api.onrender.com](https://xdev-club-api.onrender.com)  
**Health check:** [xdev-club-api.onrender.com/health](https://xdev-club-api.onrender.com/health)

![XDEV Club landing page](docs/landing.png)

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Motion, Lenis, Radix UI |
| Backend | FastAPI, SQLAlchemy 2, Pydantic Settings |
| Database | Supabase Postgres |
| Auth | JWT in an HttpOnly cookie, Argon2 password hashing |
| Storage | Supabase Storage (`members`, `events`, `id-cards` buckets) |
| Email | SMTP for ownership-transfer invitations and event reminders |
| Deployment | Render Blueprint: one Python web service + one static site |

---

## Features

### Public

- **Landing reel** — an orbiting, scroll-reactive spiral carousel with 12 showcase images/videos.
- **Reduced-motion fallback** — a static grid, with an in-site **Motion: On / Off** toggle so the carousel can still run on systems that report reduced motion.
- **Story page** — the club's origin story and editorial sections.
- **Team roster** — active members, past members, and shareable member profiles at `/m/:id`.
- **Events** — upcoming/past listings, event detail pages, public registration, and QR check-in.
- **Admin login** — single-admin authentication.

### Admin console

- Dashboard and event/member overview.
- Member CRUD, profile photos, and generated ID cards.
- Event CRUD, cover images, attendance, and check-in links.
- Notifications.
- Ownership transfer by email invitation.

---

## Project structure

```text
XDEV_CLUB/
├─ frontend/
│  ├─ src/
│  │  ├─ pages/site/          Public pages (Home, Story, Team, Events)
│  │  ├─ pages/               Admin and standalone flows
│  │  ├─ components/site/     Navigation, footer, carousel, motion primitives
│  │  ├─ features/            API hooks and feature modules
│  │  ├─ hooks/               Lenis, scene progress, motion preference
│  │  └─ assets/showcase/     Landing reel images and videos
│  └─ package.json
├─ backend/
│  ├─ app/
│  │  ├─ routers/             Auth, members, events, notifications, ownership
│  │  ├─ services/            Business logic
│  │  ├─ models/              SQLAlchemy models
│  │  ├─ schemas/             Pydantic schemas
│  │  ├─ core/                Config, security, storage, reminders
│  │  └─ scripts/             Bootstrap and one-off maintenance scripts
│  ├─ tests/
│  ├─ pyproject.toml
│  └─ requirements.txt        Generated for Render
├─ docs/
├─ render.yaml
└─ README.md
```

---

## Local development

### Prerequisites

- **Node.js 22.12+** (24 LTS recommended; Render uses `24.22.1`)
- **Python 3.13+**
- **[uv](https://docs.astral.sh/uv/)** for the backend
- A Supabase project with Postgres and the storage buckets below

### 1. Backend

```bash
cd backend
uv sync
cp .env.example .env
```

Fill `backend/.env` with your Supabase connection string and secrets. Then create the tables and the first admin:

```bash
uv run python -m app.scripts.admin_bootstrap
```

Start the API:

```bash
uv run uvicorn app.main:app --reload --port 8000
```

- API: `http://localhost:8000`
- Interactive docs: `http://localhost:8000/docs`
- Health: `http://localhost:8000/health`

> `admin_bootstrap` only creates an admin when the `admins` table is empty. If an admin already exists, the script skips it, and changing `ADMIN_*` in `.env` will not reset the existing account.

### 2. Frontend

```bash
cd frontend
npm ci
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

Start Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

### 3. Showcase media

The landing carousel auto-loads files from `frontend/src/assets/showcase/`:

```text
01hackathon.webp
02cats.webp
03video.mp4
...
12woman.webp
```

Add a new image or video with a numeric prefix and it appears automatically. Titles come from the filename, with optional overrides in `frontend/src/features/public/content.js` (`showcaseTitles`).

---

## Environment variables

### Backend (`backend/.env`)

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | SQLAlchemy URL, e.g. `postgresql+psycopg://...` |
| `ADMIN_NAME` | Yes | Used only by the first admin bootstrap |
| `ADMIN_EMAIL` | Yes | Admin login email |
| `ADMIN_PASSWORD` | Yes | Used only by the first admin bootstrap |
| `JWT_SECRET_KEY` | Yes | At least 32 characters |
| `JWT_EXPIRES_MINUTES` | No | Default `1440` (24 hours) |
| `CORS_ORIGINS` | Yes | JSON array of allowed frontend origins |
| `SUPABASE_PROJECT_URL` | Uploads | `https://<project-ref>.supabase.co` |
| `SUPABASE_SECRET_KEY` | Uploads | Server-side only; never expose to the frontend |
| `SUPABASE_PHOTOS_BUCKET` | No | Default `members` |
| `SUPABASE_ID_CARDS_BUCKET` | No | Default `id-cards` |
| `SUPABASE_EVENTS_BUCKET` | No | Default `events` |
| `SMTP_HOST` / `SMTP_PORT` | Email | SMTP server and port |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | Email | SMTP credentials |
| `SMTP_FROM` | Email | Sender address |
| `FRONTEND_BASE_URL` | Email links | Public frontend URL |
| `INVITE_EXPIRY_HOURS` | No | Default `48` |
| `REGISTRATION_RATE_LIMIT_PER_MIN` | No | Default `10` |
| `REMINDERS_ENABLED` | No | Default `true` |
| `REMINDER_INTERVAL_SECONDS` | No | Default `300` |

`CORS_ORIGINS` is parsed as JSON, for example:

```env
CORS_ORIGINS=["http://localhost:5173","http://localhost:4173"]
```

### Frontend

| Variable | Required | Notes |
|---|---|---|
| `VITE_API_URL` | Yes | API origin, without `/api` |

Example:

```env
VITE_API_URL=http://localhost:8000
```

On Render this is set at build time to the deployed API URL.

---

## Database and Supabase

The app uses **Supabase Postgres** plus three storage buckets:

| Bucket | Visibility | Purpose |
|---|---|---|
| `members` | Public | Member profile photos |
| `events` | Public | Event covers and photos |
| `id-cards` | Private | Generated ID cards, served via signed URLs |

### Direct vs. pooler connection

- **Local development** can use the direct Supabase connection string:
  ```text
  postgresql+psycopg://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres?sslmode=require
  ```
- **Render** should use the **Session Pooler** (IPv4):
  ```text
  postgresql+psycopg://postgres.<project-ref>:<url-encoded-password>@aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require
  ```

Supabase's direct `db.<project-ref>.supabase.co` host is IPv6-only. Render free instances do not provide IPv6 egress, so the direct URL fails there. Use the pooler URL instead. URL-encode special characters in the password (`@` → `%40`, `:` → `%3A`, `/` → `%2F`).

---

## Deployment (Render)

The repository includes `render.yaml` for a Render Blueprint with two services:

| Service | Type | URL |
|---|---|---|
| `xdev-club-api` | Python web service, free plan, Singapore | `https://xdev-club-api.onrender.com` |
| `xdev-club` | Static site, global CDN | `https://xdev-club.onrender.com` |

The frontend is built with `npm ci && npm run build` and served from `dist`. A rewrite sends every route to `index.html` so React Router handles direct URLs such as `/events` and `/team`.

The backend is built with `pip install -r requirements.txt` and started with:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### Required Render secrets

When creating the Blueprint, Render prompts for:

- `DATABASE_URL` — use the Supabase **Session Pooler** URL.
- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `JWT_SECRET_KEY`

### Optional Render variables

Add these on the backend service when needed:

- `SUPABASE_SECRET_KEY` — enables photo/cover/ID-card uploads.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM` — enables ownership invitations and reminder emails.

### Pinned URLs

`render.yaml` pins:

- `CORS_ORIGINS` → `["https://xdev-club.onrender.com"]`
- `FRONTEND_BASE_URL` → `https://xdev-club.onrender.com`
- `VITE_API_URL` → `https://xdev-club-api.onrender.com`

If you rename either Render service, update these values and redeploy.

### SEO and security headers

The static site ships `robots.txt`, `sitemap.xml`, a 1280×720 Open Graph image, app icons, and a manifest with the correct `application/manifest+json` content type. `render.yaml` also sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, and HSTS headers on every route.

The HTML includes Organization/WebSite structured data, and event detail pages add Event structured data at runtime.

### Auto-deploy

Both services auto-deploy on every push to `master`. Pushing a README-only change therefore rebuilds both services, which is harmless but takes a few minutes.

### Free-plan notes

- Free web services sleep after inactivity. The first request can take 30–60 seconds while the service wakes.
- The in-process reminder task only runs while the backend is awake. For reliable scheduled emails, run the API on a paid always-on instance or move reminders to a scheduled job.

---

## Backend dependency lock

`backend/requirements.txt` is generated from `uv.lock` for Render. Regenerate it after changing backend dependencies:

```bash
cd backend
uv export --format requirements-txt --no-hashes --no-dev --no-emit-project --locked -o requirements.txt
```

---

## Commands

### Frontend

```bash
cd frontend
npm run dev      # Vite dev server on 5173
npm run build    # production build to dist/
npm run lint     # oxlint
```

### Backend

```bash
cd backend
uv sync                       # install dependencies
uv run pytest                 # tests use in-memory SQLite; no secrets needed
uv run uvicorn app.main:app --reload --port 8000
```

### Useful one-off backend scripts

```bash
cd backend
uv run python -m app.scripts.admin_bootstrap
uv run python -m app.scripts.create_events_tables
uv run python -m app.scripts.migrate_member_fields
```

---

## Motion and reduced motion

The landing carousel is the site's signature element, so **full motion is the default**, even when the operating system reports `prefers-reduced-motion: reduce`.

- When the OS reports reduced motion, the nav shows **Motion: On** ↔ **Motion: Off**.
- **Motion: Off** switches the landing page to the static grid.
- The preference is stored in `localStorage` under `xdev-motion-v2`.
- The site also sets `data-motion="full"` on `<html>` so CSS reduced-motion rules can be overridden deliberately.

This behavior lives in:

- `frontend/src/hooks/motionPreference.jsx`
- `frontend/src/hooks/useSiteReducedMotion.js`
- `frontend/src/components/site/SiteNav.jsx`
- `frontend/src/components/site/ShowcaseFlythrough.jsx`

---

## API overview

| Prefix | Purpose |
|---|---|
| `/api/auth` | Admin login, logout, current session |
| `/api/members` | Public roster, member profiles, admin member CRUD, photos, ID cards |
| `/api/events` | Public events, event detail, registration |
| `/api/check-in` | QR check-in flows |
| `/api/admin/events` | Admin event CRUD, attendance |
| `/api/notifications` | Admin notifications |
| `/api/ownership` | Single-admin ownership transfer |

Full interactive documentation is available at `/docs` when the backend is running.

---

## Troubleshooting

### The landing page shows a grid instead of the carousel

Check the nav for **Motion: On / Off**.

- If it says **Motion: Off**, click it once.
- If the control is not shown, the browser is not reporting reduced motion and the carousel should render.
- The static grid is the intentional fallback, not a build failure.

### Render API returns a CORS error

`CORS_ORIGINS` must contain the exact frontend origin, including the scheme and without a trailing slash:

```env
CORS_ORIGINS=["https://xdev-club.onrender.com"]
```

### Render can't connect to the database

Use the Supabase **Session Pooler** URL, not the direct `db.<project-ref>.supabase.co` host. The direct host is IPv6-only.

### Admin login returns 401

`ADMIN_EMAIL` / `ADMIN_PASSWORD` only create the **first** admin. If the `admins` table already contains a row, the bootstrap script skips it and the `.env` values are not applied. Log in with the existing admin credentials, or update the existing row's password hash.

### The first Render request is slow

The free web service is waking from sleep. Subsequent requests are fast until it idles again.

---

## Credits

Built and maintained by **XDEV Club**.
