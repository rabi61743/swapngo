"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getDisplayImage, isUploadedImage } from "@/lib/images";

interface Item { id: number; title: string; credits: number; status: string; category: string; images: { id: number; url: string }[] | null; }
interface Transaction { id: number; item_id: number | null; type: string; amount: number; balance: number; note: string; created_at: string; }

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    Promise.all([api.myItems(), api.transactions()])
      .then(([i, t]) => { setMyItems(i || []); setTxns(t || []); })
      .catch(() => {}).finally(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;

  const earned = txns.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spent = txns.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  const Thumb = ({ item }: { item: Item }) => {
    const src = getDisplayImage(item.images, item.category, item.id);
    if (isUploadedImage(src)) return <img src={src} alt="" className="absolute inset-0 w-full h-full object-cover" />;
    return <Image src={src} alt="" fill className="object-cover" sizes="48px" />;
  };

  return (
    <div className="pt-12 max-w-[1120px] mx-auto px-5 py-10">
      <div className="flex items-end justify-between mb-10">
        <div>
          <p className="text-[13px] text-[#8c8378]">Welcome back</p>
          <h1 className="text-[28px] font-bold text-[#1a1a1a] tracking-tight">{user.name}</h1>
        </div>
        <Link href="/items/new" className="bg-[#1a1a1a] text-white text-[13px] font-medium px-4 py-2 rounded-full hover:bg-[#333] transition-colors">
          + Sell item
        </Link>
      </div>

      {/* Stats — horizontal, not 3 identical cards */}
      <div className="flex gap-10 mb-12 pb-8 border-b border-[#e0dbd5]">
        <div>
          <p className="text-[11px] text-[#8c8378] mb-0.5">Balance</p>
          <p className="text-[28px] font-bold text-[#d4552a] tabular-nums leading-none">{user.credits.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#8c8378] mb-0.5">Earned</p>
          <p className="text-[28px] font-bold text-[#1a1a1a] tabular-nums leading-none">{earned.toFixed(0)}</p>
        </div>
        <div>
          <p className="text-[11px] text-[#8c8378] mb-0.5">Spent</p>
          <p className="text-[28px] font-bold text-[#1a1a1a] tabular-nums leading-none">{spent.toFixed(0)}</p>
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-[13px] text-[#8c8378]">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Items */}
          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.15em] text-[#8c8378] mb-4">Your listings</p>
            {myItems.length === 0 ? (
              <div className="border border-dashed border-[#e0dbd5] rounded-xl py-12 text-center">
                <p className="text-[13px] text-[#8c8378]">Nothing listed yet</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {myItems.map((item) => (
                  <Link key={item.id} href={`/items/${item.id}`}
                    className="flex items-center gap-3 py-2.5 px-3 -mx-3 rounded-lg hover:bg-white transition-colors">
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-[#ebe6e0] shrink-0"><Thumb item={item} /></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[#1a1a1a] truncate">{item.title}</p>
                      <p className="text-[11px] text-[#8c8378]">{item.category}</p>
                    </div>
                    <span className="text-[13px] font-semibold text-[#d4552a] tabular-nums">{item.credits}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${item.status === "available" ? "bg-emerald-50 text-emerald-600" : "bg-[#ebe6e0] text-[#8c8378]"}`}>
                      {item.status}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Activity */}
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.15em] text-[#8c8378] mb-4">Activity</p>
            {txns.length === 0 ? (
              <div className="border border-dashed border-[#e0dbd5] rounded-xl py-12 text-center">
                <p className="text-[13px] text-[#8c8378]">No activity</p>
              </div>
            ) : (
              <div className="space-y-0">
                {txns.slice(0, 12).map((tx) => (
                  <div key={tx.id} className="flex justify-between py-2.5 border-b border-[#ebe6e0] last:border-0">
                    <div className="min-w-0">
                      {tx.item_id ? (
                        <Link href={`/items/${tx.item_id}`} className="block text-[13px] text-[#1a1a1a] truncate hover:underline">{tx.note}</Link>
                      ) : (
                        <p className="text-[13px] text-[#1a1a1a] truncate">{tx.note}</p>
                      )}
                      <p className="text-[10px] text-[#c4b5a6]">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-[13px] font-medium tabular-nums shrink-0 ml-4 ${tx.amount > 0 ? "text-emerald-600" : "text-[#8c8378]"}`}>
                      {tx.amount > 0 ? "+" : ""}{tx.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
