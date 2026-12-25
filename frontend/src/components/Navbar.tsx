"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="text-2xl font-bold text-green-600">
          SwapNGo
        </Link>

        <div className="flex items-center gap-6">
          <Link href="/items" className="text-gray-700 hover:text-green-600">
            Browse Items
          </Link>

          {user ? (
            <>
              <Link href="/items/new" className="text-gray-700 hover:text-green-600">
                List Item
              </Link>
              <Link href="/dashboard" className="text-gray-700 hover:text-green-600">
                Dashboard
              </Link>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                {user.credits.toFixed(0)} credits
              </span>
              <button
                onClick={logout}
                className="text-gray-500 hover:text-red-500 text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-gray-700 hover:text-green-600"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
