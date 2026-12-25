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

const mockPins = [
  { id: 1, label: "Austin, TX", items: 8, x: 38, y: 68 },
  { id: 2, label: "Denver, CO", items: 5, x: 32, y: 42 },
  { id: 3, label: "Seattle, WA", items: 4, x: 12, y: 18 },
  { id: 4, label: "Portland, OR", items: 3, x: 12, y: 25 },
  { id: 5, label: "San Francisco, CA", items: 6, x: 8, y: 45 },
  { id: 6, label: "Phoenix, AZ", items: 2, x: 22, y: 60 },
  { id: 7, label: "New York, NY", items: 7, x: 82, y: 30 },
  { id: 8, label: "Chicago, IL", items: 4, x: 62, y: 32 },
];

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");
  const [view, setView] = useState<"grid" | "map">("grid");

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

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); fetchItems(); };

  const ItemImage = ({ item }: { item: Item }) => {
    const src = getDisplayImage(item.images, item.category, item.id);
    if (isUploadedImage(src)) return <img src={src} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />;
    return <Image src={src} alt={item.title} fill className="object-cover" sizes="300px" />;
  };

  return (
    <div className="pt-12">
      <div className="max-w-[1120px] mx-auto px-5 py-10">
        <div className="flex items-end justify-between mb-10">
          <div>
            <h1 className="text-[28px] font-bold text-[#1a1a1a] tracking-tight">Browse</h1>
            <p className="text-[13px] text-[#8c8378] mt-1">
              {loading ? "Loading..." : `${items.length} items available`}
            </p>
          </div>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)}
              className="border border-[#e0dbd5] rounded-lg px-3 py-1.5 text-[13px] bg-white placeholder:text-[#c4b5a6] w-32"
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}
              className="border border-[#e0dbd5] rounded-lg px-2.5 py-1.5 text-[13px] bg-white text-[#1a1a1a]">
              <option value="">All</option>
              {categories.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
            <button type="submit" className="bg-[#1a1a1a] text-white px-4 py-1.5 rounded-lg text-[13px] font-medium hover:bg-[#333] transition-colors">
              Go
            </button>
          </form>
          <div className="flex border border-[#e0dbd5] rounded-lg overflow-hidden ml-2">
            <button onClick={() => setView("grid")} className={`px-3 py-1.5 text-[12px] transition-colors ${view === "grid" ? "bg-[#1a1a1a] text-white" : "bg-white text-[#8c8378] hover:text-[#1a1a1a]"}`}>
              Grid
            </button>
            <button onClick={() => setView("map")} className={`px-3 py-1.5 text-[12px] transition-colors ${view === "map" ? "bg-[#1a1a1a] text-white" : "bg-white text-[#8c8378] hover:text-[#1a1a1a]"}`}>
              Map
            </button>
          </div>
        </div>

        {view === "map" && (
          <div className="bg-white border border-[#e0dbd5] rounded-xl p-6 mb-8 relative overflow-hidden" style={{ height: 400 }}>
            <div className="absolute inset-6 bg-[#f5f0eb] rounded-lg">
              {/* Simple US outline approximation */}
              <svg viewBox="0 0 100 80" className="w-full h-full opacity-20" fill="none" stroke="#c4b5a6" strokeWidth="0.5">
                <path d="M5 20 C15 10 30 8 50 12 C65 8 80 15 90 22 C95 30 92 45 88 55 C80 65 65 70 50 68 C35 72 20 65 12 55 C5 45 3 30 5 20Z" />
              </svg>
              {mockPins.map((pin) => (
                <button key={pin.id}
                  onClick={() => { setCity(pin.label.split(",")[0]); fetchItems(); setView("grid"); }}
                  className="absolute group"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%`, transform: "translate(-50%, -50%)" }}>
                  <div className="w-3 h-3 bg-[#d4552a] rounded-full ring-4 ring-[#d4552a]/20 group-hover:ring-[#d4552a]/40 transition-all" />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-[#1a1a1a] text-white text-[11px] px-2.5 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <p className="font-medium">{pin.label}</p>
                    <p className="text-white/60">{pin.items} items</p>
                  </div>
                </button>
              ))}
            </div>
            <p className="absolute bottom-3 right-6 text-[10px] text-[#c4b5a6]">Click a pin to browse that city</p>
          </div>
        )}

        {!loading && items.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-[14px] text-[#8c8378]">Nothing here yet.</p>
            <p className="text-[12px] text-[#c4b5a6] mt-1">Try a different search</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {items.map((item) => (
              <Link
                key={item.id}
                href={`/items/${item.id}`}
                className="group block"
              >
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#ebe6e0] mb-2.5">
                  <ItemImage item={item} />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/[0.03] transition-colors" />
                </div>
                <div className="px-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-medium text-[#1a1a1a] leading-snug line-clamp-1">{item.title}</p>
                    <span className="text-[13px] font-semibold text-[#d4552a] tabular-nums whitespace-nowrap">{item.credits}</span>
                  </div>
                  <p className="text-[11px] text-[#8c8378] mt-0.5">
                    {item.city}, {item.state} &middot; {item.condition.replace("_", " ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
