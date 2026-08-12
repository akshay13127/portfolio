# Akshaya Kumar — Developer Portfolio v2
## Django + React + TypeScript + Tailwind + Framer Motion

**Completely rebuilt v2** — single consistent codebase, all bugs fixed.

---

## WHAT'S INCLUDED

```
portfolio/
├── backend/
│   ├── portfolio_api/       ← Django settings + root URLs + WSGI
│   ├── projects/            ← Project, Tag, Update models + full REST API
│   ├── auth_app/            ← GitHub OAuth2 → JWT (zero extra dependencies)
│   ├── tracker/             ← Private 28-day build tracker (owner only)
│   │   └── management/commands/seed_tracker.py
│   ├── manage.py
│   ├── requirements.txt
│   ├── Procfile             ← Railway deployment
│   ├── railway.toml
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── App.tsx
    │   ├── main.tsx
    │   ├── index.css
    │   ├── lib/api.ts           ← All API calls (matches backend exactly)
    │   ├── store/auth.ts        ← Zustand auth store
    │   ├── types/index.ts
    │   ├── pages/
    │   │   ├── pages.tsx        ← Home, Projects, ProjectDetail, Updates
    │   │   ├── AdminPage.tsx    ← Owner-only dashboard
    │   │   └── AuthCallbackPage.tsx
    │   └── components/
    │       ├── layout/          ← Navbar, Hero, UpdatesTicker
    │       ├── projects/        ← ProjectCard (3D tilt), ProjectFilters
    │       ├── admin/           ← ProjectForm (add/edit/delete)
    │       ├── tracker/         ← DailyTracker (28-day kanban)
    │       └── ui/              ← CustomCursor
    ├── package.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── tsconfig.json
    ├── vercel.json
    └── .env.example
```

---

## API ROUTES (all verified consistent)

```
GET  /auth/github/              → Redirect browser to GitHub OAuth
GET  /auth/github/callback/     → Receive code, issue JWT, redirect to React
GET  /auth/me/                  → Current user info (requires JWT)
POST /auth/refresh/             → Refresh access token

GET/POST        /api/projects/          → List / Create projects
GET/PATCH/DEL   /api/projects/{slug}/   → Detail / Edit / Delete
GET/POST        /api/tags/              → List / Create tags
GET/POST        /api/updates/           → Public feed list / Post update
DELETE          /api/updates/{id}/      → Delete update

GET/POST        /api/tracker/daily/     → Owner-only tracker (requires JWT + is_staff)
PATCH           /api/tracker/daily/{id}/→ Update tracker item status
```

---

## STEP 1 — Create GitHub OAuth App

1. Go to **https://github.com/settings/developers** → **New OAuth App**
2. Set these fields:

   **For local development:**
   - Homepage URL: `http://localhost:5173`
   - Callback URL: `http://localhost:8000/auth/github/callback/`

   **For production (add later or create separate app):**
   - Homepage URL: `https://your-vercel-app.vercel.app`
   - Callback URL: `https://your-railway-app.up.railway.app/auth/github/callback/`

3. Copy the **Client ID** and generate a **Client Secret**

---

## STEP 2 — Cloudinary (free image uploads)

1. Sign up at **https://cloudinary.com** (free: 25 GB)
2. Dashboard → copy **Cloud Name**, **API Key**, **API Secret**
3. *(Optional in dev — images will save to local `/media/` if Cloudinary not configured)*

---

## STEP 3 — Backend Local Setup

```bash
cd backend

# 1. Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create your .env file
cp .env.example .env

# 4. Edit .env — fill in these values:
nano .env  # or open in your editor
```

**Your `.env` should look like:**
```env
DEBUG=True
SECRET_KEY=run-this-to-generate: python -c "import secrets; print(secrets.token_hex(32))"
ALLOWED_HOSTS=localhost,127.0.0.1
GITHUB_CLIENT_ID=your_github_oauth_client_id
GITHUB_CLIENT_SECRET=your_github_oauth_client_secret
OWNER_GITHUB_USERNAME=akshayawankhade0
FRONTEND_URL=http://localhost:5173
DATABASE_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

```bash
# 5. Run database migrations
python manage.py migrate

# 6. Start the backend
python manage.py runserver
# → Django running at http://localhost:8000
# → Test it: http://localhost:8000/api/projects/  (should return {"count":0,"results":[]})
```

---

## STEP 4 — Frontend Local Setup

```bash
# In a new terminal
cd frontend

# 1. Install dependencies
npm install

# 2. Create .env (leave VITE_API_URL empty — Vite will proxy to localhost:8000)
echo "VITE_API_URL=" > .env

# 3. Start dev server
npm run dev
# → React running at http://localhost:5173
```

---

## STEP 5 — First Login + Seed Tracker

1. Open **http://localhost:5173**
2. Click **Login** in the navbar → GitHub OAuth flow runs
3. You'll be redirected back to `/admin` automatically
4. Now seed your 28-day tracker:

```bash
# In the backend terminal (venv active)
python manage.py seed_tracker
# → "Done. Created 28 new tracker entries for akshayawankhade0."
```

5. Go to **Admin → Daily Tracker** — all 28 projects are there
6. Click the status icon on any card to cycle: Planned → In Progress → Done → Skipped

---

## STEP 6 — Deploy Backend to Railway (Free)

### 6a. Create Railway project
1. Sign up at **https://railway.app**
2. **New Project** → **Deploy from GitHub Repo** → select your repo
3. Set **Root Directory** to `backend`

### 6b. Add PostgreSQL
1. In your Railway project → **+ New** → **Database** → **PostgreSQL**
2. Railway auto-injects `DATABASE_URL` into your service

### 6c. Set Environment Variables
In Railway → your backend service → **Variables**, add:

```
DEBUG=False
SECRET_KEY=<generate: python -c "import secrets; print(secrets.token_hex(32))">
ALLOWED_HOSTS=your-app.up.railway.app
GITHUB_CLIENT_ID=<from step 1>
GITHUB_CLIENT_SECRET=<from step 1>
OWNER_GITHUB_USERNAME=akshayawankhade0
FRONTEND_URL=https://your-vercel-app.vercel.app
CORS_ALLOWED_ORIGINS=https://your-vercel-app.vercel.app
CLOUDINARY_CLOUD_NAME=<from step 2>
CLOUDINARY_API_KEY=<from step 2>
CLOUDINARY_API_SECRET=<from step 2>
```

### 6d. Deploy
Railway reads `Procfile` which runs:
```
python manage.py migrate && python manage.py collectstatic && gunicorn ...
```
This runs automatically on every push.

### 6e. Seed tracker on Railway
In Railway → your service → **Shell**:
```bash
python manage.py seed_tracker
```

### 6f. Update GitHub OAuth callback URL
Go back to your GitHub OAuth App settings and update:
- Callback URL: `https://your-railway-app.up.railway.app/auth/github/callback/`

---

## STEP 7 — Deploy Frontend to Vercel (Free)

1. Sign up at **https://vercel.com**
2. **New Project** → Import your GitHub repo
3. Set **Root Directory** to `frontend`
4. **Framework Preset**: Vite (auto-detected)
5. Add **Environment Variable**:
   ```
   VITE_API_URL=https://your-railway-app.up.railway.app
   ```
6. **Deploy** → Vercel gives you a free `.vercel.app` domain

### After deploy, update backend CORS:
In Railway, update `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` with your real Vercel URL.

---

## FEATURES

### Public (everyone)
| Feature | Details |
|---|---|
| Home hero | Massive Bebas Neue display font, parallax scroll, animated marquee |
| 3D Project cards | Mouse-tilt perspective, shine effect, scan line, glassmorphism |
| Search + filters | Live search by title/desc/tags, filter by status + tag |
| Project detail | Full markdown rendered, image gallery, view counter |
| Updates ticker | Live scrolling bar at bottom of every page |
| Updates page | Full timeline of shipping log |
| Custom cursor | Red dot + expanding ring, reacts to hover |
| Dark mode | Always on (neon red / navy / gold theme) |
| Mobile responsive | Full hamburger nav, stacked grid on mobile |

### Owner-only (you, logged in via GitHub)
| Feature | Details |
|---|---|
| Admin panel | Protected by `is_owner` check — only your GitHub username |
| Add projects | Title, short desc, markdown content, cover image upload, tags, status |
| Edit / Delete | Full CRUD via tabbed modal |
| Tag management | Create/delete tags, applied to projects |
| Updates feed | Post emoji + message updates to the live ticker |
| 28-day tracker | Kanban view of your daily build journey with status cycling |

---

## CUSTOMIZATION

### Change name/bio in Hero
Edit `frontend/src/components/layout/Hero.tsx`:
- Update the display name (AKSHAYA / WANKHADE)
- Update `SKILLS` array
- Update the description paragraph

### Change colors
Edit `frontend/src/index.css` `:root`:
```css
--red: #FF2D20;    /* change to any color */
--yellow: #FFBE0B;
```

### Add resume download
In `Hero.tsx`, add to the actions div:
```tsx
<a href="/resume.pdf" download
  className="font-mono text-xs uppercase tracking-widest px-8 py-3.5 glass border border-white/10 text-white/60 hover:text-white">
  Download CV
</a>
```
Place `resume.pdf` in `frontend/public/`

---

## TROUBLESHOOTING

**Login returns 404**
→ Check `GITHUB_CLIENT_ID` in backend `.env`
→ Check GitHub OAuth App callback URL matches exactly: `http://localhost:8000/auth/github/callback/`

**Login says "unauthorized"**
→ `OWNER_GITHUB_USERNAME` in `.env` must match your GitHub username exactly (case-insensitive)

**Updates page empty**
→ Log in as admin → Admin → Updates Feed → post something

**Tracker shows "No tracker data"**
→ Run `python manage.py seed_tracker` in the backend

**CORS error in browser**
→ Make sure `CORS_ALLOWED_ORIGINS` in backend `.env` includes `http://localhost:5173`

**Images not uploading**
→ In dev without Cloudinary, images save to `backend/media/`. Make sure `DEBUG=True`.
→ In production, fill in all three Cloudinary env vars.
