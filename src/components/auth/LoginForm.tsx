"use client";

import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { SignIn, SpinnerGap } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
        setLoading(false);
        return;
      }

      // If the middleware sent us here with a specific admin page, go there
      if (callbackUrl?.startsWith("/admin")) {
        router.push(callbackUrl);
        router.refresh();
        return;
      }

      // Otherwise send the user to their role's dashboard
      const session = await getSession();
      const role = session?.user?.role;
      if (role === "REGIONAL_ADMIN") router.push("/admin/regional");
      else if (role === "LOCAL_ADMIN") router.push("/admin/local");
      else if (role === "CONTENT_MANAGER") router.push("/admin/content");
      else router.push("/login");

      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-[var(--radius-lg)] border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-2"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@casauenr.org"
          className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-xs font-black uppercase tracking-widest text-[#475569] mb-2"
        >
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-[var(--radius-md)] border border-[#E2E8F0] bg-white px-4 py-3 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition focus:border-[#1E67FC] focus:ring-4 focus:ring-[#1E67FC]/10"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className={cn(
          "btn-primary w-full justify-center disabled:opacity-60",
          loading && "cursor-not-allowed"
        )}
      >
        {loading ? (
          <SpinnerGap size={18} weight="bold" className="animate-spin" />
        ) : (
          <SignIn size={18} weight="bold" />
        )}
        <span>{loading ? "Signing in…" : "Sign in"}</span>
      </button>
    </form>
  );
}
