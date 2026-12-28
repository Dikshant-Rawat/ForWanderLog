'use client';

/**
 * ScrapbookTimeline — Travel scrapbook showing visit history as a timeline.
 */
import Link from 'next/link';
import { MARKER_CONFIG, PLACE_CATEGORY_LABELS } from '@/components/map/markerConfig';
import { timeAgo, cn } from '@/lib/utils';
import type { TimelineEntry } from '@/hooks/usePassport';

interface ScrapbookTimelineProps {
  entries: TimelineEntry[];
}

export default function ScrapbookTimeline({ entries }: ScrapbookTimelineProps) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-sky-500/10 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-sky-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path d="M2 10c2-5 14-5 16 0s-14 5-16 0" strokeLinecap="round" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-white mb-1">No visits yet</h3>
        <p className="text-sm text-white/50 max-w-xs">
          Start exploring to add stamps to your passport!
        </p>
        <Link
          href="/explore"
          className="mt-4 px-4 py-2 rounded-full text-sm font-medium bg-sky-500 hover:bg-sky-400 text-white transition-colors cursor-pointer"
        >
          Explore Places
        </Link>
      </div>
    );
  }

  // Group by month
  const grouped = entries.reduce((acc, entry) => {
    const date = new Date(entry.visited_at);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {} as Record<string, TimelineEntry[]>);

  const months = Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      {months.map(([monthKey, monthEntries]) => {
        const [year, month] = monthKey.split('-');
        const monthLabel = new Date(+year, +month - 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

        return (
          <div key={monthKey}>
            <h3 className="text-xs font-medium text-white/40 uppercase tracking-wider mb-3">{monthLabel}</h3>
            <div className="space-y-3">
              {monthEntries.map((entry) => {
                const cfg = MARKER_CONFIG[entry.place_category as keyof typeof MARKER_CONFIG];
                const categoryLabel = PLACE_CATEGORY_LABELS[entry.place_category as keyof typeof PLACE_CATEGORY_LABELS] || 'Place';

                return (
                  <Link
                    key={entry.visit_id}
                    href={`/explore/${entry.place_slug}`}
                    className="flex gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/6 hover:border-sky-500/30 hover:bg-white/[0.04] transition-all group"
                  >
                    {/* Date badge */}
                    <div className="flex-shrink-0 w-10 text-center">
                      <p className="text-lg font-semibold text-white">
                        {new Date(entry.visited_at).getDate()}
                      </p>
                      <p className="text-2xs text-white/40 uppercase">
                        {new Date(entry.visited_at).toLocaleDateString('en-IN', { weekday: 'short' })}
                      </p>
                    </div>

                    {/* Cover image */}
                    <div className="flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-slate-800">
                      {entry.place_cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.place_cover_url}
                          alt={entry.place_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ backgroundColor: `${cfg?.fill ?? '#0EA5E9'}33` }}
                        >
                          <svg className="w-6 h-6 text-white/30" viewBox="0 0 20 20" fill="currentColor">
                            {cfg && <path d={cfg.iconPath} />}
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-medium text-white truncate group-hover:text-sky-400 transition-colors">
                          {entry.place_name}
                        </p>
                        <span
                          className="text-2xs px-1.5 py-0.5 rounded flex-shrink-0"
                          style={{ backgroundColor: `${cfg?.fill ?? '#0EA5E9'}22`, color: cfg?.fill }}
                        >
                          {categoryLabel}
                        </span>
                      </div>
                      <p className="text-xs text-white/50">
                        {entry.place_city}{entry.place_state ? `, ${entry.place_state}` : ''}
                      </p>
                      {entry.note && (
                        <p className="text-xs text-white/60 mt-1 line-clamp-1">{entry.note}</p>
                      )}
                    </div>

                    {/* XP badge */}
                    <div className="flex-shrink-0 flex flex-col items-end justify-between">
                      <span className="text-xs font-medium text-sky-400">+{entry.xp_earned} XP</span>
                      <span className="text-2xs text-white/30">{timeAgo(entry.visited_at)}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}