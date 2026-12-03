"use client";

import React, { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, CheckCircle2, AlertCircle } from "lucide-react";
import { resetPassword } from "@/actions/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(resetPassword, null);

  useEffect(() => {
    if (state?.ok) {
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  }, [state, router]);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Create New Password
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm">
          Enter your new secure password below to update your account.
        </p>
      </div>

      {state?.ok && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{state.data.message}. Redirecting to sign in...</span>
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
            New Password
          </label>
          <div className="relative">
            <input
              type="password"
              name="password"
              required
              minLength={6}
              placeholder="At least 6 characters"
              className="w-full text-xs sm:text-sm pl-10 pr-4 py-3 rounded-2xl bg-[#f0f3ee] border border-transparent focus:border-blue-600/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 transition-all text-slate-900"
            />
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-3.5 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-sm active:scale-95 transition-all"
        >
          {isPending ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
