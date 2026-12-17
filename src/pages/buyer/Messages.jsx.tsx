import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { messageApi } from '../../api/client';
import { useAuth } from '../../auth/AuthProvider';

type Conversation = {
  id: number;
  buyerId: number;
  sellerId: number;
  buyer: { id: number; name: string };
  seller: { id: number; name: string };
  messages: { body: string; createdAt: string }[];
};
type ChatMessage = { id: number; sender: { id: number; name: string }; body: string; createdAt: string };

export default function Messages() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const draftTo = Number(params.get('to') || params.get('recipientId')) || 0;
  const draftName = params.get('name') || 'Provider';

  const [active, setActive] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState('');

  const loadConversations = () =>
    messageApi
      .conversations()
      .then((page) => {
        const items = page.items as Conversation[];
        setConversations(items);
        if (draftTo) {
          const match = items.find(
            (c) => c.sellerId === draftTo || c.buyerId === draftTo || c.seller.id === draftTo || c.buyer.id === draftTo,
          );
          if (match) setActive(match.id);
        } else {
          setActive((current) => current ?? items[0]?.id ?? null);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load conversations.'));

  useEffect(() => {
    void loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftTo, user?.role]);

  useEffect(() => {
    if (active === null) {
      setMessages([]);
      return;
    }
    messageApi
      .messages(active)
      .then((page) => setMessages(page.items as ChatMessage[]))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load messages.'));
  }, [active]);

  const activeConversation = conversations.find((conversation) => conversation.id === active);

  const counterpart = useMemo(() => {
    if (activeConversation) {
      return user?.role === 'buyer' ? activeConversation.seller : activeConversation.buyer;
    }
    if (draftTo && user?.role === 'buyer') {
      return { id: draftTo, name: draftName };
    }
    if (draftTo && user?.role === 'seller') {
      return { id: draftTo, name: draftName };
    }
    return null;
  }, [activeConversation, draftName, draftTo, user?.role]);

  const send = async () => {
    if (!msg.trim() || !counterpart) return;
    try {
      await messageApi.send(counterpart.id, msg.trim());
      setMsg('');
      setError('');
      if (params.get('to')) {
        params.delete('to');
        params.delete('name');
        setParams(params, { replace: true });
      }
      const page = await messageApi.conversations();
      const items = page.items as Conversation[];
      setConversations(items);
      const opened = items.find(
        (c) => c.sellerId === counterpart.id || c.buyerId === counterpart.id || c.seller.id === counterpart.id || c.buyer.id === counterpart.id,
      );
      if (opened) {
        setActive(opened.id);
        const thread = await messageApi.messages(opened.id);
        setMessages(thread.items as ChatMessage[]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.');
    }
  };

  const conversationName = (conversation: Conversation) =>
    user?.role === 'buyer' ? conversation.seller?.name || 'Provider' : conversation.buyer?.name || 'Organizer';

  const headerName = activeConversation ? conversationName(activeConversation) : counterpart?.name || 'Select a conversation';

  return (
    <div className="h-[calc(100vh-10rem)]">
      <h1 className="text-2xl font-extrabold text-[#0f1f3d] mb-4">Messages</h1>
      <div className="bg-white rounded-2xl border border-slate-100 flex h-[calc(100%-3.5rem)] overflow-hidden">
        <div className="w-72 border-r border-slate-100 flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-slate-100">
            <input
              placeholder="Search conversations..."
              className="w-full px-3 py-2 bg-slate-50 rounded-xl text-sm border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#c89445]"
            />
          </div>
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 && (
              <p className="p-4 text-xs text-slate-500">
                {counterpart ? `New message to ${counterpart.name}. Type below and send.` : 'No conversations yet. Open a provider profile and tap Message.'}
              </p>
            )}
            {conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActive(c.id)}
                className={`w-full p-4 text-left border-b border-slate-50 hover:bg-slate-50 transition-colors ${active === c.id ? 'bg-blue-50' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#c89445]/10 text-[#c89445] flex items-center justify-center font-bold text-sm flex-shrink-0">
                    {conversationName(c)[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0f1f3d] text-sm truncate">{conversationName(c)}</span>
                      <span className="text-xs text-slate-400 ml-1 shrink-0">
                        {c.messages[0] ? new Date(c.messages[0].createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">{c.messages[0]?.body || 'No messages yet'}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <div className="font-extrabold text-[#0f1f3d]">{headerName}</div>
              <div className="text-xs text-slate-500">{counterpart ? 'Direct message' : 'Select or start a conversation'}</div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender.id === user?.id ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-xs sm:max-w-md px-4 py-3 rounded-2xl text-sm ${
                    m.sender.id === user?.id ? 'bg-[#c89445] text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'
                  }`}
                >
                  <p>{m.body}</p>
                  <p className={`text-xs mt-1 ${m.sender.id === user?.id ? 'text-blue-200' : 'text-slate-400'}`}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-slate-100 flex items-center gap-3">
            <input
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void send()}
              placeholder={counterpart ? 'Type a message...' : 'Choose or start a conversation'}
              disabled={!counterpart}
              className="flex-1 px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#c89445] disabled:opacity-60"
            />
            <button
              type="button"
              disabled={!counterpart || !msg.trim()}
              onClick={() => void send()}
              className="w-9 h-9 bg-[#c89445] hover:bg-[#b27c32] text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}