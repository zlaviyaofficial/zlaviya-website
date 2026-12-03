import React from "react";
import Link from "next/link";
import { Home, Search } from "lucide-react";

export default function StoreNotFound() {
  return (
    <div className="min-h-[60vh] max-w-lg mx-auto px-4 flex flex-col items-center justify-center text-center">
      <div className="text-6xl font-black text-blue-600 font-mono mb-2">404</div>
      <h1 className="text-2xl font-black text-slate-900 tracking-tight">
        Page Not Found
      </h1>
      <p className="text-slate-500 text-xs mt-2 leading-relaxed">
        The electrical appliance, product page, or category you requested could not be located or has moved.
      </p>

      <div className="flex items-center gap-3 mt-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm active:scale-95 transition-all"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Back to Homepage</span>
        </Link>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#f0f3ee] hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Browse All Products</span>
        </Link>
      </div>
    </div>
  );
}
