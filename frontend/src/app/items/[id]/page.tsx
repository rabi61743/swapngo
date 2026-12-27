"use client";

import { Suspense, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { getDisplayImage, isUploadedImage } from "@/lib/images";

interface ReviewData {
  id: number;
  rating: number;
  text: string;
  reviewer: { id: number; name: string };
  created_at: string;
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width="12" height="12" viewBox="0 0 16 16" fill={i <= rating ? "#d4552a" : "#e0dbd5"}>
          <path d="M8 1l2.2 4.5L15 6.3l-3.5 3.4.8 4.9L8 12.3 3.7 14.6l.8-4.9L1 6.3l4.8-.8L8 1z"/>
        </svg>
      ))}
    </div>
  );
}

function ReviewForm({ itemId, onSaved }: { itemId: number; onSaved: () => void }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setError("");
    try { await api.createReview({ item_id: itemId, rating, text: text.trim() }); onSaved(); }
    catch (err) { setError(err instanceof Error ? err.message : "Failed to save review"); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="bg-white border border-[#e0dbd5] rounded-lg p-4 mb-4">
      <p className="text-[13px] font-medium text-[#1a1a1a] mb-2">You bought this. How was the seller?</p>
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-pressed={n === rating}
            className={`text-[22px] leading-none ${n <= rating ? "text-[#d4552a]" : "text-[#e0dbd5]"}`}>★</button>
        ))}
      </div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={1000} placeholder="Add a comment (optional)"
        className="w-full border border-[#e0dbd5] rounded-lg px-3 py-2 text-[13px] bg-white placeholder:text-[#c4b5a6] resize-none mb-2" />
      {error && <p className="text-[12px] text-[#d4552a] mb-2">{error}</p>}
      <button type="submit" disabled={saving}
        className="bg-[#1a1a1a] text-white px-4 py-2 rounded-lg text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
        {saving ? "Saving..." : "Post review"}
      </button>
    </form>
  );
}

function ShareButton({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => { setCopied(false); setOpen(false); }, 1500);
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors p-1.5">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M6 9.5l4-3M4.5 6.5a2 2 0 110-4 2 2 0 010 4zM11.5 11a2 2 0 110-4 2 2 0 010 4zM4.5 13.5a2 2 0 110-4 2 2 0 010 4z"/>
        </svg>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white border border-[#e0dbd5] rounded-lg shadow-sm py-1.5 w-44 z-10">
          <button onClick={copy} className="w-full text-left px-3 py-1.5 text-[12px] text-[#1a1a1a] hover:bg-[#f5f0eb] transition-colors">
            {copied ? "Link copied!" : "Copy link"}
          </button>
          <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
            target="_blank" rel="noopener noreferrer"
            className="block px-3 py-1.5 text-[12px] text-[#1a1a1a] hover:bg-[#f5f0eb] transition-colors">
            Share on X
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
            target="_blank" rel="noopener noreferrer"
            className="block px-3 py-1.5 text-[12px] text-[#1a1a1a] hover:bg-[#f5f0eb] transition-colors">
            Share on Facebook
          </a>
        </div>
      )}
    </div>
  );
}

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
  const [removing, setRemoving] = useState(false);
  const [message, setMessage] = useState("");
  const [activeImg, setActiveImg] = useState(0);
  const [reviews, setReviews] = useState<ReviewData[]>([]);
  const [avgRating, setAvgRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [canReview, setCanReview] = useState(false);
  const [msgText, setMsgText] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  const loadReviews = () =>
    api.getItemReviews(id as string).then((r) => {
      setReviews(r.reviews || []);
      setAvgRating(r.avg_rating || 0);
      setReviewCount(r.count || 0);
    }).catch(() => {});

  const userId = user?.id;
  const itemStatus = item?.status;
  useEffect(() => {
    if (!userId || itemStatus !== "sold") return;
    api.getReviewStatus(id as string).then((r) => setCanReview(r.can_review)).catch(() => {});
  }, [id, userId, itemStatus]);

  useEffect(() => {
    api.getItem(id as string).then((data) => {
      setItem(data);
      loadReviews();
    }).catch(() => setItem(null)).finally(() => setLoading(false));
  }, [id]);

  const handleBuy = async () => {
    if (!user) { router.push("/login"); return; }
    if (!item) return;
    setBuying(true); setMessage("");
    try {
      const data = await api.buyItem(id as string, item.credits);
      setMessage(data.message);
      await refreshUser();
      setItem((p) => (p ? { ...p, status: "sold" } : p));
    } catch (err) { setMessage(err instanceof Error ? err.message : "Failed"); }
    finally { setBuying(false); }
  };

  const handleRemove = async () => {
    if (!window.confirm("Remove this listing? This can't be undone.")) return;
    setRemoving(true); setMessage("");
    try { await api.removeItem(id as string); router.push("/dashboard"); }
    catch (err) { setMessage(err instanceof Error ? err.message : "Failed"); setRemoving(false); }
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
            <div className="flex items-start justify-between mb-2">
              <p className="text-[11px] text-[#8c8378] uppercase tracking-widest">{item.category} &middot; {item.condition.replace("_", " ")}</p>
              <ShareButton title={`${item.title} on SwapNGo`} url={typeof window !== "undefined" ? window.location.href : ""} />
            </div>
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
            {item.status === "available" && user?.id === item.seller_id && (
              <div className="flex gap-2">
                <Link href={`/items/${item.id}/edit`}
                  className="flex-1 text-center bg-[#1a1a1a] text-white py-3 rounded-xl text-[14px] font-medium hover:bg-[#333] transition-colors">
                  Edit
                </Link>
                <button onClick={handleRemove} disabled={removing}
                  className="flex-1 border border-[#e0dbd5] text-[#d4552a] py-3 rounded-xl text-[14px] font-medium hover:bg-white disabled:opacity-40 transition-colors">
                  {removing ? "Removing..." : "Remove"}
                </button>
              </div>
            )}
            {!user && item.status === "available" && (
              <button onClick={() => router.push("/login")}
                className="w-full bg-[#1a1a1a] text-white py-3 rounded-xl text-[14px] font-medium hover:bg-[#333] transition-colors">
                Log in to buy
              </button>
            )}

            {user && user.id !== item.seller_id && (
              <div className="mt-3 border border-[#e0dbd5] rounded-xl p-3">
                <p className="text-[12px] text-[#8c8378] mb-2">Message Seller</p>
                <div className="flex gap-2">
                  <input type="text" value={msgText} onChange={(e) => setMsgText(e.target.value)}
                    placeholder={`Ask about ${item.title}...`}
                    className="flex-1 border border-[#e0dbd5] rounded-lg px-3 py-2 text-[13px] bg-white placeholder:text-[#c4b5a6]"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && msgText.trim()) {
                        e.preventDefault();
                        setSendingMsg(true);
                        api.startConversation({ recipient_id: item.seller_id, item_id: item.id, text: msgText })
                          .then((data) => { setMsgText(""); router.push(`/messages/${data.conversation_id}`); })
                          .catch(() => setMessage("Failed to send message"))
                          .finally(() => setSendingMsg(false));
                      }
                    }} />
                  <button disabled={sendingMsg || !msgText.trim()}
                    onClick={() => {
                      setSendingMsg(true);
                      api.startConversation({ recipient_id: item.seller_id, item_id: item.id, text: msgText })
                        .then((data) => { setMsgText(""); router.push(`/messages/${data.conversation_id}`); })
                        .catch(() => setMessage("Failed to send message"))
                        .finally(() => setSendingMsg(false));
                    }}
                    className="bg-[#1a1a1a] text-white px-4 py-2 rounded-lg text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors">
                    {sendingMsg ? "..." : "Send"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-12 border-t border-[#e0dbd5] pt-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1a1a1a]">Seller Reviews</h2>
            <div className="flex items-center gap-2 mt-1">
              <Stars rating={Math.round(avgRating)} />
              <span className="text-[12px] text-[#8c8378]">
                {reviewCount > 0 ? `${avgRating.toFixed(1)} avg · ${reviewCount} review${reviewCount !== 1 ? "s" : ""}` : "No reviews yet"}
              </span>
            </div>
          </div>
        </div>
        {canReview && <ReviewForm itemId={item.id} onSaved={() => { setCanReview(false); loadReviews(); }} />}
        {reviews.length === 0 && (
          <p className="text-[13px] text-[#c4b5a6] py-4">This seller hasn&apos;t been reviewed yet.</p>
        )}
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white border border-[#e0dbd5] rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#ebe6e0] flex items-center justify-center text-[10px] font-bold text-[#8c8378]">{r.reviewer.name[0]}</div>
                  <span className="text-[13px] font-medium text-[#1a1a1a]">{r.reviewer.name}</span>
                </div>
                <span className="text-[11px] text-[#c4b5a6]">{new Date(r.created_at).toLocaleDateString()}</span>
              </div>
              <Stars rating={r.rating} />
              {r.text && <p className="text-[13px] text-[#8c8378] mt-2 leading-relaxed">{r.text}</p>}
            </div>
          ))}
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
