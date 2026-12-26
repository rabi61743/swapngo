"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

interface ReferralItem {
  id: number;
  referee_email: string;
  referee?: { name: string } | null;
  status: string;
  credits: number;
  created_at: string;
}

export default function ReferralsPage() {
  const { user, refreshUser } = useAuth();
  const [copied, setCopied] = useState(false);
  const [code, setCode] = useState("");
  const [referrals, setReferrals] = useState<ReferralItem[]>([]);
  const [totalEarned, setTotalEarned] = useState(0);
  const [joined, setJoined] = useState(0);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviting, setInviting] = useState(false);
  const [inviteMsg, setInviteMsg] = useState("");
  const [redeemCode, setRedeemCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [redeemMsg, setRedeemMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([api.getReferralCode(), api.listReferrals()])
      .then(([codeData, refData]) => {
        setCode(codeData.code || "");
        setReferrals(refData.referrals || []);
        setTotalEarned(refData.total_earned || 0);
        setJoined(refData.joined || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const copy = () => {
    navigator.clipboard.writeText(`${window.location.origin}/signup?ref=${code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const invite = async () => {
    if (!inviteEmail.trim()) return;
    setInviting(true);
    setInviteMsg("");
    try {
      await api.inviteByEmail(inviteEmail);
      setInviteMsg("Invite saved. Send them your code to redeem.");
      setInviteEmail("");
      const refData = await api.listReferrals();
      setReferrals(refData.referrals || []);
    } catch (err) {
      setInviteMsg(err instanceof Error ? err.message : "Failed");
    }
    setInviting(false);
  };

  const redeem = async () => {
    const value = redeemCode.trim();
    if (!value) return;
    setRedeeming(true);
    setRedeemMsg("");
    try {
      const data = await api.redeemReferral(encodeURIComponent(value));
      setRedeemMsg(data.message);
      setRedeemCode("");
      await refreshUser();
    } catch (err) {
      setRedeemMsg(err instanceof Error ? err.message : "Failed");
    }
    setRedeeming(false);
  };

  if (!user) return <div className="pt-12 max-w-[600px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Log in to view referrals.</div>;

  return (
    <div className="pt-12 max-w-[600px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Invite Friends</h1>
      <p className="text-[13px] text-[#8c8378] mb-8">You both earn 25 credits when they redeem your code.</p>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-[#e0dbd5] rounded-lg p-4 text-center">
          <p className="text-[11px] text-[#c4b5a6] uppercase tracking-widest mb-1">Invited</p>
          <p className="text-[20px] font-bold text-[#1a1a1a]">{loading ? "—" : referrals.length}</p>
        </div>
        <div className="bg-white border border-[#e0dbd5] rounded-lg p-4 text-center">
          <p className="text-[11px] text-[#c4b5a6] uppercase tracking-widest mb-1">Joined</p>
          <p className="text-[20px] font-bold text-[#1a1a1a]">{loading ? "—" : joined}</p>
        </div>
        <div className="bg-white border border-[#e0dbd5] rounded-lg p-4 text-center">
          <p className="text-[11px] text-[#c4b5a6] uppercase tracking-widest mb-1">Earned</p>
          <p className="text-[20px] font-bold text-[#d4552a]">{loading ? "—" : `${totalEarned}cr`}</p>
        </div>
      </div>

      {/* Referral link */}
      <div className="bg-white border border-[#e0dbd5] rounded-lg p-5 mb-4">
        <p className="text-[12px] text-[#8c8378] mb-2">Your referral code</p>
        <div className="flex gap-2">
          <div className="flex-1 bg-[#f5f0eb] border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] text-[#1a1a1a] font-mono truncate">
            {code || "Loading..."}
          </div>
          <button onClick={copy} disabled={!code}
            className={`px-4 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
              copied ? "bg-green-600 text-white" : "bg-[#1a1a1a] text-white hover:bg-[#333]"
            }`}>
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {/* Redeem a code */}
      <div className="bg-white border border-[#e0dbd5] rounded-lg p-5 mb-4">
        <p className="text-[12px] text-[#8c8378] mb-2">Have a friend&apos;s code?</p>
        <div className="flex gap-2">
          <input type="text" value={redeemCode} onChange={(e) => setRedeemCode(e.target.value)}
            placeholder="SWAP-xxxxxxxx" aria-label="Referral code"
            className="flex-1 border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]"
            onKeyDown={(e) => e.key === "Enter" && redeem()} />
          <button onClick={redeem} disabled={redeeming || !redeemCode.trim()}
            className="bg-[#1a1a1a] text-white px-4 py-2.5 rounded-lg text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
            {redeeming ? "..." : "Redeem"}
          </button>
        </div>
        {redeemMsg && <p className="text-[12px] text-[#8c8378] mt-2">{redeemMsg}</p>}
      </div>

      {/* Invite by email */}
      <div className="bg-white border border-[#e0dbd5] rounded-lg p-5 mb-8">
        <p className="text-[12px] text-[#8c8378] mb-2">Invite by email</p>
        <div className="flex gap-2">
          <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="friend@email.com"
            className="flex-1 border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]"
            onKeyDown={(e) => e.key === "Enter" && invite()} />
          <button onClick={invite} disabled={inviting || !inviteEmail.trim()}
            className="bg-[#1a1a1a] text-white px-4 py-2.5 rounded-lg text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
            {inviting ? "..." : "Invite"}
          </button>
        </div>
        {inviteMsg && <p className="text-[12px] text-[#8c8378] mt-2">{inviteMsg}</p>}
      </div>

      {/* Referral list */}
      <h2 className="text-[14px] font-semibold text-[#1a1a1a] mb-3">Your Referrals</h2>
      {referrals.length === 0 && !loading && (
        <p className="text-[13px] text-[#c4b5a6] py-4">No referrals yet. Share your code to get started!</p>
      )}
      <div className="divide-y divide-[#ebe6e0]">
        {referrals.map((ref) => {
          const name = ref.referee?.name || ref.referee_email || "Invited";
          return (
            <div key={ref.id} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#ebe6e0] flex items-center justify-center text-[11px] font-bold text-[#8c8378]">
                  {name[0].toUpperCase()}
                </div>
                <div>
                  <p className="text-[13px] font-medium text-[#1a1a1a]">{name}</p>
                  <p className="text-[11px] text-[#c4b5a6]">{new Date(ref.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              {ref.status === "rewarded" ? (
                <span className="text-[12px] font-medium text-green-600">+{ref.credits}cr</span>
              ) : (
                <span className="text-[11px] text-[#c4b5a6] border border-[#e0dbd5] rounded-full px-2.5 py-0.5">Pending</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
