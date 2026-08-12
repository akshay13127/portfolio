# Fix Guide — Two Issues

## Issue 1: `no such table: projects_project`

The database has stale/missing migrations from the old backend version.
**Fix: delete the old database and re-migrate.**

```bash
cd portfolio/backend

# 1. Delete the old SQLite database (it has the wrong schema from v1)
rm -f db.sqlite3

# 2. Delete any old migration files that came from the previous version
#    (only keep __init__.py files)
find . -path "*/migrations/*.py" -not -name "__init__.py" -delete
find . -path "*/migrations/*.pyc" -delete

# 3. Create fresh migrations
python manage.py makemigrations projects
python manage.py makemigrations tracker
python manage.py makemigrations auth_app

# 4. Apply them
python manage.py migrate

# 5. Verify — should show "0 projects"
curl http://localhost:8000/api/projects/
# Expected: {"count":0,"next":null,"previous":null,"results":[]}
```

---

## Issue 2: GitHub Login not working

The most common causes (check in order):

### A. Wrong callback URL in GitHub OAuth App

Go to https://github.com/settings/developers → your OAuth App.

**Authorization callback URL must be EXACTLY:**
```
http://localhost:8000/auth/github/callback/
```
(include the trailing slash — Django requires it)

### B. Missing or wrong .env values

Open `portfolio/backend/.env` and verify:

```env
GITHUB_CLIENT_ID=<the Client ID from your GitHub OAuth App>
GITHUB_CLIENT_SECRET=<the Client Secret — regenerate if needed>
OWNER_GITHUB_USERNAME=akshayawankhade0   ← must match your GitHub username EXACTLY
FRONTEND_URL=http://localhost:5173
```

To check your GitHub username: https://github.com/settings/profile
It's case-insensitive in the code, but copy it exactly to be safe.

### C. Server not restarted after editing .env

```bash
# Stop Django (Ctrl+C), then restart:
python manage.py runserver
```

### D. Test the auth flow step by step

```bash
# Step 1: Does Django start without errors?
python manage.py runserver

# Step 2: Does this URL respond (not 404)?
curl -v http://localhost:8000/auth/github/
# Expected: HTTP 302 redirect to github.com/login/oauth/authorize

# Step 3: Open this in your browser (should redirect to GitHub)
# http://localhost:8000/auth/github/
```

### E. If GitHub shows "The redirect_uri is not associated with the app"

Your GitHub OAuth App callback URL doesn't match what Django sends.
Fix: update the callback URL in GitHub to `http://localhost:8000/auth/github/callback/`

---

## Full reset sequence (run these in order)

```bash
cd portfolio/backend
source venv/bin/activate

# Fix the database
rm -f db.sqlite3
find . -path "*/migrations/*.py" -not -name "__init__.py" -delete
python manage.py makemigrations projects tracker
python manage.py migrate

# Restart
python manage.py runserver
```

Then in a new terminal:
```bash
cd portfolio/frontend
npm run dev
```

Then:
1. Open http://localhost:5173
2. Click Login
3. Should redirect to GitHub → authorize → redirect back to http://localhost:5173/admin
4. Run: `python manage.py seed_tracker`
