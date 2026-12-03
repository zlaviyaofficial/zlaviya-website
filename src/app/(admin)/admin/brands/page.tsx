import React from "react";
import { getBrands } from "@/lib/data/brands";
import BrandsClient from "./BrandsClient";

export default async function AdminBrandsPage() {
  const brands = await getBrands({ all: true });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Brand Management
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Manage authorized manufacturers (Samsung, Haier, Dawlance, Sony, etc.).
        </p>
      </div>

      <BrandsClient initialBrands={brands} />
    </div>
  );
}
