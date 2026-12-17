/**
 * STATION METALWORKS — CENTRALIZED SEO CONFIGURATION & HEAD MANAGER
 * Shared between the React 19 SPA and scripts/prerender-seo.mjs.
 */

export const SITE_ORIGIN = 'https://www.stationmetalworks.com';
export const SITE_NAME = 'Station Metalworks';
export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/logo.png`;

export function toAbsoluteImageUrl(imgUrl) {
  if (!imgUrl) return DEFAULT_OG_IMAGE;
  if (imgUrl.startsWith('http://') || imgUrl.startsWith('https://')) return imgUrl;
  return `${SITE_ORIGIN}${imgUrl.startsWith('/') ? '' : '/'}${imgUrl}`;
}

export function buildCanonicalUrl(pathOrKey = '/') {
  if (!pathOrKey || pathOrKey === 'home' || pathOrKey === '/') {
    return `${SITE_ORIGIN}/`;
  }
  const clean = String(pathOrKey)
    .split('?')[0]
    .replace(/^#/, '')
    .trim()
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');

  if (!clean || clean === 'home') {
    return `${SITE_ORIGIN}/`;
  }
  return `${SITE_ORIGIN}/${clean}`;
}

export const SEO_CONFIG = {
  // 1. Home (/)
  home: {
    cleanPath: '/',
    title: 'Iron Works & Metal Fabrication | Station Metalworks',
    description:
      'Station Metalworks specializes in iron works, metal fabrication, steel fabrication, wrought iron, railings, staircases, gates and custom metalwork.',
    h1: 'Architectural Iron Works & Precision Metal Fabrication',
    lead:
      'Custom structural staircases, marine-grade cable and glass railings, ADA-compliant handrails, motorized driveway gates, and precision steel fabrication engineered to IBC and AWS D1.1 standards.'
  },

  // 2. Shop (/shop)
  shop: {
    cleanPath: '/shop',
    title: 'Shop Handrails & Metal Railings | Station Metalworks',
    description:
      'Shop premium metal handrails, railing systems and wrought iron products by Station Metalworks. Custom sizes and quality metal fabrication available.',
    h1: 'Architectural Metal Handrails, Brackets & Railing Hardware Catalog',
    lead:
      'Explore precision-crafted stainless steel, aluminum, and matte black wrought iron handrails, wall-mount brackets, posts, and custom-cut railing systems shipped factory-direct.'
  },

  // 3. Services Hub (/services) — distinct from /services/custom
  services: {
    cleanPath: '/services',
    title: 'Metal Fabrication & Iron Works Services | Station Metalworks',
    description:
      'Explore Station Metalworks architectural metal fabrication services: floating staircases, cable and glass railings, ADA handrails, driveway gates, and custom steel engineering.',
    h1: 'Architectural Metal Fabrication & Structural Iron Works Services',
    lead:
      'Full-service CAD engineering, 6kW fiber laser cutting, AWS D1.1 structural welding, electrostatic powder coating, and turnkey fabrication for residential and commercial architecture.'
  },

  // 4. Staircase Systems (/services/stairs)
  'services/stairs': {
    cleanPath: '/services/stairs',
    title: 'Custom Metal Staircase Systems | Station Metalworks',
    description:
      'Custom metal staircase systems by Station Metalworks. Expert steel fabrication and iron works for modern residential and commercial staircases.',
    h1: 'Custom Floating Cantilever & Mono-Stringer Metal Staircase Systems',
    lead:
      'A36 structural carbon steel staircases with solid walnut and white oak treads, concealed wall embeds, and PE-stamped load calculations built to IRC and IBC codes.'
  },

  // 5. Railing Systems (/services/railings)
  'services/railings': {
    cleanPath: '/services/railings',
    title: 'Custom Metal Railing Systems | Station Metalworks',
    description:
      'Custom metal railing systems built with expert steel fabrication and iron works. Station Metalworks creates railings for residential and commercial spaces.',
    h1: 'Marine-Grade Cable, Tempered Glass & Custom Metal Railing Systems',
    lead:
      'Pre-engineered AISI 316 stainless steel cable railings, frameless laminated glass balustrades, and powder-coated architectural guardrails for decks, balconies, and interiors.'
  },

  // 6. ADA Handrails (/services/handrails)
  'services/handrails': {
    cleanPath: '/services/handrails',
    title: 'ADA Handrails & Metal Railings | Station Metalworks',
    description:
      'Explore ADA handrails by Station Metalworks, combining durable steel fabrication, custom metalwork and functional railing solutions for your project.',
    h1: 'ADA-Compliant Wall & Ramp Metal Handrail Systems',
    lead:
      'Heavy-duty modular AISI 304/316 stainless steel and powder-coated grab rails engineered to ADA Chapter 5 grip diameter, wall clearance, and tactile return specifications.'
  },

  // 7. Gates & Fences (/services/gates)
  'services/gates': {
    cleanPath: '/services/gates',
    title: 'Wrought Iron Gates & Fences | Station Metalworks',
    description:
      'Custom wrought iron gates and metal fences by Station Metalworks. Durable iron works and steel fabrication for residential and commercial properties.',
    h1: 'Automated Driveway Gates, Wrought Iron & Privacy Perimeter Enclosures',
    lead:
      'Cantilever sliding gates, motorized estate swing gates, laser-cut Corten privacy screens, and 6061-T6 aircraft-grade aluminum enclosures built for security and durability.'
  },

  // 8. Custom Fabrication (/services/custom) — distinct from /services hub
  'services/custom': {
    cleanPath: '/services/custom',
    title: 'Custom Metal & Steel Fabrication | Station Metalworks',
    description:
      'Custom metal fabrication and steel fabrication by Station Metalworks. From CNC laser-cut steel and AWS D1.1 welding to one-of-a-kind architectural metalwork.',
    h1: 'Custom Heavy Steel Fabrication, CNC Laser Cutting & Architectural Metalwork',
    lead:
      'Bespoke architectural steel assemblies, trellises, acoustic steel-and-glass partitions, and Corten features fabricated directly from CAD/DXF blueprints to ±0.05mm precision.'
  },

  // 9. Portfolio (/portfolio)
  portfolio: {
    cleanPath: '/portfolio',
    title: 'Architectural Portfolio & Selected Works | Station Metalworks',
    description:
      'Explore Station Metalworks architectural portfolio: custom floating stairs, thermal steel French doors, frameless glass railings, and motorized gates.',
    h1: 'Architectural Metalwork Portfolio & Selected Installations',
    lead:
      'Case studies of luxury residential and commercial installations across California, Texas, Colorado, and Florida featuring monostringer stairs, thermal steel doors, and custom gates.'
  },

  // 10. Community / Projects (/community)
  community: {
    cleanPath: '/community',
    title: 'Metal Fabrication Projects & Trade Community | Station Metalworks',
    description:
      'Explore Station Metalworks projects featuring custom metal fabrication, iron works, steel railings, staircases, gates, fences and wrought iron.',
    h1: 'Station Metalworks Builder Community & Field Installations',
    lead:
      'Connect with architects, general contractors, and designers building with Station Metalworks precision railings, staircases, and custom architectural steel.'
  },

  // 11. About Us (/about)
  about: {
    cleanPath: '/about',
    title: 'About Our Iron Works Company | Station Metalworks',
    description:
      'Meet Station Metalworks, specialists in iron works, steel fabrication and custom metal fabrication focused on quality craftsmanship and modern design.',
    h1: 'About Station Metalworks — Precision Metallurgy & Craftsmanship',
    lead:
      'Inside our fabrication facility: 6kW fiber laser cutting, 250-ton CNC hydraulic forming, AWS D1.1 pulsed TIG welding cells, and uncompromising architectural quality control.'
  },

  // 12. Contact (/contact)
  contact: {
    cleanPath: '/contact',
    title: 'Welder Near Me & Metal Fabrication Contact | Station Metalworks',
    description:
      'Looking for a welder near me or custom metal fabrication? Contact Station Metalworks for iron works, steel fabrication, railings and custom projects.',
    h1: 'Request a Custom Metal Fabrication Quote or Engineering Consultation',
    lead:
      'Upload architectural blueprints, schedule an on-site laser measurement, or request a quote for custom staircases, railings, ADA handrails, and structural steelwork.'
  }
};

/**
 * Helper to update page metadata dynamically in document <head>
 * NEVER uses window.location.href (avoids #/... fragments and preview domains).
 */
export function updateMetaTags(pageKey, customData = null) {
  if (typeof document === 'undefined') return;

  const baseSeo = SEO_CONFIG[pageKey] || SEO_CONFIG.home;
  const seo = customData
    ? {
        ...baseSeo,
        ...customData
      }
    : baseSeo;

  const canonicalPath =
    customData?.canonicalPath ||
    seo.cleanPath ||
    (pageKey && pageKey !== 'home' ? `/${String(pageKey).replace(/^\/+/, '')}` : '/');
  const canonicalUrl = buildCanonicalUrl(canonicalPath);
  const ogImage = toAbsoluteImageUrl(customData?.image || seo.image || DEFAULT_OG_IMAGE);
  const ogType = customData?.ogType || 'website';

  // 1. Update title
  document.title = seo.title;

  // 2. Helper to set or create meta tag
  const setMeta = (nameAttr, nameVal, contentVal) => {
    let el = document.querySelector(`meta[${nameAttr}="${nameVal}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(nameAttr, nameVal);
      document.head.appendChild(el);
    }
    el.setAttribute('content', contentVal);
  };

  // 3. Standard description
  setMeta('name', 'description', seo.description);

  // 4. OpenGraph tags with clean canonical URL
  setMeta('property', 'og:site_name', SITE_NAME);
  setMeta('property', 'og:title', seo.title);
  setMeta('property', 'og:description', seo.description);
  setMeta('property', 'og:type', ogType);
  setMeta('property', 'og:url', canonicalUrl);
  setMeta('property', 'og:image', ogImage);

  // 5. Twitter tags
  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', seo.title);
  setMeta('name', 'twitter:description', seo.description);
  setMeta('name', 'twitter:image', ogImage);

  // 6. Clean canonical link under https://www.stationmetalworks.com
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);
}
