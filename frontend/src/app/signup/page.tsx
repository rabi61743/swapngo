"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signup(email, password, name);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-10 h-10 bg-[#e85d04] rounded-xl flex items-center justify-center text-white text-sm font-bold mx-auto mb-4">S</div>
          <h1 className="text-xl font-semibold text-stone-900">Create your account</h1>
          <p className="text-sm text-stone-500 mt-1">Start with 50 free credits</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-2.5 rounded-lg mb-5 text-sm border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Full name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300"
              placeholder="you@email.com"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-500 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="w-full border border-stone-200 rounded-lg px-3.5 py-2.5 text-sm bg-white placeholder:text-stone-300"
              placeholder="Min 8 characters"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#e85d04] text-white py-2.5 rounded-lg text-sm font-medium hover:bg-[#c44b03] disabled:opacity-50 transition-colors mt-2"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-center mt-6 text-sm text-stone-500">
          Already have an account?{" "}
          <Link href="/login" className="text-[#e85d04] hover:underline font-medium">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
