/**
 * JahzBuilds Comprehensive End-to-End Smoke Test Suite
 * Tests complete public, crawler, SPA, upload, waitlist, auth, admin, and anti-spam flows.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { closeRedis } from '../src/config/redis.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientIndexPath = path.resolve(__dirname, '../../client/dist/index.html');

// Valid 1x1 transparent PNG
const TINY_PNG_DATA_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

let server;
const TEST_PORT = 5098;
const BASE_URL = `http://localhost:${TEST_PORT}`;

async function runTests() {
  console.log('\n======================================================');
  console.log('       JAHZBUILDS END-TO-END SMOKE TEST SUITE          ');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;
  let adminCookie = '';
  let createdInquiryId = '';
  let createdWaitlistInquiryId = '';
  let createdProjectId = '';
  let uploadedPublicId = '';
  let uploadedUrl = '';

  server = app.listen(TEST_PORT);

  const test = async (name, fn) => {
    try {
      await fn();
      console.log(`  ✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ✗ ${name}:`, err.message);
      failed++;
    }
  };

  try {
    // 1. Health check (including exact Dokku CHECKS token `"status":"OK"`)
    await test('GET /health returns 200 with service health metrics and Dokku CHECKS token', async () => {
      const res = await fetch(`${BASE_URL}/health`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const raw = await res.text();
      if (!raw.includes('"status":"OK"')) {
        throw new Error(`Missing Dokku CHECKS token '"status":"OK"' in ${raw}`);
      }
      const data = JSON.parse(raw);
      if (data.status !== 'OK' || data.services?.database !== 'connected') {
        throw new Error('Database not connected in health check');
      }
      if (!data.services?.media || !data.services?.email) {
        throw new Error('Missing media/email capability status in health check');
      }
    });

    // 2. Dynamic Sitemap XML & AI /llms.txt
    await test('GET /sitemap.xml returns dynamic XML with /training and published projects', async () => {
      const res = await fetch(`${BASE_URL}/sitemap.xml`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const xml = await res.text();
      if (!xml.includes('<urlset') || !xml.includes('/training') || !xml.includes('/work/nexuscommerce-platform')) {
        throw new Error('Missing expected URLs in /sitemap.xml');
      }
    });

    await test('GET /llms.txt returns AI-readable Markdown overview of JahzBuilds', async () => {
      const res = await fetch(`${BASE_URL}/llms.txt`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('text/plain')) throw new Error(`Unexpected content-type: ${contentType}`);
      const text = await res.text();
      if (!text.includes('# JahzBuilds') || !text.includes('Jahsmine Aninta') || !text.includes('/training') || !text.includes('/work/')) {
        throw new Error('Missing expected sections in /llms.txt');
      }
    });

    // 3. Built SPA Static Serving & Server-Side SEO Injection (when client/dist exists)
    if (fs.existsSync(clientIndexPath)) {
      await test('GET / returns HTTP 200 with brand-first title, SSR body, canonical, OG image, and JSON-LD', async () => {
        const res = await fetch(`${BASE_URL}/`, { redirect: 'manual' });
        if (res.status !== 200) throw new Error(`/ returned status ${res.status}`);
        const html = await res.text();
        const titleCount = (html.match(/<title>/gi) || []).length;
        if (titleCount !== 1) throw new Error(`Expected exactly 1 <title>, found ${titleCount}`);
        if (!html.includes('<title>JahzBuilds — Modern Websites')) {
          throw new Error('Homepage <title> is not brand-first');
        }
        if (!html.includes('og:title') || !html.includes('og-image.png') || !html.includes('rel="canonical"') || !html.includes('application/ld+json')) {
          throw new Error('Missing expected SSR SEO tags on /');
        }
        if (!html.includes('<div id="root"') || !html.includes('<h1') || !html.includes('<nav')) {
          throw new Error('Missing non-empty SSR semantic HTML inside #root on /');
        }
      });

      await test('GET /training returns HTTP 200 with Academy SEO, SSR body, og-training.png, canonical, and FAQPage schema', async () => {
        const res = await fetch(`${BASE_URL}/training`, { redirect: 'manual' });
        if (res.status !== 200) throw new Error(`/training returned status ${res.status}`);
        const html = await res.text();
        if (!html.includes('JahzBuilds Academy') || !html.includes('og-training.png') || !html.includes('/training"')) {
          throw new Error('Missing Academy SEO tags on /training');
        }
        if (!html.includes('<h1') || !html.includes('FAQPage')) {
          throw new Error('Missing SSR <h1> or FAQPage JSON-LD on /training');
        }
      });

      await test('GET /about returns HTTP 200 with Jahsmine Aninta profile SEO and canonical', async () => {
        const res = await fetch(`${BASE_URL}/about`, { redirect: 'manual' });
        if (res.status !== 200) throw new Error(`/about returned status ${res.status}`);
        const html = await res.text();
        if (!html.includes('Jahsmine Aninta') || !html.includes('/about"')) {
          throw new Error('Missing profile SEO tags on /about');
        }
      });

      await test('GET /admin/login returns HTTP 200 with noindex, nofollow', async () => {
        const res = await fetch(`${BASE_URL}/admin/login`, { redirect: 'manual' });
        if (res.status !== 200) throw new Error(`/admin/login returned status ${res.status}`);
        const html = await res.text();
        if (!html.includes('noindex, nofollow')) {
          throw new Error('Admin login page is missing noindex, nofollow');
        }
      });

      await test('GET /nonexistent-seo-test-404 returns true HTTP 404 with noindex, nofollow', async () => {
        const res = await fetch(`${BASE_URL}/nonexistent-seo-test-404`, { redirect: 'manual' });
        if (res.status !== 404) throw new Error(`Expected 404, got ${res.status}`);
        const html = await res.text();
        if (!html.includes('noindex, nofollow')) {
          throw new Error('404 page is missing noindex, nofollow');
        }
      });

      await test('GET /work/nexuscommerce-platform with browser User-Agent serves SPA without 301 redirect loop', async () => {
        const res = await fetch(`${BASE_URL}/work/nexuscommerce-platform`, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0' },
          redirect: 'manual'
        });
        if (res.status !== 200) throw new Error(`Expected 200 SPA HTML, got ${res.status}`);
        const html = await res.text();
        if (!html.includes('<div id="root"') || !html.includes('NexusCommerce Platform')) {
          throw new Error('Browser request to /work/:slug did not receive SEO-injected SPA HTML');
        }
      });
    }

    // 4. Public Projects List
    await test('GET /api/projects returns seeded published projects', async () => {
      const res = await fetch(`${BASE_URL}/api/projects`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.data) || data.data.length === 0) {
        throw new Error('Expected at least 1 project');
      }
    });

    // 5. Public Project Detail by Slug
    await test('GET /api/projects/nexuscommerce-platform returns case study', async () => {
      const res = await fetch(`${BASE_URL}/api/projects/nexuscommerce-platform`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.data.slug !== 'nexuscommerce-platform') {
        throw new Error('Incorrect project slug returned');
      }
      if (!data.data.overview || !data.data.challenge || !data.data.solution) {
        throw new Error('Missing case study fields');
      }
    });

    // 6. Social Crawler Open Graph Prerender Endpoint
    await test('GET /api/og/work/nexuscommerce-platform serves crawler-readable HTML with OG tags and refresh redirect', async () => {
      const res = await fetch(`${BASE_URL}/api/og/work/nexuscommerce-platform`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const html = await res.text();
      if (!html.includes('<meta property="og:title"') || !html.includes('<meta property="og:image"')) {
        throw new Error('Missing Open Graph tags in server HTML');
      }
      if (!html.includes('<meta name="twitter:card" content="summary_large_image">')) {
        throw new Error('Missing Twitter Card tags');
      }
      if (!html.includes('http-equiv="refresh"')) {
        throw new Error('Missing meta refresh redirect on /api/og/work/:slug');
      }
    });

    // 7. Crawler User-Agent Interception on /work/:slug
    await test('GET /work/nexuscommerce-platform with LinkedInBot User-Agent serves OG HTML without self-redirect', async () => {
      const res = await fetch(`${BASE_URL}/work/nexuscommerce-platform`, {
        headers: { 'User-Agent': 'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)' }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const html = await res.text();
      if (!html.includes('NexusCommerce Platform')) {
        throw new Error('Did not intercept crawler with project HTML');
      }
      if (html.includes('http-equiv="refresh"')) {
        throw new Error('Crawler response on /work/:slug should not include self-refresh redirect');
      }
    });

    // 8. Public Services
    await test('GET /api/services returns active services with deliverables', async () => {
      const res = await fetch(`${BASE_URL}/api/services`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.data) || data.data.length === 0) throw new Error('No services found');
      if (!Array.isArray(data.data[0].deliverables)) throw new Error('Deliverables should be an array');
    });

    // 9. Public Testimonials
    await test('GET /api/testimonials returns featured reviews', async () => {
      const res = await fetch(`${BASE_URL}/api/testimonials`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data.data) || data.data.length === 0) throw new Error('No testimonials found');
    });

    // 10. Public Site Settings
    await test('GET /api/settings returns dictionary with contact email', async () => {
      const res = await fetch(`${BASE_URL}/api/settings`);
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.data.contact_email) throw new Error('Missing contact_email setting');
    });

    // 11. Anti-Spam Honeypot Defense
    await test('POST /api/inquiries drops honeypot submission silently', async () => {
      const res = await fetch(`${BASE_URL}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Spam Bot',
          email: 'spammer@example.com',
          serviceInterest: 'Full MVP Build',
          budgetRange: '$5,000 – $10,000',
          desiredTimeline: 'Within 2-4 weeks',
          message: 'Spam advertisement content',
          company_website_url: 'http://spam-link.com'
        })
      });
      if (res.status !== 201) throw new Error(`Status ${res.status}`);
    });

    // 12. Legitimate Inbound Lead Submission
    await test('POST /api/inquiries stores lead in PostgreSQL & queues notification', async () => {
      const res = await fetch(`${BASE_URL}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Acme Founder',
          email: 'founder@acme-startup.com',
          phone: '+1 555 987 6543',
          businessName: 'Acme Inc.',
          serviceInterest: 'Full MVP Build (Web App)',
          budgetRange: '$10,000 – $20,000',
          desiredTimeline: '1-2 months',
          message: 'We are building a new B2B customer portal and need a senior full-stack engineer to lead the frontend and API development.',
          preferredContactMethod: 'Email',
          _formStartedAt: Date.now() - 5000
        })
      });

      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.data?.id) throw new Error('Inquiry ID not returned');
      createdInquiryId = data.data.id;

      const inq = await prisma.inquiry.findUnique({ where: { id: createdInquiryId } });
      if (!inq || inq.status !== 'NEW') throw new Error('Inquiry not saved in DB');
    });

    // 13. Training Waitlist Submission Flow
    await test('POST /api/inquiries handles TRAINING_WAITLIST submission from training-page', async () => {
      const res = await fetch(`${BASE_URL}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Smoke Test Learner',
          email: 'waitlist-smoke@test.com',
          phone: '+2348001112222',
          serviceInterest: 'TRAINING_WAITLIST',
          budgetRange: 'N/A (Waitlist)',
          desiredTimeline: 'First Cohort',
          currentLevel: 'Student',
          schedulePreference: 'Weekend mornings',
          source: 'training-page',
          message: 'Looking forward to learning full-stack fundamentals and AI workflows.',
          preferredContactMethod: 'WhatsApp',
          _formStartedAt: Date.now() - 5000
        })
      });

      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.data?.id) throw new Error('Waitlist Inquiry ID not returned');
      createdWaitlistInquiryId = data.data.id;

      const inq = await prisma.inquiry.findUnique({ where: { id: createdWaitlistInquiryId } });
      if (!inq || inq.serviceInterest !== 'TRAINING_WAITLIST' || !inq.notes?.includes('training-page')) {
        throw new Error('Waitlist inquiry metadata not persisted properly');
      }
    });

    // 14. Admin Authentication Login
    await test('POST /api/auth/login authenticates with valid credentials and sets HttpOnly cookie', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'admin@jahzbuilds.com',
          password: 'AdminPass123!'
        })
      });

      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const cookieHeader = res.headers.get('set-cookie');
      if (!cookieHeader || !cookieHeader.includes('token=')) {
        throw new Error('HttpOnly token cookie not set in response');
      }
      adminCookie = cookieHeader.split(';')[0];
      const data = await res.json();
      if (data.data.user.email !== 'admin@jahzbuilds.com') {
        throw new Error('Unexpected user payload');
      }
    });

    // 15. Authenticated Admin Session Check
    await test('GET /api/auth/me validates session cookie', async () => {
      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: { 'Cookie': adminCookie }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.data.user.role !== 'ADMIN') throw new Error('Expected role ADMIN');
    });

    // 16. Media Upload Validation & Storage Lifecycle
    await test('POST /api/uploads/media rejects invalid MIME type (text/html) with HTTP 400', async () => {
      const res = await fetch(`${BASE_URL}/api/uploads/media`, {
        method: 'POST',
        headers: {
          'Cookie': adminCookie,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image: 'data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==',
          filename: 'malicious.html',
          folder: 'jahzbuilds/tests'
        })
      });
      if (res.status !== 400) throw new Error(`Expected 400, got ${res.status}`);
    });

    await test('POST /api/uploads/media uploads valid PNG and GET /uploads/... serves it', async () => {
      const res = await fetch(`${BASE_URL}/api/uploads/media`, {
        method: 'POST',
        headers: {
          'Cookie': adminCookie,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          image: TINY_PNG_DATA_URI,
          filename: 'smoke-test.png',
          folder: 'jahzbuilds/tests'
        })
      });
      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      uploadedUrl = data.data?.url;
      uploadedPublicId = data.data?.publicId;
      if (!uploadedUrl || !uploadedPublicId) {
        throw new Error('Missing url or publicId in upload response');
      }

      if (uploadedUrl.startsWith('/uploads/')) {
        const assetRes = await fetch(`${BASE_URL}${uploadedUrl}`);
        if (assetRes.status !== 200) throw new Error(`Uploaded file GET failed with ${assetRes.status}`);
      }
    });

    await test('DELETE /api/uploads?publicId=... cleans up uploaded asset', async () => {
      const res = await fetch(`${BASE_URL}/api/uploads?publicId=${encodeURIComponent(uploadedPublicId)}`, {
        method: 'DELETE',
        headers: { 'Cookie': adminCookie }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
    });

    // 17. Admin Dashboard Summary
    await test('GET /api/dashboard/summary returns KPIs and Recharts datasets', async () => {
      const res = await fetch(`${BASE_URL}/api/dashboard/summary`, {
        headers: { 'Cookie': adminCookie }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (!data.data.stats || !data.data.monthlyTrend || !data.data.statusDistribution) {
        throw new Error('Missing dashboard analytical metrics');
      }
      if (data.data.stats.totalInquiries < 1) {
        throw new Error('Dashboard stats did not count submitted inquiry');
      }
    });

    // 18. Admin Inquiries List & Detail
    await test('GET /api/inquiries & GET /api/inquiries/:id returns lead data', async () => {
      const listRes = await fetch(`${BASE_URL}/api/inquiries`, {
        headers: { 'Cookie': adminCookie }
      });
      if (listRes.status !== 200) throw new Error(`Status ${listRes.status}`);

      const detailRes = await fetch(`${BASE_URL}/api/inquiries/${createdInquiryId}`, {
        headers: { 'Cookie': adminCookie }
      });
      if (detailRes.status !== 200) throw new Error(`Status ${detailRes.status}`);
      const detail = await detailRes.json();
      if (detail.data.email !== 'founder@acme-startup.com') {
        throw new Error('Wrong inquiry record returned');
      }
    });

    // 19. Admin Update Inquiry Status & Notes
    await test('PATCH /api/inquiries/:id updates status to QUALIFIED and saves internal notes', async () => {
      const res = await fetch(`${BASE_URL}/api/inquiries/${createdInquiryId}`, {
        method: 'PATCH',
        headers: {
          'Cookie': adminCookie,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: 'QUALIFIED',
          notes: 'Spoke with founder on Google Meet. High intent, proposal sent for $15k.'
        })
      });

      if (res.status !== 200) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      if (data.data.status !== 'QUALIFIED') throw new Error('Status not updated');
      if (!data.data.notes.includes('$15k')) throw new Error('Notes not saved');
    });

    // 20. Admin Project Creation & Deletion
    await test('POST /api/projects creates a new project case study', async () => {
      const res = await fetch(`${BASE_URL}/api/projects`, {
        method: 'POST',
        headers: {
          'Cookie': adminCookie,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: 'Automated Pipeline Test',
          slug: 'automated-pipeline-test',
          shortDescription: 'Test case study created during smoke verification',
          overview: 'Comprehensive overview of testing infrastructure.',
          challenge: 'Verifying end-to-end integration without regressions.',
          solution: 'Implemented automated test runner with HTTP assertions.',
          outcome: 'Zero defects detected across automated test points.',
          technologies: ['Node.js', 'Express', 'Prisma'],
          coverImage: 'https://images.unsplash.com/photo-1557821552-17105176677c',
          published: false,
          featured: false
        })
      });

      if (res.status !== 201) throw new Error(`Status ${res.status}`);
      const data = await res.json();
      createdProjectId = data.data.id;
    });

    await test('DELETE /api/projects/:id deletes project from database', async () => {
      const res = await fetch(`${BASE_URL}/api/projects/${createdProjectId}`, {
        method: 'DELETE',
        headers: { 'Cookie': adminCookie }
      });
      if (res.status !== 200) throw new Error(`Status ${res.status}`);

      const p = await prisma.project.findUnique({ where: { id: createdProjectId } });
      if (p) throw new Error('Project still in database');
    });

    // 21. Cleanup Test Inquiries
    await test('DELETE /api/inquiries/:id cleans up smoke test inquiries', async () => {
      for (const id of [createdInquiryId, createdWaitlistInquiryId].filter(Boolean)) {
        const res = await fetch(`${BASE_URL}/api/inquiries/${id}`, {
          method: 'DELETE',
          headers: { 'Cookie': adminCookie }
        });
        if (res.status !== 200) throw new Error(`Delete inquiry ${id} returned status ${res.status}`);
      }
    });

  } finally {
    server.close();
    await closeRedis();
    await prisma.$disconnect();
    console.log('\n======================================================');
    console.log(`  RESULTS: ${passed} passed, ${failed} failed`);
    console.log('======================================================\n');
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests().catch(err => {
  console.error('Smoke suite critical error:', err);
  process.exit(1);
});
