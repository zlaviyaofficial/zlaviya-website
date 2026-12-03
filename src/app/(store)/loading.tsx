import React from "react";

export default function StoreLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10 animate-pulse">
      {/* Hero Bento Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-[32px] p-8 sm:p-12 h-[460px] flex flex-col justify-between border border-black/5">
          <div className="w-40 h-7 rounded-full bg-slate-200/80" />
          <div className="space-y-4 max-w-md">
            <div className="w-3/4 h-10 rounded-2xl bg-slate-200/90" />
            <div className="w-full h-4 rounded-xl bg-slate-100" />
            <div className="w-2/3 h-4 rounded-xl bg-slate-100" />
            <div className="w-44 h-12 rounded-full bg-slate-200/80 mt-4" />
          </div>
          <div className="w-full h-8 border-t border-slate-100" />
        </div>
        <div className="lg:col-span-4 flex flex-col gap-5">
          <div className="bg-white rounded-[28px] p-6 h-48 border border-black/5 space-y-3">
            <div className="w-24 h-3 rounded bg-slate-200" />
            <div className="w-40 h-5 rounded bg-slate-200" />
            <div className="flex flex-wrap gap-2 pt-2">
              <div className="w-24 h-7 rounded-full bg-slate-100" />
              <div className="w-20 h-7 rounded-full bg-slate-100" />
              <div className="w-28 h-7 rounded-full bg-slate-100" />
            </div>
          </div>
          <div className="bg-white rounded-[28px] p-6 flex-1 border border-black/5 space-y-3">
            <div className="w-24 h-4 rounded-full bg-slate-200" />
            <div className="w-36 h-6 rounded bg-slate-200" />
            <div className="w-full h-28 rounded-2xl bg-slate-100 mt-4" />
          </div>
        </div>
      </div>

      {/* Category Grid Skeleton */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="w-52 h-8 rounded-xl bg-white/80" />
          <div className="w-28 h-5 rounded-lg bg-white/80" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-[28px] p-5 h-60 border border-black/5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-2/3 h-4 rounded bg-slate-200" />
                <div className="w-1/3 h-3 rounded bg-slate-100" />
              </div>
              <div className="w-full h-32 rounded-2xl bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
