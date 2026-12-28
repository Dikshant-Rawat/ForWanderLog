'use client';

/**
 * useChatRooms — fetch and manage chat rooms (city + LFG).
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/lib/supabase/client';
import type { Database } from '@/types/database';

// Use the RPC return type since it differs from the table row
export interface ChatRoom {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  city: string | null;
  place_id: string | null;
  is_lfg: boolean;
  lfg_sport: string | null;
  member_count: number;
  created_by: string | null;
  created_at: string;
  is_member?: boolean;
}

export function useChatRooms() {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [lfgRooms, setLfgRooms] = useState<ChatRoom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRooms = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: err } = await supabase.rpc('get_chat_rooms', {} as any);
      if (err) throw err;
      const allRooms = (data ?? []) as ChatRoom[];
      setRooms(allRooms);
      setLfgRooms(allRooms.filter(r => r.is_lfg));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const createLfgRoom = async (name: string, city: string, sport: string, description?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('create_lfg_room', {
      _name: name,
      _city: city,
      _lfg_sport: sport,
      _created_by: user.id,
      _description: description,
    } as any);
    if (error) throw error;
    await fetchRooms();
    return data;
  };

  return { rooms, lfgRooms, isLoading, error, refresh: fetchRooms, createLfgRoom };
}

/**
 * useChatMessages — fetch messages and subscribe to realtime updates.
 */

export interface ChatMessage {
  id: string;
  room_id: string;
  user_id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  content: string;
  media_urls: string[];
  reply_to: string | null;
  is_deleted: boolean;
  created_at: string;
}

export function useChatMessages(roomId: string, limit = 50) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error: err } = await supabase.rpc('get_chat_messages', {
        _room_id: roomId,
        _limit: limit,
        _offset: 0,
      } as any);
      if (err) throw err;
      // Reverse to show oldest first
      setMessages(((data as ChatMessage[]) || []).reverse());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  }, [roomId, limit]);

  // Initial fetch
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Subscribe to realtime messages
  useEffect(() => {
    if (!roomId) return;

    // Clean up previous channel
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel(`chat:${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `room_id=eq.${roomId}`,
        },
        async (payload) => {
          // Fetch full message with user data
          const { data } = await supabase
            .from('chat_messages')
            .select('*, user:users(username, display_name, avatar_url)')
            .eq('id', payload.new.id)
            .single() as { data: { id: string; user?: { username: string; display_name: string; avatar_url: string | null } } | null; error: any };

          const msgData = data;
          if (msgData?.id && 'is_deleted' in msgData) {
            const msg: ChatMessage = {
              ...msgData as any,
              id: msgData.id,
              user_id: (msgData as any).user_id || '',
              username: msgData.user?.username || '',
              display_name: msgData.user?.display_name || '',
              avatar_url: msgData.user?.avatar_url || null,
            };
            setMessages(prev => [...prev, msg]);
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  const sendMessage = async (content: string, mediaUrls: string[] = [], replyTo?: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('send_chat_message', {
      _room_id: roomId,
      _user_id: user.id,
      _content: content,
      _media_urls: mediaUrls,
      _reply_to: replyTo || null,
    } as any);
    if (error) throw error;
  };

  const deleteMessage = async (messageId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase.rpc('delete_chat_message', {
      _message_id: messageId,
      _user_id: user.id,
    } as any);
    if (error) throw error;
    // Optimistic update
    setMessages(prev =>
      prev.map(m =>
        m.id === messageId ? { ...m, is_deleted: true, content: '[message deleted]' } : m
      )
    );
  };

  return { messages, isLoading, error, sendMessage, deleteMessage, refresh: fetchMessages };
}