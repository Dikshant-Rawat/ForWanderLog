'use client';

/**
 * /feed — Social activity feed showing friends' check-ins and reviews.
 */
import { useActivityFeed } from '@/hooks/useActivityFeed';
import ActivityFeedItem from '@/components/social/ActivityFeedItem';

export default function FeedPage() {
  const { items, isLoading, isRefreshing, hasMore, loadMore, refresh } = useActivityFeed(30);

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="sticky top-0 z-20 px-4 py-3 bg-slate-950/80 backdrop-blur-xl border-b border-white/8">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-semibold text-white">Activity Feed</h1>
          <button
            onClick={refresh}
            disabled={isRefreshing}
            className="p-2 rounded-lg text-white/50 hover:text-white hover:bg-white/8 transition-all cursor-pointer disabled:opacity-50"
            aria-label="Refresh feed"
          >
            <svg
              className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`}
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </header>

      {/* Feed content */}
      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {isLoading ? (
          // Loading skeletons
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/6 animate-pulse">
              <div className="w-10 h-10 rounded-full bg-white/10" />
              <div className="flex-1 space-y-2">
                <div className="w-3/4 h-4 rounded bg-white/10" />
                <div className="w-full h-14 rounded bg-white/10" />
              </div>
            </div>
          ))
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-sky-500/10 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-sky-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM4 16c0-3.314 2.686-6 6-6s6 2.686 6 6" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="text-lg font-medium text-white mb-1">No activity yet</h2>
            <p className="text-sm text-white/50 max-w-xs">
              Add friends to see their check-ins and reviews here. Start exploring to connect with fellow wanderers!
            </p>
          </div>
        ) : (
          <>
            {items.map((item) => (
              <ActivityFeedItem key={item.id} item={item} />
            ))}

            {/* Load more */}
            {hasMore && (
              <button
                onClick={loadMore}
                className="w-full py-3 text-sm text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
              >
                Load more
              </button>
            )}
          </>
        )}
      </main>
    </div>
  );
}