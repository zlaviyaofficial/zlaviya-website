import React from "react";
import { getSiteContent } from "@/lib/data/content";

export const revalidate = 0;

export default async function PrivacyPage() {
  const content = await getSiteContent();
  const privacy = content.legal_privacy || {
    title: "Privacy Policy",
    content: "At Zlaviya Store, we respect your privacy and are committed to protecting your personal data. When you place an order or contact us, we collect necessary contact information (name, address, telephone, email) strictly to fulfill your orders, process delivery, and provide customer support.\n\nWe do not sell, rent, or trade your personal information to third parties. All online interactions and transactions are secured.",
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <h1 className="text-3xl font-black text-slate-900 tracking-tight">
        {privacy.title}
      </h1>
      <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm text-slate-600 text-sm leading-relaxed whitespace-pre-line">
        {privacy.content}
      </div>
    </div>
  );
}

