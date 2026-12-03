import React from "react";

export default function AdminLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="w-56 h-8 rounded-xl bg-white" />
          <div className="w-80 h-4 rounded-lg bg-white/70" />
        </div>
        <div className="w-36 h-10 rounded-full bg-white" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200/80 h-28 flex items-center justify-between">
            <div className="space-y-2 w-2/3">
              <div className="w-24 h-3 rounded bg-slate-200" />
              <div className="w-28 h-7 rounded bg-slate-200" />
              <div className="w-20 h-3 rounded bg-slate-100" />
            </div>
            <div className="w-12 h-12 rounded-2xl bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 h-80 space-y-4">
        <div className="w-48 h-5 rounded bg-slate-200" />
        <div className="space-y-3 pt-2">
          {[1, 2, 3, 4, 5].map((r) => (
            <div key={r} className="w-full h-10 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}
