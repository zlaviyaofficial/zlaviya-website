import React from "react";
import { getAllBanners } from "@/lib/data/banners";
import BannersClient from "./BannersClient";

export default async function AdminBannersPage() {
  const banners = await getAllBanners();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Banner Management
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Control the homepage hero banner headlines, buttons, and promotional imagery.
        </p>
      </div>

      <BannersClient initialBanners={banners} />
    </div>
  );
}
