"use client";

import { Suspense, useState, useEffect } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getDisplayImage, isUploadedImage } from "@/lib/images";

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
  seller: { id: number; name: string };
  images: { id: number; url: string }[] | null;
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
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    api.getItem(id as string).then(setItem).catch(() => setItem(null)).finally(() => setLoading(false));
  }, [id]);

  const handleBuy = async () => {
    if (!user) { router.push("/login"); return; }
    setBuying(true); setMessage("");
    try {
      const data = await api.buyItem(id as string);
      setMessage(data.message);
      await refreshUser();
      setItem((p) => (p ? { ...p, status: "sold" } : p));
    } catch (err) { setMessage(err instanceof Error ? err.message : "Failed"); }
    finally { setBuying(false); }
  };

  if (loading) return <div className="pt-12 max-w-[720px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Loading...</div>;
  if (!item) return <div className="pt-12 max-w-[720px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Not found.</div>;

  const hasUploads = item.images && item.images.length > 0;
  const mainSrc = hasUploads ? item.images![activeImg]?.url || item.images![0].url : getDisplayImage(null, item.category, item.id);
  const isLocal = isUploadedImage(mainSrc);

  return (
    <div className="pt-12 max-w-[720px] mx-auto px-5 py-8">
      <button onClick={() => router.back()} className="text-[12px] text-[#8c8378] hover:text-[#1a1a1a] mb-5 flex items-center gap-1 transition-colors">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 4L6 8l4 4"/></svg>
        Back
      </button>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
        {/* Images */}
        <div className="sm:col-span-7">
          <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#ebe6e0]">
            {isLocal ? (
              <img src={mainSrc} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <Image src={mainSrc} alt={item.title} fill className="object-cover" sizes="500px" priority />
            )}
            {item.status !== "available" && (
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-[11px] font-medium text-[#8c8378]">
                {item.status}
              </div>
            )}
          </div>
          {hasUploads && item.images!.length > 1 && (
            <div className="flex gap-1.5 mt-2">
              {item.images!.map((img, i) => (
                <button key={img.id} onClick={() => setActiveImg(i)}
                  className={`relative w-14 h-14 rounded-lg overflow-hidden transition-opacity ${i === activeImg ? "opacity-100 ring-2 ring-[#d4552a]" : "opacity-50 hover:opacity-80"}`}>
                  <img src={img.url} alt="" className="absolute inset-0 w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="sm:col-span-5">
          <div className="sticky top-20">
            <p className="text-[11px] text-[#8c8378] uppercase tracking-widest mb-2">{item.category} &middot; {item.condition.replace("_", " ")}</p>
            <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight leading-tight mb-3">{item.title}</h1>

            <p className="text-[32px] font-bold text-[#d4552a] tabular-nums mb-1">{item.credits}</p>
            <p className="text-[11px] text-[#8c8378] mb-5">credits</p>

            {item.description && (
              <p className="text-[13px] text-[#8c8378] leading-[1.7] mb-5">{item.description}</p>
            )}

            <div className="border-t border-[#e0dbd5] pt-4 mb-5 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#8c8378]">Location</span>
                <span className="text-[#1a1a1a]">{item.city}, {item.state} {item.zip_code}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8378]">Seller</span>
                <span className="text-[#1a1a1a]">{item.seller?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8378]">Listed</span>
                <span className="text-[#1a1a1a]">{new Date(item.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {message && (
              <div className="text-[13px] text-[#d4552a] bg-[#d4552a]/[0.06] px-3.5 py-2.5 rounded-lg mb-4">{message}</div>
            )}

            {item.status === "available" && user && user.id !== item.seller_id && (
              <button onClick={handleBuy} disabled={buying}
                className="w-full bg-[#1a1a1a] text-white py-3 rounded-xl text-[14px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
                {buying ? "Processing..." : `Buy for ${item.credits} credits`}
              </button>
            )}
            {!user && item.status === "available" && (
              <button onClick={() => router.push("/login")}
                className="w-full bg-[#1a1a1a] text-white py-3 rounded-xl text-[14px] font-medium hover:bg-[#333] transition-colors">
                Log in to buy
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  return (
    <Suspense fallback={<div className="pt-12 max-w-[720px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">Loading...</div>}>
      <ItemDetail />
    </Suspense>
  );
}
