# JahzBuilds — Single-App Dokku Deployment & Operations Guide

This guide details the complete production deployment setup for **JahzBuilds** as a **single unified Dokku application** on a **Contabo Cloud VPS** (serving the React 18 SPA, Express REST API, dynamic `/sitemap.xml`, and social Open Graph metadata from one container and one `git push dokku main`), paired with **Cloudflare** (DNS, Full Strict SSL, and **Cloudflare R2** object storage) and **Brevo** transactional emails.

---

## 1. Architecture Overview

- **Unified App (`jahzbuilds` -> `https://jahzbuilds.com`)**:
  - `GET /api/*` -> Express REST API (Auth, Projects, Services, Testimonials, Inquiries, Uploads, Dashboard, Settings)
  - `GET /health` -> Live PostgreSQL, Redis, Media provider, and Email health probe (used by Dokku `CHECKS`)
  - `GET /sitemap.xml` -> Dynamically generated XML sitemap including public pages and all published case studies
  - `GET /work/:slug` -> Serves server-rendered Open Graph / Twitter Card HTML to social crawlers (`LinkedInBot`, `Twitterbot`, `WhatsApp`, `Slackbot`, `FacebookExternalHit`, etc.) and the React SPA to normal browsers
  - `/*` -> Production Vite + React 18 SPA (`client/dist`) with `Cache-Control: immutable` on hashed assets
- **Background Email Worker (`Procfile`)**:
  - Dedicated `worker` process (`worker: node server/src/worker.js`) using BullMQ + Redis, or optional single-process mode (`RUN_EMBEDDED_WORKER=true`), with automatic async fallback if Redis is absent
- **Database**: PostgreSQL 16 via `dokku-postgres` with automated schema migrations (`app.json` `predeploy` hook runs `npm --prefix server run prisma:deploy`)
- **Media Storage**: Cloudflare R2 (`R2_*` S3-compatible upload/delete) via `@aws-sdk/client-s3`, with automatic support for Cloudflare Images, Cloudinary, or Dokku persistent disk (`/app/server/public/uploads`)

---

## 2. Server Prerequisites (Contabo VPS)

1. OS: **Ubuntu 22.04 LTS** or **Ubuntu 24.04 LTS**.
2. Allocate a **2GB swap file** to guarantee smooth multi-stage Docker builds (`npm ci` + `vite build`) without Out-Of-Memory (OOM) errors:
   ```bash
   sudo fallocate -l 2G /swapfile
   sudo chmod 600 /swapfile
   sudo mkswap /swapfile
   sudo swapon /swapfile
   echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
   ```
3. Install Dokku (if not already installed):
   ```bash
   wget -NP . https://dokku.com/bootstrap.sh
   sudo DOKKU_TAG=v0.34.8 bash bootstrap.sh
   ```

---

## 3. Dokku Plugins & Service Provisioning

On the Contabo VPS:

```bash
# Install official Dokku plugins
sudo dokku plugin:install https://github.com/dokku/dokku-postgres.git postgres
sudo dokku plugin:install https://github.com/dokku/dokku-redis.git redis
sudo dokku plugin:install https://github.com/dokku/dokku-letsencrypt.git letsencrypt

# Create persistent database and Redis instances
dokku postgres:create jahzbuilds-db
dokku redis:create jahzbuilds-redis
```

---

## 4. Create & Configure the Single Dokku App

```bash
# 1. Create the single Dokku application
dokku apps:create jahzbuilds

# 2. Link PostgreSQL and Redis (injects DATABASE_URL and REDIS_URL automatically)
dokku postgres:link jahzbuilds-db jahzbuilds
dokku redis:link jahzbuilds-redis jahzbuilds

# 3. Map external HTTP port 80 to container port 5000
dokku ports:set jahzbuilds http:80:5000

# 4. Bind production domain(s)
dokku domains:set jahzbuilds jahzbuilds.com www.jahzbuilds.com

# 5. Explicitly select Dockerfile builder (optional, Dokku auto-detects root Dockerfile)
dokku builder:set jahzbuilds selected dockerfile
```

---

## 5. Cloudflare R2 Media Bucket Setup (Recommended)

Instead of storing uploaded images in an ephemeral container filesystem (or paying Cloudinary fees), use **Cloudflare R2** (10 GB/month free, zero egress fees):

1. In Cloudflare Dashboard -> **R2 Object Storage** -> **Create bucket** (e.g., `jahzbuilds-media`).
2. Under the bucket's **Settings** -> **Public access**:
   - **Recommended**: Connect a custom subdomain (e.g., `media.jahzbuilds.com`) under **Custom Domains** (Cloudflare configures DNS & SSL automatically), OR enable the managed `r2.dev` public URL.
3. Under **R2** -> **Manage R2 API Tokens** -> **Create API Token**:
   - Permission: **Object Read & Write**
   - Scope it to the `jahzbuilds-media` bucket.
   - Note the **Access Key ID**, **Secret Access Key**, and your **Cloudflare Account ID**.

*(Alternative if you ever prefer Dokku persistent disk instead of R2: `sudo mkdir -p /var/lib/dokku/data/storage/jahzbuilds-uploads && sudo chown -R 1000:1000 /var/lib/dokku/data/storage/jahzbuilds-uploads && dokku storage:mount jahzbuilds /var/lib/dokku/data/storage/jahzbuilds-uploads:/app/server/public/uploads`.)*

---

## 6. Production Environment Variables (`dokku config:set`)

Generate a strong JWT secret on the server or locally (`openssl rand -hex 32`), then set all production config vars at once before the first push:

```bash
dokku config:set --no-restart jahzbuilds \
  NODE_ENV=production \
  PORT=5000 \
  TRUST_PROXY=1 \
  CLIENT_URL=https://jahzbuilds.com \
  API_URL=https://jahzbuilds.com \
  JWT_SECRET="REPLACE_WITH_64_CHAR_HEX_FROM_OPENSSL_RAND_HEX_32" \
  MEDIA_PROVIDER=r2 \
  R2_ACCOUNT_ID="your_cloudflare_account_id" \
  R2_ACCESS_KEY_ID="your_r2_access_key_id" \
  R2_SECRET_ACCESS_KEY="your_r2_secret_access_key" \
  R2_BUCKET_NAME="jahzbuilds-media" \
  R2_PUBLIC_URL="https://media.jahzbuilds.com" \
  BREVO_API_KEY="xkeysib-your_brevo_api_key" \
  BREVO_SENDER_EMAIL="notifications@jahzbuilds.com" \
  BREVO_SENDER_NAME="JahzBuilds" \
  ADMIN_NOTIFICATION_EMAIL="anintajahsmine@gmail.com" \
  ADMIN_SEED_EMAIL="admin@jahzbuilds.com" \
  ADMIN_SEED_PASSWORD="REPLACE_WITH_STRONG_ADMIN_PASSWORD"
```

> **Note:** On single-app `jahzbuilds.com`, leave `COOKIE_DOMAIN` unset so authentication cookies remain scoped strictly to the first-party origin with `SameSite=Lax` and `Secure`.

---

## 7. Initialize Git & Push to Dokku

From your local `JahzBuilds` repository folder:

```bash
# If this folder is not yet a Git repository:
git init -b main
git add .
git commit -m "chore: prepare JahzBuilds for Dokku deployment"

# Add Dokku SSH remote (replace YOUR_VPS_IP)
git remote add dokku dokku@YOUR_VPS_IP:jahzbuilds

# Deploy (builds multi-stage Dockerfile, runs `prisma migrate deploy` predeploy, verifies `/health` via CHECKS)
git push dokku main
```

If you want to run the BullMQ queue worker process alongside `web`:

```bash
dokku ps:scale jahzbuilds web=1 worker=1
```

*(Alternatively, for minimal VPS RAM usage, keep `worker=0` and set `dokku config:set jahzbuilds RUN_EMBEDDED_WORKER=true` to run the BullMQ worker inside the `web` container.)*

---

## 8. Run Production Database Seed

After the first successful deploy:

```bash
dokku run jahzbuilds npm --prefix server run prisma:seed
```

This creates:
- Your Admin user (`ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD`)
- Default site settings and core services
- Core projects (`jahzjournals`, `eduman`) — sample placeholder projects and testimonials are automatically skipped in `NODE_ENV=production` unless `SEED_SAMPLE_DATA=true`

> **Important (Migrating Local Dev Uploads):** Local screenshots currently stored under `server/public/uploads` (referenced as `http://localhost:5000/uploads/...` in your local PostgreSQL DB) are ignored from Docker/Git. After logging into `https://jahzbuilds.com/admin/login`, re-upload your **JahzJournals**, **EduMan**, and **About Portrait** photos through the Admin Dashboard so they are stored permanently in **Cloudflare R2** (`https://media.jahzbuilds.com/...`) and set all **Settings** values cleanly!

---

## 9. Cloudflare DNS & SSL Setup

1. **Cloudflare DNS**:
   - `A @` -> Contabo VPS IPv4 (Proxied / Orange Cloud ON)
   - `A www` -> Contabo VPS IPv4 (Proxied / Orange Cloud ON — optional Page Rule / Redirect Rule to canonical `https://jahzbuilds.com`)
2. **Cloudflare SSL/TLS**:
   - Set **Encryption mode** to **Full (strict)**.
   - Enable **Always Use HTTPS**.
3. **Let's Encrypt on Dokku**:
   ```bash
   dokku config:set --no-restart jahzbuilds DOKKU_LETSENCRYPT_EMAIL=anintajahsmine@gmail.com
   dokku letsencrypt:enable jahzbuilds
   dokku letsencrypt:cron-job --add
   ```
   *(If Cloudflare proxy blocks the initial HTTP-01 challenge, temporarily set `@` DNS record to DNS Only / Grey Cloud while running `dokku letsencrypt:enable`, then re-enable Orange Cloud once verified.)*

---

## 10. Automated Backups & Monitoring

### Automated Daily PostgreSQL Backups to S3 / Cloudflare R2
```bash
# Dokku Postgres supports S3-compatible backups (including Cloudflare R2 endpoint)
dokku postgres:backup-auth jahzbuilds-db <ACCESS_KEY_ID> <SECRET_ACCESS_KEY>
dokku postgres:backup-schedule jahzbuilds-db "0 3 * * *" s3://jahzbuilds-backups/postgres
```

### Health Check & Logs
```bash
# Verify health endpoint
curl -i https://jahzbuilds.com/health

# Tail live container logs
dokku logs jahzbuilds -t
```

Expected `GET /health` payload:
```json
{
  "status": "OK",
  "environment": "production",
  "timestamp": "2026-12-14T12:00:00.000Z",
  "uptime": 3600,
  "services": {
    "database": "connected",
    "redis": "connected",
    "media": "r2",
    "email": "brevo"
  }
}
```
