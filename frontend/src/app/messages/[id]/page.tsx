"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

interface Msg {
  id: number;
  sender_id: number;
  sender: { id: number; name: string };
  text: string;
  created_at: string;
}

interface Participant {
  user: { id: number; name: string };
  user_id: number;
}

function ChatView() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [otherUser, setOtherUser] = useState<{ name: string }>({ name: "" });
  const [itemTitle, setItemTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.getConversation(id as string)
      .then((data) => {
        setMessages(data.messages || []);
        const conv = data.conversation;
        if (conv?.participants) {
          const other = conv.participants.find((p: Participant) => p.user_id !== user.id);
          if (other) setOtherUser(other.user);
        }
        if (conv?.item) setItemTitle(conv.item.title);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id, user]);

  const send = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      const msg = await api.sendMessage(id as string, input);
      setMessages((prev) => [...prev, msg]);
      setInput("");
    } catch {}
    setSending(false);
  };

  const formatTime = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / 86400000);
    if (diffDays === 0) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    if (diffDays === 1) return "Yesterday";
    return d.toLocaleDateString();
  };

  if (!user) return <div className="pt-12 px-5 py-20 text-[13px] text-[#8c8378]">Log in to view messages.</div>;
  if (loading) return <div className="pt-12 px-5 py-20 text-[13px] text-[#8c8378]">Loading...</div>;

  return (
    <div className="pt-12 flex flex-col h-screen">
      {/* Header */}
      <div className="border-b border-[#e0dbd5] bg-[#f5f0eb]/80 backdrop-blur-xl px-5 py-3">
        <div className="max-w-[600px] mx-auto flex items-center gap-3">
          <button onClick={() => router.push("/messages")} className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 4L6 8l4 4"/></svg>
          </button>
          <div className="w-8 h-8 rounded-full bg-[#ebe6e0] flex items-center justify-center text-[12px] font-bold text-[#8c8378]">
            {otherUser.name?.[0] || "?"}
          </div>
          <div>
            <p className="text-[13px] font-semibold text-[#1a1a1a]">{otherUser.name}</p>
            {itemTitle && <p className="text-[11px] text-[#c4b5a6]">Re: {itemTitle}</p>}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <div className="max-w-[600px] mx-auto space-y-3">
          {messages.length === 0 && (
            <p className="text-center text-[13px] text-[#c4b5a6] py-10">Start the conversation.</p>
          )}
          {messages.map((msg) => {
            const me = msg.sender_id === user.id;
            return (
              <div key={msg.id} className={`flex ${me ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl ${
                  me
                    ? "bg-[#1a1a1a] text-white rounded-br-md"
                    : "bg-white border border-[#e0dbd5] text-[#1a1a1a] rounded-bl-md"
                }`}>
                  <p className="text-[13px] leading-relaxed">{msg.text}</p>
                  <p className={`text-[10px] mt-1 ${me ? "text-white/40" : "text-[#c4b5a6]"}`}>{formatTime(msg.created_at)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-[#e0dbd5] bg-[#f5f0eb] px-5 py-3">
        <div className="max-w-[600px] mx-auto flex gap-2">
          <input
            type="text" value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a message..."
            className="flex-1 border border-[#e0dbd5] rounded-full px-4 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]"
          />
          <button onClick={send} disabled={sending || !input.trim()}
            className="bg-[#1a1a1a] text-white px-5 py-2.5 rounded-full text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="pt-12 px-5 py-20 text-[13px] text-[#8c8378]">Loading...</div>}>
      <ChatView />
    </Suspense>
  );
}
