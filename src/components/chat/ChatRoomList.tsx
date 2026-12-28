'use client';

/**
 * ChatRoomList — List of chat rooms (city-wise + LFG).
 */
import Link from 'next/link';
import { useChatRooms, type ChatRoom } from '@/hooks/useChat';
import { cn } from '@/lib/utils';

const sportIcons: Record<string, string> = {
  football: '⚽',
  cricket: '🏏',
  badminton: '🏸',
  tennis: '🎾',
  basketball: '🏀',
  volleyball: '🏐',
  swimming: '🏊',
  running: '🏃',
  cycling: '🚴',
  chess: '♟️',
  gaming: '🎮',
  other: '🎯',
};

export default function ChatRoomList() {
  const { rooms, lfgRooms, isLoading } = useChatRooms();

  // Group city rooms
  const cityRooms = rooms.filter(r => !r.is_lfg);

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/6 animate-pulse">
            <div className="w-10 h-10 rounded-full bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="w-24 h-4 rounded bg-white/10" />
              <div className="w-16 h-3 rounded bg-white/10" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* LFG / Teampup Section */}
      {lfgRooms.length > 0 && (
        <section>
          <h2 className="text-xs font-medium text-white/40 uppercase tracking-wider px-4 mb-2">
            Looking For Group
          </h2>
          <div className="space-y-1 px-4">
            {lfgRooms.map(room => (
              <Link
                key={room.id}
                href={`/chat/${room.slug}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center text-lg">
                  {sportIcons[room.lfg_sport?.toLowerCase() || 'other'] || '🎯'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate group-hover:text-amber-400 transition-colors">
                    {room.name}
                  </p>
                  <p className="text-xs text-white/40">
                    {room.city} • {room.lfg_sport}
                  </p>
                </div>
                <span className="text-xs text-amber-400/60">{room.member_count} members</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* City Rooms Section */}
      <section>
        <h2 className="text-xs font-medium text-white/40 uppercase tracking-wider px-4 mb-2">
          City Chats
        </h2>
        <div className="space-y-1 px-4">
          {cityRooms.length === 0 ? (
            <p className="text-sm text-white/40 p-4">No city chat rooms yet.</p>
          ) : (
            cityRooms.map(room => (
              <Link
                key={room.id}
                href={`/chat/${room.slug}`}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/6 hover:border-sky-500/30 hover:bg-white/[0.04] transition-all group"
              >
                <div className="w-10 h-10 rounded-full bg-sky-500/20 flex items-center justify-center">
                  <svg className="w-5 h-5 text-sky-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM4 16c0-3.314 2.686-6 6-6s6 2.686 6 6" strokeLinecap="round" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate group-hover:text-sky-400 transition-colors">
                    {room.city}
                  </p>
                  <p className="text-xs text-white/40">{room.name}</p>
                </div>
                <span className="text-xs text-white/30">{room.member_count}</span>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}