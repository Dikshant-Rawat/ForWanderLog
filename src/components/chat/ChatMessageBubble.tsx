'use client';

/**
 * ChatMessageBubble — Single message in a chat room.
 */
import { useState } from 'react';
import { cn, timeAgo } from '@/lib/utils';
import type { ChatMessage } from '@/hooks/useChat';

interface ChatMessageBubbleProps {
  message: ChatMessage;
  isOwn: boolean;
  onDelete?: (id: string) => void;
}

export default function ChatMessageBubble({ message, isOwn, onDelete }: ChatMessageBubbleProps) {
  const [showActions, setShowActions] = useState(false);

  if (message.is_deleted) {
    return (
      <div className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}>
        <div className={cn(
          'px-3 py-1.5 rounded-xl text-xs italic',
          isOwn ? 'bg-white/5 text-white/30' : 'bg-white/5 text-white/30'
        )}>
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn('flex gap-2 group', isOwn ? 'flex-row-reverse' : 'flex-row')}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-700 overflow-hidden">
        {message.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={message.avatar_url} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/30">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </div>
        )}
      </div>

      {/* Content */}
      <div className={cn('max-w-[75%]', isOwn && 'items-end')}>
        {!isOwn && (
          <p className="text-xs text-white/50 mb-1">{message.display_name}</p>
        )}
        <div
          className={cn(
            'px-3 py-2 rounded-2xl text-sm',
            isOwn
              ? 'bg-sky-500 text-white rounded-br-md'
              : 'bg-white/[0.08] text-white rounded-bl-md'
          )}
        >
          {message.content}
        </div>
        <p className={cn('text-2xs text-white/30 mt-1', isOwn && 'text-right')}>
          {timeAgo(message.created_at)}
        </p>
      </div>

      {/* Delete action (own messages only) */}
      {isOwn && showActions && onDelete && (
        <button
          onClick={() => onDelete(message.id)}
          className="self-center p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors cursor-pointer"
          aria-label="Delete message"
        >
          <svg className="w-3 h-3" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}