'use client';

import { useState } from 'react';
import { useFriends } from '@/hooks/useFriends';
import { PageFrame, PageIntro, button } from '@/components/site';
import { Icon } from '@/components/wander-license';

export default function TripsPage() {
  const [activeTab, setActiveTab] = useState<'friends-visited' | 'mutual-wishlist' | 'try-next' | 'my-trips'>('friends-visited');
  const { friends } = useFriends();

  // Design tokens matching /map exactly
  const kicker = 'font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase';
  const title = 'font-display text-[clamp(2.65rem,7vw,5rem)] leading-[.96] font-extrabold tracking-[-.075em]';
  const baseStyles = 'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-bold transition-colors';
  const button = {
    primary: `${baseStyles} bg-coral text-ink hover:bg-[#ff8d73]`,
    secondary: `${baseStyles} border border-[#72706a] bg-[#121515] text-paper hover:border-coral hover:text-[#ff967e]`,
  };

  const tab1 = "Friends' visited";
  const tab2 = 'Mutual wishlist';
  const tab3 = 'Try next';
  const tab4 = 'My trips';

  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto max-w-[1324px] px-4 py-9 sm:px-8 sm:py-12">
        <PageIntro
          label="Trip planner"
          heading="Plan a trip"
          text="Share places with friends, create group trips, and discover mutual adventures."
        />
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button
            onClick={() => setActiveTab('friends-visited')}
            className={`flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold ${activeTab === 'friends-visited' ? 'bg-[#242525] text-[#ff9a83]' : 'text-[#c3c3ba] hover:bg-[#1e2020] hover:text-paper'}`}
          >
            {tab1}
          </button>
          <button
            onClick={() => setActiveTab('mutual-wishlist')}
            className={`flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold ${activeTab === 'mutual-wishlist' ? 'bg-[#242525] text-[#ff9a83]' : 'text-[#c3c3ba] hover:bg-[#1e2020] hover:text-paper'}`}
          >
            {tab2}
          </button>
          <button
            onClick={() => setActiveTab('try-next')}
            className={`flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold ${activeTab === 'try-next' ? 'bg-[#242525] text-[#ff9a83]' : 'text-[#c3c3ba] hover:bg-[#1e2020] hover:text-paper'}`}
          >
            {tab3}
          </button>
          <button
            onClick={() => setActiveTab('my-trips')}
            className={`flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 text-sm font-semibold ${activeTab === 'my-trips' ? 'bg-[#242525] text-[#ff9a83]' : 'text-[#c3c3ba] hover:bg-[#1e2020] hover:text-paper'}`}
          >
            {tab4}
          </button>
        </div>

        {activeTab === 'friends-visited' && (
          <div>
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-2">Friends' visited</h2>
            <p className="text-[12px] text-[#8c8c7f] uppercase mb-4">Filter by friend, state, city, category</p>
            <div className="mt-4">
              {friends.length === 0 ? (
                <p className="text-sm text-[#645846]">No friends yet, share your card</p>
              ) : (
                <>
                  {friends.map((friend) => (
                    <div key={friend.id} className="mb-2 p-2 rounded-lg border border-[#363834] bg-[#141717]">
                      <div className="flex items-center gap-2">
                        <Icon name="compass" size={16} />
                        <span className="font-medium text-paper">{friend.username || friend.display_name}</span>
                      </div>
                      <input type="checkbox" checked={true} className="rounded border-[#424542]" />
                      <span className="text-xs text-[#a6aaa1]">Visited {friend.current_city || '?'}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'mutual-wishlist' && (
          <div>
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-2">Mutual wishlist</h2>
            <p className="text-[12px] text-[#8c8c7f] uppercase mb-4">Places both you and a friend want to visit</p>
            <div className="mt-4">
              <p className="text-sm text-[#645846]">No mutual places yet. Add friends and places to start discovering.</p>
            </div>
          </div>
        )}

        {activeTab === 'try-next' && (
          <div>
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-2">Try next</h2>
            <p className="text-[12px] text-[#8c8c7f] uppercase mb-4">Places friends have visited that you haven't</p>
            <div className="mt-4">
              <button
                onClick={() => alert('Use my location')}
                className={`${button.secondary} mt-2 cursor-pointer`}
              >
                <Icon name="pin" size={17} /> Use my location
              </button>
              <p className="mt-3 text-sm text-[#645846]">No places found yet.</p>
            </div>
          </div>
        )}

        {activeTab === 'my-trips' && (
          <div>
            <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-2">My trips</h2>
            <p className="text-[12px] text-[#8c8c7f] uppercase mb-4">Keep field notes and create new trips</p>
            <div className="mt-4">
              <div className="mb-4 rounded-lg border border-[#363834] bg-[#141717] p-4">
                <h3 className="text-xs text-[#8c8c7f] uppercase tracking-wider mb-2">Create new trip</h3>
                <input placeholder="Trip title" className="w-full rounded-lg border border-[#424542] bg-[#0f1010] px-3 py-2 text-sm placeholder-text-[#a6aaa1] mb-3" />
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="Start date" className="rounded-lg border border-[#424542] bg-[#0f1010] px-3 py-2 text-sm placeholder-text-[#a6aaa1]" />
                  <input placeholder="End date" className="rounded-lg border border-[#424542] bg-[#0f1010] px-3 py-2 text-sm placeholder-text-[#a6aaa1]" />
                </div>
                <button className={`${button.primary} w-full py-2 mt-3`}>Create trip</button>
              </div>
              <p className="text-sm text-[#645846]">No trips yet. Create one above to get started.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}