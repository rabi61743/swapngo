"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface Item {
  id: number;
  title: string;
  credits: number;
  status: string;
  category: string;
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
    if (!user) {
      router.push("/login");
      return;
    }
    Promise.all([api.myItems(), api.transactions()])
      .then(([items, txns]) => {
        setMyItems(items || []);
        setTransactions(txns || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome, {user.name}</h1>
          <p className="text-gray-600">Manage your items and credits</p>
        </div>
        <div className="bg-green-100 text-green-700 px-6 py-3 rounded-xl text-center">
          <p className="text-3xl font-bold">{user.credits.toFixed(0)}</p>
          <p className="text-sm">Credits</p>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">My Items</h2>
              <Link
                href="/items/new"
                className="text-green-600 hover:underline text-sm"
              >
                + List new item
              </Link>
            </div>
            {myItems.length === 0 ? (
              <div className="border border-gray-200 rounded-xl p-8 text-center text-gray-500">
                <p>No items listed yet.</p>
                <Link
                  href="/items/new"
                  className="text-green-600 hover:underline"
                >
                  List your first item
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {myItems.map((item) => (
                  <Link
                    key={item.id}
                    href={`/items/${item.id}`}
                    className="border border-gray-200 rounded-lg p-4 flex justify-between items-center hover:bg-gray-50 block"
                  >
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-gray-500">{item.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-green-600 font-medium">
                        {item.credits} credits
                      </p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${
                          item.status === "available"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div>
            <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
            {transactions.length === 0 ? (
              <div className="border border-gray-200 rounded-xl p-8 text-center text-gray-500">
                No transactions yet.
              </div>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 10).map((tx) => (
                  <div
                    key={tx.id}
                    className="border border-gray-200 rounded-lg p-4 flex justify-between items-center"
                  >
                    <div>
                      <p className="text-sm font-medium">{tx.note}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(tx.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`font-medium ${
                        tx.amount > 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {tx.amount > 0 ? "+" : ""}
                      {tx.amount} credits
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
