"use client";

import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="pt-12">
      {/* Hero — asymmetric, editorial */}
      <section className="max-w-[1120px] mx-auto px-5 pt-20 pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <p className="text-[13px] text-[#d4552a] font-medium mb-5 tracking-wide">
              for people who move
            </p>
            <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#1a1a1a] mb-6">
              Your old stuff<br />
              furnishes someone&apos;s<br />
              <span className="text-[#c4b5a6]">new beginning.</span>
            </h1>
            <p className="text-[16px] leading-[1.7] text-[#8c8378] max-w-md mb-8">
              Sell what you can&apos;t take with you. Earn credits. Use them to set up
              your next place — anywhere in the country.
            </p>
            <div className="flex items-center gap-3">
              <Link
                href={user ? "/items/new" : "/signup"}
                className="bg-[#1a1a1a] text-white text-[13px] font-medium px-5 py-2.5 rounded-full hover:bg-[#333] transition-colors"
              >
                {user ? "List an item" : "Start for free"}
              </Link>
              <Link
                href="/items"
                className="text-[13px] font-medium text-[#8c8378] hover:text-[#1a1a1a] transition-colors underline underline-offset-4 decoration-[#e0dbd5] hover:decoration-[#1a1a1a]"
              >
                Browse listings
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5 hidden lg:block">
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
              <Image
                src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=600&h=750&fit=crop"
                alt="Living room setup"
                fill
                className="object-cover"
                sizes="400px"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#f5f0eb]/40 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Process — not 3 identical cards */}
      <section className="bg-[#1a1a1a] grain">
        <div className="max-w-[1120px] mx-auto px-5 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#666] mb-6">How it works</p>
              <h2 className="text-[28px] font-bold leading-[1.15] text-white tracking-tight">
                Three steps,<br />zero hassle.
              </h2>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-10">
              <div>
                <p className="text-[11px] text-[#666] font-mono mb-4">01</p>
                <h3 className="text-[15px] font-semibold text-white mb-2">List it</h3>
                <p className="text-[13px] leading-[1.7] text-[#777]">
                  Snap photos, pick condition. We calculate a fair credit price automatically.
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#666] font-mono mb-4">02</p>
                <h3 className="text-[15px] font-semibold text-white mb-2">Get credits</h3>
                <p className="text-[13px] leading-[1.7] text-[#777]">
                  Credits land in your wallet the moment you list. No waiting for a buyer first.
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#666] font-mono mb-4">03</p>
                <h3 className="text-[15px] font-semibold text-white mb-2">Set up new</h3>
                <p className="text-[13px] leading-[1.7] text-[#777]">
                  Browse items near your new address. Spend credits. Move in furnished.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proof strip */}
      <section className="border-y border-[#e0dbd5]">
        <div className="max-w-[1120px] mx-auto px-5 py-10 grid grid-cols-4 gap-6">
          {[
            ["50", "signup credits"],
            ["9", "categories"],
            ["$0", "out of pocket"],
            ["< 60s", "to list"],
          ].map(([val, label]) => (
            <div key={label} className="text-center">
              <p className="text-[22px] font-bold text-[#1a1a1a] tabular-nums">{val}</p>
              <p className="text-[11px] text-[#8c8378] mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="max-w-[1120px] mx-auto px-5 py-24 text-center">
          <h2 className="text-[32px] font-bold tracking-tight text-[#1a1a1a] mb-3">Moving soon?</h2>
          <p className="text-[14px] text-[#8c8378] mb-7 max-w-sm mx-auto leading-relaxed">
            Create an account, get 50 credits free, and start listing before the boxes are packed.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-[#d4552a] text-white text-[13px] font-medium px-6 py-2.5 rounded-full hover:bg-[#b8431f] transition-colors"
          >
            Get started
          </Link>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-[#e0dbd5]">
        <div className="max-w-[1120px] mx-auto px-5 py-5 flex justify-between text-[11px] text-[#b5aea6]">
          <span>&copy; 2026 swapngo</span>
          <span>Austin &middot; Denver &middot; Seattle &middot; everywhere</span>
        </div>
      </footer>
    </div>
  );
}
