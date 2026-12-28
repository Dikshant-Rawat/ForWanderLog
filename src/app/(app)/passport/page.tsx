'use client';

/**
 * /passport — User's travel passport showing stats, visited cities map, and scrapbook timeline.
 */
import { usePassport } from '@/hooks/usePassport';
import PassportStatsCard from '@/components/passport/PassportStatsCard';
import VisitedCitiesMap from '@/components/passport/VisitedCitiesMap';
import ScrapbookTimeline from '@/components/passport/ScrapbookTimeline';

export default function PassportPage() {
  const { stats, cities, timeline, isLoading, error, refresh } = usePassport();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={refresh} className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 cursor-pointer">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-20 px-4 py-3 bg-slate-950/80 backdrop-blur-xl border-b border-white/8">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-semibold text-white">My Passport</h1>
          <button
            onClick={refresh}
            className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/8 transition-all cursor-pointer"
            aria-label="Refresh"
          >
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-4">
        {/* Stats card */}
        {stats && <PassportStatsCard stats={stats} />}

        {/* Visited cities map */}
        {cities.length > 0 && (
          <div>
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-2">Visited Cities</h2>
            <VisitedCitiesMap cities={cities} />
          </div>
        )}

        {/* Scrapbook timeline */}
        <div>
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-3">Travel Scrapbook</h2>
          <ScrapbookTimeline entries={timeline} />
        </div>
      </main>
    </div>
  );
}