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

export interface EditableItem {
  id: number;
  title: string;
  description: string;
  category: string;
  condition: string;
  city: string;
  state: string;
  zip_code: string;
  images: { id: number; url: string }[] | null;
}

const MAX_PHOTOS = 5;

// Creates a listing, or edits one when item is given.
export default function ItemForm({ item }: { item?: EditableItem }) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    title: item?.title ?? "", description: item?.description ?? "",
    category: item?.category ?? "furniture", condition: item?.condition ?? "good",
    city: item?.city ?? "", state: item?.state ?? "", zip_code: item?.zip_code ?? "",
  });
  const [photos, setPhotos] = useState(item?.images ?? []);
  const [images, setImages] = useState<File[]>([]);
  const [estimate, setEstimate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (!authLoading && !user) router.push("/login"); }, [authLoading, user, router]);
  useEffect(() => {
    api.estimate(form.category, form.condition).then((d) => setEstimate(d.estimated_credits)).catch(() => setEstimate(null));
  }, [form.category, form.condition]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      setStatus(item ? "Saving..." : "Creating listing...");
      const saved = item ? await api.updateItem(String(item.id), form) : await api.createItem(form);
      if (images.length > 0) { setStatus("Uploading photos..."); await api.uploadImages(String(saved.id), images); }
      router.push(`/items/${saved.id}`);
    } catch (err) { setError(err instanceof Error ? err.message : "Failed"); setStatus(""); }
    finally { setLoading(false); }
  };

  const removePhoto = async (photoId: number) => {
    setError("");
    try {
      await api.deleteImage(String(photoId));
      setPhotos((p) => p.filter((x) => x.id !== photoId));
    } catch (err) { setError(err instanceof Error ? err.message : "Failed"); }
  };

  return (
    <div className="pt-12 max-w-[480px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">{item ? "Edit listing" : "Sell something"}</h1>
      <p className="text-[13px] text-[#8c8378] mb-8">{item ? "The price follows the category and condition." : "Add photos, describe it, earn credits when it sells."}</p>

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
        {photos.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {photos.map((p) => (
              <div key={p.id} className="relative w-[72px] h-[72px] rounded-lg overflow-hidden bg-[#ebe6e0]">
                <img src={p.url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removePhoto(p.id)} aria-label="Delete photo"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/60 text-white text-[12px] leading-none">×</button>
              </div>
            ))}
          </div>
        )}
        {photos.length < MAX_PHOTOS && <ImageUpload files={images} onChange={setImages} max={MAX_PHOTOS - photos.length} />}

        <input
          type="text" name="title" value={form.title} onChange={handleChange} required maxLength={120}
          placeholder="What are you selling?"
          className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-[#c4b5a6]"
        />

        <textarea
          name="description" value={form.description} onChange={handleChange} rows={3} maxLength={5000}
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
          <input type="text" name="zip_code" value={form.zip_code} onChange={handleChange} required placeholder="Zip" pattern="\d{5}(-\d{4})?" title="US zip code, like 78701"
            className="border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[13px] bg-white placeholder:text-[#c4b5a6]" />
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-[#1a1a1a] text-white py-3 rounded-xl text-[14px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
          {loading ? status || "..." : item ? "Save changes" : "List item"}
        </button>
      </form>
    </div>
  );
}
