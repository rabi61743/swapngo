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
  seller: { id: number; name: string; email: string };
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

  if (loading) return <div className="max-w-3xl mx-auto px-5 py-20 text-sm text-stone-400">Loading...</div>;
  if (!item) return <div className="max-w-3xl mx-auto px-5 py-20 text-sm text-stone-400">Item not found.</div>;

  return (
    <div className="max-w-3xl mx-auto px-5 py-10">
      <button onClick={() => router.back()} className="text-xs text-stone-400 hover:text-stone-600 mb-6 flex items-center gap-1">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M10 4L6 8l4 4"/></svg>
        Back
      </button>

      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {/* Item images */}
        {(() => {
          const hasUploads = item.images && item.images.length > 0;
          const mainSrc = hasUploads ? item.images![activeImg]?.url || item.images![0].url : getDisplayImage(null, item.category, item.id);
          const isLocal = isUploadedImage(mainSrc);
          return (
            <>
              <div className="relative h-64 sm:h-80 bg-stone-100">
                {isLocal ? (
                  <img src={mainSrc} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <Image src={mainSrc} alt={item.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 768px" priority />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.status === "available" ? "bg-emerald-500 text-white" : "bg-white/80 text-stone-600"}`}>
                    {item.status}
                  </span>
                  <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-xl">
                    <p className="text-xl font-bold text-[#e85d04] tabular-nums">{item.credits} <span className="text-sm font-normal">credits</span></p>
                  </div>
                </div>
              </div>
              {hasUploads && item.images!.length > 1 && (
                <div className="flex gap-1.5 p-3 bg-stone-50 overflow-x-auto">
                  {item.images!.map((img, i) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImg(i)}
                      className={`relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-colors ${i === activeImg ? "border-[#e85d04]" : "border-transparent hover:border-stone-300"}`}
                    >
                      <img src={img.url} alt={`Photo ${i + 1}`} className="absolute inset-0 w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          );
        })()}

        <div className="p-6 sm:p-8">
          <h1 className="text-xl font-bold text-stone-900 mb-2">{item.title}</h1>
          <div className="flex gap-1.5 mb-5">
            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">{item.category}</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">{item.condition.replace("_", " ")}</span>
          </div>

          {item.description && (
            <p className="text-sm text-stone-600 leading-relaxed mb-6">{item.description}</p>
          )}

          <div className="grid grid-cols-3 gap-4 py-5 border-y border-stone-100 mb-6">
            <div>
              <p className="text-xs text-stone-400 mb-0.5">Location</p>
              <p className="text-sm font-medium text-stone-700">{item.city}, {item.state}</p>
            </div>
            <div>
              <p className="text-xs text-stone-400 mb-0.5">Zip</p>
              <p className="text-sm font-medium text-stone-700">{item.zip_code}</p>
            </div>
            <div>
              <p className="text-xs text-stone-400 mb-0.5">Listed</p>
              <p className="text-sm font-medium text-stone-700">{new Date(item.created_at).toLocaleDateString()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-xs font-bold text-stone-500">
              {item.seller?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-stone-800">{item.seller?.name}</p>
              <p className="text-xs text-stone-400">Seller</p>
            </div>
          </div>

          {message && (
            <div className="bg-blue-50 text-blue-700 px-4 py-2.5 rounded-lg mb-4 text-sm border border-blue-100">
              {message}
            </div>
          )}

          {item.status === "available" && user && user.id !== item.seller_id && (
            <button
              onClick={handleBuy}
              disabled={buying}
              className="w-full bg-[#e85d04] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#c44b03] disabled:opacity-50 transition-colors"
            >
              {buying ? "Processing..." : `Buy for ${item.credits} credits`}
            </button>
          )}

          {!user && item.status === "available" && (
            <button
              onClick={() => router.push("/login")}
              className="w-full bg-[#e85d04] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#c44b03] transition-colors"
            >
              Log in to buy
            </button>
          )}

          {item.status === "sold" && (
            <div className="w-full text-center py-2.5 rounded-lg text-sm font-medium bg-stone-100 text-stone-400">
              Sold
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ItemDetailPage() {
  return (
    <Suspense fallback={<div className="max-w-3xl mx-auto px-5 py-20 text-sm text-stone-400">Loading...</div>}>
      <ItemDetail />
    </Suspense>
  );
}
