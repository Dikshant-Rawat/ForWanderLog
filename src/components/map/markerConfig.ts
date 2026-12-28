/**
 * Category marker configuration — colours, SVG icon paths, and
 * Mapbox marker DOM rendering helpers.
 *
 * Design system (UI/UX Pro Max — Dark Mode OLED):
 *   Primary accent  : #0EA5E9  (sky-500)
 *   CTA             : #F97316  (orange-500)
 *   Background glass: rgba(15,23,42,0.85) + blur
 *   Typography      : Inter
 */

import type { PlaceCategory } from '../../../types/database';

// ─── Per-category marker tokens ───────────────────────────────

export interface MarkerConfig {
  /** Fill colour of the pin body */
  fill: string;
  /** Stroke/ring colour */
  ring: string;
  /** Tailwind-compatible text colour class for labels */
  textClass: string;
  /** SVG <path> d attribute — 20×20 viewBox Heroicons-style */
  iconPath: string;
  /** Accessible label */
  label: string;
  /** z-index layer so rare categories sit on top */
  zIndex: number;
}

export const MARKER_CONFIG: Record<PlaceCategory, MarkerConfig> = {
  hidden_gem: {
    fill:      '#A855F7',   // violet-500  — rarest, stands out most
    ring:      '#7C3AED',
    textClass: 'text-violet-300',
    iconPath:  // diamond / gem
      'M10 1l2.5 5h5.5l-4.5 4 1.7 5.5L10 13 4.8 15.5 6.5 10 2 6h5.5z',
    label:   'Hidden Gem',
    zIndex:  50,
  },

  cafe: {
    fill:      '#F97316',   // orange-500 — warm, welcoming
    ring:      '#EA580C',
    textClass: 'text-orange-300',
    iconPath:  // cup / coffee mug
      'M4 3h12v1.5a5 5 0 010 10H4V3zm12 5h1.5a2 2 0 010 4H16',
    label:   'Café',
    zIndex:  40,
  },

  startup_hub: {
    fill:      '#0EA5E9',   // sky-500 — primary, forward-looking
    ring:      '#0284C7',
    textClass: 'text-sky-300',
    iconPath:  // rocket
      'M13.5 1.5l5 5-9 9-2-1-1.5-3.5 9-9zM2 18l1.5-4.5 3 3L2 18z',
    label:   'Startup Hub',
    zIndex:  45,
  },

  co_working: {
    fill:      '#06B6D4',   // cyan-500
    ring:      '#0891B2',
    textClass: 'text-cyan-300',
    iconPath:  // laptop / monitor
      'M2 4h16v10H2V4zm0 11h16l1 2H1l1-2zm5-6h6M7 11h6',
    label:   'Co-Working',
    zIndex:  38,
  },

  restaurant: {
    fill:      '#EF4444',   // red-500 — appetite
    ring:      '#DC2626',
    textClass: 'text-red-300',
    iconPath:  // utensils / fork knife
      'M5 2v6a3 3 0 006 0V2M8 8v10M15 2v18',
    label:   'Restaurant',
    zIndex:  35,
  },

  bar: {
    fill:      '#EC4899',   // pink-500 — nightlife
    ring:      '#DB2777',
    textClass: 'text-pink-300',
    iconPath:  // martini glass
      'M4 2h12l-6 8v8M7 18h6',
    label:   'Bar',
    zIndex:  33,
  },

  sports_turf: {
    fill:      '#22C55E',   // green-500 — grass
    ring:      '#16A34A',
    textClass: 'text-green-300',
    iconPath:  // sports ball / circle with segments
      'M10 2a8 8 0 100 16A8 8 0 0010 2zm0 0c2 2 3 5 3 8s-1 6-3 8m0-16c-2 2-3 5-3 8s1 6 3 8M2 10h16',
    label:   'Sports Turf',
    zIndex:  36,
  },

  gaming_zone: {
    fill:      '#8B5CF6',   // violet-500 (lighter shade)
    ring:      '#7C3AED',
    textClass: 'text-violet-300',
    iconPath:  // game controller
      'M6 9h2m2 0h2M10 7v4M2 8a7 7 0 0016 0 7 7 0 00-16 0z',
    label:   'Gaming Zone',
    zIndex:  34,
  },

  park: {
    fill:      '#84CC16',   // lime-500
    ring:      '#65A30D',
    textClass: 'text-lime-300',
    iconPath:  // tree
      'M10 2L4 9h3l-2 3h3l-2 3h8l-2-3h3l-2-3h3L10 2zm0 13v3',
    label:   'Park',
    zIndex:  30,
  },

  other: {
    fill:      '#94A3B8',   // slate-400
    ring:      '#64748B',
    textClass: 'text-slate-300',
    iconPath:  // location pin
      'M10 2a6 6 0 016 6c0 4-6 10-6 10S4 12 4 8a6 6 0 016-6zm0 4a2 2 0 100 4 2 2 0 000-4z',
    label:   'Other',
    zIndex:  20,
  },
};

// ─── SVG pin builder ──────────────────────────────────────────
// Returns an SVG string rendered into a Mapbox custom DOM marker.

export function buildMarkerSvg(
  cfg: MarkerConfig,
  opts: { selected?: boolean; visited?: boolean } = {},
): string {
  const { fill, ring, iconPath } = cfg;
  const scale    = opts.selected ? 1.35 : 1;
  const w        = Math.round(36 * scale);
  const h        = Math.round(46 * scale);
  const visited  = opts.visited;

  // Pin shape: teardrop with a flat bottom point
  const pinBg   = visited ? '#F0FDF4' : fill;
  const pinRing = opts.selected ? '#FFFFFF' : ring;
  const ringW   = opts.selected ? 3 : 1.5;

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 36 46" fill="none">
  <!-- Drop shadow -->
  <ellipse cx="18" cy="44" rx="7" ry="2.5" fill="rgba(0,0,0,0.35)"/>
  <!-- Pin body -->
  <path d="M18 1C9.716 1 3 7.716 3 16c0 9.941 13.5 28.5 15 29.5S33 25.941 33 16C33 7.716 26.284 1 18 1z"
    fill="${pinBg}" stroke="${pinRing}" stroke-width="${ringW}"/>
  ${visited
    ? `<path d="M18 1C9.716 1 3 7.716 3 16c0 9.941 13.5 28.5 15 29.5S33 25.941 33 16C33 7.716 26.284 1 18 1z"
        fill="${fill}" fill-opacity="0.15"/>`
    : ''}
  <!-- Icon (20×20 @ centre 18,16 offset 8,6) -->
  <g transform="translate(8,6)" fill="white" stroke="white" stroke-width="0.5" opacity="${visited ? '0.6' : '1'}">
    <path d="${iconPath}" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  ${visited
    ? `<!-- Visited tick badge -->
      <circle cx="27" cy="7" r="5" fill="#22C55E" stroke="white" stroke-width="1.5"/>
      <path d="M24.5 7l2 2 3-3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`
    : ''}
  ${opts.selected
    ? `<!-- Selected pulse ring -->
      <path d="M18 1C9.716 1 3 7.716 3 16c0 9.941 13.5 28.5 15 29.5S33 25.941 33 16C33 7.716 26.284 1 18 1z"
        stroke="white" stroke-width="2.5" fill="none" opacity="0.5"/>`
    : ''}
</svg>`.trim();
}

// ─── Category label mapping ─────────────────────────────────────
export const PLACE_CATEGORY_LABELS: Record<PlaceCategory, string> = {
  hidden_gem: 'Hidden Gem',
  cafe: 'Café',
  startup_hub: 'Startup Hub',
  co_working: 'Co-Working',
  restaurant: 'Restaurant',
  bar: 'Bar',
  sports_turf: 'Sports Turf',
  gaming_zone: 'Gaming Zone',
  park: 'Park',
  other: 'Other',
};

/** Build a DOM element to pass to `new mapboxgl.Marker({ element })` */
export function buildMarkerElement(
  category: PlaceCategory,
  opts: { selected?: boolean; visited?: boolean } = {},
): HTMLElement {
  const cfg = MARKER_CONFIG[category];
  const el  = document.createElement('div');
  el.className   = 'forwanderlog-marker';
  el.style.cssText = `
    cursor: pointer;
    user-select: none;
    z-index: ${opts.selected ? 999 : cfg.zIndex};
    transition: transform 150ms cubic-bezier(0.34,1.56,0.64,1),
                filter 150ms ease;
    transform-origin: center bottom;
    will-change: transform;
  `;
  el.innerHTML = buildMarkerSvg(cfg, opts);
  return el;
}
