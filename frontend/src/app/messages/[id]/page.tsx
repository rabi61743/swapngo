"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const mockMessages: Record<string, { from: string; text: string; time: string; me: boolean }[]> = {
  "1": [
    { from: "Sarah Johnson", text: "Hey! I saw your Kallax shelf listing. Is it still available?", time: "10:32 AM", me: false },
    { from: "You", text: "Yes it is! It's the 4x4 white one with 3 shelf inserts.", time: "10:35 AM", me: true },
    { from: "Sarah Johnson", text: "Is the dresser still available?", time: "10:38 AM", me: false },
  ],
  "2": [
    { from: "Mike Chen", text: "Interested in the Aeron chair. How's the lumbar support?", time: "Yesterday", me: false },
    { from: "You", text: "It's fully loaded - lumbar, tilt, armrests all adjustable. Size B.", time: "Yesterday", me: true },
    { from: "Mike Chen", text: "Perfect. I can pick it up Saturday morning", time: "Yesterday", me: false },
  ],
  "3": [
    { from: "Priya Patel", text: "Hi! Love the leather couch. Is the patina even on both sides?", time: "3h ago", me: false },
    { from: "You", text: "Pretty even! Slightly more worn on the left side where I usually sit.", time: "2h ago", me: true },
    { from: "Priya Patel", text: "Does the couch have any stains?", time: "1h ago", me: false },
  ],
};

const mockInfo: Record<string, { name: string; item: string; avatar: string }> = {
  "1": { name: "Sarah Johnson", item: "IKEA Kallax Shelf Unit", avatar: "S" },
  "2": { name: "Mike Chen", item: "Herman Miller Aeron Chair", avatar: "M" },
  "3": { name: "Priya Patel", item: "Article Sven Leather Couch", avatar: "P" },
};

function ChatView() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(mockMessages[id as string] || []);
  const info = mockInfo[id as string] || { name: "User", item: "Item", avatar: "?" };

  const send = () => {
    if (!input.trim()) return;
    setMessages([...messages, { from: "You", text: input, time: "Just now", me: true }]);
    setInput("");
  };

  if (!user) return <div className="pt-12 px-5 py-20 text-[13px] text-[#8c8378]">Log in to view messages.</div>;

  return (
    <div className="pt-12 flex flex-col h-screen">
      {/* Header */}
      <div className="border-b border-[#e0dbd5] bg-[#f5f0eb]/80 backdrop-blur-xl px-5 py-3">
        <div className="max-w-[600px] mx-auto flex items-center gap-3">
          <button onClick={() => router.push("/messages")} className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors">
            <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 4L6 8l4 4"/></svg>
          </button>
          <div className="w-8 h-8 rounded-full bg-[#ebe6e0] flex items-center justify-center text-[12px] font-bold text-[#8c8378]">{info.avatar}</div>
          <div>
            <p className="text-[13px] font-semibold text-[#1a1a1a]">{info.name}</p>
            <p className="text-[11px] text-[#c4b5a6]">Re: {info.item}</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-6">
        <div className="max-w-[600px] mx-auto space-y-3">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.me ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl ${
                msg.me
                  ? "bg-[#1a1a1a] text-white rounded-br-md"
                  : "bg-white border border-[#e0dbd5] text-[#1a1a1a] rounded-bl-md"
              }`}>
                <p className="text-[13px] leading-relaxed">{msg.text}</p>
                <p className={`text-[10px] mt-1 ${msg.me ? "text-white/40" : "text-[#c4b5a6]"}`}>{msg.time}</p>
              </div>
            </div>
          ))}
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
          <button onClick={send}
            className="bg-[#1a1a1a] text-white px-5 py-2.5 rounded-full text-[13px] font-medium hover:bg-[#333] transition-colors">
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
