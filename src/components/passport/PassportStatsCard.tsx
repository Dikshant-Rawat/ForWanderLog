'use client';

/**
 * PassportStatsCard — Shows XP, level, tier, and progress to next level.
 */
import { PASSPORT_TIER } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { PassportStats } from '@/hooks/usePassport';

interface PassportStatsCardProps {
  stats: PassportStats;
}

const tierColors: Record<string, string> = {
  Wanderer:    '#94A3B8', // slate-400
  Explorer:    '#22C55E', // green-500
  Adventurer:  '#0EA5E9', // sky-500
  Trailblazer: '#8B5CF6', // violet-500
  Pathfinder:  '#F97316', // orange-500
  Nomad:       '#06B6D4', // cyan-500
  Voyager:     '#EC4899', // pink-500
  Pioneer:     '#EAB308', // yellow-500
  Legend:      '#EF4444', // red-500
  'Wanderlog God': '#A855F7', // purple-500
};

export default function PassportStatsCard({ stats }: PassportStatsCardProps) {
  const currentTier = PASSPORT_TIER[stats.passport_level] || PASSPORT_TIER[1];
  const nextTier = PASSPORT_TIER[stats.passport_level + 1];
  const progress = nextTier
    ? ((stats.total_xp - currentTier.minXp) / (nextTier.minXp - currentTier.minXp)) * 100
    : 100;
  const tierColor = tierColors[stats.tier_label] || '#0EA5E9';

  return (
    <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/8">
      {/* Level & XP */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ backgroundColor: `${tierColor}22`, color: tierColor }}
          >
            {stats.passport_level}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white" style={{ color: tierColor }}>
              {stats.tier_label}
            </h2>
            <p className="text-sm text-white/50">{stats.total_xp} XP earned</p>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      {nextTier && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-white/40 mb-1">
            <span>Progress to {nextTier.label}</span>
            <span>{stats.xp_to_next_level} XP to go</span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: tierColor }}
            />
          </div>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatPill label="Visits" value={stats.visit_count} icon={<LocationIcon />} />
        <StatPill label="Cities" value={stats.city_count} icon={<CityIcon />} />
        <StatPill label="Reviews" value={stats.review_count} icon={<StarIcon />} />
        <StatPill label="Friends" value={stats.total_friends} icon={<UserIcon />} />
      </div>
    </div>
  );
}

function StatPill({ label, value, icon }: { label: string; value: number; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.02] border border-white/6">
      <span className="text-white/40">{icon}</span>
      <div>
        <p className="text-lg font-semibold text-white">{value}</p>
        <p className="text-xs text-white/40">{label}</p>
      </div>
    </div>
  );
}

const LocationIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path d="M2 10c2-5 14-5 16 0s-14 5-16 0" strokeLinecap="round" />
  </svg>
);

const CityIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M3 17h14M5 17V7l5-4 5 4v10M9 17v-4h2v4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const StarIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const UserIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M10 10c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
  </svg>
);