import fs from 'fs';
import path from 'path';

const outDir = path.resolve('public/images/products');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

const PRODUCTS_CONFIG = [
  // Cleansers
  {
    file: 'cerave-hydrating-cleanser.svg',
    brand: 'CERAVE',
    name: 'Hydrating Facial Cleanser',
    category: 'CLEANSER • 236ML',
    bg: '#F5EFE9',
    bottle: '#FFFFFF',
    cap: '#0E7490',
    accent: '#0891B2',
    shape: 'pump'
  },
  {
    file: 'cerave-hydrating-cleanser-detail.svg',
    brand: 'CERAVE',
    name: 'Ceramides & HA Formula',
    category: 'BARRIER CARE • 236ML',
    bg: '#F2EBE4',
    bottle: '#FFFFFF',
    cap: '#0E7490',
    accent: '#0891B2',
    shape: 'pump'
  },
  {
    file: 'lrp-effaclar-gel.svg',
    brand: 'LA ROCHE-POSAY',
    name: 'Effaclar Purifying Foaming Gel',
    category: 'PURIFYING GEL • 200ML',
    bg: '#EEF4F8',
    bottle: '#0284C7',
    cap: '#0369A1',
    accent: '#0284C7',
    shape: 'tube'
  },
  {
    file: 'cetaphil-gentle-cleanser.svg',
    brand: 'CETAPHIL',
    name: 'Gentle Skin Cleanser',
    category: 'FOR DRY & SENSITIVE • 250ML',
    bg: '#F0F5F2',
    bottle: '#FFFFFF',
    cap: '#15803D',
    accent: '#15803D',
    shape: 'pump'
  },
  {
    file: 'cosrx-good-morning.svg',
    brand: 'COSRX',
    name: 'Low pH Good Morning Gel',
    category: 'BHA & TEA TREE • 150ML',
    bg: '#FAF5ED',
    bottle: '#FFFFFF',
    cap: '#EAB308',
    accent: '#CA8A04',
    shape: 'tube'
  },

  // Serums
  {
    file: 'the-ordinary-niacinamide.svg',
    brand: 'THE ORDINARY',
    name: 'Niacinamide 10% + Zinc 1%',
    category: 'MINERAL BLEMISH FORMULA • 30ML',
    bg: '#F6F3EE',
    bottle: '#FDFCFA',
    cap: '#E5E0D8',
    accent: '#78716C',
    shape: 'dropper'
  },
  {
    file: 'boj-glow-serum.svg',
    brand: 'BEAUTY OF JOSEON',
    name: 'Glow Serum : Propolis',
    category: 'PROPOLIS + NIACINAMIDE • 30ML',
    bg: '#FAF2E6',
    bottle: '#FEF3C7',
    cap: '#FDE68A',
    accent: '#D97706',
    shape: 'dropper'
  },
  {
    file: 'the-ordinary-ha.svg',
    brand: 'THE ORDINARY',
    name: 'Hyaluronic Acid 2% + B5',
    category: 'HYDRATION SUPPORT • 30ML',
    bg: '#F3F4F6',
    bottle: '#FDFCFA',
    cap: '#E5E0D8',
    accent: '#6B7280',
    shape: 'dropper'
  },
  {
    file: 'cosrx-snail-essence.svg',
    brand: 'COSRX',
    name: 'Advanced Snail 96 Essence',
    category: 'MUCIN POWER ESSENCE • 100ML',
    bg: '#F7F5EE',
    bottle: '#FCFBF7',
    cap: '#1C1917',
    accent: '#44403C',
    shape: 'tall-pump'
  },

  // Moisturizers
  {
    file: 'cerave-moisturizing-cream.svg',
    brand: 'CERAVE',
    name: 'Moisturizing Cream',
    category: '3 ESSENTIAL CERAMIDES • 340G',
    bg: '#F5EFE9',
    bottle: '#FFFFFF',
    cap: '#0284C7',
    accent: '#0369A1',
    shape: 'jar'
  },
  {
    file: 'lrp-cicaplast-b5.svg',
    brand: 'LA ROCHE-POSAY',
    name: 'Cicaplast Baume B5+',
    category: 'SOOTHING REPAIRING BALM • 40ML',
    bg: '#F0F4F8',
    bottle: '#FFFFFF',
    cap: '#0284C7',
    accent: '#0284C7',
    shape: 'tube'
  },
  {
    file: 'neutrogena-hydro-boost.svg',
    brand: 'NEUTROGENA',
    name: 'Hydro Boost Water Gel',
    category: 'HYALURONIC ACID • 50G',
    bg: '#EEF6FB',
    bottle: '#38BDF8',
    cap: '#0284C7',
    accent: '#0369A1',
    shape: 'jar'
  },
  {
    file: 'cosrx-birch-lotion.svg',
    brand: 'COSRX',
    name: 'Oil-Free Birch Sap Lotion',
    category: 'ULTRA-MOISTURIZING • 100ML',
    bg: '#F8F6F0',
    bottle: '#FCFBF7',
    cap: '#1C1917',
    accent: '#15803D',
    shape: 'tall-pump'
  },

  // Sunscreens
  {
    file: 'boj-relief-sun.svg',
    brand: 'BEAUTY OF JOSEON',
    name: 'Relief Sun : Rice + Probiotics',
    category: 'SPF 50+ PA++++ • 50ML',
    bg: '#F8F5EE',
    bottle: '#FAF6ED',
    cap: '#EADFC7',
    accent: '#B45309',
    shape: 'tube'
  },
  {
    file: 'lrp-uvmune-400.svg',
    brand: 'LA ROCHE-POSAY',
    name: 'Anthelios UVMune 400',
    category: 'INVISIBLE FLUID SPF50+ • 50ML',
    bg: '#FBF5EE',
    bottle: '#FFFFFF',
    cap: '#EA580C',
    accent: '#EA580C',
    shape: 'flat-fluid'
  },
  {
    file: 'neutrogena-dry-touch.svg',
    brand: 'NEUTROGENA',
    name: 'Ultra Sheer Dry-Touch',
    category: 'BROAD SPECTRUM SPF 50+ • 88ML',
    bg: '#F0F7FB',
    bottle: '#38BDF8',
    cap: '#0284C7',
    accent: '#0369A1',
    shape: 'tube'
  },
  {
    file: 'cosrx-aloe-sun.svg',
    brand: 'COSRX',
    name: 'Aloe Soothing Sun Cream',
    category: 'SPF 50+ PA+++ • 50ML',
    bg: '#F2F8F3',
    bottle: '#FFFFFF',
    cap: '#16A34A',
    accent: '#15803D',
    shape: 'tube'
  },

  // Makeup
  {
    file: 'maybelline-fit-me.svg',
    brand: 'MAYBELLINE',
    name: 'Fit Me Matte + Poreless',
    category: 'FOUNDATION • 30ML',
    bg: '#FAF0E8',
    bottle: '#F4ECE4',
    cap: '#18181B',
    accent: '#06B6D4',
    shape: 'bottle-square'
  },
  {
    file: 'maybelline-age-rewind.svg',
    brand: 'MAYBELLINE',
    name: 'Instant Age Rewind Eraser',
    category: 'MULTI-USE CONCEALER • 6ML',
    bg: '#FDF2E9',
    bottle: '#FED7AA',
    cap: '#E11D48',
    accent: '#BE123C',
    shape: 'pen'
  },
  {
    file: 'maybelline-sky-high.svg',
    brand: 'MAYBELLINE',
    name: 'Sky High Waterproof Mascara',
    category: 'VERY BLACK • 7.2ML',
    bg: '#FCE7F3',
    bottle: '#F472B6',
    cap: '#DB2777',
    accent: '#BE185D',
    shape: 'cylinder'
  },
  {
    file: 'the-ordinary-primer.svg',
    brand: 'THE ORDINARY',
    name: 'High-Adherence Silicone Primer',
    category: 'SURFACE ADAPTIVE • 30ML',
    bg: '#F5F5F4',
    bottle: '#FAFAF9',
    cap: '#1C1917',
    accent: '#57534E',
    shape: 'tube'
  },

  // Hair & Body
  {
    file: 'cerave-sa-cleanser.svg',
    brand: 'CERAVE',
    name: 'SA Smoothing Cleanser',
    category: 'SALICYLIC ACID • 236ML',
    bg: '#F2F6F9',
    bottle: '#FFFFFF',
    cap: '#0284C7',
    accent: '#0369A1',
    shape: 'pump'
  },
  {
    file: 'cetaphil-body-lotion.svg',
    brand: 'CETAPHIL',
    name: 'Moisturizing Lotion Body',
    category: 'ALL SKIN TYPES • 591ML',
    bg: '#F0F5F2',
    bottle: '#FFFFFF',
    cap: '#15803D',
    accent: '#15803D',
    shape: 'pump'
  },
  {
    file: 'the-ordinary-hair-serum.svg',
    brand: 'THE ORDINARY',
    name: 'Multi-Peptide Hair Density',
    category: 'CONCENTRATED SCALP CARE • 60ML',
    bg: '#F5F4F0',
    bottle: '#451A03',
    cap: '#1C1917',
    accent: '#78350F',
    shape: 'dropper'
  },
  {
    file: 'neutrogena-rainbath.svg',
    brand: 'NEUTROGENA',
    name: 'Rainbath Shower & Bath Gel',
    category: 'REFRESHING BODY WASH • 473ML',
    bg: '#FDF6EC',
    bottle: '#FEF08A',
    cap: '#EA580C',
    accent: '#D97706',
    shape: 'tall-pump'
  }
];

function generateSvg(cfg) {
  const { brand, name, category, bg, bottle, cap, accent, shape } = cfg;

  let silhouetteSvg = '';

  if (shape === 'dropper') {
    silhouetteSvg = `
      <!-- Dropper Pipette & Cap -->
      <path d="M292 100 L308 100 L308 120 L292 120 Z" fill="#E2DAD0" />
      <ellipse cx="300" cy="98" rx="14" ry="10" fill="#2E2C2A" />
      <rect x="272" y="120" width="56" height="42" rx="4" fill="${cap}" stroke="#D1C7BA" stroke-width="1.5" />
      
      <!-- Amber / Glass Bottle -->
      <rect x="220" y="162" width="160" height="380" rx="20" fill="${bottle}" stroke="#D1C7BA" stroke-width="2" />
      <rect x="232" y="174" width="16" height="356" rx="8" fill="#FFFFFF" opacity="0.45" />

      <!-- Minimalist Label -->
      <rect x="236" y="240" width="128" height="230" rx="3" fill="#FAF8F5" stroke="#E3DBD1" stroke-width="1" />
    `;
  } else if (shape === 'jar') {
    silhouetteSvg = `
      <!-- Jar Lid -->
      <rect x="180" y="240" width="240" height="54" rx="8" fill="${cap}" stroke="#C8BFB2" stroke-width="2" />
      <rect x="186" y="246" width="228" height="6" rx="3" fill="#FFFFFF" opacity="0.4" />

      <!-- Jar Body -->
      <rect x="190" y="294" width="220" height="230" rx="16" fill="${bottle}" stroke="#D1C7BA" stroke-width="2" />
      <rect x="202" y="306" width="18" height="206" rx="8" fill="#FFFFFF" opacity="0.5" />

      <!-- Label -->
      <rect x="210" y="340" width="180" height="130" rx="4" fill="#FAF8F5" stroke="#E3DBD1" stroke-width="1" />
    `;
  } else if (shape === 'tube') {
    silhouetteSvg = `
      <!-- Tube Body (tapered top) -->
      <path d="M210 170 L390 170 L360 480 L240 480 Z" fill="${bottle}" stroke="#D1C7BA" stroke-width="2" />
      <!-- Crimped Tube Edge -->
      <rect x="205" y="160" width="190" height="14" rx="2" fill="${cap}" opacity="0.7" />
      <line x1="210" y1="167" x2="390" y2="167" stroke="#FFFFFF" stroke-width="1" stroke-dasharray="4,4" />

      <!-- Tube Flip Cap -->
      <rect x="250" y="480" width="100" height="50" rx="4" fill="${cap}" stroke="#B8AEA0" stroke-width="1.5" />

      <!-- Label -->
      <rect x="235" y="240" width="130" height="180" rx="4" fill="#FAF8F5" stroke="#E3DBD1" stroke-width="1" opacity="0.95" />
    `;
  } else if (shape === 'flat-fluid') {
    silhouetteSvg = `
      <!-- Fluid Bottle with offset nozzle -->
      <rect x="220" y="180" width="160" height="340" rx="24" fill="${bottle}" stroke="#D1C7BA" stroke-width="2" />
      <!-- Offset nozzle -->
      <rect x="240" y="130" width="36" height="50" rx="4" fill="${cap}" stroke="#B8AEA0" stroke-width="1.5" />
      
      <!-- Label -->
      <rect x="236" y="240" width="128" height="220" rx="4" fill="#FAF8F5" stroke="#E3DBD1" stroke-width="1" />
    `;
  } else {
    // Default pump bottle
    silhouetteSvg = `
      <!-- Pump Mechanism -->
      <rect x="282" y="120" width="36" height="30" rx="2" fill="#E8E1D5" />
      <path d="M280 125 L245 125" stroke="#333" stroke-width="10" stroke-linecap="round" />
      <rect x="272" y="150" width="56" height="30" rx="3" fill="${cap}" stroke="#C4B9AA" stroke-width="1.5" />

      <!-- Bottle Body -->
      <rect x="210" y="180" width="180" height="380" rx="16" fill="${bottle}" stroke="#D1C7BA" stroke-width="2" />
      <rect x="222" y="192" width="18" height="356" rx="8" fill="#FFFFFF" opacity="0.55" />

      <!-- Label Block -->
      <rect x="226" y="250" width="148" height="240" rx="4" fill="#FAF8F5" stroke="#E3DBD1" stroke-width="1" />
    `;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750" width="600" height="750">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${bg}" />
      <stop offset="100%" stop-color="#E8E0D5" />
    </linearGradient>
    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#1A1817" flood-opacity="0.08" />
    </filter>
  </defs>

  <!-- Editorial Warm Canvas -->
  <rect width="600" height="750" fill="url(#bgGrad)" />

  <!-- Studio Ambient Ground -->
  <ellipse cx="300" cy="590" rx="170" ry="22" fill="#D8CFBF" opacity="0.45" />

  <!-- Product Shape -->
  <g filter="url(#cardShadow)">
    ${silhouetteSvg}
    
    <!-- Central Label Branding -->
    <text x="300" y="285" font-family="Georgia, serif" font-size="10" font-weight="600" letter-spacing="3" fill="${accent}" text-anchor="middle">AURELIAA</text>
    <line x1="265" y1="298" x2="335" y2="298" stroke="#DDD4C7" stroke-width="1" />
    
    <text x="300" y="330" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="0.5" fill="#1C1917" text-anchor="middle">${brand}</text>
    <text x="300" y="375" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="11" font-weight="500" fill="#44403C" text-anchor="middle">${name.length > 24 ? name.substring(0, 22) + '…' : name}</text>
    
    <text x="300" y="420" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="9" font-weight="600" letter-spacing="1" fill="${accent}" text-anchor="middle">${category}</text>
  </g>

  <!-- Quality Stamp -->
  <text x="560" y="720" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="9" letter-spacing="2" fill="#8C847A" text-anchor="end">100% AUTHENTIC IMPORT</text>
</svg>`;
}

for (const cfg of PRODUCTS_CONFIG) {
  const filePath = path.join(outDir, cfg.file);
  const content = generateSvg(cfg);
  fs.writeFileSync(filePath, content, 'utf8');
}

console.log(`Generated ${PRODUCTS_CONFIG.length} authentic SVG images in ${outDir}`);
