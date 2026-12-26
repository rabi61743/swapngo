"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

interface ConvSummary {
  id: number;
  other_user: { id: number; name: string };
  item?: { id: number; title: string };
  last_message?: { text: string; created_at: string; sender: { name: string } };
  unread: number;
  updated_at: string;
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [conversations, setConversations] = useState<ConvSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api.listConversations()
      .then((data) => setConversations(Array.isArray(data) ? data : []))
      .catch(() => setConversations([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return <div className="pt-12 max-w-[600px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Log in to view messages.</div>;

  const filtered = conversations.filter(c =>
    c.other_user.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.item?.title || "").toLowerCase().includes(search.toLowerCase())
  );
  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);

  return (
    <div className="pt-12 max-w-[600px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Messages</h1>
      <p className="text-[13px] text-[#8c8378] mb-6">
        {loading ? "Loading..." : `${totalUnread} unread`}
      </p>

      <input
        type="text" value={search} onChange={(e) => setSearch(e.target.value)}
        placeholder="Search conversations..."
        className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6] mb-4"
      />

      {!loading && filtered.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-[14px] text-[#8c8378]">No conversations yet.</p>
          <p className="text-[12px] text-[#c4b5a6] mt-1">Message a seller from an item listing to get started.</p>
        </div>
      )}

      <div className="divide-y divide-[#ebe6e0]">
        {filtered.map((conv) => (
          <Link key={conv.id} href={`/messages/${conv.id}`}
            className="flex items-center gap-3.5 py-3.5 hover:bg-white -mx-3 px-3 rounded-lg transition-colors">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 ${conv.unread > 0 ? "bg-[#d4552a] text-white" : "bg-[#ebe6e0] text-[#8c8378]"}`}>
              {conv.other_user.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={`text-[13px] truncate ${conv.unread > 0 ? "font-semibold text-[#1a1a1a]" : "font-medium text-[#1a1a1a]"}`}>{conv.other_user.name}</p>
                <span className="text-[11px] text-[#c4b5a6] shrink-0">{conv.last_message ? timeAgo(conv.last_message.created_at) : ""}</span>
              </div>
              {conv.last_message && (
                <p className="text-[12px] text-[#8c8378] truncate">{conv.last_message.text}</p>
              )}
              {conv.item && (
                <p className="text-[11px] text-[#c4b5a6] truncate mt-0.5">Re: {conv.item.title}</p>
              )}
            </div>
            {conv.unread > 0 && (
              <span className="w-5 h-5 bg-[#d4552a] text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                {conv.unread}
              </span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
