import React from 'react';
import { Helmet } from 'react-helmet-async';

const SITE_ORIGIN = 'https://jahzbuilds.com';
const DEFAULT_DESCRIPTION = 'Modern websites for growing businesses. High-performance web applications, scalable APIs, and bespoke digital platforms engineered by Jahsmine Aninta.';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/og-image.png`;

function toAbsoluteUrl(urlOrPath) {
  if (!urlOrPath) return '';
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const normalized = urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`;
  return `${SITE_ORIGIN}${normalized}`;
}

export function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  canonical,
  image = DEFAULT_IMAGE,
  imageAlt = 'JahzBuilds — Modern websites for growing businesses',
  imageWidth = 1200,
  imageHeight = 630,
  type = 'website',
  noindex = false,
  exactTitle = false,
  schema
}) {
  const siteTitle = 'JahzBuilds — Building your digital presence';
  const fullTitle = title
    ? (exactTitle || title.includes('JahzBuilds') ? title : `${title} | JahzBuilds`)
    : siteTitle;

  let canonicalUrl = canonical;
  if (!canonicalUrl) {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname || '/';
      canonicalUrl = `${SITE_ORIGIN}${path}`;
    } else {
      canonicalUrl = `${SITE_ORIGIN}/`;
    }
  }

  const absoluteImage = toAbsoluteUrl(image || DEFAULT_IMAGE);
  const robotsContent = noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const schemaItems = schema ? (Array.isArray(schema) ? schema : [schema]) : [];

  return (
    <Helmet>
      {/* Basic metadata */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robotsContent} />
      {!noindex && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph */}
      <meta property="og:site_name" content="JahzBuilds" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {!noindex && <meta property="og:url" content={canonicalUrl} />}
      <meta property="og:type" content={type} />
      {absoluteImage && <meta property="og:image" content={absoluteImage} />}
      {absoluteImage && imageWidth && <meta property="og:image:width" content={String(imageWidth)} />}
      {absoluteImage && imageHeight && <meta property="og:image:height" content={String(imageHeight)} />}
      {absoluteImage && imageAlt && <meta property="og:image:alt" content={imageAlt} />}

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@jahzbuilds" />
      <meta name="twitter:creator" content="@jahzbuilds" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {absoluteImage && <meta name="twitter:image" content={absoluteImage} />}

      {/* Structured Data (JSON-LD) */}
      {schemaItems.map((item, idx) => (
        <script key={idx} type="application/ld+json">
          {JSON.stringify(item)}
        </script>
      ))}
    </Helmet>
  );
}
