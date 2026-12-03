import React from "react";

export default function ShopLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 animate-pulse">
      <div className="w-56 h-4 rounded bg-white/80" />
      <div className="bg-white rounded-[32px] p-8 border border-black/5 h-36 flex flex-col justify-center space-y-3">
        <div className="w-64 h-8 rounded-xl bg-slate-200" />
        <div className="w-96 h-4 rounded-lg bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-3 bg-white rounded-[28px] p-6 border border-black/5 h-96 space-y-4">
          <div className="w-32 h-5 rounded bg-slate-200" />
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="w-full h-7 rounded-xl bg-slate-100" />
          ))}
        </div>
        <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-[28px] p-5 h-80 border border-black/5 flex flex-col justify-between">
              <div className="w-full h-44 rounded-2xl bg-slate-100" />
              <div className="space-y-2">
                <div className="w-1/3 h-3 rounded bg-slate-100" />
                <div className="w-4/5 h-4 rounded bg-slate-200" />
                <div className="w-1/2 h-5 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
