import fs from 'fs';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

const SEO_START_MARKER = '<!-- SEO:START -->';
const SEO_END_MARKER = '<!-- SEO:END -->';
const DEFAULT_SITE_URL = 'https://jahzbuilds.com';
const SETTINGS_CACHE_TTL_MS = 60 * 1000;

let cachedIndexTemplate = null;
let cachedSettings = { data: {}, expiresAt: 0 };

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
    cachedSettings = { data: map, expiresAt: now + SETTINGS_CACHE_TTL_MS };
    return map;
  } catch (err) {
    console.warn('[seoMeta] Failed to load site settings:', err.message);
    return cachedSettings.data || {};
  }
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

function injectHeadTags(template, seoHtml) {
  const startIdx = template.indexOf(SEO_START_MARKER);
  const endIdx = template.indexOf(SEO_END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return template;
  }

  return (
    template.slice(0, startIdx + SEO_START_MARKER.length) +
    '\n    ' +
    seoHtml +
    '\n    ' +
    template.slice(endIdx)
  );
}

/**
 * Render client/dist/index.html with route-specific SEO, Open Graph, Twitter Card,
 * canonical URL, robots directives, and JSON-LD structured data.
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
  }

  const settings = await getCachedSettings();
  const socialLinks = [
    settings.github_url,
    settings.linkedin_url,
    settings.twitter_url
  ].filter(Boolean);

  if (pathname === '/') {
    const description =
      settings.hero_subheadline ||
      'Modern websites for growing businesses. High-performance web applications, scalable APIs, and bespoke digital platforms engineered by Jahsmine Aninta.';
    const seoHtml = buildHeadTags({
      title: 'Modern websites for growing businesses | JahzBuilds',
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
  }

  if (pathname === '/work') {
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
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
      return { statusCode: 404, html: injectHeadTags(template, seoHtml) };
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
  }

  if (pathname === '/services') {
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
  }

  if (pathname === '/contact') {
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
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
  }

  if (pathname === '/privacy') {
    const seoHtml = buildHeadTags({
      title: 'Privacy Policy | JahzBuilds',
      description: 'Privacy policy and data protection practices for JahzBuilds.',
      canonical: `${baseUrl}/privacy`,
      image: defaultOgImage,
      imageAlt: 'JahzBuilds Privacy Policy'
    });
    return { statusCode: 200, html: injectHeadTags(template, seoHtml) };
  }

  // Unknown route or /404 — return true HTTP 404 with noindex to prevent Google Soft-404s
  const seoHtml = buildHeadTags({
    title: 'Page Not Found | JahzBuilds',
    description: 'The requested page could not be found.',
    image: defaultOgImage,
    imageAlt: 'JahzBuilds',
    noindex: true
  });
  return { statusCode: 404, html: injectHeadTags(template, seoHtml) };
}
