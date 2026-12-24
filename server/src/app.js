import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { isRedisAvailable } from './config/redis.js';
import { getActiveMediaProvider } from './services/media.service.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { handleProjectCrawlerMeta, isSocialCrawler } from './middleware/crawlerMeta.js';
import { renderSeoIndexHtml, handleLlmsTxt } from './middleware/seoMeta.js';

// Route Imports
import authRoutes from './routes/auth.routes.js';
import projectRoutes from './routes/project.routes.js';
import serviceRoutes from './routes/service.routes.js';
import testimonialRoutes from './routes/testimonial.routes.js';
import inquiryRoutes from './routes/inquiry.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import settingsRoutes from './routes/settings.routes.js';

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientDistDir = path.resolve(__dirname, '../../client/dist');
const clientIndexHtml = path.join(clientDistDir, 'index.html');
const hasBuiltClient = () => fs.existsSync(clientIndexHtml);

// Trust proxy for Dokku / Nginx / Cloudflare
app.set('trust proxy', env.TRUST_PROXY);

// Canonical redirect: www.jahzbuilds.com -> jahzbuilds.com (production only)
if (env.NODE_ENV === 'production') {
  let canonicalHost = '';
  let canonicalOrigin = '';
  try {
    const parsedClient = new URL(env.CLIENT_URL);
    canonicalHost = parsedClient.hostname.toLowerCase();
    canonicalOrigin = parsedClient.origin;
  } catch {
    canonicalHost = '';
  }

  if (canonicalHost && !canonicalHost.startsWith('www.')) {
    app.use((req, res, next) => {
      if (req.path.startsWith('/.well-known/') || req.path === '/health') {
        return next();
      }
      if (req.hostname && req.hostname.toLowerCase() === `www.${canonicalHost}`) {
        return res.redirect(301, `${canonicalOrigin}${req.originalUrl}`);
      }
      return next();
    });
  }
}

// Build Content-Security-Policy connectSrc allowlist
const connectSrcOrigins = ["'self'", 'https://api.cloudinary.com'];
for (const urlCandidate of [env.API_URL, env.R2_PUBLIC_URL]) {
  if (!urlCandidate) continue;
  try {
    const parsedOrigin = new URL(urlCandidate).origin;
    if (!connectSrcOrigins.includes(parsedOrigin)) {
      connectSrcOrigins.push(parsedOrigin);
    }
  } catch {
    // ignore malformed URL
  }
}

// Security Headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:', ...(env.NODE_ENV !== 'production' ? ['http:'] : [])],
      connectSrc: connectSrcOrigins,
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      upgradeInsecureRequests: null
    }
  }
}));

// Compression
app.use(compression());

// Strict CORS Configuration
const devOrigins = env.NODE_ENV !== 'production'
  ? ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175', 'http://localhost:3000']
  : [];

const allowedOrigins = Array.from(
  new Set([
    env.CLIENT_URL,
    'https://jahzbuilds.com',
    'https://www.jahzbuilds.com',
    ...env.CORS_ORIGINS,
    ...devOrigins
  ].filter(Boolean))
);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (same-origin requests, curl, server-to-server)
    if (!origin) return callback(null, true);

    // In development, automatically permit any localhost or 127.0.0.1 port
    if (env.NODE_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not permitted by CORS policy`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Request Body Parsers (sized to handle up to 15MB base64 image uploads)
app.use(express.json({ limit: '22mb' }));
app.use(express.urlencoded({ extended: true, limit: '22mb' }));
app.use(cookieParser());

// Ensure uploads directory exists and serve static uploads
fs.mkdirSync(env.UPLOADS_DIR, { recursive: true });
app.use('/uploads', express.static(env.UPLOADS_DIR, { maxAge: '30d' }));

// System Health Check (registered before /api rate limiter so Dokku/Cloudflare probes never throttle)
app.get('/health', async (req, res) => {
  let dbHealthy = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbHealthy = true;
  } catch {
    dbHealthy = false;
  }

  const status = dbHealthy ? 'OK' : 'DEGRADED';
  const statusCode = dbHealthy ? 200 : 503;

  return res.status(statusCode).json({
    status,
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      database: dbHealthy ? 'connected' : 'disconnected',
      redis: !env.REDIS_URL
        ? 'unconfigured/direct_fallback'
        : isRedisAvailable
          ? 'connected'
          : 'offline/graceful_fallback',
      media: getActiveMediaProvider(),
      email: env.BREVO_API_KEY && !env.BREVO_API_KEY.includes('your_brevo') ? 'brevo' : 'simulation'
    }
  });
});

// Dynamic XML Sitemap including all public pages & published case studies
app.get('/sitemap.xml', async (req, res) => {
  const baseUrl = (env.CLIENT_URL || 'https://jahzbuilds.com').replace(/\/$/, '');
  const staticPages = [
    { loc: '/', changefreq: 'weekly', priority: '1.0' },
    { loc: '/work', changefreq: 'weekly', priority: '0.9' },
    { loc: '/services', changefreq: 'monthly', priority: '0.8' },
    { loc: '/training', changefreq: 'weekly', priority: '0.9' },
    { loc: '/about', changefreq: 'monthly', priority: '0.8' },
    { loc: '/contact', changefreq: 'monthly', priority: '0.9' },
    { loc: '/privacy', changefreq: 'yearly', priority: '0.3' }
  ];

  let projectUrls = [];
  try {
    const projects = await prisma.project.findMany({
      where: { published: true },
      select: { slug: true, updatedAt: true },
      orderBy: { order: 'asc' }
    });
    projectUrls = projects.map((p) => ({
      loc: `/work/${p.slug}`,
      lastmod: p.updatedAt ? p.updatedAt.toISOString().split('T')[0] : undefined,
      changefreq: 'monthly',
      priority: '0.8'
    }));
  } catch (err) {
    console.warn('Sitemap project query failed, serving static URLs only:', err.message);
  }

  const allUrls = [...staticPages, ...projectUrls];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allUrls.map((entry) => [
      '  <url>',
      `    <loc>${baseUrl}${entry.loc}</loc>`,
      entry.lastmod ? `    <lastmod>${entry.lastmod}</lastmod>` : null,
      `    <changefreq>${entry.changefreq}</changefreq>`,
      `    <priority>${entry.priority}</priority>`,
      '  </url>'
    ].filter(Boolean).join('\n')),
    '</urlset>'
  ].join('\n');

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).send(xml);
});

// Machine-readable overview for AI assistants and search crawlers
app.get('/llms.txt', handleLlmsTxt);

// General API Rate Limiting
app.use('/api', apiLimiter);

// Social Crawler Route Interception for Open Graph & Twitter Cards
app.get('/api/og/work/:slug', (req, res, next) =>
  handleProjectCrawlerMeta(req, res, next, { includeRedirect: true })
);

app.get('/work/:slug', (req, res, next) => {
  const userAgent = req.headers['user-agent'] || '';
  if (isSocialCrawler(userAgent)) {
    return handleProjectCrawlerMeta(req, res, next, { includeRedirect: false });
  }
  if (hasBuiltClient()) {
    return next();
  }
  return res.redirect(301, `${env.CLIENT_URL}/work/${req.params.slug}`);
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', settingsRoutes);

// 404 Handler for undefined API routes
app.use('/api/*', (req, res) => {
  return res.status(404).json({
    success: false,
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: `The requested endpoint ${req.method} ${req.originalUrl} does not exist.`
    }
  });
});

// Serve Single-App Production React SPA (when client/dist exists)
const assetsStaticMiddleware = express.static(path.join(clientDistDir, 'assets'), {
  maxAge: '1y',
  immutable: true
});

const clientRootStaticMiddleware = express.static(clientDistDir, {
  index: false,
  maxAge: '1d'
});

app.use('/assets', (req, res, next) => {
  if (!hasBuiltClient()) return next();
  return assetsStaticMiddleware(req, res, next);
});

app.use((req, res, next) => {
  if (!hasBuiltClient() || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
    return next();
  }
  return clientRootStaticMiddleware(req, res, next);
});

app.get('*', async (req, res, next) => {
  if (!hasBuiltClient() || req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
    return next();
  }
  try {
    const { statusCode, html } = await renderSeoIndexHtml({
      req,
      indexHtmlPath: clientIndexHtml
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    return res.status(statusCode).send(html);
  } catch (err) {
    return next(err);
  }
});

// Global Error Handler
app.use(errorHandler);

export default app;
