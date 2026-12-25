"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="max-w-6xl mx-auto px-6 py-20">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-6">
          Move Smart. <span className="text-green-600">Swap Easy.</span>
        </h1>
        <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
          Sell your items when moving out, earn credits, and use them to buy
          what you need at your new place. No cash needed.
        </p>

        <div className="flex gap-4 justify-center mb-16">
          {user ? (
            <>
              <Link
                href="/items/new"
                className="bg-green-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-green-700"
              >
                List an Item
              </Link>
              <Link
                href="/items"
                className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-50"
              >
                Browse Items
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/signup"
                className="bg-green-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-green-700"
              >
                Get Started Free
              </Link>
              <Link
                href="/items"
                className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg text-lg font-medium hover:bg-gray-50"
              >
                Browse Items
              </Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-8 rounded-xl border border-gray-200">
            <div className="text-3xl mb-4">📦</div>
            <h3 className="text-lg font-semibold mb-2">List Your Items</h3>
            <p className="text-gray-600">
              Moving out? List your furniture, appliances, and more. We
              calculate fair credit value based on condition.
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl border border-gray-200">
            <div className="text-3xl mb-4">💰</div>
            <h3 className="text-lg font-semibold mb-2">Earn Credits</h3>
            <p className="text-gray-600">
              Get credits instantly when your items are listed. The better the
              condition, the more you earn.
            </p>
          </div>
          <div className="bg-white p-8 rounded-xl border border-gray-200">
            <div className="text-3xl mb-4">🏠</div>
            <h3 className="text-lg font-semibold mb-2">Shop at Your New Place</h3>
            <p className="text-gray-600">
              Use your credits to buy items from others who are moving out near
              your new location. Zero cash out of pocket.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
