import React from 'react';
import type { Product } from '../types';

type ArtVariant =
  | 'rice'
  | 'oil'
  | 'pasta'
  | 'cheese'
  | 'milk'
  | 'bread'
  | 'honey'
  | 'juice'
  | 'tea'
  | 'detergent'
  | 'pharmacy'
  | 'default';

function detectArtVariant(product: Product, categoryName?: string | null): ArtVariant {
  const name = (product.name || '').toLowerCase();
  const catName = (categoryName || '').toLowerCase();
  const cat = (product.category_id || '').toLowerCase();
  const combined = `${name} ${catName}`;

  if (name.includes('أرز') || name.includes('رز') || name.includes('سكر') || name.includes('دقيق')) {
    return 'rice';
  }
  if (name.includes('زيت') || name.includes('سمن')) return 'oil';
  if (name.includes('مكرونة') || name.includes('شعرية') || name.includes('نودلز')) return 'pasta';
  if (name.includes('جبن') || name.includes('جبنة') || name.includes('زبدة')) return 'cheese';
  if (
    name.includes('حليب') ||
    name.includes('لبن') ||
    name.includes('زبادي') ||
    cat === 'cat-3' ||
    catName.includes('ألبان') ||
    catName.includes('جبن')
  ) {
    return 'milk';
  }
  if (name.includes('عسل') || name.includes('مربى')) return 'honey';
  if (
    name.includes('عيش') ||
    name.includes('توست') ||
    name.includes('خبز') ||
    name.includes('كرواسون') ||
    cat === 'cat-6' ||
    catName.includes('مخبوزات') ||
    catName.includes('حلويات')
  ) {
    return 'bread';
  }
  if (name.includes('عصير') || name.includes('مياه') || name.includes('صودا') || name.includes('بيبسي')) {
    return 'juice';
  }
  if (
    name.includes('شاي') ||
    name.includes('قهوة') ||
    name.includes('نسكافيه') ||
    cat === 'cat-4' ||
    catName.includes('مشروبات') ||
    catName.includes('كافيه')
  ) {
    return 'tea';
  }
  if (
    name.includes('غسيل') ||
    name.includes('منظف') ||
    name.includes('صابون') ||
    name.includes('شامبو') ||
    cat === 'cat-5' ||
    catName.includes('منظفات')
  ) {
    return 'detergent';
  }
  if (
    combined.includes('فيتامين') ||
    combined.includes('دواء') ||
    combined.includes('كريم') ||
    combined.includes('عناية') ||
    combined.includes('صيدل')
  ) {
    return 'pharmacy';
  }
  if (catName.includes('بقالة') || catName.includes('تموين')) {
    return 'rice';
  }
  return 'default';
}

interface Props {
  product: Product;
  compact?: boolean;
  categoryName?: string | null;
}

/**
 * Curated studio-lit minimalist SVG product packaging art for items without uploaded photos.
 * Zero external image dependencies, crisp at all DPIs, grounded in warm neutral studio surfaces.
 */
export const ProductVisualArt: React.FC<Props> = ({ product, compact = false, categoryName }) => {
  const variant = detectArtVariant(product, categoryName);
  const sizeClass = compact ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-20 h-20 sm:w-24 sm:h-24';

  const palettes: Record<ArtVariant, { bg: string; primary: string; secondary: string; accent: string }> = {
    rice: { bg: '#F4F1EA', primary: '#1F4E3D', secondary: '#E5DEC9', accent: '#C69C4D' },
    oil: { bg: '#FAF4E4', primary: '#B87A14', secondary: '#F2C94C', accent: '#2E5B3E' },
    pasta: { bg: '#F9EFE6', primary: '#B84A27', secondary: '#E8A849', accent: '#234C3C' },
    cheese: { bg: '#F3F6FA', primary: '#1E4D7A', secondary: '#F7E093', accent: '#D97706' },
    milk: { bg: '#EEF5F9', primary: '#1D5C8A', secondary: '#FFFFFF', accent: '#5CA9D6' },
    bread: { bg: '#F8EFE3', primary: '#8C4D1E', secondary: '#E3B073', accent: '#4A6E43' },
    honey: { bg: '#FBF1DA', primary: '#9C5B0B', secondary: '#F4B428', accent: '#3F6212' },
    juice: { bg: '#FDF0E5', primary: '#C24D12', secondary: '#F9942A', accent: '#2F6F44' },
    tea: { bg: '#F5ECEB', primary: '#7C2323', secondary: '#D99B52', accent: '#1F4D3D' },
    detergent: { bg: '#EBF7F4', primary: '#0F6658', secondary: '#F2D04E', accent: '#0284C7' },
    pharmacy: { bg: '#EDF6F7', primary: '#0F4C5C', secondary: '#2DD4BF', accent: '#047857' },
    default: { bg: '#EFF4F2', primary: '#004D3F', secondary: '#CED46A', accent: '#006D41' },
  };

  const p = palettes[variant];

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-hidden select-none"
      style={{ backgroundColor: p.bg }}
    >
      {/* Soft Studio Surface Floor Shadow */}
      <div
        aria-hidden="true"
        className="w-20 sm:w-24 h-3 rounded-full opacity-15 translate-y-12 sm:translate-y-14 blur-[2px]"
        style={{ backgroundColor: p.primary }}
      />

      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${sizeClass} relative z-10 transition-transform duration-500 ease-rafiq group-hover:scale-105`}
        aria-hidden="true"
      >
        {variant === 'rice' && (
          <>
            <rect x="28" y="22" width="64" height="78" rx="14" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <path d="M28 42C28 31 37 22 48 22H72C83 22 92 31 92 42V50H28V42Z" fill={p.primary} />
            <rect x="38" y="58" width="44" height="28" rx="8" fill={p.secondary} />
            <circle cx="60" cy="72" r="7" fill={p.accent} />
            <path d="M56 72C56 68 60 64 60 64C60 64 64 68 64 72C64 75 62 77 60 77C58 77 56 75 56 72Z" fill="#FFFFFF" />
            <rect x="46" y="14" width="28" height="10" rx="5" fill={p.accent} />
          </>
        )}

        {variant === 'oil' && (
          <>
            <rect x="49" y="12" width="22" height="12" rx="4" fill={p.accent} />
            <path d="M44 24H76L84 44V94C84 100 79 104 73 104H47C41 104 36 100 36 94V44L44 24Z" fill={p.secondary} stroke={p.primary} strokeWidth="2.5" />
            <rect x="42" y="54" width="36" height="34" rx="8" fill="#FFFFFF" stroke={p.primary} strokeWidth="2" />
            <circle cx="60" cy="71" r="9" fill={p.secondary} />
            <circle cx="60" cy="71" r="4" fill={p.primary} />
          </>
        )}

        {variant === 'pasta' && (
          <>
            <rect x="28" y="20" width="64" height="82" rx="12" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <rect x="36" y="30" width="48" height="24" rx="6" fill={p.primary} />
            <rect x="38" y="60" width="44" height="32" rx="8" fill={p.secondary} opacity="0.55" />
            <circle cx="50" cy="76" r="7" stroke={p.primary} strokeWidth="3" fill="#FFFDF7" />
            <circle cx="66" cy="73" r="7" stroke={p.primary} strokeWidth="3" fill="#FFFDF7" />
            <circle cx="58" cy="83" r="6" stroke={p.primary} strokeWidth="3" fill="#FFFDF7" />
          </>
        )}

        {variant === 'cheese' && (
          <>
            <rect x="22" y="34" width="76" height="58" rx="12" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <rect x="18" y="28" width="84" height="14" rx="7" fill={p.primary} />
            <rect x="32" y="50" width="56" height="32" rx="8" fill={p.secondary} />
            <circle cx="46" cy="66" r="6" fill="#FFFFFF" />
            <rect x="58" y="60" width="20" height="4" rx="2" fill={p.primary} />
            <rect x="58" y="68" width="14" height="4" rx="2" fill={p.primary} opacity="0.6" />
          </>
        )}

        {variant === 'milk' && (
          <>
            <path d="M36 38L44 22H76L84 38V96C84 101 80 104 75 104H45C40 104 36 101 36 96V38Z" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <rect x="46" y="14" width="28" height="9" rx="4" fill={p.primary} />
            <rect x="36" y="54" width="48" height="32" fill={p.accent} opacity="0.2" />
            <path d="M60 58C60 58 69 68 69 74C69 79 65 83 60 83C55 83 51 79 51 74C51 68 60 58 60 58Z" fill={p.primary} />
          </>
        )}

        {variant === 'bread' && (
          <>
            <path d="M26 52C26 35 41 24 60 24C79 24 94 35 94 52V88C94 95 88 100 81 100H39C32 100 26 95 26 88V52Z" fill={p.secondary} stroke={p.primary} strokeWidth="2.5" />
            <path d="M40 44C45 36 53 33 60 33C67 33 75 36 80 44" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
            <rect x="34" y="60" width="52" height="28" rx="8" fill="#FFFFFF" stroke={p.primary} strokeWidth="2" />
            <path d="M48 74H72" stroke={p.primary} strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {variant === 'honey' && (
          <>
            <rect x="38" y="18" width="44" height="14" rx="6" fill={p.primary} />
            <rect x="30" y="32" width="60" height="68" rx="18" fill={p.secondary} stroke={p.primary} strokeWidth="2.5" />
            <rect x="36" y="52" width="48" height="30" rx="8" fill="#FFFFFF" />
            <polygon points="60,57 68,62 68,72 60,77 52,72 52,62" fill={p.secondary} stroke={p.primary} strokeWidth="2" />
          </>
        )}

        {variant === 'juice' && (
          <>
            <rect x="34" y="24" width="52" height="78" rx="10" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <rect x="34" y="24" width="52" height="16" rx="6" fill={p.primary} />
            <circle cx="60" cy="66" r="16" fill={p.secondary} />
            <path d="M60 46C64 42 69 43 70 47C65 49 62 48 60 46Z" fill={p.accent} />
            <rect x="50" y="14" width="14" height="10" rx="3" fill={p.secondary} stroke={p.primary} strokeWidth="2" />
          </>
        )}

        {variant === 'tea' && (
          <>
            <rect x="28" y="26" width="64" height="74" rx="12" fill={p.primary} />
            <rect x="28" y="22" width="64" height="12" rx="6" fill={p.secondary} />
            <rect x="38" y="46" width="44" height="38" rx="8" fill="#FFFFFF" />
            <path d="M48 66C48 60 54 55 60 55C66 55 72 60 72 66C72 72 66 77 60 77C54 77 48 72 48 66Z" fill={p.secondary} opacity="0.35" />
            <path d="M60 58C63 62 63 69 60 74C57 69 57 62 60 58Z" fill={p.primary} />
          </>
        )}

        {variant === 'detergent' && (
          <>
            <rect x="48" y="12" width="24" height="12" rx="4" fill={p.primary} />
            <path d="M38 24H82L88 46V94C88 100 83 104 77 104H43C37 104 32 100 32 94V46L38 24Z" fill={p.primary} />
            <rect x="42" y="50" width="36" height="38" rx="10" fill="#FFFFFF" />
            <circle cx="60" cy="69" r="10" fill={p.secondary} />
            <path d="M55 69L59 73L66 65" stroke={p.primary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {variant === 'pharmacy' && (
          <>
            <rect x="26" y="24" width="68" height="76" rx="14" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <rect x="34" y="32" width="52" height="14" rx="6" fill={p.primary} />
            <rect x="54" y="56" width="12" height="30" rx="3" fill={p.secondary} />
            <rect x="45" y="65" width="30" height="12" rx="3" fill={p.secondary} />
          </>
        )}

        {variant === 'default' && (
          <>
            <rect x="26" y="26" width="68" height="72" rx="14" fill="#FFFFFF" stroke={p.primary} strokeWidth="2.5" />
            <path d="M26 44H94" stroke={p.primary} strokeWidth="2" />
            <rect x="48" y="26" width="24" height="18" fill={p.secondary} opacity="0.6" />
            <rect x="38" y="60" width="44" height="24" rx="6" fill={p.bg} stroke={p.primary} strokeWidth="1.75" />
            <circle cx="60" cy="72" r="5" fill={p.primary} />
          </>
        )}
      </svg>
    </div>
  );
};
