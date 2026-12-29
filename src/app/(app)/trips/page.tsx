'use client';

import { useState, useMemo } from 'react';
import { PageFrame, PageIntro, button } from '@/components/site';
import { Icon } from '@/components/wander-license';
import { cn } from '@/lib/utils';

type Tab = 'friends-visited' | 'mutual-wishlist' | 'try-next' | 'my-trips' | 'trip-chats' | 'friends' | 'city-communities';

interface DummyFriend {
  id: string;
  name: string;
  username: string;
  avatar: string;
  city: string;
}

const INITIAL_FRIENDS: DummyFriend[] = [
  { id: 'f1', name: 'Maya Iyer', username: '@mayaontheroad', avatar: 'MI', city: 'New Delhi' },
  { id: 'f2', name: 'Rohan Mehta', username: '@rohanwanders', avatar: 'RM', city: 'Agra' },
  { id: 'f3', name: 'Ananya Rao', username: '@ananya.explores', avatar: 'AR', city: 'Jaipur' },
];

const OTHER_USERS: DummyFriend[] = [
  { id: 'u1', name: 'Kabir Das', username: '@kabir_travels', avatar: 'KD', city: 'Mumbai' },
  { id: 'u2', name: 'Priya Sharma', username: '@priyatrips', avatar: 'PS', city: 'Bangalore' },
  { id: 'u3', name: 'Arjun Verma', username: '@arjun_v', avatar: 'AV', city: 'Goa' },
];

interface VisitedEntry {
  id: string;
  friend: DummyFriend;
  placeName: string;
  city: string;
  state: string;
  category: string;
  date: string;
  note: string;
}

const FRIENDS_VISITED: VisitedEntry[] = [
  { id: 'v1', friend: INITIAL_FRIENDS[0], placeName: 'Campus Bakers', city: 'Agra', state: 'Uttar Pradesh', category: 'Café', date: '12 Nov 2026', note: 'Best cinnamon rolls in the city — go early.' },
  { id: 'v2', friend: INITIAL_FRIENDS[0], placeName: 'Agrasen Ki Baoli', city: 'New Delhi', state: 'Delhi', category: 'Hidden Gem', date: '03 Oct 2026', note: 'Quiet at sunrise. Bring a camera.' },
  { id: 'v3', friend: INITIAL_FRIENDS[1], placeName: 'Lodhi Garden', city: 'New Delhi', state: 'Delhi', category: 'Park', date: '21 Sep 2026', note: 'Great picnic spot with the dog.' },
  { id: 'v4', friend: INITIAL_FRIENDS[1], placeName: 'Bikanervala', city: 'Agra', state: 'Uttar Pradesh', category: 'Restaurant', date: '08 Aug 2026', note: 'Try the raj kachori.' },
  { id: 'v5', friend: INITIAL_FRIENDS[2], placeName: 'Indian Coffee House', city: 'New Delhi', state: 'Delhi', category: 'Café', date: '17 Jul 2026', note: 'Old-school filter coffee, great service.' },
];

interface MutualEntry {
  id: string;
  placeName: string;
  city: string;
  category: string;
  friends: DummyFriend[];
}

const MUTUAL_WISHLIST: MutualEntry[] = [
  { id: 'm1', placeName: 'Taj Mahal', city: 'Agra', category: 'Hidden Gem', friends: [INITIAL_FRIENDS[0], INITIAL_FRIENDS[1], INITIAL_FRIENDS[2]] },
  { id: 'm2', placeName: 'Lodhi Garden', city: 'New Delhi', category: 'Park', friends: [INITIAL_FRIENDS[0], INITIAL_FRIENDS[2]] },
  { id: 'm3', placeName: 'Khan Market', city: 'New Delhi', category: 'Café', friends: [INITIAL_FRIENDS[0], INITIAL_FRIENDS[1]] },
];

interface TryNextEntry {
  id: string;
  placeName: string;
  city: string;
  state: string;
  category: string;
  distanceKm: number;
  via: DummyFriend;
}

const TRY_NEXT: TryNextEntry[] = [
  { id: 't1', placeName: 'Cafe Coffee Day', city: 'Agra', state: 'Uttar Pradesh', category: 'Café', distanceKm: 2.1, via: INITIAL_FRIENDS[0] },
  { id: 't2', placeName: 'Bikanervala', city: 'Agra', state: 'Uttar Pradesh', category: 'Restaurant', distanceKm: 4.6, via: INITIAL_FRIENDS[1] },
];

interface TripChat {
  id: string;
  title: string;
  members: DummyFriend[];
  lastMessage: string;
  messages: { sender: string; text: string; time: string }[];
}

const INITIAL_CHATS: TripChat[] = [
  {
    id: 'c1',
    title: 'Agra Weekend Getaway',
    members: [INITIAL_FRIENDS[0], INITIAL_FRIENDS[1]],
    lastMessage: 'Meeting at 8 AM near the Yamuna Expressway.',
    messages: [
      { sender: 'Maya Iyer', text: 'Hey folks, excited for Agra!', time: '10:30 AM' },
      { sender: 'Rohan Mehta', text: 'Meeting at 8 AM near the Yamuna Expressway.', time: '10:32 AM' },
    ],
  },
  {
    id: 'c2',
    title: 'Delhi Cafe Crawl',
    members: [INITIAL_FRIENDS[0], INITIAL_FRIENDS[2]],
    lastMessage: 'Let’s check out Khan Market first.',
    messages: [
      { sender: 'Ananya Rao', text: 'Let’s check out Khan Market first.', time: 'Yesterday' },
    ],
  },
];

interface Community {
  city: string;
  state: string;
  membersCount: number;
  recentTip: string;
  topSpots: string[];
}

const COMMUNITIES: Community[] = [
  { city: 'Agra', state: 'Uttar Pradesh', membersCount: 1420, recentTip: 'Avoid peak hours at Taj Mahal by entering through the Eastern Gate at sunrise.', topSpots: ['Taj Mahal', 'Agra Fort', 'Mehtab Bagh'] },
  { city: 'New Delhi', state: 'Delhi', membersCount: 3890, recentTip: 'The metro is the fastest way to get around Connaught Place.', topSpots: ['Lodhi Garden', 'Khan Market', 'Humayun’s Tomb'] },
  { city: 'Jaipur', state: 'Rajasthan', membersCount: 2150, recentTip: 'Hawa Mahal looks best in the golden hour light from across the street cafes.', topSpots: ['Amber Fort', 'Hawa Mahal', 'City Palace'] },
  { city: 'Mumbai', state: 'Maharashtra', membersCount: 4520, recentTip: 'Marine Drive breeze after midnight is unbeatable.', topSpots: ['Gateway of India', 'Marine Drive', 'Colaba Causeway'] },
];

const TABS: { id: Tab; label: string }[] = [
  { id: 'friends-visited', label: "Friends' visited" },
  { id: 'mutual-wishlist', label: 'Mutual wishlist' },
  { id: 'try-next', label: 'Try next' },
  { id: 'my-trips', label: 'My trips' },
  { id: 'trip-chats', label: '💬 Trip Chats' },
  { id: 'friends', label: '👥 Friends & Requests' },
  { id: 'city-communities', label: '🏙️ City Communities' },
];

function Avatar({ friend, size = 'md' }: { friend: DummyFriend; size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-coral/20 font-mono font-bold text-coral',
        size === 'sm' ? 'size-7 text-xs' : 'size-9 text-sm',
      )}
    >
      {friend.avatar}
    </span>
  );
}

export default function TripsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('friends-visited');
  const [friends, setFriends] = useState<DummyFriend[]>(INITIAL_FRIENDS);
  const [pendingRequests, setPendingRequests] = useState<DummyFriend[]>(OTHER_USERS);
  const [chats, setChats] = useState<TripChat[]>(INITIAL_CHATS);
  const [activeChatId, setActiveChatId] = useState<string>(INITIAL_CHATS[0].id);
  const [messageInput, setMessageInput] = useState('');

  // Trip creation state
  const [newTripOpen, setNewTripOpen] = useState(false);
  const [tripTitle, setTripTitle] = useState('');
  const [myTrips, setMyTrips] = useState<{ title: string; startDate: string; endDate: string }[]>([]);

  // Community discussion state
  const [communityCity, setCommunityCity] = useState('Agra');
  const [communityPosts, setCommunityPosts] = useState<{ author: string; text: string; time: string }[]>([
    { author: '@rohanwanders', text: 'Anyone visiting Agra this weekend? Let us connect!', time: '2 hours ago' },
    { author: '@mayaontheroad', text: 'Try the Bedmi Puri near Jama Masjid for breakfast!', time: '5 hours ago' }
  ]);
  const [postInput, setPostInput] = useState('');

  const states = useMemo(() => ['all', ...Array.from(new Set(FRIENDS_VISITED.map(v => v.state)))], []);
  const cities = useMemo(() => ['all', ...Array.from(new Set(FRIENDS_VISITED.map(v => v.city)))], []);
  const categories = useMemo(() => ['all', ...Array.from(new Set(FRIENDS_VISITED.map(v => v.category)))], []);

  const [filterFriend, setFilterFriend] = useState<string>('all');
  const [filterState, setFilterState] = useState<string>('all');
  const [filterCity, setFilterCity] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const filteredVisited = FRIENDS_VISITED.filter(v =>
    (filterFriend === 'all' || v.friend.id === filterFriend) &&
    (filterState === 'all' || v.state === filterState) &&
    (filterCity === 'all' || v.city === filterCity) &&
    (filterCategory === 'all' || v.category === filterCategory)
  );

  const sortedMutual = [...MUTUAL_WISHLIST].sort((a, b) => b.friends.length - a.friends.length);
  const activeChat = chats.find(c => c.id === activeChatId) || chats[0];

  function sendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!messageInput.trim()) return;
    setChats(chats.map(c => {
      if (c.id === activeChatId) {
        return {
          ...c,
          lastMessage: messageInput,
          messages: [...c.messages, { sender: 'You', text: messageInput, time: 'Just now' }]
        };
      }
      return c;
    }));
    setMessageInput('');
  }

  function sendFriendRequest(user: DummyFriend) {
    setPendingRequests(pendingRequests.filter(u => u.id !== user.id));
    alert(`Friend request sent to ${user.username}!`);
  }

  function acceptRequest(user: DummyFriend) {
    setPendingRequests(pendingRequests.filter(u => u.id !== user.id));
    setFriends([...friends, user]);
  }

  return (
    <PageFrame active="/trips">
      <main id="main-content" className="mx-auto max-w-[1324px] px-4 py-9 sm:px-8 sm:py-12">
        <PageIntro
          label="Trip planner & Community"
          heading="Plan a trip"
          text="Share places with friends, create private trip chats, connect with fellow travelers, and explore city communities."
        />

        {/* Tabs */}
        <div role="tablist" aria-label="Trips and community sections" className="mt-8 flex flex-wrap gap-2">
          {TABS.map(tab => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'min-h-11 cursor-pointer rounded-lg border px-4 text-sm font-bold transition-colors',
                activeTab === tab.id
                  ? 'border-paper bg-paper text-ink'
                  : 'border-[#424542] bg-[#161919] text-paper hover:border-coral',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {/* ── Friends' visited ───────────────────────────────────── */}
          {activeTab === 'friends-visited' && (
            <section aria-label="Friends' visited places">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                Filter by friend (@username), state, city and category
              </p>
              <div className="mb-4 grid gap-2 sm:grid-cols-4">
                <select aria-label="Filter by friend" value={filterFriend} onChange={e => setFilterFriend(e.target.value)} className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm text-paper">
                  <option value="all">All friends</option>
                  {friends.map(f => <option key={f.id} value={f.id}>{f.username}</option>)}
                </select>
                <select aria-label="Filter by state" value={filterState} onChange={e => setFilterState(e.target.value)} className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm text-paper">
                  {states.map(s => <option key={s} value={s}>{s === 'all' ? 'All states' : s}</option>)}
                </select>
                <select aria-label="Filter by city" value={filterCity} onChange={e => setFilterCity(e.target.value)} className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm text-paper">
                  {cities.map(c => <option key={c} value={c}>{c === 'all' ? 'All cities' : c}</option>)}
                </select>
                <select aria-label="Filter by category" value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="min-h-11 rounded-lg border border-[#424542] bg-[#161919] px-3 text-sm text-paper">
                  {categories.map(c => <option key={c} value={c}>{c === 'all' ? 'All categories' : c}</option>)}
                </select>
              </div>

              {filteredVisited.length === 0 ? (
                <p className="text-sm text-[#bdbdb4]">No places match your filters.</p>
              ) : (
                <ul className="space-y-2">
                  {filteredVisited.map(entry => (
                    <li key={entry.id} className="rounded-xl border border-[#363834] bg-[#141717] p-3 sm:p-4">
                      <div className="flex items-start gap-3">
                        <Avatar friend={entry.friend} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-paper">
                            {entry.friend.name}{' '}
                            <span className="font-mono text-xs font-normal text-[#ff967e]">{entry.friend.username}</span>
                          </p>
                          <p className="text-xs text-[#a6aaa1]">visited <span className="font-bold text-paper">{entry.placeName}</span> · {entry.city}, {entry.state} · {entry.date}</p>
                          {entry.note && <p className="mt-1 text-sm text-[#d0ccc4]">“{entry.note}”</p>}
                        </div>
                        <span className="shrink-0 rounded-full border border-[#3a3d3a] px-2 py-0.5 text-[10px] font-mono uppercase text-[#a6aaa1]">{entry.category}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* ── Mutual wishlist ────────────────────────────────────── */}
          {activeTab === 'mutual-wishlist' && (
            <section aria-label="Mutual wishlist">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                Places you and your friends both want to visit — with friend usernames
              </p>
              <ul className="space-y-3">
                {sortedMutual.map(entry => (
                  <li key={entry.id} className="rounded-xl border border-[#363834] bg-[#141717] p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-paper">{entry.placeName}</span>
                      <span className="text-xs text-[#a6aaa1]">{entry.city}</span>
                      <span className="rounded-full border border-[#3a3d3a] px-2 py-0.5 text-[10px] font-mono uppercase text-[#a6aaa1]">{entry.category}</span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <div className="flex -space-x-2">
                        {entry.friends.map(f => <Avatar key={f.id} friend={f} size="sm" />)}
                      </div>
                      <span className="text-xs text-[#a6aaa1]">
                        Shared by <span className="font-bold text-paper">{entry.friends.length}</span> friend{entry.friends.length !== 1 ? 's' : ''}:
                      </span>
                      <span className="flex flex-wrap gap-x-2 font-mono text-xs text-[#ff967e]">
                        {entry.friends.map(f => <span key={f.id}>{f.username}</span>)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── Try next ───────────────────────────────────────────── */}
          {activeTab === 'try-next' && (
            <section aria-label="Try next">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                Places friends have visited that you haven't — nearest first
              </p>
              <ul className="space-y-2">
                {[...TRY_NEXT].sort((a, b) => a.distanceKm - b.distanceKm).map(place => (
                  <li key={place.id} className="rounded-xl border border-[#363834] bg-[#141717] p-3 sm:p-4">
                    <div className="flex items-start gap-3">
                      <Avatar friend={place.via} />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-paper">{place.placeName}</p>
                        <p className="text-xs text-[#a6aaa1]">{place.city}, {place.state} · {place.category} · {place.distanceKm} km away</p>
                        <p className="text-xs text-[#a6aaa1]">Visited by <span className="font-mono text-[#ff967e]">{place.via.username}</span></p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── My trips ───────────────────────────────────────────── */}
          {activeTab === 'my-trips' && (
            <section aria-label="My trips">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                Keep field notes and create new trips
              </p>
              <div className="mb-4 rounded-xl border border-[#363834] bg-[#141717] p-4">
                <button type="button" onClick={() => setNewTripOpen(o => !o)} className={cn(button.primary, 'min-h-11')}>
                  {newTripOpen ? 'Close form' : '+ Create a trip'}
                </button>
                {newTripOpen && (
                  <div className="mt-4 space-y-3">
                    <label className="block text-xs font-bold text-[#a6aaa1]">
                      Trip title
                      <input
                        value={tripTitle}
                        onChange={e => setTripTitle(e.target.value)}
                        placeholder="e.g. Agra weekend"
                        className="mt-1 min-h-11 w-full rounded-lg border border-[#52544f] bg-ink px-3 text-sm text-paper placeholder:text-[#a6aaa1]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        if (tripTitle) {
                          setMyTrips([...myTrips, { title: tripTitle, startDate: '2026-11-10', endDate: '2026-11-12' }]);
                          setTripTitle('');
                          setNewTripOpen(false);
                        }
                      }}
                      className={cn(button.primary, 'min-h-11 w-full')}
                    >
                      Save trip
                    </button>
                  </div>
                )}
              </div>
              {myTrips.length === 0 ? (
                <p className="text-sm text-[#bdbdb4]">No trips yet. Create one above to get started.</p>
              ) : (
                <ul className="space-y-2">
                  {myTrips.map((t, idx) => (
                    <li key={idx} className="rounded-xl border border-[#363834] bg-[#141717] p-4">
                      <p className="text-base font-bold text-paper">{t.title}</p>
                      <p className="text-xs text-[#a6aaa1] mt-1">Dates: {t.startDate} to {t.endDate}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* ── Trip chats (Private) ───────────────────────────────── */}
          {activeTab === 'trip-chats' && (
            <section aria-label="Private Trip Chats">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                Private group chats for upcoming trips
              </p>
              <div className="grid overflow-hidden rounded-xl border border-[#363834] bg-[#141717] md:grid-cols-[280px_1fr]">
                <div className="border-b border-[#343734] md:border-b-0 md:border-r">
                  <div className="p-3 border-b border-[#343734] font-bold text-sm text-paper">Conversations</div>
                  <ul>
                    {chats.map(chat => (
                      <li key={chat.id}>
                        <button
                          type="button"
                          onClick={() => setActiveChatId(chat.id)}
                          className={`w-full text-left p-3 border-b border-[#252827] transition-colors ${activeChatId === chat.id ? 'bg-[#2a2421] border-l-4 border-l-coral' : 'hover:bg-[#1a1d1d]'}`}
                        >
                          <p className="text-sm font-bold text-paper truncate">{chat.title}</p>
                          <p className="text-xs text-[#a6aaa1] truncate mt-0.5">{chat.lastMessage}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col h-[400px] bg-[#111313]">
                  <div className="p-3 border-b border-[#343734] font-bold text-sm text-paper flex items-center justify-between">
                    <span>{activeChat.title}</span>
                    <span className="text-xs text-[#a6aaa1] font-mono">{activeChat.members.length} members</span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {activeChat.messages.map((m, idx) => (
                      <div key={idx} className={`flex flex-col ${m.sender === 'You' ? 'items-end' : 'items-start'}`}>
                        <div className="text-[10px] text-[#a6aaa1] mb-0.5">{m.sender} · {m.time}</div>
                        <div className={`p-3 rounded-xl text-sm max-w-[80%] ${m.sender === 'You' ? 'bg-coral text-ink font-medium' : 'bg-[#222626] text-paper'}`}>
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={sendChatMessage} className="p-3 border-t border-[#343734] flex gap-2">
                    <input
                      type="text"
                      value={messageInput}
                      onChange={e => setMessageInput(e.target.value)}
                      placeholder="Type a message to trip members..."
                      className="flex-1 min-h-11 rounded-lg border border-[#424542] bg-ink px-3 text-sm text-paper placeholder:text-[#a6aaa1] focus:outline-none focus:border-coral"
                    />
                    <button type="submit" className={cn(button.primary, 'px-4')}>Send</button>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* ── Friends & Requests ─────────────────────────────────── */}
          {activeTab === 'friends' && (
            <section aria-label="Friends and requests">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                Manage friends & send connection requests
              </p>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-[#363834] bg-[#141717] p-4">
                  <h3 className="text-sm font-bold text-paper mb-3">Your Friends ({friends.length})</h3>
                  <ul className="space-y-2">
                    {friends.map(f => (
                      <li key={f.id} className="flex items-center justify-between p-2 rounded-lg bg-[#1a1d1d]">
                        <div className="flex items-center gap-3">
                          <Avatar friend={f} size="sm" />
                          <div>
                            <p className="text-xs font-bold text-paper">{f.name}</p>
                            <p className="text-[11px] font-mono text-[#ff967e]">{f.username} · {f.city}</p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Connected</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#363834] bg-[#141717] p-4">
                  <h3 className="text-sm font-bold text-paper mb-3">Discover / Pending Requests</h3>
                  <ul className="space-y-2">
                    {pendingRequests.map(u => (
                      <li key={u.id} className="flex items-center justify-between p-2 rounded-lg bg-[#1a1d1d]">
                        <div className="flex items-center gap-3">
                          <Avatar friend={u} size="sm" />
                          <div>
                            <p className="text-xs font-bold text-paper">{u.name}</p>
                            <p className="text-[11px] font-mono text-[#ff967e]">{u.username} · {u.city}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => acceptRequest(u)}
                            className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-bold hover:bg-emerald-500/30"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => sendFriendRequest(u)}
                            className="px-2.5 py-1 rounded bg-coral/20 text-coral text-xs font-bold hover:bg-coral/30"
                          >
                            Add friend
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}

          {/* ── City Communities ───────────────────────────────────── */}
          {activeTab === 'city-communities' && (
            <section aria-label="City communities">
              <p className="font-mono text-xs font-bold tracking-[.16em] text-[#ff967e] uppercase mb-3">
                City-wide LFG & local tip boards
              </p>
              <div className="mb-4 flex flex-wrap gap-2">
                {COMMUNITIES.map(c => (
                  <button
                    key={c.city}
                    type="button"
                    onClick={() => setCommunityCity(c.city)}
                    className={cn(
                      'min-h-11 rounded-lg border px-4 text-sm font-bold transition-colors',
                      communityCity === c.city ? 'border-coral bg-coral/20 text-paper' : 'border-[#424542] bg-[#161919] text-[#a6aaa1]'
                    )}
                  >
                    {c.city} ({c.membersCount} explorers)
                  </button>
                ))}
              </div>

              {COMMUNITIES.filter(c => c.city === communityCity).map(comm => (
                <div key={comm.city} className="rounded-xl border border-[#363834] bg-[#141717] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#343734] pb-3">
                    <div>
                      <h3 className="text-xl font-extrabold text-paper">{comm.city}, {comm.state} Community</h3>
                      <p className="text-xs text-[#a6aaa1] mt-0.5">Top spots: {comm.topSpots.join(' · ')}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-sky-500/10 text-sky-400 border border-sky-500/20">
                      💡 Local Tip: {comm.recentTip}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-[#a6aaa1] uppercase tracking-wider mb-2">Live LFG & Discussion Board</h4>
                    <ul className="space-y-2 mb-4">
                      {communityPosts.map((p, idx) => (
                        <li key={idx} className="p-3 rounded-xl bg-[#1a1d1d] border border-[#252827]">
                          <div className="flex items-center justify-between text-xs text-[#a6aaa1] mb-1">
                            <span className="font-mono font-bold text-[#ff967e]">{p.author}</span>
                            <span>{p.time}</span>
                          </div>
                          <p className="text-sm text-paper">{p.text}</p>
                        </li>
                      ))}
                    </ul>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!postInput.trim()) return;
                        setCommunityPosts([{ author: '@you', text: postInput, time: 'Just now' }, ...communityPosts]);
                        setPostInput('');
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={postInput}
                        onChange={e => setPostInput(e.target.value)}
                        placeholder={`Share a tip or ask for travel buddies in ${comm.city}...`}
                        className="flex-1 min-h-11 rounded-lg border border-[#424542] bg-ink px-3 text-sm text-paper placeholder:text-[#a6aaa1] focus:outline-none focus:border-coral"
                      />
                      <button type="submit" className={cn(button.primary, 'px-4')}>Post update</button>
                    </form>
                  </div>
                </div>
              ))}
            </section>
          )}

        </div>
      </main>
    </PageFrame>
  );
}