"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

const mockReferrals = [
  { name: "Emma Wilson", status: "joined", credits: 25, date: "Dec 20" },
  { name: "David Kim", status: "joined", credits: 25, date: "Dec 18" },
  { name: "Lisa Chen", status: "pending", credits: 0, date: "Dec 15" },
  { name: "Tom Brown", status: "pending", credits: 0, date: "Dec 12" },
];

export default function ReferralsPage() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const code = user ? `SWAP-${user.id?.toString().padStart(4, "0") || "0001"}` : "SWAP-0001";

  const copy = () => {
    navigator.clipboard.writeText(`https://swapngo.com/join?ref=${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!user) return <div className="pt-12 max-w-[600px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Log in to view referrals.</div>;

  const earned = mockReferrals.filter(r => r.status === "joined").reduce((s, r) => s + r.credits, 0);

  return (
    <div className="pt-12 max-w-[600px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Invite Friends</h1>
      <p className="text-[13px] text-[#8c8378] mb-8">You both earn 25 credits when they list their first item.</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-[#e0dbd5] rounded-lg p-4 text-center">
          <p className="text-[11px] text-[#c4b5a6] uppercase tracking-widest mb-1">Invited</p>
          <p className="text-[20px] font-bold text-[#1a1a1a]">{mockReferrals.length}</p>
        </div>
        <div className="bg-white border border-[#e0dbd5] rounded-lg p-4 text-center">
          <p className="text-[11px] text-[#c4b5a6] uppercase tracking-widest mb-1">Joined</p>
          <p className="text-[20px] font-bold text-[#1a1a1a]">{mockReferrals.filter(r => r.status === "joined").length}</p>
        </div>
        <div className="bg-white border border-[#e0dbd5] rounded-lg p-4 text-center">
          <p className="text-[11px] text-[#c4b5a6] uppercase tracking-widest mb-1">Earned</p>
          <p className="text-[20px] font-bold text-[#d4552a]">{earned}cr</p>
        </div>
      </div>

      {/* Referral link */}
      <div className="bg-white border border-[#e0dbd5] rounded-lg p-5 mb-8">
        <p className="text-[12px] text-[#8c8378] mb-2">Your referral link</p>
        <div className="flex gap-2">
          <div className="flex-1 bg-[#f5f0eb] border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] text-[#1a1a1a] font-mono truncate">
            swapngo.com/join?ref={code}
          </div>
          <button onClick={copy}
            className={`px-4 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
              copied ? "bg-green-600 text-white" : "bg-[#1a1a1a] text-white hover:bg-[#333]"
            }`}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Referral list */}
      <h2 className="text-[14px] font-semibold text-[#1a1a1a] mb-3">Your Referrals</h2>
      <div className="divide-y divide-[#ebe6e0]">
        {mockReferrals.map((ref, i) => (
          <div key={i} className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#ebe6e0] flex items-center justify-center text-[11px] font-bold text-[#8c8378]">
                {ref.name[0]}
              </div>
              <div>
                <p className="text-[13px] font-medium text-[#1a1a1a]">{ref.name}</p>
                <p className="text-[11px] text-[#c4b5a6]">{ref.date}</p>
              </div>
            </div>
            {ref.status === "joined" ? (
              <span className="text-[12px] font-medium text-green-600">+{ref.credits}cr</span>
            ) : (
              <span className="text-[11px] text-[#c4b5a6] border border-[#e0dbd5] rounded-full px-2.5 py-0.5">Pending</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
