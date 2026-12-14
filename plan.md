# JahzBuilds — Production Platform & Architecture Plan

**Domain**: [jahzbuilds.com](https://jahzbuilds.com) (Frontend) | [api.jahzbuilds.com](https://api.jahzbuilds.com) (API)  
**Author**: Jahz (Jahsmine Aninta)  
**Status**: Refined Architectural Specification & Implementation Roadmap  
**Version**: 1.0.0  

---

## Table of Contents
1. [Executive Summary & Core Objectives](#1-executive-summary--core-objectives)
2. [Critical Plan Refinements & Gaps Addressed](#2-critical-plan-refinements--gaps-addressed)
3. [System Architecture & Data Flow](#3-system-architecture--data-flow)
4. [Monorepo Directory Structure](#4-monorepo-directory-structure)
5. [Database Schema (Prisma & PostgreSQL)](#5-database-schema-prisma--postgresql)
6. [Backend API Specification & Security](#6-backend-api-specification--security)
7. [Asynchronous Email Pipeline (BullMQ & Brevo)](#7-asynchronous-email-pipeline-bullmq--brevo)
8. [Frontend Architecture & Design System](#8-frontend-architecture--design-system)
9. [SEO, Social Previews & Performance](#9-seo-social-previews--performance)
10. [DevOps, Contabo VPS & Dokku Deployment](#10-devops-contabo-vps--dokku-deployment)
11. [Phased Implementation Roadmap & Verification](#11-phased-implementation-roadmap--verification)

---

## 1. Executive Summary & Core Objectives

**JahzBuilds** is a personal engineering brand and portfolio platform designed to convert visitors from LinkedIn, X (Twitter), GitHub, client referrals, and organic search into qualified, high-ticket engineering inquiries.

### Primary Goals
1. **High-Conversion Inbound Funnel**: Reduce friction for prospective clients to submit detailed project briefs with budget indicators, timelines, and service needs.
2. **Dynamic Project Showcases**: Allow adding, editing, and ordering deep-dive case studies (problem, solution, tech stack, architecture, measurable outcomes, interactive galleries) without redeploying code.
3. **Resilient Lead Processing**: Decouple contact form submissions from third-party notification APIs via Redis queues to guarantee zero lost leads even under network or mail provider downtime.
4. **Autonomous Administration**: Provide a clean, secure admin panel to manage projects, services, client testimonials, incoming inquiries, and site copy from mobile or desktop.
5. **Cost-Efficient Self-Hosting**: Deploy on a Contabo VPS managed via Dokku with Cloudflare edge caching, SSL, and automated database backups for near-zero running costs.

---

## 2. Critical Plan Refinements & Gaps Addressed

During the architectural review of the initial plan, several critical gaps and areas for optimization were identified and refined:

| Area | Initial Plan Gap | Refinement in this Plan |
|---|---|---|
| **API Endpoints** | Missing CRUD for `Testimonials` and `SiteSettings`; missing single inquiry retrieval & archive/delete. | Added full REST endpoints for Testimonials (`GET`, `POST`, `PATCH`, `DELETE`), Site Settings (`GET`, `PATCH`), Inquiry management (`GET /:id`, `PATCH /:id`, `DELETE /:id`), and Health check (`GET /health`). |
| **SEO & Social Sharing** | Vite SPA has blank HTML shell; links shared on LinkedIn/X would lack dynamic Open Graph cards for case studies. | Added `react-helmet-async` for client meta tags + dynamic Open Graph image/description mapping + sitemap/robots generation strategy. |
| **Data Fetching** | Raw Axios calls across components lead to boilerplate, race conditions, and inconsistent cache invalidation. | Introduced `@tanstack/react-query` alongside Axios for structured caching, optimistic UI updates, and effortless cache invalidation on admin mutations. |
| **Spam Defense** | Simple rate limiting alone allows automated bots to pollute the database and trigger Brevo emails. | Added a zero-friction **Honeypot field** and a **submission timestamp check** (< 2s flagged as bot) alongside IP-based Express rate limiting. |
| **Image Deletion** | Cloudinary uploads were signed, but no deletion mechanism existed for removed project images. | Stored Cloudinary `publicId` in `ProjectImage` and created an admin route to destroy remote assets upon project/image deletion. |
| **Worker Process** | Running BullMQ worker in the web process can cause memory leaks or block the Node event loop during large tasks. | Structured the server with a clean dual-entry setup: can run as unified service or split into `web` and `worker` processes via Dokku `Procfile`. |
| **Form UX** | Standard controlled inputs without field-level error handling. | Integrated `react-hook-form` with `@hookform/resolvers/zod`, sharing validation contracts between client and server. |
| **Image Display Order** | Project gallery lacked ordering/sorting. | Added explicit `order` index to `ProjectImage`, `Service`, and `Testimonial` models to control display order manually in the UI. |

---

## 3. System Architecture & Data Flow

```
+---------------------------------------------------------------------------------------+
|                                    CLOUDFLARE EDGE                                    |
|   DNS Management  *  Full (Strict) SSL  *  DDoS Shield  *  Static Asset Edge Caching   |
+---------------------------------------------------------------------------------------+
            |                                                           |
            v                                                           v
  jahzbuilds.com (Static App)                                api.jahzbuilds.com (REST API)
+------------------------------------+                     +----------------------------+
|        Vite + React 18 SPA         |                     |   Node.js + Express API    |
| - React Router v6                  |    Axios + JWT      | - Helmet & CORS Security   |
| - Tailwind CSS Design System       | ------------------> | - Zod Validation Engine    |
| - TanStack React Query             |    (HttpOnly)       | - Rate Limiters & Honeypot |
| - React Hook Form                  |                     | - Prisma Client ORM        |
+------------------------------------+                     +----------------------------+
                                                                          |
                                      +-----------------------------------+--------------------+
                                      |                                   |                    |
                                      v                                   v                    v
                            +--------------------+              +--------------------+   +-------------------+
                            |  PostgreSQL 16 DB  |              |    Redis 7 Engine  |   | Cloudinary API    |
                            | - Admin Accounts   |              | - BullMQ Queue     |   | - Signed Uploads  |
                            | - Case Studies     |              | - Rate-limit state |   | - Dynamic WebP/   |
                            | - Inquiries & CRM  |              +--------------------+   |   AVIF Transforms |
                            | - Site Settings    |                        |              +-------------------+
                            +--------------------+                        v
                                                                +--------------------+
                                                                |   BullMQ Worker    |
                                                                | - Email Job Queue  |
                                                                | - 3x Exponential   |
                                                                |   Backoff Retry    |
                                                                +--------------------+
                                                                          |
                                                                          v
                                                                +--------------------+
                                                                |     Brevo SMTP     |
                                                                | - Admin Alert      |
                                                                | - Lead Auto-reply  |
                                                                +--------------------+
```

### Lead Submission Flow
```
Visitor fills Contact Form
  │
  ├── 1. Client validates fields with Zod (react-hook-form)
  ├── 2. POST /api/inquiries sent with honeypot & client timestamp
  │
Express API Receiver
  │
  ├── 3. Rate limiter checks IP (Max 3 inquiries/hour)
  ├── 4. Honeypot verified empty & timestamp delta > 2.0s
  ├── 5. Server-side Zod validates inputs and sanitizes strings
  ├── 6. Prisma saves Inquiry to PostgreSQL with status: "NEW"
  ├── 7. Job dispatched to BullMQ queue: "send-inquiry-emails"
  ├── 8. Returns HTTP 201 Created immediately (< 120ms response time)
  │
BullMQ Worker (Asynchronous)
  │
  ├── 9. Worker pops job from Redis
  ├── 10. Brevo sends instant notification email to Jahz with lead details
  └── 11. Brevo sends branded receipt/acknowledgment email to the prospect
```

---

## 4. Monorepo Directory Structure

A clean, predictable directory layout ensuring separation of concerns:

```
jahzbuilds/
├── .github/
│   └── workflows/
│       └── deploy.yml               # Automated CI/CD pushing to Dokku remote
├── client/                          # Vite React Frontend
│   ├── public/
│   │   ├── favicon.ico
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── src/
│   │   ├── assets/                  # Logos, icons, portrait images
│   │   ├── components/
│   │   │   ├── common/              # Button, Container, Modal, Badge, Toast
│   │   │   ├── layout/              # Navbar, Footer, AdminSidebar, AdminHeader
│   │   │   ├── public/              # Hero, TrustStrip, ProjectCard, ServiceCard, ContactForm
│   │   │   └── admin/               # InquiryTable, ProjectEditor, StatusSelect, StatsCard
│   │   ├── hooks/                   # useAuth, useProjects, useInquiries, useMediaQuery
│   │   ├── layouts/                 # RootLayout, PublicLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── public/              # Home, Work, CaseStudyDetail, Services, About, Contact, Privacy
│   │   │   └── admin/               # Login, Dashboard, ProjectsList, InquiriesList, ServicesList, Settings
│   │   ├── services/                # api.ts (Axios instance), auth.service.ts, projects.service.ts, etc.
│   │   ├── utils/                   # cloudinary.ts, formatters.ts, seo.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── server/                          # Express API & Background Worker
│   ├── prisma/
│   │   ├── schema.prisma            # Database models & relationships
│   │   ├── seed.ts                  # Creates initial Admin user and default site settings
│   │   └── migrations/
│   ├── src/
│   │   ├── config/                  # Environment vars, Cloudinary, Redis, Brevo configs
│   │   │   ├── env.js
│   │   │   ├── redis.js
│   │   │   └── brevo.js
│   │   ├── controllers/             # Request handlers
│   │   │   ├── auth.controller.js
│   │   │   ├── project.controller.js
│   │   │   ├── service.controller.js
│   │   │   ├── inquiry.controller.js
│   │   │   ├── testimonial.controller.js
│   │   │   ├── upload.controller.js
│   │   │   ├── dashboard.controller.js
│   │   │   └── settings.controller.js
│   │   ├── middleware/              # Auth, validation, error handler, rate limiters
│   │   │   ├── authenticate.js
│   │   │   ├── authorize.js
│   │   │   ├── validate.js
│   │   │   ├── rateLimiter.js
│   │   │   └── errorHandler.js
│   │   ├── routes/                  # Express route definitions
│   │   │   ├── auth.routes.js
│   │   │   ├── project.routes.js
│   │   │   ├── service.routes.js
│   │   │   ├── inquiry.routes.js
│   │   │   ├── testimonial.routes.js
│   │   │   ├── upload.routes.js
│   │   │   ├── dashboard.routes.js
│   │   │   └── settings.routes.js
│   │   ├── services/                # Business logic
│   │   │   ├── project.service.js
│   │   │   ├── inquiry.service.js
│   │   │   └── email.service.js
│   │   ├── jobs/                    # BullMQ queues & workers
│   │   │   ├── email.queue.js
│   │   │   └── email.worker.js
│   │   ├── validators/              # Zod schemas for incoming payloads
│   │   │   ├── auth.schema.js
│   │   │   ├── project.schema.js
│   │   │   ├── service.schema.js
│   │   │   ├── inquiry.schema.js
│   │   │   └── testimonial.schema.js
│   │   ├── utils/                   # Logger, token helpers, slugify
│   │   ├── app.js                   # Express app instance
│   │   ├── server.js                # HTTP server bootstrap
│   │   └── worker.js                # Dedicated BullMQ worker runner
│   ├── package.json
│   └── Procfile                     # Dokku process definitions (web & worker)
├── plan.md                          # Master architectural plan (this document)
└── README.md
```

---

## 5. Database Schema (Prisma & PostgreSQL)

The schema supports relational data integrity, cascade deletion for media, typed enums for lead management, and fast lookups via indices.

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  ADMIN
}

enum InquiryStatus {
  NEW
  CONTACTED
  QUALIFIED
  WON
  CLOSED
  ARCHIVED
}

model User {
  id           String    @id @default(uuid())
  email        String    @unique
  passwordHash String
  name         String
  role         Role      @default(ADMIN)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@map("users")
}

model Project {
  id               String         @id @default(uuid())
  title            String
  slug             String         @unique
  shortDescription String
  overview         String         @db.Text
  challenge        String         @db.Text
  solution         String         @db.Text
  outcome          String         @db.Text
  technologies     String[]       // e.g. ["React", "Node.js", "Docker", "PostgreSQL"]
  coverImage       String         // Cloudinary URL
  coverImageId     String?        // Cloudinary Public ID for deletion
  liveUrl          String?
  repositoryUrl    String?
  featured         Boolean        @default(false)
  published        Boolean        @default(false)
  order            Int            @default(0)
  publishedAt      DateTime?
  images           ProjectImage[]
  createdAt        DateTime       @default(now())
  updatedAt        DateTime       @updatedAt

  @@index([published, featured])
  @@index([order])
  @@map("projects")
}

model ProjectImage {
  id        String   @id @default(uuid())
  projectId String
  project   Project  @relation(fields: [projectId], references: [id], onDelete: Cascade)
  url       String   // Cloudinary secure URL
  publicId  String   // Cloudinary Public ID for automated cleanup
  caption   String?
  order     Int      @default(0)
  createdAt DateTime @default(now())

  @@index([projectId])
  @@map("project_images")
}

model Service {
  id               String   @id @default(uuid())
  title            String
  slug             String   @unique
  shortDescription String
  description      String   @db.Text
  deliverables     String[] // e.g. ["Full-stack web application", "Custom API integration"]
  icon             String?  // Lucide icon identifier
  order            Int      @default(0)
  published        Boolean  @default(true)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  @@index([published, order])
  @@map("services")
}

model Testimonial {
  id         String   @id @default(uuid())
  clientName String
  clientRole String   // e.g. "Founder & CEO"
  company    String   // e.g. "Fintech Global"
  avatarUrl  String?  // Cloudinary URL
  avatarId   String?  // Cloudinary Public ID
  content    String   @db.Text
  rating     Int      @default(5)
  featured   Boolean  @default(true)
  order      Int      @default(0)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@index([featured, order])
  @@map("testimonials")
}

model Inquiry {
  id              String        @id @default(uuid())
  name            String
  email           String
  phone           String?
  businessName    String?
  serviceInterest String?       // e.g. "Full MVP Build", "API Architecture"
  budgetRange     String?       // e.g. "$3,000 - $5,000", "$10,000+"
  message         String        @db.Text
  status          InquiryStatus @default(NEW)
  notes           String?       @db.Text // Private internal notes for Jahz
  ipAddress       String?
  userAgent       String?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([status, createdAt])
  @@map("inquiries")
}

model SiteSetting {
  id        String   @id @default(uuid())
  key       String   @unique // e.g. "contact_email", "whatsapp", "linkedin_url", "twitter_url"
  value     String   @db.Text
  updatedAt DateTime @updatedAt

  @@map("site_settings")
}
```

---

## 6. Backend API Specification & Security

### 6.1 Complete Endpoint Matrix

#### Public Endpoints (No Auth)
| Method | Endpoint | Description | Cache / Rate Limit |
|---|---|---|---|
| `GET` | `/health` | Server, DB & Redis health check | None |
| `GET` | `/api/projects` | List published projects (supports `?featured=true`) | 60s cache header |
| `GET` | `/api/projects/:slug` | Retrieve single published project with gallery | 60s cache header |
| `GET` | `/api/services` | List all active services | 300s cache header |
| `GET` | `/api/testimonials` | List featured client testimonials | 300s cache header |
| `GET` | `/api/settings` | Public contact info, social links, availability badge | 300s cache header |
| `POST` | `/api/inquiries` | Submit client inquiry & dispatch notification jobs | 3 req/hr per IP + Honeypot |

#### Admin Authentication (Protected)
| Method | Endpoint | Description | Security |
|---|---|---|---|
| `POST` | `/api/auth/login` | Authenticate admin, set HttpOnly JWT cookie | 5 attempts/15 min |
| `POST` | `/api/auth/logout` | Clear auth cookie | Auth required |
| `GET` | `/api/auth/me` | Fetch active admin session | Auth required |

#### Admin Content & Lead Management (Protected, Role: ADMIN)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/projects` | List all projects (including drafts/unpublished) |
| `GET` | `/api/admin/projects/:id` | Fetch specific project for editing |
| `POST` | `/api/admin/projects` | Create new case study |
| `PATCH` | `/api/admin/projects/:id` | Update case study |
| `DELETE` | `/api/admin/projects/:id` | Delete case study and associated Cloudinary assets |
| `POST` | `/api/admin/services` | Create new service offering |
| `PATCH` | `/api/admin/services/:id` | Update service offering |
| `DELETE` | `/api/admin/services/:id` | Delete service offering |
| `POST` | `/api/admin/testimonials` | Add client testimonial |
| `PATCH` | `/api/admin/testimonials/:id`| Update client testimonial |
| `DELETE` | `/api/admin/testimonials/:id`| Delete client testimonial |
| `GET` | `/api/admin/inquiries` | List inquiries with filtering (`?status=NEW&search=...`) |
| `GET` | `/api/admin/inquiries/:id` | Detailed view of inquiry + internal notes |
| `PATCH` | `/api/admin/inquiries/:id` | Update inquiry status (`QUALIFIED`, `WON`, etc.) or notes |
| `DELETE` | `/api/admin/inquiries/:id` | Delete spam or test inquiries |
| `POST` | `/api/admin/uploads/signature`| Generate Cloudinary signed params for direct upload |
| `GET` | `/api/admin/dashboard/summary`| Metrics: Total leads, status breakdown, monthly trends |
| `PATCH` | `/api/admin/settings` | Update site settings (social handles, availability status) |

### 6.2 Standardized API Response Contracts

**Success Envelope:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```

**Error Envelope:**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      { "field": "email", "message": "Must be a valid email address" }
    ]
  }
}
```

### 6.3 Security Hardening Specifications

1. **JWT & Cookie Configuration**:
   - Store access tokens in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
   - For cross-subdomain communication (`jahzbuilds.com` <-> `api.jahzbuilds.com`), configure domain header:
     ```javascript
     res.cookie('token', token, {
       httpOnly: true,
       secure: process.env.NODE_ENV === 'production',
       sameSite: 'lax',
       domain: process.env.COOKIE_DOMAIN || undefined, // '.jahzbuilds.com' in prod
       maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
     });
     ```
2. **CORS Whitelist**:
   - Strict origin validation against `process.env.CLIENT_URL` (`https://jahzbuilds.com`).
   - Reject arbitrary origins; allow credentials.
3. **HTTP Headers (Helmet)**:
   - Enforce `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security`.
4. **Spam Mitigation for Inquiries**:
   - **Honeypot Field**: Add hidden input `company_website_url` in the contact form. If populated, silently drop or return 201 without queuing.
   - **Timestamp Check**: Form includes encrypted/signed start timestamp. Submissions under 2 seconds are flagged as automated scripts.
   - **Express Rate Limiting**: `express-rate-limit` backed by Redis store to prevent distributed flooding.
5. **Direct-to-Cloudinary Signed Uploads**:
   - Frontend requests signature via `POST /api/admin/uploads/signature`.
   - Server returns `{ timestamp, signature, apiKey, folder: "jahzbuilds/projects" }`.
   - Browser uploads binary directly to Cloudinary CDN, bypassing server bandwidth and memory.

---

## 7. Asynchronous Email Pipeline (BullMQ & Brevo)

To guarantee that email provider latency (Brevo API) never degrades user experience or causes lost leads, email notifications are queued via BullMQ backed by Redis.

### Queue Architecture

```
[ POST /api/inquiries ]
         │
         ▼
[ Redis: "email-notifications" queue ]
         │
         ▼ (BullMQ Worker)
┌──────────────────────────────────────────────┐
│ Job: "send-inquiry-notification"             │
│ Attempts: 3                                  │
│ Backoff: { type: 'exponential', delay: 5000 }│
└──────────────────────────────────────────────┘
         │
         ├──► 1. Send Admin Alert Email (To: jahzbuilds@gmail.com)
         │       - Full lead profile, budget, timeline, message
         │       - One-click "Reply" targeting prospect email
         │
         └──► 2. Send Prospect Confirmation (To: lead.email)
                 - Professional branded receipt
                 - Next steps: "Expect a response within 24 hours"
                 - Booking link (optional Calendly/Cal.com)
```

### Worker Error & Retry Policy
- If Brevo responds with HTTP 429 (rate limit) or 5xx (temporary outage), the job is retried at 5s, 15s, and 45s.
- Exhausted failed jobs are logged to a Dead Letter log in PostgreSQL or sent to an error webhook for immediate visibility.

---

## 8. Frontend Architecture & Design System

### 8.1 Visual Identity & Color Palette

The visual direction projects technical competence, precision engineering, and modern high-end software development:

| Role | Color Name | Hex Code | Tailwind Token | Usage |
|---|---|---|---|---|
| **Dominant Dark** | Slate Navy | `#0F172A` | `bg-slate-900` / `text-slate-900` | Headings, hero text, dark cards, footer |
| **Primary Brand** | Electric Blue | `#2563EB` | `bg-blue-600` / `text-blue-600` | Primary buttons, active states, key links |
| **Secondary Accent**| Sky Blue | `#38BDF8` | `bg-sky-400` / `text-sky-400` | Subheadings, code badges, glowing gradients |
| **Action Accent** | Vibrant Orange | `#F97316` | `bg-orange-500` / `border-orange-500` | Callouts, high-priority CTAs, lead badges |
| **Surface Light** | Crisp Canvas | `#F8FAFC` | `bg-slate-50` | Main site background |
| **Surface Card** | Pure White | `#FFFFFF` | `bg-white` | Elevated component cards, modals |
| **Muted Border** | Slate Border | `#E2E8F0` | `border-slate-200` | Section dividers, input borders |

### 8.2 Component Hierarchy & Structure

```
src/components/
├── common/
│   ├── Button.tsx               # Variants: primary (blue), secondary (navy outline), orange (CTA), ghost
│   ├── Container.tsx            # Max-width wrapper (max-w-7xl with fluid px-4 sm:px-6 lg:px-8)
│   ├── SectionHeading.tsx       # Pill badge + H2 title + descriptive lead paragraph
│   ├── Badge.tsx                # Status badges (tech tags, inquiry status pills)
│   ├── Modal.tsx                # Accessible dialog primitive (confirm delete, preview)
│   ├── EmptyState.tsx           # Friendly empty indicators for admin tables and lists
│   └── LoadingState.tsx         # Skeleton loaders for case studies and dashboard charts
├── layout/
│   ├── Navbar.tsx               # Sticky desktop nav + animated accessible mobile drawer
│   ├── Footer.tsx               # Social links (LinkedIn, X, GitHub), contact, copyright
│   ├── AdminSidebar.tsx         # Collapsible navigation for /admin routes
│   └── AdminHeader.tsx          # Logged-in admin indicator, notifications, logout trigger
├── public/
│   ├── Hero.tsx                 # Headline, value prop, proof metric pills, avatar collage
│   ├── TrustStrip.tsx           # Logos/technologies (React, Node, Postgres, AWS, Docker)
│   ├── ProjectCard.tsx          # Case study preview with cover, summary tags, hover effects
│   ├── ServiceCard.tsx          # Service offerings, deliverables checklist, pricing guide
│   ├── ProcessSection.tsx       # 4-stage workflow: Discover -> Design -> Build -> Launch
│   ├── TestimonialCard.tsx      # Client review card with star ratings and client metadata
│   └── ContactForm.tsx          # Multi-field form with budget selector, validation, and feedback
└── admin/
    ├── InquiryTable.tsx         # Filterable, sortable list of client leads
    ├── InquiryDetailModal.tsx   # View full inquiry message, edit status, write internal notes
    ├── ProjectForm.tsx          # Multi-tab editor (General, Case Study Markdown, Media Gallery)
    ├── ImageUploader.tsx        # Direct Cloudinary dropzone with progress indicator
    └── MetricCard.tsx           # Dashboard metric summary with trend indicators
```

### 8.3 State Management & Data Fetching Strategy
- **TanStack React Query (`@tanstack/react-query`)**:
  - `queryKey: ['projects', { featured: true }]`
  - `queryKey: ['inquiries', { status: currentFilter }]`
  - Cache time: 5 minutes for public views; instantaneous invalidation on admin edits (`queryClient.invalidateQueries()`).
- **Form Architecture**:
  - `react-hook-form` connected to client-side `zodResolver(inquirySchema)`.
  - Instant client validation feedback with inline error states and accessible ARIA attributes.
- **Admin Dashboard Visuals**:
  - Lightweight `Recharts` implementation for inquiry status distribution (Pie/Donut) and monthly lead volume (Bar/Area).

---

## 9. SEO, Social Previews & Performance

Because Vite produces a client-side Single Page Application (SPA), social media bots (LinkedIn, X, Slack) requesting case studies require explicit handling.

### 9.1 Open Graph & Dynamic Meta Tag Management
1. **React Helmet Async**:
   - Every route wraps its content with `<Helmet>`:
     - Home: "JahzBuilds — Senior Full-Stack Engineer & Product Builder"
     - Case Study: `"{project.title} — Case Study | JahzBuilds"`
     - Meta description dynamically sourced from `project.shortDescription`.
     - `og:image` sourced from Cloudinary responsive URL (1200x630 formatted).
     - `twitter:card` set to `summary_large_image`.
2. **Structured Data (JSON-LD)**:
   - Homepage embeds `Person` and `ProfessionalService` schema markup.
   - Individual case studies embed `CreativeWork` or `SoftwareApplication` schema.
3. **Static Generation of Robots & Sitemap**:
   - Express server serves `/sitemap.xml` dynamically reflecting all published project slugs.
   - `public/robots.txt` disallows `/admin/` while permitting public exploration.

### 9.2 Cloudinary Media Optimization
Images rendered on public pages utilize Cloudinary on-the-fly transformations:
- **Hero & Project Covers**: `f_auto,q_auto,w_800,c_fill`
- **Case Study Detail Headers**: `f_auto,q_auto,w_1600`
- **Thumbnails**: `f_auto,q_auto,w_400,h_300,c_fill`
- Guarantees modern next-gen format delivery (AVIF/WebP) with minimal network payloads (< 60KB per card).

---

## 10. DevOps, Contabo VPS & Dokku Deployment

The application runs on a Contabo Cloud VPS with Ubuntu 22.04/24.04 LTS, using **Dokku** as an open-source, Docker-powered PaaS.

```
                           +--------------------------+
                           |   Contabo Cloud VPS      |
                           |   Ubuntu 24.04 (Dokku)   |
                           +--------------------------+
                                        |
          +-----------------------------+----------------------------+
          |                             |                            |
          v                             v                            v
+--------------------+        +--------------------+       +--------------------+
| jahzbuilds-web     |        | jahzbuilds-api     |       | Persistent Plugins |
| (Static Nginx App) |        | (Node.js Container)|       |                    |
|                    |        | - Web Process      |       | - dokku postgres   |
| jahzbuilds.com     |        | - BullMQ Worker    |       | - dokku redis      |
| Port 80/443        |        |                    |       |                    |
+--------------------+        | api.jahzbuilds.com |       +--------------------+
                              | Port 80/443        |
                              +--------------------+
```

### 10.1 Dokku Infrastructure Setup Commands

```bash
# 1. Update OS and ensure 2GB swap file (prevents build OOM)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# 2. Install Dokku plugins
sudo dokku plugin:install https://github.com/dokku/dokku-postgres.git postgres
sudo dokku plugin:install https://github.com/dokku/dokku-redis.git redis
sudo dokku plugin:install https://github.com/dokku/dokku-letsencrypt.git letsencrypt

# 3. Provision Database and Redis instances
dokku postgres:create jahzbuilds-db
dokku redis:create jahzbuilds-redis

# 4. Create Applications
dokku apps:create jahzbuilds-api
dokku apps:create jahzbuilds-web

# 5. Link Databases to API
dokku postgres:link jahzbuilds-db jahzbuilds-api
dokku redis:link jahzbuilds-redis jahzbuilds-api

# 6. Set Domains
dokku domains:set jahzbuilds-api api.jahzbuilds.com
dokku domains:set jahzbuilds-web jahzbuilds.com

# 7. Configure Server Environment Variables
dokku config:set jahzbuilds-api \
  NODE_ENV=production \
  PORT=5000 \
  CLIENT_URL=https://jahzbuilds.com \
  API_URL=https://api.jahzbuilds.com \
  COOKIE_DOMAIN=.jahzbuilds.com \
  JWT_SECRET="GENERATE_STRONG_RANDOM_SECRET_64_CHARS" \
  CLOUDINARY_CLOUD_NAME="your_cloud_name" \
  CLOUDINARY_API_KEY="your_api_key" \
  CLOUDINARY_API_SECRET="your_api_secret" \
  BREVO_API_KEY="your_brevo_key" \
  BREVO_SENDER_EMAIL="notifications@jahzbuilds.com" \
  ADMIN_NOTIFICATION_EMAIL="jahsmine@example.com"
```

### 10.2 Dokku Process Configuration (`server/Procfile`)

```procfile
web: npm run start
worker: npm run worker:start
```

### 10.3 Cloudflare & SSL Configuration
1. **Cloudflare DNS Records**:
   - `A jahzbuilds.com` -> Contabo Server IPv4 (Proxied: Yes)
   - `A api.jahzbuilds.com` -> Contabo Server IPv4 (Proxied: Yes)
2. **Cloudflare SSL/TLS Settings**:
   - Set encryption mode to **Full (strict)**.
   - Enable **Always Use HTTPS** and **HTTP/3 (with QUIC)**.
3. **Dokku Let’s Encrypt**:
   ```bash
   dokku config:set --no-restart jahzbuilds-api DOKKU_LETSENCRYPT_EMAIL=jahsmine@example.com
   dokku letsencrypt:enable jahzbuilds-api
   dokku config:set --no-restart jahzbuilds-web DOKKU_LETSENCRYPT_EMAIL=jahsmine@example.com
   dokku letsencrypt:enable jahzbuilds-web
   ```

### 10.4 Automated Backup Strategy
```bash
# Configure automated daily encrypted PostgreSQL backup to AWS S3 or Backblaze B2
dokku postgres:backup-auth jahzbuilds-db $AWS_ACCESS_KEY_ID $AWS_SECRET_ACCESS_KEY
dokku postgres:backup-schedule jahzbuilds-db "0 3 * * *" s3://jahzbuilds-backups/postgres
```

---

## 11. Phased Implementation Roadmap & Verification

### Phase 1: Repository & Infrastructure Foundation
- [ ] Initialize monorepo structure with `/client` and `/server`.
- [ ] Set up Vite + React + TypeScript + Tailwind CSS in `/client`.
- [ ] Set up Express + Prisma + Redis connection in `/server`.
- [ ] Implement shared code/contracts (Zod schemas for inquiries, auth, projects).
- [ ] Configure ESLint, Prettier, and environment variable loaders.

### Phase 2: Database Schema & Authentication
- [ ] Write full `schema.prisma` with User, Project, ProjectImage, Service, Testimonial, Inquiry, and SiteSetting models.
- [ ] Run initial Prisma migration against local PostgreSQL.
- [ ] Build `prisma/seed.ts` script to generate the initial admin account (bcrypt hashed) and default site metadata.
- [ ] Implement `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` with HttpOnly cookie handling.
- [ ] Implement `authenticate` and `authorize` middleware with test suites.

### Phase 3: Core API Services & Validation
- [ ] Build public endpoints: `GET /api/projects`, `GET /api/projects/:slug`, `GET /api/services`, `GET /api/testimonials`.
- [ ] Build admin CRUD endpoints for projects, services, testimonials, and site settings.
- [ ] Implement Cloudinary direct signed upload endpoint (`POST /api/admin/uploads/signature`).
- [ ] Connect BullMQ queue and worker with Brevo email sender.
- [ ] Implement `POST /api/inquiries` with honeypot checks, rate limiting, and BullMQ job dispatching.
- [ ] Build `GET /api/admin/dashboard/summary` for aggregate lead analytics.

### Phase 4: Public Frontend Experience
- [ ] Implement core design system in Tailwind (`slate-900`, `blue-600`, `sky-400`, `orange-500`, `slate-50`).
- [ ] Build reusable UI primitives: `Button`, `Container`, `SectionHeading`, `Badge`, `Modal`.
- [ ] Assemble public pages:
  - **Homepage**: Hero, Trust Strip, Featured Projects, Services, Process, Testimonials, Final CTA.
  - **Work Page**: Filterable project gallery (by technology/category).
  - **Case Study Detail**: Rich case study layout (overview, challenge, architecture, solution, outcome, live links).
  - **Services Page**: Detailed breakdown of offerings and deliverables.
  - **About Page**: Personal background, engineering philosophy, credibility points.
  - **Contact Page**: Interactive contact form with budget pickers, feedback states, direct social links.
  - **Privacy Page**: Standard privacy policy compliant with basic privacy frameworks.

### Phase 5: Protected Admin Portal
- [ ] Build `/admin/login` with authentication redirect handling.
- [ ] Build `/admin/dashboard` with lead metrics, pipeline distribution charts, and recent inquiries.
- [ ] Build `/admin/inquiries` with status update controls (`NEW` -> `CONTACTED` -> `QUALIFIED` -> `WON`), search, and private note taking.
- [ ] Build `/admin/projects` editor with drag-and-drop Cloudinary image uploading and live markdown preview.
- [ ] Build `/admin/services` and `/admin/settings` management views.

### Phase 6: Quality Assurance, Security & Performance Audits
- [ ] Test inquiry pipeline end-to-end (submit form -> verify DB record -> inspect BullMQ job -> receive Brevo emails).
- [ ] Verify honeypot and rate limiters reject malicious/spam requests.
- [ ] Audit Lighthouse scores on mobile and desktop (Target: > 90 on Performance, Accessibility, Best Practices, SEO).
- [ ] Test mobile responsive behavior across all viewports.
- [ ] Verify Open Graph card rendering using social preview debugging tools.

### Phase 7: Deployment & Launch
- [ ] Provision Contabo VPS, install Dokku, and attach swap space.
- [ ] Provision Dokku PostgreSQL and Redis instances.
- [ ] Configure production environment variables in Dokku.
- [ ] Deploy server and worker processes.
- [ ] Build and deploy Vite client.
- [ ] Configure Cloudflare DNS, Full (Strict) SSL, and Let’s Encrypt.
- [ ] Run production database seeds and upload initial portfolio projects.
- [ ] Perform live smoke test of lead submission on [jahzbuilds.com](https://jahzbuilds.com).
