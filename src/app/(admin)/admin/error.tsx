"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, LayoutDashboard } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin dashboard error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] max-w-lg mx-auto px-4 flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8" />
      </div>

      <h1 className="text-2xl font-black text-slate-900 tracking-tight">
        Admin Portal Error
      </h1>
      <p className="text-slate-500 text-xs mt-2 leading-relaxed">
        {error?.message || "An unexpected error occurred while loading this admin module."}
      </p>

      <div className="flex items-center gap-3 mt-6">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm active:scale-95 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Retry Action</span>
        </button>

        <Link
          href="/admin"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Admin Dashboard</span>
        </Link>
      </div>
    </div>
  );
}

