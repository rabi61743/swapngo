"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

type CheckItem = { id: string; text: string; done: boolean };
type Section = { title: string; icon: string; items: CheckItem[] };

const defaultSections: Section[] = [
  {
    title: "Before You Move",
    icon: "01",
    items: [
      { id: "b1", text: "Take inventory of furniture & large items", done: false },
      { id: "b2", text: "List items you won't take on SwapNGo", done: false },
      { id: "b3", text: "Photograph items in good lighting", done: false },
      { id: "b4", text: "Set pickup availability window", done: false },
      { id: "b5", text: "Research your new area on SwapNGo", done: false },
    ],
  },
  {
    title: "Moving Week",
    icon: "02",
    items: [
      { id: "m1", text: "Confirm all buyer pickups scheduled", done: false },
      { id: "m2", text: "Pack personal items you're keeping", done: false },
      { id: "m3", text: "Deep clean sold items before pickup", done: false },
      { id: "m4", text: "Complete all SwapNGo transactions", done: false },
      { id: "m5", text: "Forward mail to new address", done: false },
    ],
  },
  {
    title: "After You Arrive",
    icon: "03",
    items: [
      { id: "a1", text: "Update your SwapNGo location to new city", done: false },
      { id: "a2", text: "Browse items available near new home", done: false },
      { id: "a3", text: "Use your credits to furnish your new place", done: false },
      { id: "a4", text: "Leave reviews for past transactions", done: false },
      { id: "a5", text: "Refer friends who are also moving", done: false },
    ],
  },
];

export default function ChecklistPage() {
  const { user } = useAuth();
  const [sections, setSections] = useState<Section[]>(defaultSections);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.getChecklist()
      .then((saved: Record<string, boolean>) => {
        setSections(prev => prev.map(s => ({
          ...s,
          items: s.items.map(item => ({
            ...item,
            done: saved[item.id] !== undefined ? saved[item.id] : item.done,
          })),
        })));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [user]);

  const toggle = (sectionIdx: number, itemId: string) => {
    setSections(prev => {
      const updated = prev.map((s, si) =>
        si === sectionIdx
          ? { ...s, items: s.items.map(item => item.id === itemId ? { ...item, done: !item.done } : item) }
          : s
      );
      const target = updated[sectionIdx].items.find(i => i.id === itemId);
      if (target && user) {
        api.toggleChecklist(itemId, target.done).catch(() => {});
      }
      return updated;
    });
  };

  const total = sections.reduce((s, sec) => s + sec.items.length, 0);
  const done = sections.reduce((s, sec) => s + sec.items.filter(i => i.done).length, 0);
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="pt-12 max-w-[600px] mx-auto px-5 py-10">
      <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Moving Checklist</h1>
      <p className="text-[13px] text-[#8c8378] mb-6">
        {user ? "Your progress is saved automatically." : "Log in to save your progress."}
      </p>

      {/* Progress */}
      <div className="bg-white border border-[#e0dbd5] rounded-lg p-5 mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-medium text-[#1a1a1a]">{done} of {total} complete</span>
          <span className="text-[13px] font-bold text-[#d4552a]">{pct}%</span>
        </div>
        <div className="h-2 bg-[#ebe6e0] rounded-full overflow-hidden">
          <div className="h-full bg-[#d4552a] rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-8">
        {sections.map((section, si) => {
          const sectionDone = section.items.filter(i => i.done).length;
          return (
            <div key={si}>
              <div className="flex items-center gap-3 mb-3">
                <span className="font-mono text-[11px] text-[#c4b5a6] tracking-widest">{section.icon}</span>
                <h2 className="text-[14px] font-semibold text-[#1a1a1a]">{section.title}</h2>
                <span className="text-[11px] text-[#c4b5a6] ml-auto">{sectionDone}/{section.items.length}</span>
              </div>
              <div className="space-y-1">
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggle(si, item.id)}
                    className="w-full flex items-center gap-3 py-2.5 px-3 -mx-3 rounded-lg hover:bg-white transition-colors text-left"
                  >
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-colors ${
                      item.done
                        ? "bg-[#d4552a] border-[#d4552a]"
                        : "border-[#d4cfc9]"
                    }`}>
                      {item.done && (
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2"><path d="M2 6l3 3 5-5"/></svg>
                      )}
                    </div>
                    <span className={`text-[13px] transition-colors ${item.done ? "line-through text-[#c4b5a6]" : "text-[#1a1a1a]"}`}>
                      {item.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
