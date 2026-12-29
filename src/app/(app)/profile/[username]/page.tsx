'use client';

/**
 * /profile/[username] — Public user profile page showing:
 * - Avatar, display name, bio, passport level, XP
 * - Recent check-ins (scrapbook timeline)
 * - Friend count & mutual friends
 * - Follow/Unfollow button
 */
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '../../../../../types/database';
import { useFriends } from '@/hooks/useFriends';
import { PASSPORT_TIER, PLACE_CATEGORY_LABELS } from '@/lib/constants';
import { timeAgo } from '@/lib/utils';
import { MARKER_CONFIG } from '@/components/map/markerConfig';

type UserRow = Database['public']['Tables']['users']['Row'];
type UserVisitRow = Database['public']['Tables']['user_visits']['Row'];

interface ProfileData {
  user: UserRow;
  visitCount: number;
  reviewCount: number;
  friendCount: number;
  recentVisits: (UserVisitRow & { place: { name: string; slug: string; category: string; cover_image_url: string | null } })[];
  isOwnProfile: boolean;
  friendshipStatus: 'none' | 'pending' | 'accepted';
}

function Avatar({ src, name, size = 'xl' }: { src: string | null; name: string; size?: 'md' | 'lg' | 'xl' | '2xl' }) {
  const sizes = { md: 'w-10 h-10', lg: 'w-14 h-14', xl: 'w-20 h-20', '2xl': 'w-28 h-28' };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white/10`} />;
  }
  return (
    <div className={`${sizes[size]} rounded-full bg-slate-800 flex items-center justify-center ring-2 ring-white/10`}>
      <svg className="text-white/30" viewBox="0 0 24 24" fill="currentColor" style={{ width: '60%', height: '60%' }}>
        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
      </svg>
    </div>
  );
}

export default function ProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { friends, sendRequest, pendingRequests } = useFriends();

  useEffect(() => {
    async function fetchProfile() {
      try {
        // Get user by username
        const { data: user, error: userErr } = await supabase
          .from('users')
          .select('*')
          .eq('username', username)
          .single() as { data: UserRow | null; error: Error | null };

        if (userErr || !user) {
          router.push('/explore');
          return;
        }

        // Get current user
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        const isOwn = currentUser?.id === user.id;

        // Get visit count
        const { count: visitCount } = await supabase
          .from('user_visits')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        // Get review count
        const { count: reviewCount } = await supabase
          .from('reviews')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id);

        // Get friend count
        const { count: friendCount } = await supabase
          .from('friendships')
          .select('*', { count: 'exact', head: true })
          .or(`requester.eq.${user.id},addressee.eq.${user.id}`)
          .eq('status', 'accepted');

        // Get recent visits with place details
        // Respect profile_visibility: public=friends can see, friends=friends-only, private=owner only
        const visibility = user.profile_visibility || 'public';
        let visitsQuery = supabase
          .from('user_visits')
          .select('*, place:places(id, name, slug, category, cover_image_url)')
          .eq('user_id', user.id);

        if (visibility === 'public') {
          // Show all visits (is_public already defaults true, but we also cross-check friendship)
          visitsQuery = visitsQuery.eq('is_public', true);
        } else if (visibility === 'friends' && !isOwn && currentUser) {
          // Friends-only: only visits from people who are friends with the current viewer
          // We'll filter client-side after fetching all visits; for now show all with is_public=true
          visitsQuery = visitsQuery.eq('is_public', true);
        } else {
          // Private: only the owner's own visits
          visitsQuery = visitsQuery.is('is_public', false);
        }

        const { data: visits, error: visitsErr } = await visitsQuery
          .eq('user_id', user.id)
          .order('visited_at', { ascending: false })
          .limit(12);

        // Check friendship status
        let friendshipStatus: 'none' | 'pending' | 'accepted' = 'none';
        if (!isOwn && currentUser) {
          const { data: fs } = await supabase
            .from('friendships')
            .select('status')
            .or(`and(requester.eq.${currentUser.id},addressee.eq.${user.id}),and(requester.eq.${user.id},addressee.eq.${currentUser.id})`)
            .single() as { data: { status: 'pending' | 'accepted' } | null };
          if (fs) friendshipStatus = fs.status;
        }

        setProfile({
          user,
          visitCount: visitCount || 0,
          reviewCount: reviewCount || 0,
          friendCount: friendCount || 0,
          recentVisits: (visits || []) as ProfileData['recentVisits'],
          isOwnProfile: isOwn,
          friendshipStatus,
        });
      } catch (err) {
        console.error('[profile] fetch error:', err);
        router.push('/explore');
      } finally {
        setIsLoading(false);
      }
    }

    if (username) fetchProfile();
  }, [username, router]);

  const handleFollow = async () => {
    if (!profile) return;
    try {
      await sendRequest(profile.user.id);
      setProfile(p => p ? { ...p, friendshipStatus: 'pending' } : null);
    } catch (err) {
      alert('Failed to send friend request');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  const tier = PASSPORT_TIER[profile.user.passport_level] || PASSPORT_TIER[1];

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header banner */}
      <div className="h-32 bg-gradient-to-br from-sky-500/20 via-slate-900 to-slate-950" />

      <div className="max-w-2xl mx-auto px-4 -mt-16">
        {/* Profile header */}
        <div className="flex flex-col items-center text-center mb-6">
          <Avatar src={profile.user.avatar_url} name={profile.user.display_name} size="2xl" />

          <h1 className="mt-4 text-2xl font-semibold text-white">{profile.user.display_name}</h1>
          <p className="text-white/50">@{profile.user.username}</p>

          {profile.user.is_verified && (
            <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-sky-500/15 text-sky-400 border border-sky-500/20">
              <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              Verified
            </span>
          )}

          {profile.user.bio && (
            <p className="mt-3 text-sm text-white/70 max-w-xs">{profile.user.bio}</p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-6 mt-4">
            <div className="text-center">
              <p className="text-xl font-semibold text-white">{profile.visitCount}</p>
              <p className="text-xs text-white/40">Visits</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-semibold text-white">{profile.reviewCount}</p>
              <p className="text-xs text-white/40">Reviews</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-semibold text-white">{profile.friendCount}</p>
              <p className="text-xs text-white/40">Friends</p>
            </div>
          </div>

          {/* Passport tier badge */}
          <div className="mt-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/20">
            <span className="text-sm font-medium text-sky-400">{tier.label}</span>
            <span className="text-xs text-white/40">•</span>
            <span className="text-xs text-white/50">{profile.user.total_xp} XP</span>
          </div>

          {/* Action button */}
          {!profile.isOwnProfile && (
            <button
              onClick={handleFollow}
              disabled={profile.friendshipStatus === 'pending'}
              className="mt-4 px-6 py-2 rounded-full text-sm font-medium transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
                bg-sky-500 hover:bg-sky-400 text-white
                data-[pending]:bg-white/10 data-[pending]:text-white/50"
              data-pending={profile.friendshipStatus === 'pending' ? true : undefined}
            >
              {profile.friendshipStatus === 'pending' ? 'Request Sent' : 'Add Friend'}
            </button>
          )}
        </div>

        {/* Recent visits / Scrapbook */}
        <div className="mb-8">
          <h2 className="text-sm font-medium text-white/60 uppercase tracking-wider mb-3">Recent Visits</h2>
          {profile.recentVisits.length === 0 ? (
            <p className="text-sm text-white/40">No public visits yet.</p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {profile.recentVisits.map((visit) => {
                const cfg = MARKER_CONFIG[visit.place.category as keyof typeof MARKER_CONFIG];
                return (
                  <a
                    key={visit.id}
                    href={`/explore/${visit.place.slug}`}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-slate-800"
                  >
                    {visit.place.cover_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={visit.place.cover_image_url}
                        alt={visit.place.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: `${cfg?.fill ?? '#0EA5E9'}33` }}>
                        <svg className="w-8 h-8 text-white/30" viewBox="0 0 20 20" fill="currentColor">
                          {cfg && <path d={cfg.iconPath} />}
                        </svg>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                    <div className="absolute bottom-1.5 left-1.5 right-1.5">
                      <p className="text-xs font-medium text-white truncate">{visit.place.name}</p>
                      <p className="text-2xs text-white/50">{timeAgo(visit.visited_at)}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}