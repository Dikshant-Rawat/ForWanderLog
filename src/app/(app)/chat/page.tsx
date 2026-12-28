'use client';

/**
 * /chat — Chat rooms list (city chats + LFG).
 */
import ChatRoomList from '@/components/chat/ChatRoomList';

export default function ChatListPage() {
  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-20 px-4 py-3 bg-slate-950/80 backdrop-blur-xl border-b border-white/8">
        <div className="flex items-center justify-between max-w-lg mx-auto">
          <h1 className="text-xl font-semibold text-white">Chat</h1>
        </div>
      </header>

      <main className="max-w-lg mx-auto py-4">
        <ChatRoomList />
      </main>
    </div>
  );
}