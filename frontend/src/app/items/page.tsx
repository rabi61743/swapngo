"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { api } from "@/lib/api";

interface Item {
  id: number;
  title: string;
  category: string;
  condition: string;
  credits: number;
  city: string;
  state: string;
  status: string;
  seller: { name: string };
}

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");

  const fetchItems = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (city) params.city = city;
      if (category) params.category = category;
      const data = await api.listItems(params);
      setItems(data.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchItems();
  };

  const categories = [
    "furniture",
    "electronics",
    "appliances",
    "clothing",
    "kitchenware",
    "books",
    "sports",
    "decor",
    "other",
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold mb-8">Browse Items</h1>

      <form onSubmit={handleSearch} className="flex gap-4 mb-8 flex-wrap">
        <input
          type="text"
          placeholder="City..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2 flex-1 min-w-[200px]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-gray-300 rounded-lg px-4 py-2"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
        >
          Search
        </button>
      </form>

      {loading ? (
        <p className="text-gray-500">Loading items...</p>
      ) : items.length === 0 ? (
        <p className="text-gray-500">No items found. Try a different search.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/items/${item.id}`}
              className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">
                  {item.credits} credits
                </span>
              </div>
              <div className="flex gap-2 text-sm text-gray-500 mb-2">
                <span className="bg-gray-100 px-2 py-0.5 rounded">
                  {item.category}
                </span>
                <span className="bg-gray-100 px-2 py-0.5 rounded">
                  {item.condition.replace("_", " ")}
                </span>
              </div>
              <p className="text-sm text-gray-500">
                {item.city}, {item.state} &middot; by {item.seller?.name}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
