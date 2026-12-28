'use client';

/**
 * FilterBar — Horizontal category chip strip + search + radius toggle.
 *
 * Stays pinned to the top of the map so it never obscures results.
 * Glassmorphism surface, no emoji (SVG icons only), fully accessible.
 */

import { useRef } from 'react';
import type { PlaceCategory } from '../../../types/database';
import { MARKER_CONFIG } from '@/components/map/markerConfig';
import { PLACE_CATEGORY_LABELS as CAT_LABELS } from '@/lib/constants';
import { cn } from '@/lib/utils';

// ─── category order for the chip strip ────────────────────────
const CHIP_ORDER: PlaceCategory[] = [
  'hidden_gem',
  'cafe',
  'restaurant',
  'sports_turf',
  'startup_hub',
  'co_working',
  'bar',
  'gaming_zone',
  'park',
  'other',
];

// ─── radius options ───────────────────────────────────────────
const RADIUS_OPTIONS = [2, 5, 10, 20] as const;

// ─── props ────────────────────────────────────────────────────
interface FilterBarProps {
  activeCategories: PlaceCategory[];
  search:           string;
  radiusKm:         number;
  bookable:         boolean;
  totalResults:     number;
  isLoading:        boolean;
  onToggleCategory: (cat: PlaceCategory) => void;
  onSearchChange:   (val: string) => void;
  onRadiusChange:   (km: number) => void;
  onBookableToggle: () => void;
  onClearAll:       () => void;
}

// ─── component ────────────────────────────────────────────────
export default function FilterBar({
  activeCategories,
  search,
  radiusKm,
  bookable,
  totalResults,
  isLoading,
  onToggleCategory,
  onSearchChange,
  onRadiusChange,
  onBookableToggle,
  onClearAll,
}: FilterBarProps) {
  const chipRowRef = useRef<HTMLDivElement>(null);
  const hasFilters = activeCategories.length > 0 || search.trim() || bookable;

  return (
    <div
      className="
        absolute top-4 left-4 right-4 z-20
        md:right-auto md:w-[calc(100%-2rem-22rem-1.5rem)]
        lg:w-[calc(100%-2rem-26rem-1.5rem)]
        flex flex-col gap-2 pointer-events-none
      "
    >
      {/* ── Row 1: Search + radius ────────────────────────────── */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none">
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5"/><path d="M15 15l3 3"/>
            </svg>
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search places, areas…"
            aria-label="Search places"
            className="
              w-full pl-9 pr-4 py-2.5 text-sm rounded-xl
              bg-[rgba(10,15,28,0.88)] backdrop-blur-xl
              border border-white/10
              text-white placeholder:text-white/35
              focus:outline-none focus:border-sky-500/60 focus:ring-2 focus:ring-sky-500/20
              transition-all duration-200
            "
          />
        </div>

        {/* Radius pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[rgba(10,15,28,0.88)] backdrop-blur-xl border border-white/10">
          {RADIUS_OPTIONS.map((km) => (
            <button
              key={km}
              onClick={() => onRadiusChange(km)}
              aria-pressed={radiusKm === km}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer',
                radiusKm === km
                  ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/40'
                  : 'text-white/50 hover:text-white',
              )}
            >
              {km}km
            </button>
          ))}
        </div>
      </div>

      {/* ── Row 2: Category chips ─────────────────────────────── */}
      <div
        ref={chipRowRef}
        className="
          flex items-center gap-2 overflow-x-auto scrollbar-none
          pointer-events-auto pb-0.5
        "
        style={{ WebkitOverflowScrolling: 'touch' }}
        role="group"
        aria-label="Filter by category"
      >
        {CHIP_ORDER.map((cat) => {
          const active = activeCategories.includes(cat);
          const cfg    = MARKER_CONFIG[cat];
          return (
            <button
              key={cat}
              onClick={() => onToggleCategory(cat)}
              aria-pressed={active}
              title={CAT_LABELS[cat]}
              className={cn(
                'flex-shrink-0 flex items-center gap-1.5',
                'px-3 py-1.5 rounded-full text-xs font-medium',
                'transition-all duration-200 cursor-pointer whitespace-nowrap',
                active
                  ? 'text-white shadow-md'
                  : 'bg-[rgba(10,15,28,0.88)] backdrop-blur-xl border border-white/10 text-white/60 hover:text-white hover:border-white/20',
              )}
              style={
                active
                  ? {
                      backgroundColor: `${cfg.fill}22`,
                      borderWidth: 1,
                      borderStyle: 'solid',
                      borderColor: `${cfg.fill}60`,
                      boxShadow: `0 2px 12px ${cfg.fill}30`,
                    }
                  : {}
              }
            >
              {/* Mini SVG icon */}
              <svg
                className="w-3 h-3 flex-shrink-0"
                viewBox="0 0 20 20"
                fill={active ? cfg.fill : 'currentColor'}
                aria-hidden="true"
              >
                <path d={cfg.iconPath} strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {CAT_LABELS[cat]}
            </button>
          );
        })}

        {/* Bookable toggle */}
        <button
          onClick={onBookableToggle}
          aria-pressed={bookable}
          className={cn(
            'flex-shrink-0 flex items-center gap-1.5',
            'px-3 py-1.5 rounded-full text-xs font-medium border',
            'transition-all duration-200 cursor-pointer whitespace-nowrap',
            bookable
              ? 'bg-sky-500/15 border-sky-500/50 text-sky-300 shadow-sm shadow-sky-500/20'
              : 'bg-[rgba(10,15,28,0.88)] backdrop-blur-xl border-white/10 text-white/60 hover:text-white hover:border-white/20',
          )}
        >
          <svg className="w-3 h-3" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
            <rect x="3" y="4" width="14" height="13" rx="2"/><path d="M7 2v4M13 2v4M3 9h14"/>
          </svg>
          Bookable
        </button>
      </div>

      {/* ── Row 3: results count + clear ─────────────────────── */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <span className="text-xs text-white/40 bg-[rgba(10,15,28,0.75)] backdrop-blur-md px-2.5 py-1 rounded-full border border-white/8">
          {isLoading
            ? 'Loading…'
            : `${totalResults} place${totalResults !== 1 ? 's' : ''} nearby`}
        </span>

        {hasFilters && (
          <button
            onClick={onClearAll}
            className="text-xs text-white/40 hover:text-white/70 underline underline-offset-2 transition-colors cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
