"use client";

import React, { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, User, Phone, AlertCircle, CheckCircle2, Eye, EyeOff, ArrowRight } from "lucide-react";
import { signUp } from "@/actions/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, isPending] = useActionState(signUp, null);

  useEffect(() => {
    if (state?.ok && !state.data?.needsConfirmation) {
      router.push("/account");
      router.refresh();
    }
  }, [state, router]);

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Create Account
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm">
          Optional registration to track orders and save wishlist items.
        </p>
      </div>

      {state?.ok && state.data.needsConfirmation && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 space-y-1">
          <div className="font-bold flex items-center gap-1.5 text-emerald-700">
            <CheckCircle2 className="w-4 h-4" /> Account registered!
          </div>
          <p>Please check your email inbox to confirm your email address.</p>
        </div>
      )}

      {state?.ok === false && (
        <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Name *
          </label>
          <div className="relative">
            <input
              type="text"
              name="fullName"
              required
              placeholder="e.g. Asad Ullah"
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
            />
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Email Address *
            </label>
            <div className="relative">
              <input
                type="email"
                name="email"
                required
                placeholder="you@example.com"
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Phone Number
            </label>
            <div className="relative">
              <input
                type="tel"
                name="phone"
                placeholder="0300 1234567"
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
              />
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Password *
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              className="w-full text-xs sm:text-sm pl-10 pr-11 py-2.5 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
            />
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-700 p-0.5 transition-colors"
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
          <span>{isPending ? "Creating account..." : "Create Account"}</span>
          {!isPending && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
        <div>
          Already registered?{" "}
          <Link href="/login" className="font-bold text-blue-600 hover:underline">
            Sign In
          </Link>
        </div>
        <Link href="/shop" className="font-semibold text-slate-700 hover:text-blue-600 transition-colors">
          Shop without account →
        </Link>
      </div>
    </div>
  );
}
