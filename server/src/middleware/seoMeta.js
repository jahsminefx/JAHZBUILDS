import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

const SEO_START_MARKER = '<!-- SEO:START -->';
const SEO_END_MARKER = '<!-- SEO:END -->';
const SSR_BODY_MARKER = '<!-- SSR_BODY -->';
const DEFAULT_SITE_URL = 'https://jahzbuilds.com';
const CACHE_TTL_MS = 60 * 1000;
const HOME_TITLE = 'JahzBuilds — Modern Websites & Full-Stack Engineering by Jahsmine Aninta';

let cachedIndexTemplate = null;
let cachedSettings = { data: {}, expiresAt: 0 };
let cachedProjects = { data: [], expiresAt: 0 };
let cachedServices = { data: [], expiresAt: 0 };

const TRAINING_CURRICULUM = [
  'Week 1: AI tools, prompting, project planning, and setup',
  'Week 2: HTML, CSS, layout, and responsive design',
  'Week 3: JavaScript fundamentals and debugging',
  'Week 4: React, Vite, components, and state',
  'Week 5: APIs, GitHub, deployment, and backend foundations',
  'Week 6: Final-project polish, feedback, and demo day'
];

const TRAINING_OUTCOMES = [
  'A personal portfolio website',
  'A business landing page',
  'A GitHub profile with real projects',
  'A deployed website you can share'
];

const TRAINING_FORMAT = [
  'Two live 90-minute classes per week',
  'Weekly optional build clinic',
  'Project-based practice',
  'Session recordings for enrolled students',
  'Supportive learner community',
  'Final project and demo day'
];

const TRAINING_FAQS = [
  {
    question: 'Do I need previous coding experience to join?',
    answer: 'No previous professional coding experience is required. The curriculum is specifically structured for students and beginners, beginning with foundational web building blocks (HTML & CSS) before introducing modern frameworks, debugging techniques, and AI-assisted workflows.'
  },
  {
    question: 'Is this training only about writing AI prompts?',
    answer: 'Not at all. While you will master productive AI workflows and prompt engineering, the primary focus is understanding real web engineering: semantic HTML, modern CSS, JavaScript, React components, Git version control, and live deployment. You learn how the code works and how to fix it when things break, rather than copying and pasting blindly.'
  },
  {
    question: 'What if I miss a live session?',
    answer: 'All live classes and build clinics are recorded and uploaded to the student repository within 24 hours. You can watch the replays at your own pace, access the sample code, and ask questions during the weekly build clinics or in the community channel.'
  },
  {
    question: 'What specific projects will I build during the 6 weeks?',
    answer: 'You will build at least two complete web applications: a personal portfolio website and a commercial business landing page. Additionally, you will create a well-documented GitHub profile and deploy your projects to real production URLs on modern hosting platforms.'
  },
  {
    question: 'What equipment and software do I need to participate?',
    answer: 'You only need a working computer or laptop (Windows, macOS, or Linux) with a stable internet connection. All the software tools we use—including VS Code, Node.js, Git, GitHub, and deployment providers—are free. We will guide you through installing everything in Week 1.'
  },
  {
    question: 'When does the first cohort begin, and what are the fees?',
    answer: 'Enrolment for the first cohort is currently opening on a waitlist basis. Waitlist members will receive early-bird access to schedule choices, cohort calendar dates, and registration details 48 hours before general public announcements. Joining the waitlist carries no financial obligation.'
  }
];

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function getBaseUrl() {
  return (env.CLIENT_URL || DEFAULT_SITE_URL).replace(/\/$/, '');
}

function toAbsoluteUrl(urlOrPath, baseUrl) {
  if (!urlOrPath) return '';
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const normalized = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${baseUrl}${normalized}`;
}

function readIndexTemplate(indexHtmlPath) {
  if (env.NODE_ENV === 'production' && cachedIndexTemplate) {
    return cachedIndexTemplate;
  }
  const content = fs.readFileSync(indexHtmlPath, 'utf8');
  if (env.NODE_ENV === 'production') {
    cachedIndexTemplate = content;
  }
  return content;
}

async function getCachedSettings() {
  const now = Date.now();
  if (now < cachedSettings.expiresAt) {
    return cachedSettings.data;
  }

  try {
    const rows = await prisma.siteSetting.findMany();
    const map = rows.reduce((acc, row) => {
      acc[row.key] = row.value;
      return acc;
    }, {});
    cachedSettings = { data: map, expiresAt: now + CACHE_TTL_MS };
    return map;
  } catch (err) {
    console.warn('[seoMeta] Failed to load site settings:', err.message);
    return cachedSettings.data || {};
  }
}

async function getCachedProjects() {
  const now = Date.now();
  if (now < cachedProjects.expiresAt) {
    return cachedProjects.data;
  }

  try {
    const rows = await prisma.project.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      select: {
        slug: true,
        title: true,
        shortDescription: true,
        outcome: true,
        technologies: true,
        featured: true,
        liveUrl: true,
        repositoryUrl: true
      }
    });
    cachedProjects = { data: rows, expiresAt: now + CACHE_TTL_MS };
    return rows;
  } catch (err) {
    console.warn('[seoMeta] Failed to load published projects:', err.message);
    return cachedProjects.data || [];
  }
}

async function getCachedServices() {
  const now = Date.now();
  if (now < cachedServices.expiresAt) {
    return cachedServices.data;
  }

  try {
    const rows = await prisma.service.findMany({
      where: { published: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
      select: {
        slug: true,
        title: true,
        shortDescription: true,
        description: true,
        deliverables: true
      }
    });
    cachedServices = { data: rows, expiresAt: now + CACHE_TTL_MS };
    return rows;
  } catch (err) {
    console.warn('[seoMeta] Failed to load published services:', err.message);
    return cachedServices.data || [];
  }
}

function renderSsrShell(baseUrl, contentHtml) {
  return `<div class="max-w-5xl mx-auto px-6 py-12 space-y-8 text-slate-900">
    <header class="border-b border-slate-200 pb-4 flex flex-wrap items-center justify-between gap-4">
      <a href="${escapeHtml(baseUrl)}/" class="font-extrabold text-xl text-slate-900">JahzBuilds</a>
      <nav aria-label="Primary" class="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
        <a href="${escapeHtml(baseUrl)}/work">Work</a>
        <a href="${escapeHtml(baseUrl)}/services">Services</a>
        <a href="${escapeHtml(baseUrl)}/training">Training</a>
        <a href="${escapeHtml(baseUrl)}/about">About</a>
        <a href="${escapeHtml(baseUrl)}/contact">Start a project</a>
      </nav>
    </header>
    <main class="space-y-8">
      ${contentHtml}
    </main>
    <footer class="border-t border-slate-200 pt-6 text-sm text-slate-600 flex flex-wrap gap-4">
      <span>JahzBuilds — Engineered by Jahsmine Aninta</span>
      <a href="${escapeHtml(baseUrl)}/privacy">Privacy Policy</a>
      <a href="${escapeHtml(baseUrl)}/sitemap.xml">Sitemap</a>
      <a href="${escapeHtml(baseUrl)}/llms.txt">LLMs Guide</a>
    </footer>
  </div>`;
}

function buildHeadTags({
  title,
  description,
  canonical,
  image,
  imageAlt,
  imageWidth = 1200,
  imageHeight = 630,
  type = 'website',
  noindex = false,
  schema
}) {
  const robots = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const lines = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="${robots}" />`
  ];

  if (!noindex && canonical) {
    lines.push(`<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  }

  if (env.GOOGLE_SITE_VERIFICATION) {
    lines.push(`<meta name="google-site-verification" content="${escapeHtml(env.GOOGLE_SITE_VERIFICATION)}" />`);
  }

  lines.push(
    `<meta property="og:site_name" content="JahzBuilds" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:type" content="${escapeHtml(type)}" />`,
    ...(canonical && !noindex ? [`<meta property="og:url" content="${escapeHtml(canonical)}" />`] : []),
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    ...(image ? [
      `<meta property="og:image" content="${escapeHtml(image)}" />`,
      ...(imageWidth ? [`<meta property="og:image:width" content="${escapeHtml(imageWidth)}" />`] : []),
      ...(imageHeight ? [`<meta property="og:image:height" content="${escapeHtml(imageHeight)}" />`] : []),
      ...(imageAlt ? [`<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`] : [])
    ] : []),
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@jahzbuilds" />`,
    `<meta name="twitter:creator" content="@jahzbuilds" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    ...(image ? [`<meta name="twitter:image" content="${escapeHtml(image)}" />`] : [])
  );

  if (schema) {
    lines.push(`<script type="application/ld+json">${escapeJsonLd(schema)}</script>`);
  }

  return lines.join('\n    ');
}

function injectHeadAndBody(template, seoHtml, bodyHtml = '') {
  let output = template;

  const startIdx = output.indexOf(SEO_START_MARKER);
  const endIdx = output.indexOf(SEO_END_MARKER);
  if (startIdx !== -1 && endIdx !== -1 && endIdx >= startIdx) {
    output =
      output.slice(0, startIdx + SEO_START_MARKER.length) +
      '\n    ' +
      seoHtml +
      '\n    ' +
      output.slice(endIdx);
  }

  if (output.includes(SSR_BODY_MARKER)) {
    output = output.replace(SSR_BODY_MARKER, bodyHtml);
  }

  return output;
}

/**
 * Render client/dist/index.html with route-specific SEO, Open Graph, Twitter Card,
 * canonical URL, robots directives, JSON-LD structured data, and honest semantic
 * SSR HTML inside #root (replaced seamlessly when React mounts in browsers).
 */
export async function renderSeoIndexHtml({ req, indexHtmlPath }) {
  const baseUrl = getBaseUrl();
  const rawPath = req.path || '/';
  const pathname = rawPath !== '/' ? rawPath.replace(/\/+$/, '') : '/';
  const template = readIndexTemplate(indexHtmlPath);
  const defaultOgImage = `${baseUrl}/og-image.png`;
  const logoUrl = `${baseUrl}/JahzBuildslogo.png`;

  // Admin portal routes — always noindex
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const seoHtml = buildHeadTags({
      title: 'Admin Portal | JahzBuilds',
      description: 'JahzBuilds administration portal.',
      image: defaultOgImage,
      imageAlt: 'JahzBuilds Admin Portal',
      noindex: true
    });
    const bodyHtml = renderSsrShell(
      baseUrl,
      '<h1 class="text-2xl font-bold">Admin Portal</h1><p>Sign in to manage JahzBuilds content and inquiries.</p>'
    );
    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  const settings = await getCachedSettings();
  const socialLinks = [
    settings.github_url,
    settings.linkedin_url,
    settings.twitter_url
  ].filter(Boolean);

  if (pathname === '/') {
    const [projects, services] = await Promise.all([
      getCachedProjects(),
      getCachedServices()
    ]);
    const featured = projects.filter((p) => p.featured);
    const homeProjects = featured.length > 0 ? featured : projects;
    const headline = settings.hero_headline || 'Modern websites for growing businesses.';
    const description =
      settings.hero_subheadline ||
      'Modern websites for growing businesses. High-performance web applications, scalable APIs, and bespoke digital platforms engineered by Jahsmine Aninta.';

    const seoHtml = buildHeadTags({
      title: HOME_TITLE,
      description,
      canonical: `${baseUrl}/`,
      image: defaultOgImage,
      imageAlt: 'JahzBuilds — Modern websites for growing businesses',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': `${baseUrl}/#website`,
            name: 'JahzBuilds',
            url: baseUrl,
            description: 'Modern websites for growing businesses engineered by Jahsmine Aninta.'
          },
          {
            '@type': 'ProfessionalService',
            '@id': `${baseUrl}/#business`,
            name: 'JahzBuilds',
            url: baseUrl,
            logo: logoUrl,
            image: defaultOgImage,
            description: 'High-performance web applications, scalable APIs, and bespoke digital platforms.',
            founder: { '@id': `${baseUrl}/#founder` },
            ...(socialLinks.length ? { sameAs: socialLinks } : {})
          },
          {
            '@type': 'Person',
            '@id': `${baseUrl}/#founder`,
            name: 'Jahsmine Aninta',
            alternateName: 'Jahz',
            jobTitle: 'Full-Stack Engineer & Founder',
            url: `${baseUrl}/about`,
            ...(socialLinks.length ? { sameAs: socialLinks } : {})
          }
        ]
      }
    });

    const projectsListHtml = homeProjects.length
      ? `<section class="space-y-4">
        <h2 class="text-2xl font-bold">Recent case studies</h2>
        <ul class="space-y-3">
          ${homeProjects.map((p) => `<li><a href="${escapeHtml(baseUrl)}/work/${escapeHtml(p.slug)}" class="font-bold text-blue-600">${escapeHtml(p.title)}</a> — ${escapeHtml(p.shortDescription)}</li>`).join('\n          ')}
        </ul>
      </section>`
      : '';

    const servicesListHtml = services.length
      ? `<section class="space-y-4">
        <h2 class="text-2xl font-bold">Engineering services</h2>
        <ul class="space-y-3">
          ${services.map((s) => `<li><strong>${escapeHtml(s.title)}</strong> — ${escapeHtml(s.shortDescription)}</li>`).join('\n          ')}
        </ul>
      </section>`
      : '';

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<section class="space-y-4">
        <h1 class="text-4xl font-extrabold">${escapeHtml(headline)}</h1>
        <p class="text-lg text-slate-600">${escapeHtml(description)}</p>
        <p>JahzBuilds is the software engineering practice and personal brand of Jahsmine Aninta (&ldquo;Jahz&rdquo;), building full-stack web applications, scalable APIs, and custom digital platforms.</p>
      </section>
      ${projectsListHtml}
      ${servicesListHtml}
      <section class="space-y-2">
        <h2 class="text-2xl font-bold">JahzBuilds Academy</h2>
        <p>Live online 6-week training teaching students, beginners, and creators how to build real websites with AI without skipping the foundations. <a href="${escapeHtml(baseUrl)}/training" class="text-blue-600 font-semibold">Explore the Training page &rarr;</a></p>
      </section>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname === '/work') {
    const projects = await getCachedProjects();
    const seoHtml = buildHeadTags({
      title: 'Portfolio & Case Studies | JahzBuilds',
      description: 'Explore technical case studies of web applications and custom platforms engineered by Jahsmine Aninta.',
      canonical: `${baseUrl}/work`,
      image: defaultOgImage,
      imageAlt: 'JahzBuilds Portfolio & Case Studies',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            name: 'Portfolio & Case Studies — JahzBuilds',
            url: `${baseUrl}/work`,
            description: 'Selected full-stack engineering projects and case studies by Jahsmine Aninta.'
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Work', item: `${baseUrl}/work` }
            ]
          }
        ]
      }
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<section class="space-y-4">
        <h1 class="text-4xl font-extrabold">Selected Engineering Projects</h1>
        <p class="text-lg text-slate-600">Deep dives into full-stack architecture, performance optimizations, and real-world system solutions by Jahsmine Aninta.</p>
        <ul class="space-y-4">
          ${projects.map((p) => `<li class="space-y-1"><a href="${escapeHtml(baseUrl)}/work/${escapeHtml(p.slug)}" class="text-xl font-bold text-blue-600">${escapeHtml(p.title)}</a><p>${escapeHtml(p.shortDescription)}</p><p class="text-sm text-slate-500">Technologies: ${escapeHtml((p.technologies || []).join(', '))}</p></li>`).join('\n          ')}
        </ul>
      </section>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname.startsWith('/work/')) {
    const slug = pathname.slice('/work/'.length);
    let project = null;
    if (slug && !slug.includes('/')) {
      try {
        project = await prisma.project.findUnique({ where: { slug } });
      } catch (err) {
        console.warn(`[seoMeta] Project lookup failed for "${slug}":`, err.message);
      }
    }

    if (!project || !project.published) {
      const seoHtml = buildHeadTags({
        title: 'Case Study Not Found | JahzBuilds',
        description: 'The requested case study could not be found.',
        image: defaultOgImage,
        imageAlt: 'JahzBuilds',
        noindex: true
      });
      const bodyHtml = renderSsrShell(
        baseUrl,
        `<h1 class="text-3xl font-extrabold">Case Study Not Found</h1><p>The requested project might have been moved or is currently in draft mode.</p><p><a href="${escapeHtml(baseUrl)}/work" class="text-blue-600 font-semibold">Back to portfolio</a></p>`
      );
      return { statusCode: 404, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
    }

    const canonical = `${baseUrl}/work/${project.slug}`;
    const coverImage = toAbsoluteUrl(project.coverImage, baseUrl) || defaultOgImage;
    const seoHtml = buildHeadTags({
      title: `${project.title} | JahzBuilds`,
      description: project.shortDescription,
      canonical,
      image: coverImage,
      imageAlt: `${project.title} case study preview`,
      type: 'article',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            headline: project.title,
            description: project.shortDescription,
            image: coverImage,
            url: canonical,
            mainEntityOfPage: canonical,
            author: {
              '@type': 'Person',
              name: 'Jahsmine Aninta',
              url: `${baseUrl}/about`
            },
            publisher: {
              '@type': 'Organization',
              name: 'JahzBuilds',
              logo: { '@type': 'ImageObject', url: logoUrl }
            },
            ...(project.publishedAt ? { datePublished: project.publishedAt.toISOString() } : {}),
            ...(project.updatedAt ? { dateModified: project.updatedAt.toISOString() } : {})
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Work', item: `${baseUrl}/work` },
              { '@type': 'ListItem', position: 3, name: project.title, item: canonical }
            ]
          }
        ]
      }
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<article class="space-y-6">
        <h1 class="text-4xl font-extrabold">${escapeHtml(project.title)}</h1>
        <p class="text-lg text-slate-600">${escapeHtml(project.shortDescription)}</p>
        <p class="text-sm text-slate-500">Technologies: ${escapeHtml((project.technologies || []).join(', '))}</p>
        <section><h2 class="text-2xl font-bold">Overview</h2><p>${escapeHtml(project.overview)}</p></section>
        <section><h2 class="text-2xl font-bold">Challenge</h2><p>${escapeHtml(project.challenge)}</p></section>
        <section><h2 class="text-2xl font-bold">Solution</h2><p>${escapeHtml(project.solution)}</p></section>
        <section><h2 class="text-2xl font-bold">Outcome</h2><p>${escapeHtml(project.outcome)}</p></section>
      </article>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname === '/services') {
    const services = await getCachedServices();
    const seoHtml = buildHeadTags({
      title: 'Services & Capabilities | JahzBuilds',
      description: 'Comprehensive full-stack engineering services: React web applications, custom business portals, and resilient API architectures.',
      canonical: `${baseUrl}/services`,
      image: defaultOgImage,
      imageAlt: 'JahzBuilds Services & Capabilities',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            name: 'Full-Stack Web Engineering Services',
            url: `${baseUrl}/services`,
            description: 'React web applications, modern business websites, custom portals, and scalable REST API architectures.',
            provider: {
              '@type': 'ProfessionalService',
              name: 'JahzBuilds',
              url: baseUrl
            }
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Services', item: `${baseUrl}/services` }
            ]
          }
        ]
      }
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<section class="space-y-6">
        <h1 class="text-4xl font-extrabold">Engineering Services &amp; Process</h1>
        <p class="text-lg text-slate-600">Tailored software development crafted for speed, scalability, and long-term maintainability.</p>
        ${services.map((s) => `<article class="space-y-2"><h2 class="text-2xl font-bold">${escapeHtml(s.title)}</h2><p>${escapeHtml(s.description)}</p>${Array.isArray(s.deliverables) && s.deliverables.length ? `<ul>${s.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>` : ''}</article>`).join('\n        ')}
      </section>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname === '/training') {
    const seoHtml = buildHeadTags({
      title: 'JahzBuilds Academy — Live Online Web Training | JahzBuilds',
      description: 'Build real websites with AI without skipping the foundations. A practical 6-week live programme for students, beginners, and creators.',
      canonical: `${baseUrl}/training`,
      image: `${baseUrl}/og-training.png`,
      imageAlt: 'JahzBuilds Academy — Live Online AI Web Training',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Course',
            name: 'JahzBuilds Academy — Build Real Websites with AI',
            description: 'A practical 6-week live online programme teaching AI-assisted web development alongside HTML, CSS, JavaScript, React, Git, and deployment fundamentals.',
            url: `${baseUrl}/training`,
            provider: {
              '@type': 'Organization',
              name: 'JahzBuilds',
              sameAs: baseUrl
            },
            instructor: {
              '@type': 'Person',
              name: 'Jahsmine Aninta',
              url: `${baseUrl}/about`
            }
          },
          {
            '@type': 'FAQPage',
            mainEntity: TRAINING_FAQS.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer
              }
            }))
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Training', item: `${baseUrl}/training` }
            ]
          }
        ]
      }
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<section class="space-y-4">
        <h1 class="text-4xl font-extrabold">JahzBuilds Academy: Build real websites with AI&mdash;without skipping the foundations.</h1>
        <p class="text-lg text-slate-600">Learn a practical AI-assisted development workflow, build projects you can proudly share, and gain the confidence to keep creating after the programme ends.</p>
      </section>
      <section class="space-y-2">
        <h2 class="text-2xl font-bold">What learners will build</h2>
        <ul>${TRAINING_OUTCOMES.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>
      </section>
      <section class="space-y-2">
        <h2 class="text-2xl font-bold">6-week curriculum</h2>
        <ul>${TRAINING_CURRICULUM.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul>
      </section>
      <section class="space-y-2">
        <h2 class="text-2xl font-bold">Learning format</h2>
        <ul>${TRAINING_FORMAT.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
      </section>
      <section class="space-y-3">
        <h2 class="text-2xl font-bold">Instructor</h2>
        <p>Jahz (Jahsmine Aninta) is the engineer behind JahzBuilds, focused on building modern, fast, commercially useful digital platforms. <a href="${escapeHtml(baseUrl)}/about" class="text-blue-600 font-semibold">About Jahz</a></p>
      </section>
      <section class="space-y-3">
        <h2 class="text-2xl font-bold">Frequently Asked Questions</h2>
        ${TRAINING_FAQS.map((f) => `<div><h3 class="font-bold">${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></div>`).join('\n        ')}
      </section>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname === '/about') {
    const portraitUrl = toAbsoluteUrl(settings.about_portrait_url, baseUrl);
    const seoHtml = buildHeadTags({
      title: 'About Jahsmine Aninta | JahzBuilds',
      description: "Learn more about Jahsmine Aninta ('Jahz'), full-stack engineer and founder of JahzBuilds.",
      canonical: `${baseUrl}/about`,
      image: portraitUrl || defaultOgImage,
      imageAlt: 'Jahsmine Aninta, founder of JahzBuilds',
      type: 'profile',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ProfilePage',
            name: 'About Jahsmine Aninta — JahzBuilds',
            url: `${baseUrl}/about`,
            mainEntity: {
              '@type': 'Person',
              name: 'Jahsmine Aninta',
              alternateName: 'Jahz',
              jobTitle: 'Full-Stack Engineer & Founder',
              url: `${baseUrl}/about`,
              worksFor: {
                '@type': 'Organization',
                name: 'JahzBuilds',
                url: baseUrl
              },
              ...(portraitUrl ? { image: portraitUrl } : {}),
              ...(socialLinks.length ? { sameAs: socialLinks } : {})
            }
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'About', item: `${baseUrl}/about` }
            ]
          }
        ]
      }
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<article class="space-y-4">
        <h1 class="text-4xl font-extrabold">Building software that means business.</h1>
        <p>Hi, I&rsquo;m Jahsmine Aninta&mdash;most collaborators call me Jahz. I&rsquo;m a full-stack engineer and product builder dedicated to transforming complex requirements into clean, fast, and commercially successful digital platforms.</p>
        <p>I founded JahzBuilds around a simple premise: modern businesses shouldn&rsquo;t have to choose between generic template builders that slow to a crawl and bloated enterprise agencies that take months to deliver an iteration.</p>
        <p>My engineering practice centers around modern JavaScript, React, Node.js, and rock-solid relational architectures.</p>
        <section class="space-y-2">
          <h2 class="text-2xl font-bold">How I build</h2>
          <ul>
            <li><strong>Performance-first:</strong> Lean, responsive experiences that respect your visitors&rsquo; time.</li>
            <li><strong>Architectural integrity:</strong> Thoughtful data models, reliable validation, and maintainable systems.</li>
            <li><strong>Commercially minded:</strong> Every technical decision supports clarity, conversion, usability, and real business goals.</li>
          </ul>
        </section>
        ${socialLinks.length ? `<section class="space-y-2"><h2 class="text-2xl font-bold">Connect</h2><ul>${socialLinks.map((u) => `<li><a href="${escapeHtml(u)}" class="text-blue-600">${escapeHtml(u)}</a></li>`).join('')}</ul></section>` : ''}
      </article>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname === '/contact') {
    const contactEmail = settings.contact_email || 'hello@jahzbuilds.com';
    const seoHtml = buildHeadTags({
      title: 'Start a Project | JahzBuilds',
      description: 'Get in touch with Jahsmine Aninta to discuss your web application, MVP, or custom platform project.',
      canonical: `${baseUrl}/contact`,
      image: defaultOgImage,
      imageAlt: 'Start a Project with JahzBuilds',
      schema: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ContactPage',
            name: 'Start a Project — JahzBuilds',
            url: `${baseUrl}/contact`,
            description: 'Contact Jahsmine Aninta to discuss web applications, MVPs, or custom platform engineering.'
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
              { '@type': 'ListItem', position: 2, name: 'Contact', item: `${baseUrl}/contact` }
            ]
          }
        ]
      }
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      `<section class="space-y-4">
        <h1 class="text-4xl font-extrabold">Let&rsquo;s discuss your next milestone.</h1>
        <p>Share context about your product or website requirements. Every submission is reviewed directly by Jahsmine Aninta.</p>
        <p>Direct email: <a href="mailto:${escapeHtml(contactEmail)}" class="text-blue-600 font-semibold">${escapeHtml(contactEmail)}</a></p>
      </section>`
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  if (pathname === '/privacy') {
    const seoHtml = buildHeadTags({
      title: 'Privacy Policy | JahzBuilds',
      description: 'Privacy policy and data protection practices for JahzBuilds.',
      canonical: `${baseUrl}/privacy`,
      image: defaultOgImage,
      imageAlt: 'JahzBuilds Privacy Policy'
    });

    const bodyHtml = renderSsrShell(
      baseUrl,
      '<h1 class="text-4xl font-extrabold">Privacy Policy</h1><p>How JahzBuilds handles and protects inquiry and waitlist submission data.</p>'
    );

    return { statusCode: 200, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
  }

  // Unknown route or /404 — return true HTTP 404 with noindex to prevent Google Soft-404s
  const seoHtml = buildHeadTags({
    title: 'Page Not Found | JahzBuilds',
    description: 'The requested page could not be found.',
    image: defaultOgImage,
    imageAlt: 'JahzBuilds',
    noindex: true
  });
  const bodyHtml = renderSsrShell(
    baseUrl,
    `<h1 class="text-3xl font-extrabold">Page Not Found</h1><p>The page you are looking for does not exist or has been moved.</p><p><a href="${escapeHtml(baseUrl)}/" class="text-blue-600 font-semibold">Back to home</a></p>`
  );
  return { statusCode: 404, html: injectHeadAndBody(template, seoHtml, bodyHtml) };
}

/**
 * Dynamic Markdown overview at /llms.txt for AI assistants and search crawlers.
 */
export async function handleLlmsTxt(req, res) {
  const baseUrl = getBaseUrl();
  const [settings, projects, services] = await Promise.all([
    getCachedSettings(),
    getCachedProjects(),
    getCachedServices()
  ]);

  const contactEmail = settings.contact_email || 'hello@jahzbuilds.com';
  const socialEntries = [
    settings.github_url ? `- GitHub: ${settings.github_url}` : null,
    settings.linkedin_url ? `- LinkedIn: ${settings.linkedin_url}` : null,
    settings.twitter_url ? `- X (Twitter): ${settings.twitter_url}` : null
  ].filter(Boolean);

  const lines = [
    '# JahzBuilds',
    '',
    '> Modern websites for growing businesses. High-performance web applications, scalable APIs, and bespoke digital platforms engineered by Jahsmine Aninta ("Jahz").',
    '',
    'JahzBuilds is the independent full-stack software engineering brand and live online training academy founded by Jahsmine Aninta ("Jahz").',
    '',
    '## Core Pages',
    `- [Home](${baseUrl}/): Overview of JahzBuilds, selected case studies, services, and Academy.`,
    `- [Work](${baseUrl}/work): Portfolio and technical case studies.`,
    `- [Services](${baseUrl}/services): Full-stack web engineering services and delivery process.`,
    `- [Training — JahzBuilds Academy](${baseUrl}/training): Live online 6-week AI-assisted web development programme waitlist.`,
    `- [About Jahsmine Aninta](${baseUrl}/about): Founder background and engineering philosophy.`,
    `- [Contact](${baseUrl}/contact): Start a project inquiry.`,
    `- [Privacy Policy](${baseUrl}/privacy): Data handling practices.`,
    '',
    '## Services',
    ...(services.length
      ? services.map((s) => `- **${s.title}**: ${s.shortDescription}`)
      : ['- Full-stack web applications, modern business websites, and resilient API architectures.']),
    '',
    '## Case Studies',
    ...(projects.length
      ? projects.map(
          (p) =>
            `- [${p.title}](${baseUrl}/work/${p.slug}): ${p.shortDescription}` +
            (Array.isArray(p.technologies) && p.technologies.length ? ` (Stack: ${p.technologies.join(', ')})` : '') +
            (p.outcome ? ` — Outcome: ${p.outcome}` : '')
        )
      : ['- Case studies available on the Work page.']),
    '',
    '## JahzBuilds Academy',
    `Live online 6-week training for students, beginners, and creators learning practical AI-assisted web development without skipping the foundations. Details and waitlist: ${baseUrl}/training`,
    ...TRAINING_CURRICULUM.map((week) => `- ${week}`),
    '',
    '## Official Links & Contact',
    `- Website: ${baseUrl}`,
    `- Email: ${contactEmail}`,
    ...socialEntries,
    `- Sitemap: ${baseUrl}/sitemap.xml`,
    ''
  ];

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.status(200).send(lines.join('\n'));
}
