# Deploying the admin dashboard

One small container (Nginx with static files). It needs no database and no secrets.

## 1. Build and start

```bash
git clone https://github.com/DrEtezazAbulIzam/global-proof-dashboard.git
cd global-proof-dashboard
docker compose up -d --build        # listens on 127.0.0.1:8082
```

## 2. Domain (server Nginx)

Set up once from **global-proof-api**: `deploy/nginx/global-proof.conf` (steps 1–2 of its `DEPLOY.md`)
already contains the `global-proof-admin.elcdt.com` block: `/api/` → the API (port 8000), everything else → this container (port 8082).

Optional extra protection: allow only known IP addresses (`allow 1.2.3.4; deny all;`) in that block.

## 3. First admin

The e-mail set as `ADMIN_EMAIL` in the API's `.env` becomes admin when that account is created.
Other admins are added from the dashboard (Users → Make admin).

## Update

```bash
git pull && docker compose up -d --build
```
