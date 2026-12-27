"use client";

import { Suspense, useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import ItemForm, { type EditableItem } from "@/components/ItemForm";

const Notice = ({ children }: { children: React.ReactNode }) => (
  <div className="pt-12 max-w-[480px] mx-auto px-5 py-20 text-[13px] text-[#8c8378]">{children}</div>
);

function EditItem() {
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [item, setItem] = useState<(EditableItem & { seller_id: number; status: string }) | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getItem(id as string).then(setItem).catch(() => setItem(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading || authLoading) return <Notice>Loading...</Notice>;
  if (!item || !user || item.seller_id !== user.id) return <Notice>Not found.</Notice>;
  if (item.status !== "available") return <Notice>This item has been sold and can no longer be changed.</Notice>;
  return <ItemForm item={item} />;
}

export default function EditItemPage() {
  return <Suspense fallback={<Notice>Loading...</Notice>}><EditItem /></Suspense>;
}
