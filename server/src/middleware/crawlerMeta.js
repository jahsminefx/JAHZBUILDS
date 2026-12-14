import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';

const CRAWLER_USER_AGENTS = [
  'facebookexternalhit',
  'facebot',
  'twitterbot',
  'linkedinbot',
  'slackbot',
  'telegrambot',
  'whatsapp',
  'discordbot',
  'applebot',
  'bingbot',
  'googlebot'
];

export function isSocialCrawler(userAgent = '') {
  const ua = userAgent.toLowerCase();
  return CRAWLER_USER_AGENTS.some(crawler => ua.includes(crawler));
}

export function generateProjectMetaHtml(project, { includeRedirect = true } = {}) {
  const clientUrl = env.CLIENT_URL.replace(/\/$/, '');
  const canonicalUrl = `${clientUrl}/work/${project.slug}`;
  const title = `${escapeHtml(project.title)} — Case Study | JahzBuilds`;
  const description = escapeHtml(project.shortDescription);
  const rawImage = project.coverImage || '';
  const absoluteImageUrl = rawImage.startsWith('/') ? `${clientUrl}${rawImage}` : rawImage;
  const imageUrl = escapeHtml(absoluteImageUrl);

  const redirectTag = includeRedirect
    ? `\n  <!-- Automatic client redirect for non-crawler visitors -->\n  <meta http-equiv="refresh" content="0;url=${canonicalUrl}">`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonicalUrl}">
  
  <!-- Open Graph / Facebook / LinkedIn -->
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="JahzBuilds">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:alt" content="${escapeHtml(project.title)} cover preview">
  
  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:site" content="@jahzbuilds">
  <meta name="twitter:creator" content="@jahzbuilds">
  <meta name="twitter:url" content="${canonicalUrl}">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${imageUrl}">${redirectTag}
</head>
<body style="font-family: sans-serif; padding: 2rem; background: #F8FAFC; color: #0F172A;">
  <h1>${escapeHtml(project.title)}</h1>
  <p>${description}</p>
  <p><a href="${canonicalUrl}">Click here to view the full case study on JahzBuilds</a></p>
</body>
</html>`;
}

function escapeHtml(string) {
  if (!string) return '';
  return String(string)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Express Route Handler for direct OG prerendered serving
 * Accessible via /api/og/work/:slug or crawler interception on /work/:slug
 */
export async function handleProjectCrawlerMeta(req, res, next, options = {}) {
  const { slug } = req.params;
  try {
    const project = await prisma.project.findUnique({
      where: { slug }
    });

    if (!project || !project.published) {
      return res.status(404).send('Project not found');
    }

    const html = generateProjectMetaHtml(project, options);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=86400');
    return res.status(200).send(html);
  } catch (error) {
    console.error('Crawler meta generation error:', error);
    next(error);
  }
}
