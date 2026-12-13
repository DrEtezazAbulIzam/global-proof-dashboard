# Deploying the admin dashboard

One small container (Nginx with static files). It needs no database and no secrets.

## 1. Build and start

```bash
git clone https://github.com/DrEtezazAbulIzam/global-proof-dashboard.git
cd global-proof-dashboard
docker compose up -d --build        # listens on 127.0.0.1:8082
```

## 2. Domain (server Nginx)

Use a separate sub-domain, for example `admin.tadqeeq.elcdt.com`, with HTTPS.
`/api/` goes to the API container (127.0.0.1:8000), everything else to the dashboard:

```nginx
server {
    server_name admin.tadqeeq.elcdt.com;
    # listen 443 ssl; ssl_certificate ... (certbot --nginx -d admin.tadqeeq.elcdt.com)

    location /api/ {
        proxy_pass http://127.0.0.1:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    location / { proxy_pass http://127.0.0.1:8082; }
}
```

Optional extra protection: allow only known IP addresses (`allow 1.2.3.4; deny all;`) in that server block.

## 3. First admin

The e-mail set as `ADMIN_EMAIL` in the API's `.env` becomes admin when that account is created.
Other admins are added from the dashboard (Users → Make admin).

## Update

```bash
git pull && docker compose up -d --build
```
