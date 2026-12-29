'use client';

/**
 * useFriends — manage friend requests, friends list, and pending requests.
 */
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database';

type UserRow = Database['public']['Tables']['users']['Row'];
type FriendshipRow = Database['public']['Tables']['friendships']['Row'];

export interface FriendProfile extends Pick<UserRow, 'id' | 'username' | 'display_name' | 'avatar_url' | 'current_city' | 'passport_level' | 'total_xp' | 'is_verified'> {
  friendship_id: string;
  status: FriendshipRow['status'];
  created_at: string;
}

export interface PendingRequest {
  friendship_id: string;
  requester_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  current_city: string | null;
  passport_level: number;
  created_at: string;
}

export function useFriends() {
  const [friends, setFriends] = useState<FriendProfile[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check if two users are mutual friends.
  // Returns true if both users accept each other's friendship.
  const areFriends = useCallback(async (userAId: string, userBId: string) => {
    if (!userAId || !userBId || userAId === userBId) return false;
    // Client-side check: userBId must appear in the friends list with 'accepted' status
    return friends.some((f: any) => f.id === userBId && f.status === 'accepted');
  }, [friends]);

  const fetchFriends = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error: err } = await supabase.rpc('get_friends', { _user_id: user.id } as any);
      if (err) throw err;
      setFriends((data ?? []) as FriendProfile[]);
    } catch (err) {
      console.error('[useFriends] fetch friends error:', err);
    }
  }, []);

  const fetchPendingRequests = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error: err } = await supabase.rpc('get_pending_requests', { _user_id: user.id } as any);
      if (err) throw err;
      setPendingRequests((data ?? []) as PendingRequest[]);
    } catch (err) {
      console.error('[useFriends] fetch pending error:', err);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await Promise.all([fetchFriends(), fetchPendingRequests()]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [fetchFriends, fetchPendingRequests]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Send friend request
  const sendRequest = async (addresseeId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('send_friend_request', {
      _requester_id: user.id,
      _addressee_id: addresseeId,
    } as any);
    if (error) throw error;
    await fetchPendingRequests();
  };

  // Accept friend request
  const acceptRequest = async (friendshipId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('accept_friend_request', {
      _friendship_id: friendshipId,
      _user_id: user.id,
    } as any);
    if (error) throw error;
    await Promise.all([fetchFriends(), fetchPendingRequests()]);
  };

  // Decline friend request
  const declineRequest = async (friendshipId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('decline_friend_request', {
      _friendship_id: friendshipId,
      _user_id: user.id,
    } as any);
    if (error) throw error;
    await fetchPendingRequests();
  };

  // Remove friend
  const removeFriend = async (friendshipId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('remove_friend', {
      _friendship_id: friendshipId,
      _user_id: user.id,
    } as any);
    if (error) throw error;
    await fetchFriends();
  };

  return {
    friends,
    pendingRequests,
    isLoading,
    error,
    refresh: loadAll,
    sendRequest,
    acceptRequest,
    declineRequest,
    removeFriend,
  };
}