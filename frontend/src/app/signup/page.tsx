"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup, refreshUser } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(email, password, name);
      // Came from a referral link (/signup?ref=CODE)
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref) {
        // A bad or used code should not block signup.
        await api.redeemReferral(encodeURIComponent(ref)).then(refreshUser).catch(() => {});
      }
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-12 min-h-screen flex items-center justify-center px-5">
      <div className="w-full max-w-[340px]">
        <h1 className="text-[22px] font-bold text-[#1a1a1a] tracking-tight mb-1">Create account</h1>
        <p className="text-[13px] text-[#8c8378] mb-7">You&apos;ll get 50 credits to start</p>

        {error && (
          <div className="text-[13px] text-[#d4552a] bg-[#d4552a]/[0.06] px-3.5 py-2.5 rounded-lg mb-5">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="text" value={name} onChange={(e) => setName(e.target.value)} required
            placeholder="Your name"
            className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-[#c4b5a6]"
          />
          <input
            type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            placeholder="Email"
            className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-[#c4b5a6]"
          />
          <input
            type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
            placeholder="Password (min 8 chars)"
            className="w-full border border-[#e0dbd5] rounded-lg px-3.5 py-2.5 text-[14px] bg-white placeholder:text-[#c4b5a6]"
          />
          <button
            type="submit" disabled={loading}
            className="w-full bg-[#1a1a1a] text-white py-2.5 rounded-lg text-[13px] font-medium hover:bg-[#333] disabled:opacity-40 transition-colors"
          >
            {loading ? "..." : "Create account"}
          </button>
        </form>

        <p className="text-center mt-7 text-[13px] text-[#8c8378]">
          Have an account? <Link href="/login" className="text-[#d4552a] hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
