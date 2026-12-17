// ================================================================
// STATION METALWORKS — POST-BUILD STATIC HTML PRERENDERER
// Generates static HTML with tailored SEO metadata, JSON-LD, and
// semantic <h1> + <p> for all static/service routes AND live Wix
// Store products, plus public/sitemap.xml and public/robots.txt.
// ================================================================

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient, OAuthStrategy } from '@wix/sdk';
import { products as wixProductsModule } from '@wix/stores';
import {
  SEO_CONFIG,
  SITE_ORIGIN,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  buildCanonicalUrl,
  toAbsoluteImageUrl
} from '../src/services/seoConfig.js';

const WIX_CLIENT_ID = '8d22ac43-bd56-44f9-a4a3-0ab3e0a37492';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripHtmlTags(str = '') {
  return String(str)
    .replace(/<[^>]*>?/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeWixImageUrl(imgSource) {
  if (!imgSource) return DEFAULT_OG_IMAGE;
  if (typeof imgSource === 'string') {
    if (imgSource.startsWith('http://') || imgSource.startsWith('https://')) {
      return imgSource;
    }
    if (imgSource.startsWith('wix:image://v1/')) {
      const match = imgSource.match(/wix:image:\/\/v1\/([^/#]+)/);
      if (match && match[1]) {
        return `https://static.wixstatic.com/media/${match[1]}`;
      }
    }
    return toAbsoluteImageUrl(imgSource);
  }
  if (imgSource.url) return normalizeWixImageUrl(imgSource.url);
  if (imgSource.image?.url) return normalizeWixImageUrl(imgSource.image.url);
  return DEFAULT_OG_IMAGE;
}

function upsertTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`);
}

function buildLocalBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    logo: DEFAULT_OG_IMAGE,
    image: DEFAULT_OG_IMAGE,
    description:
      'Station Metalworks specializes in architectural iron works, custom metal fabrication, structural staircases, marine-grade cable and glass railings, ADA handrails, and motorized gates.',
    telephone: '+1-346-234-9640',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'North Hollywood',
      addressRegion: 'CA',
      addressCountry: 'US'
    },
    areaServed: {
      '@type': 'Country',
      name: 'United States'
    }
  };
}

function buildServiceJsonLd({ name, description, canonical }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url: canonical,
    provider: {
      '@type': 'LocalBusiness',
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`
    },
    areaServed: {
      '@type': 'Country',
      name: 'United States'
    }
  };
}

function buildProductJsonLd({ product, description, canonical, imageUrl }) {
  const numericPrice =
    typeof product.priceData?.price === 'number'
      ? product.priceData.price.toFixed(2)
      : typeof product.price?.price === 'number'
        ? product.price.price.toFixed(2)
        : undefined;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    image: [imageUrl],
    sku: product.sku || product._id || product.id,
    brand: {
      '@type': 'Brand',
      name: SITE_NAME
    },
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: product.priceData?.currency || product.price?.currency || 'USD',
      ...(numericPrice ? { price: numericPrice } : {}),
      availability:
        product.stock?.inStock === false
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock'
    }
  };

  return schema;
}

/**
 * Fetches live Wix Store products at build time.
 * Uses @wix/sdk + @wix/stores (supports Wix Catalog V3 & V1) with an
 * anonymous OAuth REST fallback, safely wrapped in try/catch.
 */
async function fetchLiveWixProducts() {
  try {
    const client = createClient({
      modules: { products: wixProductsModule },
      auth: OAuthStrategy({ clientId: WIX_CLIENT_ID })
    });

    const items = [];
    let queryResult = await client.products.queryProducts().limit(100).find();
    if (Array.isArray(queryResult?.items)) {
      items.push(...queryResult.items);
    }
    while (queryResult?.hasNext && queryResult.hasNext()) {
      queryResult = await queryResult.next();
      if (Array.isArray(queryResult?.items)) {
        items.push(...queryResult.items);
      }
    }

    if (items.length > 0) {
      console.log(`[Station Metalworks SEO] Loaded ${items.length} live Wix products via @wix/sdk.`);
      return items;
    }
  } catch (sdkErr) {
    console.warn('[Station Metalworks SEO] Wix SDK query notice, trying REST fallback:', sdkErr.message);
  }

  // Fallback: Anonymous OAuth REST token + Wix Stores query
  try {
    const tokenRes = await fetch('https://www.wixapis.com/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        clientId: WIX_CLIENT_ID,
        grantType: 'anonymous'
      })
    });
    if (!tokenRes.ok) {
      throw new Error(`OAuth token HTTP ${tokenRes.status}`);
    }
    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    if (!accessToken) {
      throw new Error('No access_token returned by Wix OAuth');
    }

    const endpoints = [
      'https://www.wixapis.com/stores/v3/products/query',
      'https://www.wixapis.com/stores/v1/products/query'
    ];
    for (const endpoint of endpoints) {
      const prodRes = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({ query: { paging: { limit: 100 } } })
      });
      if (prodRes.ok) {
        const data = await prodRes.json();
        const products = data.products || data.items || [];
        if (products.length > 0) {
          console.log(`[Station Metalworks SEO] Loaded ${products.length} products via REST (${endpoint}).`);
          return products;
        }
      }
    }
  } catch (restErr) {
    console.warn('[Station Metalworks SEO] REST product fetch fallback skipped:', restErr.message);
  }

  return [];
}

function buildAllRoutes(liveProducts) {
  const routes = [];
  const seenCanonicals = new Set();
  const seenTitles = new Set();
  const seenDescs = new Set();

  // 1. Static & Service routes defined in SEO_CONFIG
  for (const [key, cfg] of Object.entries(SEO_CONFIG)) {
    const cleanPath = cfg.cleanPath || (key === 'home' ? '/' : `/${key}`);
    const canonical = buildCanonicalUrl(cleanPath);
    const isService = cleanPath.startsWith('/services');

    const jsonLd =
      cleanPath === '/'
        ? buildLocalBusinessJsonLd()
        : isService
          ? buildServiceJsonLd({
              name: cfg.h1 || cfg.title,
              description: cfg.description,
              canonical
            })
          : [
              buildLocalBusinessJsonLd(),
              {
                '@context': 'https://schema.org',
                '@type': 'WebPage',
                name: cfg.title,
                description: cfg.description,
                url: canonical
              }
            ];

    routes.push({
      cleanPath,
      title: cfg.title,
      description: cfg.description,
      canonical,
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      h1: cfg.h1 || cfg.title,
      lead: cfg.lead || cfg.description,
      jsonLd
    });

    seenCanonicals.add(canonical);
    seenTitles.add(cfg.title);
    seenDescs.add(cfg.description);
  }

  // 2. Dynamic Wix Store Product routes (/product/<slug-or-id>)
  for (const prod of liveProducts) {
    const slugOrId = String(prod.slug || prod._id || prod.id || '').trim();
    if (!slugOrId) continue;

    const cleanPath = `/product/${slugOrId}`;
    const canonical = buildCanonicalUrl(cleanPath);
    if (seenCanonicals.has(canonical)) continue;

    const name = String(prod.name || slugOrId).trim();
    const rawDesc = stripHtmlTags(prod.description || '');
    const priceFormatted =
      prod.priceData?.formatted?.price ||
      (typeof prod.priceData?.price === 'number' ? `$${prod.priceData.price.toFixed(2)}` : '');

    let title = `${name} | ${SITE_NAME}`;
    if (seenTitles.has(title)) {
      title = `${name} (${slugOrId}) | ${SITE_NAME}`;
    }

    let description = rawDesc
      ? `${name}${priceFormatted ? ` (${priceFormatted})` : ''} — ${rawDesc}`.slice(0, 285)
      : `Order ${name}${priceFormatted ? ` (${priceFormatted})` : ''} factory-direct from ${SITE_NAME}. Precision architectural metal fabrication with custom finishes and mounting hardware.`;

    if (seenDescs.has(description)) {
      description = `${description.slice(0, 245)} [SKU: ${slugOrId}]`;
    }

    const imageUrl = normalizeWixImageUrl(
      prod.media?.mainMedia?.image?.url || prod.media?.items?.[0]?.image?.url
    );

    routes.push({
      cleanPath,
      title,
      description,
      canonical,
      ogType: 'product',
      ogImage: imageUrl,
      h1: name,
      lead: rawDesc || description,
      jsonLd: buildProductJsonLd({
        product: prod,
        description,
        canonical,
        imageUrl
      })
    });

    seenCanonicals.add(canonical);
    seenTitles.add(title);
    seenDescs.add(description);
  }

  return routes;
}

function renderRouteHtml(templateHtml, route, primaryNavRoutes) {
  let html = templateHtml;

  const titleEsc = escapeHtml(route.title);
  const descEsc = escapeHtml(route.description);
  const canonicalEsc = escapeHtml(route.canonical);
  const ogTypeEsc = escapeHtml(route.ogType || 'website');
  const ogImgEsc = escapeHtml(route.ogImage || DEFAULT_OG_IMAGE);
  const siteNameEsc = escapeHtml(SITE_NAME);

  // <title>
  html = upsertTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`);

  // <meta name="description">
  html = upsertTag(
    html,
    /<meta\s+name=["']description["'][^>]*>/i,
    `<meta name="description" content="${descEsc}" />`
  );

  // <link rel="canonical">
  html = upsertTag(
    html,
    /<link\s+rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${canonicalEsc}" />`
  );

  // Open Graph
  html = upsertTag(
    html,
    /<meta\s+property=["']og:site_name["'][^>]*>/i,
    `<meta property="og:site_name" content="${siteNameEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${canonicalEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" content="${titleEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" content="${descEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+property=["']og:type["'][^>]*>/i,
    `<meta property="og:type" content="${ogTypeEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+property=["']og:image["'][^>]*>/i,
    `<meta property="og:image" content="${ogImgEsc}" />`
  );

  // Twitter
  html = upsertTag(
    html,
    /<meta\s+name=["']twitter:card["'][^>]*>/i,
    `<meta name="twitter:card" content="summary_large_image" />`
  );
  html = upsertTag(
    html,
    /<meta\s+name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" content="${titleEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" content="${descEsc}" />`
  );
  html = upsertTag(
    html,
    /<meta\s+name=["']twitter:image["'][^>]*>/i,
    `<meta name="twitter:image" content="${ogImgEsc}" />`
  );

  // JSON-LD schema
  if (route.jsonLd) {
    const jsonRaw = JSON.stringify(route.jsonLd).replace(/<\//g, '<\\/');
    const jsonTag = `<script type="application/ld+json">${jsonRaw}</script>`;
    html = upsertTag(
      html,
      /<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i,
      jsonTag
    );
  }

  // Semantic <h1> + <p> + internal navigation inside <div id="root">
  const navHtml = primaryNavRoutes
    .map((r) => `<a href="${escapeHtml(r.cleanPath)}">${escapeHtml(r.h1)}</a>`)
    .join(' · ');

  const rootContent = `<div id="root"><article class="smw-seo-prerender" style="max-width:980px;margin:0 auto;padding:6.5rem 1.5rem;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;"><h1>${escapeHtml(
    route.h1
  )}</h1><p>${escapeHtml(
    route.lead
  )}</p><nav aria-label="Station Metalworks Sections" style="margin-top:2rem;font-size:0.9rem;opacity:0.85;">${navHtml}</nav></article></div>`;

  html = html.replace(/<div\s+id=["']root["']>\s*<\/div>/i, rootContent);

  return html;
}

function buildSitemapXml(routes) {
  const today = new Date().toISOString().split('T')[0];
  const urls = routes
    .map((r) => {
      let priority = '0.8';
      let changefreq = 'weekly';
      if (r.cleanPath === '/') {
        priority = '1.0';
      } else if (r.cleanPath === '/shop' || r.cleanPath === '/services') {
        priority = '0.95';
      } else if (r.cleanPath.startsWith('/services/')) {
        priority = '0.9';
      } else if (r.cleanPath.startsWith('/product/')) {
        priority = '0.85';
      }
      return `  <url>
    <loc>${escapeHtml(r.canonical)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

function buildRobotsTxt() {
  return `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
}

async function main() {
  const templatePath = path.join(DIST_DIR, 'index.html');
  const templateHtml = await fs.readFile(templatePath, 'utf8');

  const liveProducts = await fetchLiveWixProducts();
  const routes = buildAllRoutes(liveProducts);
  const primaryNavRoutes = routes.filter((r) => !r.cleanPath.startsWith('/product/'));

  for (const route of routes) {
    const html = renderRouteHtml(templateHtml, route, primaryNavRoutes);
    const outPath =
      route.cleanPath === '/'
        ? path.join(DIST_DIR, 'index.html')
        : path.join(DIST_DIR, route.cleanPath.replace(/^\//, ''), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, html, 'utf8');
  }

  const sitemapXml = buildSitemapXml(routes);
  const robotsTxt = buildRobotsTxt();

  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  await fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8');
  await fs.writeFile(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  const productCount = routes.filter((r) => r.cleanPath.startsWith('/product/')).length;
  console.log(
    `[Station Metalworks SEO] Prerendered ${routes.length} unique static HTML routes (${
      routes.length - productCount
    } core/service + ${productCount} live Wix products) + sitemap.xml + robots.txt`
  );
}

main().catch((err) => {
  console.error('[Station Metalworks SEO] Prerender failed:', err);
  process.exit(1);
});
