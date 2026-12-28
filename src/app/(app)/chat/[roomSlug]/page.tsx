'use client';

/**
 * /chat/[roomSlug] — Real-time chat room with message list and input.
 */
import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { useChatMessages } from '@/hooks/useChat';
import ChatMessageBubble from '@/components/chat/ChatMessageBubble';
import type { Database } from '../../../../../types/database';

type ChatRoomRow = Database['public']['Tables']['chat_rooms']['Row'];

export default function ChatRoomPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.roomSlug as string;

  const [room, setRoom] = useState<ChatRoomRow | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Get current user
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id || null);
    });
  }, []);

  // Fetch room details
  useEffect(() => {
    async function fetchRoom() {
      const { data, error } = await supabase
        .from('chat_rooms')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error || !data) {
        router.push('/chat');
        return;
      }
      setRoom(data);
    }
    fetchRoom();
  }, [slug, router]);

  const { messages, isLoading, sendMessage, deleteMessage } = useChatMessages(room?.id || '');

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!inputValue.trim() || isSending) return;

    setIsSending(true);
    try {
      await sendMessage(inputValue.trim());
      setInputValue('');
      inputRef.current?.focus();
    } catch (err) {
      console.error('[chat] send error:', err);
      alert('Failed to send message');
    } finally {
      setIsSending(false);
    }
  }, [inputValue, isSending, sendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!room) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950">
      {/* Header */}
      <header className="flex-shrink-0 flex items-center gap-3 px-4 py-3 bg-slate-950/80 backdrop-blur-xl border-b border-white/8">
        <button
          onClick={() => router.push('/chat')}
          className="p-1 -ml-1 text-white/50 hover:text-white transition-colors cursor-pointer"
          aria-label="Back to chats"
        >
          <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M15 10l-6 6m0-6l-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-semibold text-white truncate">{room.name}</h1>
          {room.is_lfg && room.lfg_sport && (
            <p className="text-xs text-amber-400">{room.lfg_sport} • Looking for Group</p>
          )}
          {!room.is_lfg && room.city && (
            <p className="text-xs text-white/40">{room.member_count} members</p>
          )}
        </div>
      </header>

      {/* Messages list */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-12 h-12 rounded-full bg-sky-500/10 flex items-center justify-center mb-3">
              <svg className="w-6 h-6 text-sky-400" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
            </div>
            <p className="text-sm text-white/50">No messages yet</p>
            <p className="text-xs text-white/30">Be the first to say hello!</p>
          </div>
        ) : (
          messages.map(msg => (
            <ChatMessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.user_id === currentUserId}
              onDelete={msg.user_id === currentUserId ? deleteMessage : undefined}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 px-4 py-3 bg-slate-950 border-t border-white/8">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              className="w-full px-4 py-2.5 pr-10 rounded-2xl bg-white/[0.06] border border-white/10 text-white placeholder:text-white/30 resize-none focus:outline-none focus:border-sky-500/50 transition-colors"
              style={{ maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || isSending}
            className="flex-shrink-0 p-2.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            aria-label="Send message"
          >
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}