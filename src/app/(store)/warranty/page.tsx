import React from "react";
import { getSiteContent } from "@/lib/data/content";

export const revalidate = 0;

export default async function WarrantyPage() {
  const content = await getSiteContent();
  const warranty = content.legal_warranty || {
    title: "Official Brand Warranty Policy",
    content: "All electronics and home appliances sold by Zlaviya Store are 100% brand-new, original, and covered under official manufacturer warranties.\n\n- Compressors & Inverter Motors: Covered under 10 to 12 years official company warranty cards depending on the brand (Dawlance, Haier, Gree, Samsung, etc.).\n- Parts & PCBs: Typically covered under 1 to 4 years official warranty.\n- Service Centers: Warranty claims can be registered directly with any authorized brand service center across Pakistan or through our showroom support team.",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">
        {warranty.title}
      </h1>
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm text-slate-600 text-sm leading-relaxed whitespace-pre-line">
        {warranty.content}
      </div>
    </div>
  );
}

