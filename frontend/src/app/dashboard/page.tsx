"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getDisplayImage, isUploadedImage } from "@/lib/images";

interface Item {
  id: number;
  title: string;
  credits: number;
  status: string;
  category: string;
  images: { id: number; url: string }[] | null;
}

interface Transaction {
  id: number;
  type: string;
  amount: number;
  balance: number;
  note: string;
  created_at: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [myItems, setMyItems] = useState<Item[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { router.push("/login"); return; }
    Promise.all([api.myItems(), api.transactions()])
      .then(([items, txns]) => { setMyItems(items || []); setTransactions(txns || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;

  const earned = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spent = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <div className="mb-10">
        <p className="text-sm text-stone-500 mb-1">Welcome back,</p>
        <h1 className="text-2xl font-bold text-stone-900">{user.name}</h1>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-stone-400 mb-1">Balance</p>
          <p className="text-2xl font-bold text-[#e85d04] tabular-nums">{user.credits.toFixed(0)} <span className="text-sm font-normal">cr</span></p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-stone-400 mb-1">Earned</p>
          <p className="text-2xl font-bold text-emerald-600 tabular-nums">{earned.toFixed(0)} <span className="text-sm font-normal">cr</span></p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-5">
          <p className="text-xs text-stone-400 mb-1">Spent</p>
          <p className="text-2xl font-bold text-stone-700 tabular-nums">{spent.toFixed(0)} <span className="text-sm font-normal">cr</span></p>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-sm text-stone-400">Loading...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-stone-900">Your items</h2>
              <Link href="/items/new" className="text-xs text-[#e85d04] hover:underline font-medium">
                + List new
              </Link>
            </div>

            {myItems.length === 0 ? (
              <div className="bg-white border border-stone-200 border-dashed rounded-xl p-10 text-center">
                <p className="text-sm text-stone-400 mb-2">No items listed yet</p>
                <Link href="/items/new" className="text-xs text-[#e85d04] hover:underline font-medium">
                  List your first item
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {myItems.map((item) => (
                  <Link
                    key={item.id}
                    href={`/items/${item.id}`}
                    className="flex items-center gap-3 bg-white border border-stone-200 rounded-lg p-2.5 pr-4 hover:border-stone-300 transition-colors"
                  >
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                      {isUploadedImage(getDisplayImage(item.images, item.category, item.id)) ? (
                        <img
                          src={getDisplayImage(item.images, item.category, item.id)}
                          alt={item.title}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      ) : (
                        <Image
                          src={getDisplayImage(item.images, item.category, item.id)}
                          alt={item.title}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-stone-800 truncate">{item.title}</p>
                      <p className="text-xs text-stone-400">{item.category}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-medium text-[#e85d04] tabular-nums">{item.credits} cr</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        item.status === "available" ? "bg-emerald-50 text-emerald-600" : "bg-stone-100 text-stone-400"
                      }`}>
                        {item.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-stone-900 mb-4">Activity</h2>

            {transactions.length === 0 ? (
              <div className="bg-white border border-stone-200 border-dashed rounded-xl p-10 text-center">
                <p className="text-sm text-stone-400">No activity yet</p>
              </div>
            ) : (
              <div className="space-y-1">
                {transactions.slice(0, 10).map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between py-2.5 border-b border-stone-100 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm text-stone-700 truncate">{tx.note}</p>
                      <p className="text-[10px] text-stone-300">{new Date(tx.created_at).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-sm font-medium tabular-nums shrink-0 ml-3 ${tx.amount > 0 ? "text-emerald-600" : "text-stone-500"}`}>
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
