"use client";

import React, { useActionState } from "react";
import { User, Phone, CheckCircle2, AlertCircle } from "lucide-react";
import { updateProfile } from "@/actions/auth";
import type { AuthProfile } from "@/lib/auth-guards";

export default function AccountProfileForm({ user }: { user: AuthProfile }) {
  const [state, formAction, isPending] = useActionState(updateProfile, null);

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
      <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
        <User className="w-4 h-4 text-blue-600" />
        <span>Personal Details</span>
      </h3>

      {state?.ok && (
        <div className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{state.data.message}</span>
        </div>
      )}

      {state?.ok === false && (
        <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            name="fullName"
            defaultValue={user.fullName}
            required
            className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Contact Phone
          </label>
          <input
            type="tel"
            name="phone"
            defaultValue={user.phone || ""}
            placeholder="0300 1234567"
            className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-all"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}

