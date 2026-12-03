"use client";

import React, { Suspense, useActionState, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, AlertCircle, Eye, EyeOff, ArrowRight } from "lucide-react";
import { signIn } from "@/actions/auth";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const safeRedirect =
    rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : null;

  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState(signIn, null);

  useEffect(() => {
    if (state?.ok) {
      if (safeRedirect) {
        router.push(safeRedirect);
      } else {
        router.push(state.data.redirectTo);
      }
      router.refresh();
    }
  }, [state, router, safeRedirect]);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Sign In
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm">
          Enter your email and password to manage your orders and account.
        </p>
      </div>

      {state?.ok === false && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-3 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-[11px] font-semibold text-blue-600 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full text-xs sm:text-sm pl-10 pr-11 py-3 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
            />
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700 p-0.5 transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3.5 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 mt-2"
        >
          <span>{isPending ? "Signing in..." : "Sign In"}</span>
          {!isPending && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
        <div>
          New customer?{" "}
          <Link href="/register" className="font-bold text-blue-600 hover:underline">
            Create Account
          </Link>
        </div>
        <Link href="/shop" className="font-semibold text-slate-700 hover:text-blue-600 transition-colors">
          Continue as Guest →
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-xs font-semibold text-slate-400">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
