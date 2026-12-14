# JahzBuilds — Engineering Brand & Inbound-Lead Platform

> **"JahzBuilds — Building your digital presence."**  
> *Modern websites for growing businesses.*

JahzBuilds is the personal engineering portfolio, architectural showcase, and inbound-lead capture platform for **Jahsmine Aninta (“Jahz”)**. The platform is engineered to turn visitors from LinkedIn, X (Twitter), GitHub, client referrals, and organic search into high-ticket engineering inquiries.

---

## 1. System Architecture

```
                                  [ CLOUDFLARE EDGE ]
                    DNS * Full Strict SSL * DDoS Shield * Edge Cache
                                           │
                    ┌──────────────────────┴──────────────────────┐
                    ▼                                             ▼
          jahzbuilds.com (Frontend)                    api.jahzbuilds.com (REST API)
          React 18 + Vite + Tailwind                   Node.js + Express + Prisma
          TanStack Query + React Hook Form             Helmet + Strict CORS + Zod
                    │                                             │
                    └─────────── Axios REST Calls ───────────────►│
                                                                  ├─► PostgreSQL 16 (Relational DB)
                                                                  ├─► Redis 7 (BullMQ Job Queue)
                                                                  ├─► Cloudinary (Signed Media CDN)
                                                                  └─► Brevo v3 (Transactional Emails)
```

### Architecture Highlights
- **Monorepo Layout**: Clean separation of `client/` (React SPA), `server/` (Express API & BullMQ Worker), `shared/` (shared constants & validation logic), and `docs/` (runbooks).
- **Zero Bloat & JavaScript Only**: Hand-crafted ES6+ JavaScript throughout. No heavy page builders or slow CMS layers.
- **Resilient Lead Processing**: Inbound inquiries are persisted in PostgreSQL *before* any third-party call. Notifications are queued through BullMQ + Redis with exponential backoff retries (5s, 15s, 45s). An email outage never loses a client lead.
- **Anti-Spam Shield**: Multi-layered defense featuring a honeypot field (`company_website_url`), submission timing checks (< 2s flagged as bot), and IP-based rate limiting.
- **Autonomous Admin Panel**: Full administrative dashboard to manage projects, services, testimonials, site settings, and inquiries with status tracking (`NEW`, `CONTACTED`, `QUALIFIED`, `WON`, `CLOSED`, `ARCHIVED`).

---

## 2. Social Crawler Open Graph (OG) Solution

### The Challenge
Modern social media crawlers (LinkedInBot, Twitterbot/X, Slackbot, WhatsApp, Facebook External Hit) do not execute the client-side JavaScript of a Vite SPA. Sharing a standard `/work/:slug` link would otherwise produce empty preview cards with missing images and descriptions.

### The JahzBuilds Solution
1. **Server-Side Prerendering Handler (`server/src/middleware/crawlerMeta.js`)**:
   The Express API exposes `/api/og/work/:slug` and intercepts crawler user-agents on `/work/:slug`.
2. When a social bot requests a project page, the server fetches the project data directly from PostgreSQL and returns a static, lightweight HTML document containing:
   - `<title>` and `<meta name="description">`
   - Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`)
   - Twitter Card tags (`twitter:card="summary_large_image"`, `twitter:image`)
   - Cloudinary responsive 1200x675 cover image
   - Transparent client-side redirect (`<meta http-equiv="refresh" content="0;url=https://jahzbuilds.com/work/:slug">`) so any real user clicking the link lands seamlessly on the interactive React SPA.
3. **Dokku Nginx Proxy Rule**:
   In production, Dokku Nginx on `jahzbuilds.com` forwards crawler user-agents to the API's prerender handler via:
   ```nginx
   location ~* ^/work/(.+)$ {
       if ($http_user_agent ~* "facebookexternalhit|twitterbot|linkedinbot|slackbot|whatsapp|telegrambot") {
           proxy_pass https://api.jahzbuilds.com/api/og/work/$1;
       }
       try_files $uri $uri/ /index.html;
   }
   ```

---

## 3. Repository Structure

```
jahzbuilds/
├── client/                     # React 18 Single Page Application
│   ├── src/
│   │   ├── components/         # Reusable UI, layout, and section components
│   │   ├── hooks/              # Custom React Query & Auth hooks
│   │   ├── layouts/            # PublicLayout & AdminLayout
│   │   ├── pages/              # Public & Admin route components
│   │   ├── services/           # Axios API clients & Cloudinary uploaders
│   │   ├── utils/              # Formatters & responsive Cloudinary helpers
│   │   ├── App.jsx             # React Router routing table
│   │   └── main.jsx
│   ├── public/                 # Favicon, robots.txt, sitemap.xml
│   ├── tailwind.config.js      # Color tokens & typography configuration
│   └── vite.config.js          # Vite build & local API proxy configuration
├── server/                     # Express API & Background Worker
│   ├── prisma/
│   │   ├── schema.prisma       # 7 relational models with cascade deletes & indices
│   │   └── seed.js             # Admin user and sample content seeder
│   ├── src/
│   │   ├── config/             # Environment, Prisma, Redis, Cloudinary setup
│   │   ├── controllers/        # Request controllers (Auth, Projects, Inquiries, etc.)
│   │   ├── middleware/         # Auth, validation, rateLimiters, crawlerMeta
│   │   ├── routes/             # REST route definitions
│   │   ├── services/           # Brevo email service & Cloudinary service
│   │   ├── jobs/               # BullMQ queue and worker implementations
│   │   ├── app.js              # Express app assembly & security headers
│   │   ├── server.js           # Main web entry point
│   │   └── worker.js           # Standalone BullMQ worker runner for Dokku
│   ├── tests/
│   │   └── smoke.test.js       # Automated API smoke test suite
│   └── Procfile                # Dokku process scaling (web and worker)
├── shared/                     # Shared constants, enums, and design tokens
├── docs/                       # Detailed deployment & architecture runbooks
├── plan.md                     # Comprehensive architecture blueprint
└── README.md                   # This file
```

---

## 4. Local Development Quickstart

### Prerequisites
- **Node.js**: v18+ (tested on Node v22.14.0)
- **PostgreSQL**: v14+ running locally on port 5432
- **Redis** (optional in dev; the app gracefully falls back to direct async execution if offline)

### Step 1: Clone & Install Dependencies
```bash
# Install root, server, and client dependencies
npm run install:all
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in the `server/` directory:
```bash
cp server/.env.example server/.env
```

Ensure your `DATABASE_URL` matches your local PostgreSQL instance:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/jahzbuilds_dev?schema=public"
JWT_SECRET="development_secret_key_at_least_32_characters"
```

### Step 3: Run Migrations & Seed Database
```bash
# Push schema to database
npm run build:server

# Run seed script
npm run db:seed
```

This creates:
- **Default Admin Account**:
  - Email: `admin@jahzbuilds.com`
  - Password: `AdminPass123!`
- 9 default site settings
- 3 core engineering services
- 3 development sample case studies
- 1 sample client testimonial

### Step 4: Run Development Servers
You can run both the API and Vite client with a single command:
```bash
npm run dev
```

Or run them individually in separate terminals:
```bash
# Terminal 1: Run Express API Server (runs on http://localhost:5000)
npm run dev:server

# Terminal 2: Run Vite React Client (runs on http://localhost:5173)
npm run dev:client

# Optional Terminal 3: Run standalone BullMQ Worker (if Redis is running)
npm run dev:worker
```

Open `http://localhost:5173` in your browser.

---

## 5. Automated Smoke Testing

Run the automated backend test suite verifying routes, database queries, and anti-spam defenses:
```bash
npm run smoke:test
```

Expected output:
```
=== Starting API Smoke Tests ===

  ✓ GET /health returns 200 or 503 with service status
  ✓ GET /api/projects returns array
  ✓ GET /api/services returns array
  ✓ GET /api/testimonials returns array
  ✓ GET /api/settings returns dictionary object
  ✓ POST /api/inquiries drops honeypot silently (HTTP 201)
  ✓ POST /api/auth/login validates required fields
  ✓ GET /api/undefined-endpoint returns 404

Tests Completed: 8 passed, 0 failed.
```

---

## 6. Production Deployment (Contabo VPS + Single-App Dokku + Cloudflare R2)

For detailed step-by-step instructions, see [docs/deployment.md](docs/deployment.md).

### Quick Single-App Dokku Summary:
1. **Provision Dokku plugins & backing services**:
   ```bash
   sudo dokku plugin:install https://github.com/dokku/dokku-postgres.git postgres
   sudo dokku plugin:install https://github.com/dokku/dokku-redis.git redis
   sudo dokku plugin:install https://github.com/dokku/dokku-letsencrypt.git letsencrypt
   dokku apps:create jahzbuilds
   dokku postgres:create jahzbuilds-db && dokku postgres:link jahzbuilds-db jahzbuilds
   dokku redis:create jahzbuilds-redis && dokku redis:link jahzbuilds-redis jahzbuilds
   dokku ports:set jahzbuilds http:80:5000
   dokku domains:set jahzbuilds jahzbuilds.com www.jahzbuilds.com
   ```
2. **Deploy & Seed**:
   ```bash
   git push dokku main
   dokku ps:scale jahzbuilds web=1 worker=1
   dokku run jahzbuilds npm --prefix server run prisma:seed
   ```
3. **Configure SSL & Cloudflare**:
   - Cloudflare SSL: **Full (strict)** + **Always Use HTTPS**
   - Issue Let’s Encrypt certificate on Dokku: `dokku letsencrypt:enable jahzbuilds`

---

## 7. External Credentials & Setup Checklist for Jahz

To make the production deployment fully functional with external services, set these via `dokku config:set jahzbuilds ...`:

1. **Authentication & Admin**:
   - `JWT_SECRET` (64-char hex secret from `openssl rand -hex 32`)
   - `ADMIN_SEED_EMAIL` & strong `ADMIN_SEED_PASSWORD`
2. **Cloudflare R2 Media Storage** (or Cloudflare Images / Cloudinary):
   - `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`
   *(Enables persistent CDN-backed image uploads via `https://media.jahzbuilds.com`).*
3. **Brevo (Transactional Email)**:
   - `BREVO_API_KEY`
   - `ADMIN_NOTIFICATION_EMAIL` & verified sender DNS for `notifications@jahzbuilds.com`.
4. **Contabo VPS & Domain**:
   - Point `A` record for `jahzbuilds.com` (and `www`) to the Contabo server IP in Cloudflare.
