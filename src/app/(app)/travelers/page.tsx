'use client';

import { useEffect, useState } from 'react';
import { PageFrame, PageIntro, button } from '@/components/site';
import { Icon } from '@/components/wander-license';
import { WanderLicense, type WanderProfile } from '@/components/wander-license/WanderLicense';
import { featuredTraveler } from '@/lib/featured-traveler';
import { cn } from '@/lib/utils';

interface FriendWithLicense {
  id: string;
  name: string;
  handle: string;
  homeBase: string;
  licensePublic: boolean;
  profile: WanderProfile;
}

const PHOTO_KEY = 'fw-my-photo';

async function resizePhoto(file: File, max = 600) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL('image/jpeg', 0.85);
}

const INITIAL_FRIENDS: FriendWithLicense[] = [
  {
    id: 'f1',
    name: 'Rohan Mehta',
    handle: 'rohanwanders',
    homeBase: 'Agra, IN',
    licensePublic: true,
    profile: {
      member_number: 108,
      avatar_url: '',
      full_name: 'Rohan Mehta',
      handle: 'rohanwanders',
      home_base: 'Agra, IN',
      joined_at: '2026-03-10',
      city_count: 8,
      vibe_tag: 'Foodie & Nomad',
      travel_style: 'Mughlai food & heritage walks',
      badges: [{ type: 'community', label: 'Beta Tester' }],
      trips: [{ city: 'Agra', country: 'India', note: 'Taj Ganj food crawl' }],
    },
  },
  {
    id: 'f2',
    name: 'Ananya Rao',
    handle: 'ananya.explores',
    homeBase: 'Jaipur, IN',
    licensePublic: false, // Private license
    profile: {
      member_number: 256,
      avatar_url: '',
      full_name: 'Ananya Rao',
      handle: 'ananya.explores',
      home_base: 'Jaipur, IN',
      joined_at: '2026-05-22',
      city_count: 15,
      vibe_tag: 'Artisan Seeker',
      travel_style: 'Palaces & handmade crafts',
      badges: [{ type: 'community', label: 'Pathfinder' }],
      trips: [{ city: 'Jaipur', country: 'India', note: 'Pink City textiles' }],
    },
  },
];

export default function TravelersPage() {
  const [friends, setFriends] = useState<FriendWithLicense[]>(INITIAL_FRIENDS);
  const [viewingFriendId, setViewingFriendId] = useState<string | null>(null);
  const [newFriendHandle, setNewFriendHandle] = useState('');
  const [newFriendName, setNewFriendName] = useState('');

  const [myPhoto, setMyPhoto] = useState<string | null>(null);

  const viewingFriend = friends.find(f => f.id === viewingFriendId);

  useEffect(() => {
    try {
      setMyPhoto(localStorage.getItem(PHOTO_KEY));
    } catch {
      // Storage can be blocked; the card still works without it.
    }
  }, []);

  async function savePhoto(file: File) {
    try {
      const photo = await resizePhoto(file);
      setMyPhoto(photo);
      localStorage.setItem(PHOTO_KEY, photo);
    } catch {
      alert('Could not save this photo. Try a different image.');
    }
  }

  function addFriend(e: React.FormEvent) {
    e.preventDefault();
    if (!newFriendHandle.trim() || !newFriendName.trim()) return;
    const cleanHandle = newFriendHandle.startsWith('@') ? newFriendHandle.slice(1) : newFriendHandle;
    const newF: FriendWithLicense = {
      id: `f-${Date.now()}`,
      name: newFriendName,
      handle: cleanHandle,
      homeBase: 'Delhi, IN',
      licensePublic: true,
      profile: {
        member_number: Math.floor(Math.random() * 900) + 100,
        avatar_url: '',
        full_name: newFriendName,
        handle: cleanHandle,
        home_base: 'Delhi, IN',
        joined_at: '2026-12-01',
        city_count: 5,
        vibe_tag: 'Trailblazer',
        travel_style: 'Adventure & coffee',
        badges: [{ type: 'community', label: 'Explorer' }],
        trips: [{ city: 'Delhi', country: 'India', note: 'New city discovery' }],
      },
    };
    setFriends([...friends, newF]);
    setNewFriendHandle('');
    setNewFriendName('');
  }

  return (
    <PageFrame active="/travelers">
      <main id="main-content" className="mx-auto max-w-[1324px] px-4 py-9 sm:px-8 sm:py-12">
        <PageIntro
          label="The traveler registry"
          heading="Meet the wanderers"
          text="Explore official Wander Licenses. Check out your own passport card or view your friends' public licenses."
        />

        {/* Your own Wander License Card */}
        <section aria-labelledby="my-license-heading" className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 id="my-license-heading" className="font-display text-2xl font-extrabold text-paper uppercase tracking-tight">
              Your Wander License
            </h2>
            <span className="text-xs font-mono text-orange-400 bg-orange-500/10 border border-orange-500/20 px-3 py-1 rounded-full">
              Verified & Public
            </span>
          </div>
          <div className="rounded-2xl border border-[#363834] bg-[#141717] p-6 w-full">
            <WanderLicense
              data={myPhoto ? { ...featuredTraveler, avatar_url: myPhoto } : featuredTraveler}
              variant="interactive"
              fill
              onPhotoSelect={savePhoto}
              onShare={() => alert('Wander License copied to clipboard!')}
              onTrips={() => window.location.href = '/trips'}
            />
          </div>
        </section>

        {/* Friends & Friend's Wander Licenses */}
        <section aria-labelledby="friends-heading" className="mt-14 border-t border-[#363834] pt-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 id="friends-heading" className="font-display text-2xl font-extrabold text-paper uppercase tracking-tight">
                Friends & Wander Licenses
              </h2>
              <p className="text-sm text-[#a6aaa1] mt-1">Add friends by handle to view their public license cards.</p>
            </div>

            {/* Add friend form */}
            <form onSubmit={addFriend} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newFriendName}
                onChange={e => setNewFriendName(e.target.value)}
                placeholder="Friend's name"
                className="min-h-11 rounded-lg border border-[#424542] bg-ink px-3 text-sm text-paper placeholder:text-[#a6aaa1]"
              />
              <input
                type="text"
                value={newFriendHandle}
                onChange={e => setNewFriendHandle(e.target.value)}
                placeholder="@handle"
                className="min-h-11 rounded-lg border border-[#424542] bg-ink px-3 text-sm text-paper placeholder:text-[#a6aaa1]"
              />
              <button type="submit" className={cn(button.primary, 'min-h-11')}>+ Add friend</button>
            </form>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {friends.map(friend => (
              <div key={friend.id} className="rounded-xl border border-[#363834] bg-[#141717] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="grid size-10 place-items-center rounded-full bg-coral/20 font-mono font-bold text-coral text-sm">
                      {friend.name.split(' ').map(n => n[0]).join('')}
                    </span>
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${friend.licensePublic ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'}`}>
                      {friend.licensePublic ? 'License Public' : 'License Private'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-paper">{friend.name}</h3>
                  <p className="text-xs font-mono text-[#ff967e]">@{friend.handle} · {friend.homeBase}</p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#343734] flex items-center justify-between">
                  {friend.licensePublic ? (
                    <button
                      type="button"
                      onClick={() => setViewingFriendId(friend.id)}
                      className="text-xs font-bold text-coral hover:underline cursor-pointer"
                    >
                      View Wander License ↗
                    </button>
                  ) : (
                    <span className="text-xs text-[#a6aaa1] italic">License is private</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setFriends(friends.filter(f => f.id !== friend.id))}
                    className="text-xs text-orange-400 hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Modal to view friend's Wander License */}
        {viewingFriend && viewingFriend.licensePublic && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-[#141717] border border-[#363834] rounded-2xl p-6 shadow-2xl">
              <button
                type="button"
                onClick={() => setViewingFriendId(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 size-9 rounded-full border border-[#424542] bg-[#1e2222] text-paper flex items-center justify-center font-bold hover:border-coral"
              >
                ✕
              </button>
              <h3 className="font-display text-xl font-extrabold text-paper uppercase mb-4">
                {viewingFriend.name}'s Wander License
              </h3>
              <WanderLicense
                data={viewingFriend.profile}
                variant="interactive"
                onShare={() => alert(`Copied share code for @${viewingFriend.handle}!`)}
                onTrips={() => setViewingFriendId(null)}
              />
            </div>
          </div>
        )}
      </main>
    </PageFrame>
  );
}