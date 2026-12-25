"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import { getDisplayImage, isUploadedImage } from "@/lib/images";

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
  images: { id: number; url: string }[] | null;
  created_at: string;
}

const categories = [
  "furniture", "electronics", "appliances", "clothing",
  "kitchenware", "books", "sports", "decor", "other",
];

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

  useEffect(() => { fetchItems(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchItems();
  };

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-stone-900 mb-1">Browse items</h1>
        <p className="text-sm text-stone-500">Find what you need at your new place</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          type="text"
          placeholder="Search by city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="flex-1 border border-stone-200 rounded-lg px-3.5 py-2 text-sm bg-white placeholder:text-stone-300"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-stone-200 rounded-lg px-3 py-2 text-sm bg-white text-stone-700"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>
        <button
          type="submit"
          className="px-5 py-2 text-sm font-medium text-white bg-[#e85d04] rounded-lg hover:bg-[#c44b03] transition-colors"
        >
          Search
        </button>
      </form>

      {loading ? (
        <div className="text-center py-20 text-sm text-stone-400">Loading items...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-stone-400 text-sm mb-2">No items found</p>
          <p className="text-stone-300 text-xs">Try a different city or category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Link
              key={item.id}
              href={`/items/${item.id}`}
              className="group bg-white border border-stone-200 rounded-xl overflow-hidden hover:border-stone-300 hover:shadow-sm transition-all"
            >
              <div className="relative h-40 bg-stone-100 overflow-hidden">
                {isUploadedImage(getDisplayImage(item.images, item.category, item.id)) ? (
                  <img
                    src={getDisplayImage(item.images, item.category, item.id)}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Image
                    src={getDisplayImage(item.images, item.category, item.id)}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                )}
                <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg">
                  <span className="text-sm font-bold text-[#e85d04] tabular-nums">{item.credits} cr</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-sm font-semibold text-stone-900 group-hover:text-[#e85d04] transition-colors line-clamp-1 mb-2">
                  {item.title}
                </h3>
                <div className="flex gap-1.5 mb-2.5">
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
                    {item.category}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">
                    {item.condition.replace("_", " ")}
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  {item.city}, {item.state} &middot; {item.seller?.name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
