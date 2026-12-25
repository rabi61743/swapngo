"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      {/* Hero */}
      <section className="max-w-5xl mx-auto px-5 pt-24 pb-20">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#e85d04] mb-4 tracking-wide uppercase">
            Moving made circular
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-stone-900 leading-[1.1] tracking-tight mb-5">
            Don&apos;t throw it away.<br />
            <span className="text-stone-400">Trade it forward.</span>
          </h1>
          <p className="text-lg text-stone-500 leading-relaxed mb-8 max-w-lg">
            When you move out, your stuff earns credits. When you move in, those credits furnish your new place. No cash. No waste.
          </p>

          <div className="flex gap-3">
            {user ? (
              <>
                <Link
                  href="/items/new"
                  className="px-6 py-2.5 text-sm font-medium text-white bg-[#e85d04] rounded-lg hover:bg-[#c44b03] transition-colors"
                >
                  List an item
                </Link>
                <Link
                  href="/items"
                  className="px-6 py-2.5 text-sm font-medium text-stone-700 bg-white border border-stone-200 rounded-lg hover:border-stone-300 hover:bg-stone-50 transition-colors"
                >
                  Browse
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/signup"
                  className="px-6 py-2.5 text-sm font-medium text-white bg-[#e85d04] rounded-lg hover:bg-[#c44b03] transition-colors"
                >
                  Get started &mdash; it&apos;s free
                </Link>
                <Link
                  href="/items"
                  className="px-6 py-2.5 text-sm font-medium text-stone-700 bg-white border border-stone-200 rounded-lg hover:border-stone-300 hover:bg-stone-50 transition-colors"
                >
                  See what&apos;s listed
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-5 py-20">
          <p className="text-xs font-medium text-stone-400 uppercase tracking-widest mb-10">
            How it works
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="w-9 h-9 rounded-full bg-[#fff1e6] text-[#e85d04] flex items-center justify-center text-sm font-bold mb-4">1</div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                List what you&apos;re leaving behind
              </h3>
              <p className="text-sm text-stone-500 leading-relaxed">
                Snap a photo, pick a condition. We price it fairly based on what it is and how it looks.
              </p>
            </div>
            <div>
              <div className="w-9 h-9 rounded-full bg-[#fff1e6] text-[#e85d04] flex items-center justify-center text-sm font-bold mb-4">2</div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                Credits hit your wallet instantly
              </h3>
              <p className="text-sm text-stone-500 leading-relaxed">
                No waiting for a buyer. List it, earn credits, and start shopping at your new city right away.
              </p>
            </div>
            <div>
              <div className="w-9 h-9 rounded-full bg-[#fff1e6] text-[#e85d04] flex items-center justify-center text-sm font-bold mb-4">3</div>
              <h3 className="text-base font-semibold text-stone-900 mb-2">
                Furnish your new place for free
              </h3>
              <p className="text-sm text-stone-500 leading-relaxed">
                Browse items near your new address. Use credits to claim what you need. Zero out-of-pocket.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats / social proof placeholder */}
      <section className="border-t border-stone-200">
        <div className="max-w-5xl mx-auto px-5 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-2xl font-bold text-stone-900 tabular-nums">50</p>
              <p className="text-xs text-stone-400 mt-1">Free credits on signup</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">9</p>
              <p className="text-xs text-stone-400 mt-1">Item categories</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">0</p>
              <p className="text-xs text-stone-400 mt-1">Cash needed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">&lt; 1 min</p>
              <p className="text-xs text-stone-400 mt-1">To list an item</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="border-t border-stone-200 bg-stone-900">
          <div className="max-w-5xl mx-auto px-5 py-16 text-center">
            <h2 className="text-2xl font-bold text-white mb-3">
              Moving soon?
            </h2>
            <p className="text-stone-400 text-sm mb-6 max-w-md mx-auto">
              Sign up now, get 50 credits free, and start listing before you pack the truck.
            </p>
            <Link
              href="/signup"
              className="inline-block px-6 py-2.5 text-sm font-medium text-stone-900 bg-white rounded-lg hover:bg-stone-100 transition-colors"
            >
              Create your account
            </Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-5 py-6 flex items-center justify-between text-xs text-stone-400">
          <span>&copy; 2026 swapngo</span>
          <span>Built in the USA</span>
        </div>
      </footer>
    </div>
  );
}
