"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const mockConversations = [
  { id: "1", name: "Sarah Johnson", lastMessage: "Is the dresser still available?", time: "2m ago", unread: 2, item: "IKEA Kallax Shelf Unit", avatar: "S" },
  { id: "2", name: "Mike Chen", lastMessage: "I can pick it up Saturday morning", time: "1h ago", unread: 0, item: "Herman Miller Aeron Chair", avatar: "M" },
  { id: "3", name: "Priya Patel", lastMessage: "Does the couch have any stains?", time: "3h ago", unread: 1, item: "Article Sven Leather Couch", avatar: "P" },
  { id: "4", name: "Alex Rivera", lastMessage: "Thanks! Just bought it", time: "1d ago", unread: 0, item: "Sony WH-1000XM5 Headphones", avatar: "A" },
  { id: "5", name: "Jordan Lee", lastMessage: "What floor are you on? For the pickup", time: "2d ago", unread: 0, item: "Samsung 55\" 4K Smart TV", avatar: "J" },
];

export default function MessagesPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");

  const filtered = mockConversations.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.item.toLowerCase().includes(search.toLowerCase())
  );

  if (!user) return <div className="pt-12 max-w-[600px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Log in to view messages.</div>;

  return (
    <div className="pt-12 max-w-[600px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Messages</h1>
      <p className="text-[13px] text-[#8c8378] mb-6">{mockConversations.filter(c => c.unread > 0).length} unread</p>

      <input
        type="text" value={search} onChange={(e) => setSearch(e.target.value)}
        placeholder="Search conversations..."
        className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6] mb-4"
      />

      <div className="divide-y divide-[#ebe6e0]">
        {filtered.map((conv) => (
          <Link key={conv.id} href={`/messages/${conv.id}`}
            className="flex items-center gap-3.5 py-3.5 hover:bg-white -mx-3 px-3 rounded-lg transition-colors">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold shrink-0 ${conv.unread > 0 ? "bg-[#d4552a] text-white" : "bg-[#ebe6e0] text-[#8c8378]"}`}>
              {conv.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className={`text-[13px] truncate ${conv.unread > 0 ? "font-semibold text-[#1a1a1a]" : "font-medium text-[#1a1a1a]"}`}>{conv.name}</p>
                <span className="text-[11px] text-[#c4b5a6] shrink-0">{conv.time}</span>
              </div>
              <p className="text-[12px] text-[#8c8378] truncate">{conv.lastMessage}</p>
              <p className="text-[11px] text-[#c4b5a6] truncate mt-0.5">Re: {conv.item}</p>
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
