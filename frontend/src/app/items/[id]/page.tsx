"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface Item {
  id: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  credits: number;
  city: string;
  state: string;
  zip_code: string;
  status: string;
  seller_id: number;
  seller: { id: number; name: string; email: string };
  created_at: string;
}

function ItemDetail() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .getItem(id as string)
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuy = async () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setBuying(true);
    setMessage("");
    try {
      const data = await api.buyItem(id as string);
      setMessage(data.message);
      await refreshUser();
      setItem((prev) => (prev ? { ...prev, status: "sold" } : prev));
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Purchase failed");
    } finally {
      setBuying(false);
    }
  };

  if (loading) return <p className="p-10 text-gray-500">Loading...</p>;
  if (!item) return <p className="p-10 text-gray-500">Item not found.</p>;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="border border-gray-200 rounded-xl p-8">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold">{item.title}</h1>
          <span className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-xl font-bold">
            {item.credits} credits
          </span>
        </div>

        <div className="flex gap-2 mb-4">
          <span className="bg-gray-100 px-3 py-1 rounded text-sm">
            {item.category}
          </span>
          <span className="bg-gray-100 px-3 py-1 rounded text-sm">
            {item.condition.replace("_", " ")}
          </span>
          <span
            className={`px-3 py-1 rounded text-sm ${
              item.status === "available"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {item.status}
          </span>
        </div>

        {item.description && (
          <p className="text-gray-700 mb-6">{item.description}</p>
        )}

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-sm text-gray-600">
            <strong>Location:</strong> {item.city}, {item.state} {item.zip_code}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Seller:</strong> {item.seller?.name}
          </p>
          <p className="text-sm text-gray-600">
            <strong>Listed:</strong>{" "}
            {new Date(item.created_at).toLocaleDateString()}
          </p>
        </div>

        {message && (
          <div className="bg-blue-50 text-blue-700 p-3 rounded-lg mb-4 text-sm">
            {message}
          </div>
        )}

        {item.status === "available" &&
          user &&
          user.id !== item.seller_id && (
            <button
              onClick={handleBuy}
              disabled={buying}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {buying ? "Processing..." : `Buy for ${item.credits} credits`}
            </button>
          )}

        {!user && item.status === "available" && (
          <button
            onClick={() => router.push("/login")}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-medium hover:bg-green-700"
          >
            Log in to buy
          </button>
        )}
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  return (
    <Suspense fallback={<p className="p-10 text-gray-500">Loading...</p>}>
      <ItemDetail />
    </Suspense>
  );
}
