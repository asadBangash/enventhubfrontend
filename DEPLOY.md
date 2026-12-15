# Deploy frontend (Hostinger)

Live site: https://eventhubfrontend.ayelectronicss.com  
API: https://eventhubbackend.ayelectronicss.com/api

## How it works

| Branch | Contents |
|--------|----------|
| `main` | Source code (React). **Do not** build on Hostinger shared hosting. |
| `hostinger` | **Only** the production `dist/` files (`index.html`, `assets/`, …) at the repo root. |

Build on your PC, push the static branch, pull on the server.

---

## On your PC (after code changes)

```bash
cd eventhub-frontend
npm run publish:hostinger
```

This runs `vite build` with `.env.production`, then force-pushes the `hostinger` branch to GitHub.

---

## First-time setup on Hostinger (`public_html`)

If `public_html` is **not** a git repo yet (only loose `index.html` files):

```bash
cd ~
mv public_html public_html_backup
git clone -b hostinger https://github.com/asadBangash/enventhubfrontend.git public_html
```

Point the domain document root to `~/public_html`.

If you must keep the same folder, inside `public_html`:

```bash
cd ~/domains/eventhubfrontend.ayelectronicss.com/public_html   # adjust path
git init
git remote add origin https://github.com/asadBangash/enventhubfrontend.git
git fetch origin hostinger
git checkout -f hostinger
```

---

## Every deploy (server)

```bash
cd ~/public_html   # or your clone path
git pull origin hostinger
```

No `npm install` or `npm run build` on the server.

---

## Backend

API deploy: pull `main` on the backend VPS and restart Node (see `eventhub-backend/DEPLOY.md`).

Ensure backend `.env` has:

```env
CLIENT_URL=https://eventhubfrontend.ayelectronicss.com
```