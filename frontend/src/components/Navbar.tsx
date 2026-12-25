"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200">
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="w-7 h-7 bg-[#e85d04] rounded-lg flex items-center justify-center text-white text-xs font-bold">S</span>
          <span className="text-base font-semibold tracking-tight text-stone-900">swapngo</span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          <Link href="/items" className="px-3 py-1.5 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">
            Browse
          </Link>

          {user ? (
            <>
              <Link href="/items/new" className="px-3 py-1.5 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">
                Sell
              </Link>
              <Link href="/dashboard" className="px-3 py-1.5 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">
                Dashboard
              </Link>
              <div className="w-px h-5 bg-stone-200 mx-2" />
              <span className="text-sm font-medium text-[#e85d04] tabular-nums">
                {user.credits.toFixed(0)} cr
              </span>
              <button
                onClick={logout}
                className="ml-2 px-3 py-1.5 text-sm text-stone-500 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-1.5 text-sm text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors">
                Log in
              </Link>
              <Link
                href="/signup"
                className="ml-1 px-4 py-1.5 text-sm font-medium text-white bg-[#e85d04] rounded-lg hover:bg-[#c44b03] transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden p-2 text-stone-600"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
            {menuOpen ? (
              <path d="M5 5l10 10M15 5L5 15" />
            ) : (
              <path d="M3 6h14M3 10h14M3 14h14" />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-stone-200 bg-white px-5 py-3 space-y-1">
          <Link href="/items" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-stone-700 rounded-md hover:bg-stone-100">Browse</Link>
          {user ? (
            <>
              <Link href="/items/new" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-stone-700 rounded-md hover:bg-stone-100">Sell</Link>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-stone-700 rounded-md hover:bg-stone-100">Dashboard</Link>
              <button onClick={() => { logout(); setMenuOpen(false); }} className="block w-full text-left px-3 py-2 text-sm text-red-600 rounded-md hover:bg-red-50">Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm text-stone-700 rounded-md hover:bg-stone-100">Log in</Link>
              <Link href="/signup" onClick={() => setMenuOpen(false)} className="block px-3 py-2 text-sm font-medium text-[#e85d04] rounded-md hover:bg-orange-50">Sign up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
