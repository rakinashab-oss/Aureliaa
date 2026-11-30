/**
 * Product placeholder SVG generator for Aureliaa.
 * Creates calm, editorial, neutral-toned bottle/tube silhouettes with brand markings.
 * Generates properly URL-encoded data URIs ensuring compatibility in all browsers.
 */

const CATEGORY_STYLES = {
  Cleanser: { bg: '#F5EFE9', cap: '#0891B2', accent: '#0E7490' },
  Serum: { bg: '#FAF2E6', cap: '#D97706', accent: '#B45309' },
  Moisturizer: { bg: '#F0F4F8', cap: '#0284C7', accent: '#0369A1' },
  Sunscreen: { bg: '#F8F5EE', cap: '#EA580C', accent: '#C2410C' },
  Makeup: { bg: '#FAF0E8', cap: '#BE123C', accent: '#9F1239' },
  'Hair & Body': { bg: '#F2F6F9', cap: '#15803D', accent: '#166534' },
};

export function getProductPlaceholderSvg(product = {}) {
  const category = product.category || 'Cleanser';
  const style = CATEGORY_STYLES[category] || CATEGORY_STYLES.Cleanser;
  const brand = (product.brand || 'Aureliaa').toUpperCase();
  const name = product.name || 'Skincare Formula';
  const shortName = name.length > 24 ? name.substring(0, 22) + '…' : name;
  const size = product.sizes && product.sizes.length ? product.sizes[0] : (product.size || '');

  const rawSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="${style.bg}" />
        <stop offset="100%" stop-color="#EBE3D7" />
      </linearGradient>
    </defs>
    
    <rect width="600" height="750" fill="url(#bg)" />
    <ellipse cx="300" cy="600" rx="170" ry="22" fill="#D9D0C1" opacity="0.45" />

    <!-- Container -->
    <rect x="282" y="130" width="36" height="30" rx="2" fill="#E8E1D5" />
    <path d="M280 135 L245 135" stroke="#333" stroke-width="10" stroke-linecap="round" />
    <rect x="272" y="160" width="56" height="30" rx="3" fill="${style.cap}" stroke="#C4B9AA" stroke-width="1.5" />

    <rect x="210" y="190" width="180" height="380" rx="16" fill="#FAF8F5" stroke="#D1C7BA" stroke-width="2" />
    <rect x="222" y="202" width="18" height="356" rx="8" fill="#FFFFFF" opacity="0.6" />

    <rect x="226" y="260" width="148" height="240" rx="4" fill="#FAF8F5" stroke="#E3DBD1" stroke-width="1" />
    
    <text x="300" y="295" font-family="Georgia, serif" font-size="10" font-weight="600" letter-spacing="3" fill="${style.accent}" text-anchor="middle">AURELIAA</text>
    <line x1="265" y1="308" x2="335" y2="308" stroke="#DDD4C7" stroke-width="1" />
    <text x="300" y="340" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="0.5" fill="#1C1917" text-anchor="middle">${brand}</text>
    <text x="300" y="385" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11" font-weight="500" fill="#44403C" text-anchor="middle">${shortName}</text>
    <text x="300" y="430" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="9" font-weight="600" letter-spacing="1" fill="${style.accent}" text-anchor="middle">${category.toUpperCase()} • ${size}</text>
    
    <text x="560" y="720" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="9" letter-spacing="2" fill="#8C847A" text-anchor="end">100% AUTHENTIC IMPORT</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvg)}`;
}
