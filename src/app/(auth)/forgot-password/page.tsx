"use client";

import React, { useActionState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { forgotPassword } from "@/actions/auth";

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(forgotPassword, null);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Reset Password
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm">
          Enter your registered email address to receive password reset instructions.
        </p>
      </div>

      {state?.ok && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{state.data.message}</span>
        </div>
      )}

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
              placeholder="you@example.com"
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-3 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
            />
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3.5 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-sm active:scale-95 transition-all"
        >
          {isPending ? "Sending..." : "Send Reset Link"}
        </button>
      </form>

      <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-bold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
