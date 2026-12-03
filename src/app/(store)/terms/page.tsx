import React from "react";
import { getSiteContent } from "@/lib/data/content";

export const revalidate = 0;

export default async function TermsPage() {
  const content = await getSiteContent();
  const terms = content.legal_terms || {
    title: "Terms & Conditions",
    content: "Welcome to Zlaviya Store. By accessing this website and placing orders, you agree to comply with our purchase terms.\n\n1. Pricing & Availability: All product prices are stated in PKR and subject to current stock levels. We reserve the right to verify pricing before shipment.\n2. Delivery: Secure nationwide delivery is available across Pakistan. Orders are confirmed directly with customers via WhatsApp or telephone prior to dispatch.\n3. Orders: Order placement constitutes a request to purchase. Payment options include direct online bank transfer and WhatsApp order arrangement.",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">
        {terms.title}
      </h1>
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm text-slate-600 text-sm leading-relaxed whitespace-pre-line">
        {terms.content}
      </div>
    </div>
  );
}

