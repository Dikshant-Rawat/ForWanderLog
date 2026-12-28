'use client';

/**
 * PlaceDetailCard — Slide-out bottom drawer / side panel
 *
 * Behaviour
 *  • Mobile  (< 768 px): slides up from the bottom (sheet style)
 *  • Desktop (≥ 768 px): fixed-position side panel on the right
 *
 * Design: OLED dark, glassmorphism, Inter typography.
 * No emoji — Heroicons SVG throughout.
 */

import { useEffect, useRef } from 'react';
import type { PlaceCard } from '../../../types/database';
import { PLACE_CATEGORY_LABELS, MARKER_CONFIG } from '@/components/map/markerConfig';
import { cn, timeAgo, ratingLabel } from '@/lib/utils';
import { PLACE_CATEGORY_LABELS as CAT_LABELS } from '@/lib/constants';

// ─── sub-components ───────────────────────────────────────────

function StarBar({ rating, max = 5 }: { rating: number; max?: number }) {
  const filled = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => (
        <svg
          key={i}
          className={cn('w-3.5 h-3.5', i < filled ? 'text-amber-400' : 'text-white/20')}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

function MetricPill({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | null;
  color: string;
}) {
  if (!value) return null;
  const pct = (value / 5) * 100;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-white/50 text-xs">
        {icon}
        <span>{label}</span>
        <span className="ml-auto text-white/70 font-medium tabular-nums">{value.toFixed(1)}</span>
      </div>
      <div className="h-1 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function AmenityTag({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/8 text-white/70 border border-white/10">
      {label}
    </span>
  );
}

// ─── icons (inline SVG so no icon-lib dep yet) ─────────────────

const IconMap = (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17.657 16.657L13.414 12.414A8 8 0 1110 18v-2"/>
  </svg>
);
const IconStar = (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);
const IconClock = (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8"/><path d="M10 6v4l3 2"/>
  </svg>
);
const IconWifi = (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M1 7c5-5 13-5 18 0M4.5 10.5c3-3 8-3 11 0M8 14a2 2 0 014 0"/>
  </svg>
);
const IconCrowd = (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM4 16c0-3.314 2.686-6 6-6s6 2.686 6 6"/>
  </svg>
);
const IconCoin = (
  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <circle cx="10" cy="10" r="8"/><path d="M10 6v1m0 6v1m-3-4h6"/>
  </svg>
);
const IconClose = (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15"/>
  </svg>
);
const IconBookmark = (props: { filled?: boolean }) => (
  <svg className="w-5 h-5" viewBox="0 0 20 20" fill={props.filled ? '#0EA5E9' : 'none'} stroke={props.filled ? '#0EA5E9' : 'currentColor'} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M5 3h10a1 1 0 011 1v13l-6-4-6 4V4a1 1 0 011-1z"/>
  </svg>
);
const IconCheck = (
  <svg className="w-4 h-4 text-green-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 10l4 4 8-8"/>
  </svg>
);

// ─── props ────────────────────────────────────────────────────

interface PlaceDetailCardProps {
  place:          PlaceCard | null;
  isOpen:         boolean;
  onClose:        () => void;
  onSaveToggle:   (placeId: string) => void;
  onCheckIn:      (placeId: string) => void;
  onBookNow:      (placeId: string) => void;
}

// ─── component ────────────────────────────────────────────────

export default function PlaceDetailCard({
  place,
  isOpen,
  onClose,
  onSaveToggle,
  onCheckIn,
  onBookNow,
}: PlaceDetailCardProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  // Trap scroll inside panel when open
  useEffect(() => {
    if (isOpen) { document.body.style.overflow = ''; }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  const cfg        = place ? MARKER_CONFIG[place.category] : null;
  const catLabel   = place ? CAT_LABELS[place.category] : '';
  const today      = new Date().toLocaleDateString('en-US', { weekday: 'short' }).toLowerCase();
  const todayHours = place?.operating_hours?.[today as keyof typeof place.operating_hours];

  // ── render ───────────────────────────────────────────────────
  return (
    <>
      {/* Backdrop (mobile only) */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={cn(
          'fixed inset-0 z-30 bg-black/50 backdrop-blur-sm transition-opacity duration-300 md:hidden',
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
      />

      {/*
        Panel:
          mobile  → bottom sheet,  translate-y-full when closed
          desktop → right side panel, translate-x-full when closed
      */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={place ? `Details for ${place.name}` : 'Place details'}
        className={cn(
          // Base
          'fixed z-40 flex flex-col bg-[rgba(10,15,28,0.92)] backdrop-blur-2xl',
          'border-white/10 shadow-2xl',
          'transition-transform duration-350 ease-[cubic-bezier(0.32,0.72,0,1)]',
          // Mobile — bottom sheet
          'bottom-0 left-0 right-0 h-[82svh] rounded-t-2xl border-t md:hidden',
          isOpen ? 'translate-y-0' : 'translate-y-full',
          // Desktop — right panel (overrides mobile classes)
          'md:top-0 md:bottom-0 md:left-auto md:right-0 md:w-[22rem] lg:w-[26rem]',
          'md:h-full md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0',
          isOpen ? 'md:translate-x-0' : 'md:translate-x-full',
        )}
      >
        {/* Drag handle (mobile) */}
        <div className="flex-shrink-0 flex justify-center pt-3 pb-1 md:hidden">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        {/* ── HERO IMAGE ──────────────────────────────────────── */}
        <div className="flex-shrink-0 relative h-44 md:h-52 overflow-hidden">
          {place?.cover_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={place.cover_image_url}
              alt={place.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${cfg?.fill ?? '#0EA5E9'}22, ${cfg?.fill ?? '#0EA5E9'}55)` }}
            >
              {/* Category icon placeholder */}
              <svg className="w-16 h-16 opacity-30" viewBox="0 0 20 20" fill="white" aria-hidden="true">
                {cfg && <path d={cfg.iconPath} strokeLinecap="round" strokeLinejoin="round"/>}
              </svg>
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(10,15,28,0.85)] via-transparent to-transparent" />

          {/* Category badge */}
          {cfg && (
            <span
              className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: `${cfg.fill}cc` }}
            >
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="white" aria-hidden="true">
                <path d={cfg.iconPath} strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {catLabel}
            </span>
          )}

          {/* Verified badge */}
          {place?.is_verified && (
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
              {IconCheck}
              Verified
            </span>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close place details"
            className="
              absolute top-3 right-3
              flex items-center justify-center w-8 h-8 rounded-full
              bg-[rgba(10,15,28,0.7)] backdrop-blur-sm
              text-white/70 hover:text-white
              hover:bg-[rgba(10,15,28,0.9)]
              transition-all duration-150 cursor-pointer
            "
          >
            {IconClose}
          </button>
        </div>

        {/* ── SCROLLABLE BODY ─────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4 pb-6 space-y-4">

          {/* Name + rating row */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-white leading-snug">
                {place?.name}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <StarBar rating={place?.avg_rating ?? 0} />
                <span className="text-white/50 text-xs">
                  {place?.avg_rating?.toFixed(1)} · {place?.total_reviews} review{place?.total_reviews !== 1 ? 's' : ''}
                </span>
              </div>
            </div>

            {/* Save / bookmark */}
            <button
              onClick={() => place && onSaveToggle(place.id)}
              aria-label={place?.is_saved ? 'Remove from saved' : 'Save this place'}
              className={cn(
                'flex-shrink-0 p-2 rounded-full border transition-all duration-200 cursor-pointer',
                place?.is_saved
                  ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                  : 'bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/20',
              )}
            >
              <IconBookmark filled={place?.is_saved} />
            </button>
          </div>

          {/* Address + hours */}
          <div className="space-y-1.5 text-sm">
            {place?.address && (
              <div className="flex items-start gap-2 text-white/50">
                <span className="mt-0.5 flex-shrink-0 text-white/30">{IconMap}</span>
                <span>{place.address}{place.city ? `, ${place.city}` : ''}</span>
              </div>
            )}
            {todayHours && (
              <div className="flex items-center gap-2 text-white/50">
                <span className="text-white/30">{IconClock}</span>
                {todayHours.closed ? (
                  <span className="text-red-400">Closed today</span>
                ) : (
                  <span>
                    Today: <span className="text-white/80">{todayHours.open} – {todayHours.close}</span>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Description */}
          {place?.description && (
            <p className="text-sm text-white/60 leading-relaxed line-clamp-3">
              {place.description}
            </p>
          )}

          {/* Vibe ratings */}
          {(place?.avg_crowd_level || place?.avg_wifi_rating || place?.avg_price_rating) ? (
            <div className="space-y-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/8">
              <p className="text-xs font-medium text-white/40 uppercase tracking-wider">Vibe Ratings</p>
              <MetricPill icon={IconCrowd} label="Crowd Level"     value={place?.avg_crowd_level ?? null}  color="#F97316" />
              <MetricPill icon={IconWifi}  label="Wi-Fi"           value={place?.avg_wifi_rating ?? null}  color="#0EA5E9" />
              <MetricPill icon={IconCoin}  label="Pocket Friendly" value={place?.avg_price_rating ?? null} color="#22C55E" />
            </div>
          ) : null}

          {/* Vibe tags */}
          {place?.vibe_tags && place.vibe_tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {place.vibe_tags.map((tag) => (
                <AmenityTag key={tag} label={tag.replace(/_/g, ' ')} />
              ))}
            </div>
          )}

          {/* Amenities */}
          {place?.amenities && place.amenities.length > 0 && (
            <div>
              <p className="text-xs font-medium text-white/40 uppercase tracking-wider mb-2">Amenities</p>
              <div className="flex flex-wrap gap-1.5">
                {place.amenities.map((a) => (
                  <AmenityTag key={a} label={a} />
                ))}
              </div>
            </div>
          )}

          {/* Visit count */}
          <div className="flex items-center gap-1.5 text-xs text-white/35">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
              <path d="M2 10c2-5 14-5 16 0s-14 5-16 0"/>
            </svg>
            {place?.total_visits ?? 0} explorer{(place?.total_visits ?? 0) !== 1 ? 's' : ''} visited
          </div>

          {/* User has visited badge */}
          {place?.user_has_visited && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
              {IconCheck}
              <span>You&apos;ve been here</span>
            </div>
          )}
        </div>

        {/* ── ACTION BAR (sticky footer) ───────────────────────── */}
        <div className="flex-shrink-0 px-4 py-4 border-t border-white/8 flex gap-3">
          {/* Check-in */}
          <button
            onClick={() => place && onCheckIn(place.id)}
            disabled={place?.user_has_visited}
            className={cn(
              'flex-1 flex items-center justify-center gap-2',
              'px-4 py-2.5 rounded-xl text-sm font-medium',
              'border transition-all duration-200 cursor-pointer',
              place?.user_has_visited
                ? 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed'
                : 'bg-white/8 border-white/12 text-white hover:bg-white/14 hover:border-white/20 active:scale-95',
            )}
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M10 2a6 6 0 016 6c0 4-6 10-6 10S4 12 4 8a6 6 0 016-6zm0 4a2 2 0 100 4 2 2 0 000-4z"/>
            </svg>
            {place?.user_has_visited ? 'Visited' : 'Check In'}
          </button>

          {/* Book — only shown for bookable places */}
          {place?.is_bookable && (
            <button
              onClick={() => place && onBookNow(place.id)}
              className="
                flex-1 flex items-center justify-center gap-2
                px-4 py-2.5 rounded-xl text-sm font-semibold
                bg-[#0EA5E9] hover:bg-[#0284C7]
                text-white shadow-lg shadow-sky-500/25
                transition-all duration-200 active:scale-95 cursor-pointer
              "
            >
              <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                <rect x="3" y="4" width="14" height="13" rx="2"/><path d="M7 2v4M13 2v4M3 9h14"/>
              </svg>
              Book Now
            </button>
          )}
        </div>
      </div>
    </>
  );
}
