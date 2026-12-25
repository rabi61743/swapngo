"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ImageUpload from "@/components/ImageUpload";

const categories = [
  "furniture", "electronics", "appliances", "clothing",
  "kitchenware", "books", "sports", "decor", "other",
];
const conditions = [
  { value: "new", label: "New" }, { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" }, { value: "fair", label: "Fair" }, { value: "worn", label: "Worn" },
];

export default function NewItemPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    title: "", description: "", category: "furniture", condition: "good",
    city: "", state: "", zip_code: "",
  });
  const [images, setImages] = useState<File[]>([]);
  const [estimate, setEstimate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (!user) router.push("/login"); }, [user, router]);
  useEffect(() => {
    api.estimate(form.category, form.condition).then((d) => setEstimate(d.estimated_credits)).catch(() => setEstimate(null));
  }, [form.category, form.condition]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      setStatus("Creating listing...");
      const item = await api.createItem(form);
      if (images.length > 0) { setStatus("Uploading photos..."); await api.uploadImages(String(item.id), images); }
      router.push(`/items/${item.id}`);
    } catch (err) { setError(err instanceof Error ? err.message : "Failed"); setStatus(""); }
    finally { setLoading(false); }
  };

  return (
    <div className="pt-12 max-w-[480px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Sell something</h1>
      <p className="text-[13px] text-[#8c8378] mb-8">Add photos, describe it, earn credits instantly.</p>

      {estimate !== null && (
        <div className="flex items-center justify-between bg-white border border-[#e0dbd5] rounded-xl px-4 py-3.5 mb-6">
          <span className="text-[12px] text-[#8c8378]">Estimated earnings</span>
          <span className="text-[20px] font-bold text-[#d4552a] tabular-nums">{estimate} cr</span>
        </div>
      )}

      {error && (
        <div className="text-[13px] text-[#d4552a] bg-[#d4552a]/[0.06] px-3.5 py-2.5 rounded-lg mb-5">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <ImageUpload files={images} onChange={setImages} max={5} />

        <input
          type="text" name="title" value={form.title} onChange={handleChange} required
          placeholder="What are you selling?"
          className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-[#c4b5a6]"
        />

        <textarea
          name="description" value={form.description} onChange={handleChange} rows={3}
          placeholder="Details, flaws, what&apos;s included..."
          className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-[#c4b5a6] resize-none"
        />

        <div className="grid grid-cols-2 gap-3">
          <select name="category" value={form.category} onChange={handleChange} className="border border-[#e0dbd5] rounded-lg px-3 py-2.5 text-[13px] bg-white text-[#1a1a1a]">
            {categories.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>
          <select name="condition" value={form.condition} onChange={handleChange} className="border border-[#e0dbd5] rounded-lg px-3 py-2.5 text-[13px] bg-white text-[#1a1a1a]">
            {conditions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <input type="text" name="city" value={form.city} onChange={handleChange} required placeholder="City"
            className="border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]" />
          <input type="text" name="state" value={form.state} onChange={handleChange} required placeholder="State"
            className="border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]" />
          <input type="text" name="zip_code" value={form.zip_code} onChange={handleChange} required placeholder="Zip"
            className="border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]" />
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-[#1a1a1a] text-white py-3 rounded-xl text-[14px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
          {loading ? status || "..." : "List & earn credits"}
        </button>
      </form>
    </div>
  );
}
