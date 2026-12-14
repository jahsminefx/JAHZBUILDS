import React from 'react';
import { Helmet } from 'react-helmet-async';

export function SEO({
  title,
  description = 'Modern websites for growing businesses. High-performance web applications, scalable APIs, and bespoke digital platforms engineered by Jahsmine Aninta.',
  canonical,
  image = 'https://jahzbuilds.com/JahzBuildslogo.png',
  type = 'website',
  schema
}) {
  const siteTitle = 'JahzBuilds — Building your digital presence';
  const fullTitle = title ? `${title} | JahzBuilds` : siteTitle;
  const currentUrl = canonical || (typeof window !== 'undefined' ? window.location.href : 'https://jahzbuilds.com');

  return (
    <Helmet>
      {/* Basic metadata */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={currentUrl} />

      {/* Open Graph */}
      <meta property="og:site_name" content="JahzBuilds" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:type" content={type} />
      {image && <meta property="og:image" content={image} />}

      {/* Twitter Cards */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@jahzbuilds" />
      <meta name="twitter:creator" content="@jahzbuilds" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}

      {/* Structured Data (JSON-LD) */}
      {schema && (
        <script type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      )}
    </Helmet>
  );
}
