'use client';

/**
 * ActivityFeedItem — Single activity in the social feed.
 * Shows check-ins or reviews from friends with place context.
 */
import Link from 'next/link';
import { PLACE_CATEGORY_LABELS, MARKER_CONFIG } from '@/components/map/markerConfig';
import { cn, timeAgo } from '@/lib/utils';
import type { FeedItem } from '@/hooks/useActivityFeed';

interface ActivityFeedItemProps {
  item: FeedItem;
}

function ActorAvatar({ src, name }: { src: string | null; name: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className="w-full h-full object-cover" />;
  }
  return (
    <svg className="w-full h-full text-white/30" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
    </svg>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={cn('w-3 h-3', star <= rating ? 'text-amber-400' : 'text-white/20')}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function ActivityFeedItem({ item }: ActivityFeedItemProps) {
  const isCheckIn = item.action_type === 'checkin';
  const categoryCfg = MARKER_CONFIG[item.place_category as keyof typeof MARKER_CONFIG];
  const categoryLabel = PLACE_CATEGORY_LABELS[item.place_category as keyof typeof PLACE_CATEGORY_LABELS] || 'Place';

  return (
    <article className="flex gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/6 hover:border-white/12 transition-colors">
      {/* Actor avatar */}
      <Link
        href={`/profile/${item.actor_username}`}
        className="flex-shrink-0 w-10 h-10 rounded-full bg-slate-800 overflow-hidden ring-2 ring-white/10 hover:ring-sky-500/50 transition-all"
      >
        <ActorAvatar src={item.actor_avatar_url} name={item.actor_display_name} />
      </Link>

      {/* Content */}
      <div className="flex-1 min-w-0 space-y-2">
        {/* Actor + action */}
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm leading-snug">
            <Link
              href={`/profile/${item.actor_username}`}
              className="font-semibold text-white hover:text-sky-400 transition-colors"
            >
              {item.actor_display_name}
            </Link>
            <span className="text-white/50 mx-1">{isCheckIn ? 'checked in at' : 'reviewed'}</span>
            <Link
              href={`/explore/${item.place_slug}`}
              className="font-semibold text-white hover:text-sky-400 transition-colors"
            >
              {item.place_name}
            </Link>
          </p>
          <time className="text-xs text-white/35 whitespace-nowrap">{timeAgo(item.created_at)}</time>
        </div>

        {/* Place context card */}
        <Link
          href={`/explore/${item.place_slug}`}
          className="flex gap-3 p-2 rounded-xl bg-white/[0.02] border border-white/5 hover:border-white/10 transition-all group"
        >
          {/* Place cover */}
          <div className="flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-slate-800">
            {item.place_cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.place_cover_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center"
                style={{ backgroundColor: `${categoryCfg?.fill ?? '#0EA5E9'}33` }}
              >
                <svg className="w-6 h-6 text-white/30" viewBox="0 0 20 20" fill="currentColor">
                  {categoryCfg && <path d={categoryCfg.iconPath} />}
                </svg>
              </div>
            )}
          </div>

          {/* Place details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="text-2xs px-1.5 py-0.5 rounded font-medium"
                style={{ backgroundColor: `${categoryCfg?.fill ?? '#0EA5E9'}33`, color: categoryCfg?.fill }}
              >
                {categoryLabel}
              </span>
              <span className="text-xs text-white/40">{item.place_city}</span>
            </div>
            {isCheckIn && item.visit_note && (
              <p className="text-xs text-white/60 mt-1 line-clamp-2">{item.visit_note}</p>
            )}
            {!isCheckIn && item.review_rating && (
              <div className="flex items-center gap-2 mt-1">
                <StarRating rating={item.review_rating} />
                {item.review_text && (
                  <span className="text-xs text-white/50 line-clamp-1">{item.review_text}</span>
                )}
              </div>
            )}
          </div>
        </Link>
      </div>
    </article>
  );
}