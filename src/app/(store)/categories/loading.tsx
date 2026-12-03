import React from "react";

export default function CategoriesLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-8 animate-pulse">
      <div className="text-center space-y-3 max-w-xl mx-auto">
        <div className="w-32 h-4 rounded bg-white/80 mx-auto" />
        <div className="w-72 h-9 rounded-xl bg-white mx-auto" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="bg-white rounded-[28px] p-6 h-72 border border-black/5 flex flex-col justify-between">
            <div className="w-full h-40 rounded-2xl bg-slate-100" />
            <div className="space-y-2">
              <div className="w-1/2 h-5 rounded bg-slate-200" />
              <div className="w-3/4 h-3 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
