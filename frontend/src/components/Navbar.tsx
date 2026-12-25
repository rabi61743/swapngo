"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#f5f0eb]/70 backdrop-blur-xl">
      <div className="max-w-[1120px] mx-auto px-5 flex items-center justify-between h-12">
        <Link href="/" className="text-[15px] font-bold tracking-tight text-[#1a1a1a]">
          swapngo
        </Link>

        <div className="hidden sm:flex items-center gap-5 text-[13px]">
          <Link href="/items" className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors">Browse</Link>
          {user ? (
            <>
              <Link href="/items/new" className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors">Sell</Link>
              <Link href="/dashboard" className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors">Dashboard</Link>
              <Link href="/messages" className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors relative">
                Messages
                <span className="absolute -top-1 -right-2.5 w-2 h-2 bg-[#d4552a] rounded-full" />
              </Link>
              <span className="text-[#d4552a] font-semibold tabular-nums">{user.credits.toFixed(0)} cr</span>
              <button onClick={logout} className="text-[#8c8378] hover:text-[#d4552a] transition-colors">Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[#8c8378] hover:text-[#1a1a1a] transition-colors">Log in</Link>
              <Link href="/signup" className="text-[#1a1a1a] bg-[#1a1a1a]/[0.06] hover:bg-[#1a1a1a]/[0.1] px-3.5 py-1.5 rounded-full transition-colors">
                Sign up
              </Link>
            </>
          )}
        </div>

        <button className="sm:hidden text-[#8c8378]" onClick={() => setOpen(!open)}>
          {open ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M4 4l10 10M14 4L4 14"/></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 5h14M2 9h14M2 13h14"/></svg>
          )}
        </button>
      </div>

      {open && (
        <div className="sm:hidden bg-white border-t border-[#e0dbd5] px-5 py-4 space-y-3 text-[14px]">
          <Link href="/items" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Browse</Link>
          {user ? (
            <>
              <Link href="/items/new" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Sell</Link>
              <Link href="/dashboard" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Dashboard</Link>
              <Link href="/messages" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Messages</Link>
              <Link href="/referrals" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Referrals</Link>
              <Link href="/checklist" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Checklist</Link>
              <button onClick={() => { logout(); setOpen(false); }} className="block text-[#d4552a]">Log out</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)} className="block text-[#1a1a1a]">Log in</Link>
              <Link href="/signup" onClick={() => setOpen(false)} className="block text-[#d4552a] font-medium">Sign up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
