'use client';

/**
 * FriendList — Horizontal scrollable list of friends with quick actions.
 */
import Link from 'next/link';
import { useFriends, type FriendProfile, type PendingRequest } from '@/hooks/useFriends';
import { cn } from '@/lib/utils';
import { PASSPORT_TIER } from '@/lib/constants';

function VerifiedBadge() {
  return (
    <svg className="w-3.5 h-3.5 text-sky-400" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  );
}

function Avatar({ src, name, size = 'md' }: { src: string | null; name: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClasses = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16' };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={cn('rounded-full object-cover', sizeClasses[size])} />;
  }
  return (
    <div className={cn('rounded-full bg-slate-800 flex items-center justify-center', sizeClasses[size])}>
      <svg className="text-white/30" viewBox="0 0 24 24" fill="currentColor" style={{ width: '60%', height: '60%' }}>
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
      </svg>
    </div>
  );
}

function FriendCard({ friend }: { friend: FriendProfile }) {
  const tier = PASSPORT_TIER[friend.passport_level] || PASSPORT_TIER[1];
  return (
    <Link
      href={`/profile/${friend.username}`}
      className="flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/[0.02] border border-white/6 hover:border-sky-500/30 hover:bg-white/[0.04] transition-all group"
    >
      <div className="relative">
        <Avatar src={friend.avatar_url} name={friend.display_name} size="lg" />
        {friend.is_verified && (
          <span className="absolute -bottom-0.5 -right-0.5 p-0.5 rounded-full bg-slate-900">
            <VerifiedBadge />
          </span>
        )}
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-white truncate max-w-[72px] group-hover:text-sky-400 transition-colors">
          {friend.display_name}
        </p>
        <p className="text-xs text-white/40">@{friend.username}</p>
      </div>
      <span className="text-2xs px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/20">
        {tier.label}
      </span>
    </Link>
  );
}

function RequestCard({ request, onAccept, onDecline }: { request: PendingRequest; onAccept: () => void; onDecline: () => void }) {
  const tier = PASSPORT_TIER[request.passport_level] || PASSPORT_TIER[1];
  return (
    <div className="flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl bg-amber-500/5 border border-amber-500/20">
      <Avatar src={request.avatar_url} name={request.display_name} size="lg" />
      <div className="text-center">
        <p className="text-sm font-medium text-white truncate max-w-[72px]">{request.display_name}</p>
        <p className="text-xs text-white/40">@{request.username}</p>
      </div>
      <span className="text-2xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/20">
        {tier.label}
      </span>
      <div className="flex gap-1.5 mt-1">
        <button
          onClick={onAccept}
          className="p-1.5 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors cursor-pointer"
          aria-label="Accept friend request"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 10l4 4 8-8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          onClick={onDecline}
          className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors cursor-pointer"
          aria-label="Decline friend request"
        >
          <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function FriendList() {
  const { friends, pendingRequests, acceptRequest, declineRequest, isLoading } = useFriends();

  if (isLoading) {
    return (
      <div className="flex gap-3 p-4 overflow-x-auto scrollbar-thin">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-2xl bg-white/[0.02] border border-white/6 animate-pulse">
            <div className="w-16 h-16 rounded-full bg-white/10" />
            <div className="w-16 h-3 rounded bg-white/10" />
            <div className="w-12 h-3 rounded bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Pending requests */}
      {pendingRequests.length > 0 && (
        <div>
          <h3 className="text-xs font-medium text-amber-400 uppercase tracking-wider px-4 mb-2">
            {pendingRequests.length} Pending Request{pendingRequests.length !== 1 ? 's' : ''}
          </h3>
          <div className="flex gap-3 px-4 overflow-x-auto scrollbar-thin pb-2">
            {pendingRequests.map((req) => (
              <RequestCard
                key={req.friendship_id}
                request={req}
                onAccept={() => acceptRequest(req.friendship_id)}
                onDecline={() => declineRequest(req.friendship_id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Friends list */}
      <div>
        <h3 className="text-xs font-medium text-white/40 uppercase tracking-wider px-4 mb-2">
          Friends ({friends.length})
        </h3>
        {friends.length === 0 ? (
          <p className="text-sm text-white/40 px-4">No friends yet. Start exploring to find fellow wanderers!</p>
        ) : (
          <div className="flex gap-3 px-4 overflow-x-auto scrollbar-thin pb-2">
            {friends.map((friend) => (
              <FriendCard key={friend.friendship_id} friend={friend} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}