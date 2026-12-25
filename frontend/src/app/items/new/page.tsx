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
  { value: "new", label: "New" },
  { value: "like_new", label: "Like new" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "worn", label: "Worn" },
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
    api.estimate(form.category, form.condition)
      .then((data) => setEstimate(data.estimated_credits))
      .catch(() => setEstimate(null));
  }, [form.category, form.condition]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      setStatus("Creating listing...");
      const item = await api.createItem(form);

      if (images.length > 0) {
        setStatus("Uploading photos...");
        await api.uploadImages(String(item.id), images);
      }

      router.push(`/items/${item.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create item");
      setStatus("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-5 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 mb-1">List an item</h1>
        <p className="text-sm text-stone-500">Describe it, we&apos;ll price it, you earn credits.</p>
      </div>

      {estimate !== null && (
        <div className="flex items-center justify-between bg-[#fff1e6] rounded-xl px-5 py-4 mb-6">
          <div>
            <p className="text-xs text-[#c44b03] font-medium">Estimated earnings</p>
            <p className="text-sm text-stone-600 mt-0.5">Based on category & condition</p>
          </div>
          <p className="text-2xl font-bold text-[#e85d04] tabular-nums">{estimate} cr</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 px-4 py-2.5 rounded-lg mb-5 text-sm border border-red-100">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1.5">Photos</label>
          <ImageUpload files={images} onChange={setImages} max={5} />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1.5">Title</label>
          <input
            type="text" name="title" value={form.title} onChange={handleChange} required
            placeholder="e.g. IKEA Malm Dresser, 6-drawer"
            className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-stone-500 mb-1.5">Description <span className="text-stone-300">(optional)</span></label>
          <textarea
            name="description" value={form.description} onChange={handleChange} rows={3}
            placeholder="Any details a buyer should know..."
            className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Category</label>
            <select name="category" value={form.category} onChange={handleChange} className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-white text-stone-700">
              {categories.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Condition</label>
            <select name="condition" value={form.condition} onChange={handleChange} className="w-full border border-stone-200 rounded-lg px-3 py-2.5 text-sm bg-white text-stone-700">
              {conditions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">City</label>
            <input type="text" name="city" value={form.city} onChange={handleChange} required
              className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300" placeholder="Austin" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">State</label>
            <input type="text" name="state" value={form.state} onChange={handleChange} required
              className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300" placeholder="TX" />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Zip</label>
            <input type="text" name="zip_code" value={form.zip_code} onChange={handleChange} required
              className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300" placeholder="78701" />
          </div>
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full bg-[#e85d04] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#c44b03] disabled:opacity-50 transition-colors mt-2"
        >
          {loading ? status || "Listing..." : "List item & earn credits"}
        </button>
      </form>
    </div>
  );
}
