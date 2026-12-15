# Deploy frontend (Hostinger / static hosting)

Live site: https://eventhubfrontend.ayelectronicss.com  
API: https://eventhubbackend.ayelectronicss.com/api

## After `git pull` on the server

```bash
cd /path/to/enventhubfrontend   # your clone directory
npm ci
```

Create or update `.env` (not in git) **before** building:

```bash
echo 'VITE_API_BASE_URL=https://eventhubbackend.ayelectronicss.com/api' > .env
```

Build and publish the `dist/` folder as your site root:

```bash
npm run build
```

Point the web host document root to `dist/` (or copy `dist/*` into `public_html`).

## Checklist

- Backend `CLIENT_URL` must include `https://eventhubfrontend.ayelectronicss.com` (see backend `DEPLOY.md`).
- Use **https** for the API URL so cookies work with `credentials: include`.
- Rebuild frontend whenever `.env` or source changes; Vite does not read env at runtime in production.