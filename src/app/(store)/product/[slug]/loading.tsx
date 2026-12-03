import React from "react";

export default function ProductDetailLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8 animate-pulse">
      <div className="w-64 h-4 rounded bg-white/80" />
      <div className="bg-white rounded-[32px] p-6 sm:p-10 border border-black/5 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-4">
          <div className="w-full aspect-square rounded-3xl bg-slate-100" />
          <div className="flex gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="w-20 h-20 rounded-2xl bg-slate-100" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 space-y-5 py-2">
          <div className="w-28 h-5 rounded-full bg-slate-100" />
          <div className="w-4/5 h-9 rounded-xl bg-slate-200" />
          <div className="w-1/2 h-4 rounded bg-slate-100" />
          <div className="w-44 h-10 rounded-xl bg-slate-200 mt-4" />
          <div className="space-y-2 pt-4">
            <div className="w-full h-4 rounded bg-slate-100" />
            <div className="w-5/6 h-4 rounded bg-slate-100" />
            <div className="w-2/3 h-4 rounded bg-slate-100" />
          </div>
          <div className="w-full h-14 rounded-full bg-slate-200 mt-6" />
        </div>
      </div>
    </div>
  );
}
