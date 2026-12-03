"use client";

import React, { useState } from "react";
import { Save, Check, AlertCircle, FileText, HelpCircle, ShieldCheck, Loader2, Plus, Trash2 } from "lucide-react";
import { updateSiteContent } from "@/actions/content";

interface ContentEditorFormProps {
  initialContent: Record<string, any>;
}

export default function ContentEditorForm({ initialContent }: ContentEditorFormProps) {
  // 1. Hero Badges
  const [heroBadges, setHeroBadges] = useState(
    initialContent.hero_badges || {
      warrantyTitle: "Official Brand Warranty",
      warrantySubtitle: "100% Genuine Appliances",
      discountBadge: "Special Offers",
      trustTitle: "Nationwide Trusted Retailer",
    }
  );

  // 2. Home Features
  const [homeFeatures, setHomeFeatures] = useState<Array<{ title: string; description: string; icon: string }>>(
    initialContent.home_features || [
      { title: "Genuine Warranty", description: "Direct partner with Dawlance, Samsung, Haier & Gree.", icon: "ShieldCheck" },
      { title: "Safe Fast Delivery", description: "Protected transit & doorstep delivery across Pakistan.", icon: "Truck" },
      { title: "Verified Safe Orders", description: "Direct WhatsApp and bank transfer confirmation.", icon: "Wallet" },
      { title: "WhatsApp Support", description: "Immediate quotation & stock updates via chat.", icon: "MessageCircle" },
    ]
  );

  // 3. Why Choose Us
  const [whyChooseUs, setWhyChooseUs] = useState<Array<{ step: string; title: string; description: string }>>(
    initialContent.why_choose_us || [
      { step: "01", title: "Official Brand Warranty", description: "All appliances carry official company warranty cards and genuine serials." },
      { step: "02", title: "Transparent Pricing", description: "Honest market-competitive prices with no hidden installation charges." },
      { step: "03", title: "Dedicated Support", description: "Direct WhatsApp support for product advice, sizing and quotes." },
      { step: "04", title: "Nationwide Safe Delivery", description: "Prompt logistics handling with protected transit across Pakistan." },
    ]
  );

  // 4. About Us Page
  const [aboutPage, setAboutPage] = useState(
    initialContent.about_page || {
      tagline: "Your Premier Nationwide Electronics & Appliance Store",
      title: "Decades of Quality Electronics & Honest Service",
      description:
      "Zlaviya Store is a premier appliance retailer serving customers across Pakistan. We specialize in genuine inverter air conditioners, refrigerators, deep freezers, washing machines, and LED televisions from Pakistan's most trusted manufacturers.",
      bannerTitle: "Need Appliance Advice or Bulk Quotation?",
      bannerSubtitle: "Chat with our product specialists on WhatsApp today for immediate assistance.",
    }
  );

  // 5. Legal Pages
  const [legalPrivacy, setLegalPrivacy] = useState(
    initialContent.legal_privacy || {
      title: "Privacy Policy",
      content:
      "At Zlaviya Store, we respect your privacy and are committed to protecting the personal information you share with us. We collect customer names, phone numbers, delivery addresses, and emails solely for order fulfillment, delivery logistics, and customer support. We never sell, rent, or trade your personal data with third-party marketers.",
    }
  );

  const [legalTerms, setLegalTerms] = useState(
    initialContent.legal_terms || {
      title: "Terms and Conditions",
      content:
      "By placing an order on Zlaviya Store, you agree to our standard sales policies. Orders placed online or via WhatsApp are confirmed via phone call before shipment. Prices and availability are subject to market changes without prior notice.",
    }
  );

  const [legalWarranty, setLegalWarranty] = useState(
    initialContent.legal_warranty || {
      title: "Warranty & After-Sales Policy",
      content:
      "All electrical appliances sold by Zlaviya Store come with official manufacturer warranty cards valid nationwide across Pakistan. Compressor warranties (up to 10 years on inverter compressors) and panel warranties (for LED televisions) are serviced directly by the authorized brand service centers. Zlaviya Store assists customers with warranty registration and authorized service coordinator contacts.",
    }
  );

  // 6. Help & FAQs
  const [faqs, setFaqs] = useState<Array<{ id: string; question: string; answer: string }>>(
    Array.isArray(initialContent.faqs) && initialContent.faqs.length > 0
      ? initialContent.faqs
      : [
          {
            id: "faq-1",
            question: "Are all products 100% genuine with an official brand warranty?",
            answer:
              "Yes, every electronic item and home appliance at Zlaviya Store is 100% brand-new, factory-sealed, and includes an official manufacturer warranty card valid at authorized brand service centers nationwide.",
          },
          {
            id: "faq-2",
            question: "Do I need to create an account or sign up to place an order?",
            answer:
              "No. Guest checkout is available for all customers. You can browse, add products to your cart, and complete your order directly without signing up.",
          },
          {
            id: "faq-3",
            question: "What payment methods do you accept?",
            answer:
              "We accept Direct Online Bank Transfer and Direct WhatsApp Order Confirmation. After placing your order, our team verifies stock availability and shares official bank transfer details securely prior to dispatch.",
          },
          {
            id: "faq-4",
            question: "How long does delivery take across Pakistan and internationally?",
            answer:
              "Deliveries to major cities in Pakistan typically take 2–4 working days, while nationwide deliveries take 3–6 working days via insured logistics. For international shipping inquiries, contact our support team via WhatsApp or the Contact page.",
          },
          {
            id: "faq-5",
            question: "What should I do if a product arrives damaged in transit?",
            answer:
              "All appliances are shipped with heavy-duty protective packaging. Please inspect the outer carton upon arrival and record a short unboxing video. Report any transit damage within 24 hours for a prompt replacement or claim resolution.",
          },
          {
            id: "faq-6",
            question: "Are inverter appliances compatible with local voltage and UPS/solar setups?",
            answer:
              "Yes. Our inverter air conditioners, refrigerators, and washing machines are built for 220V–240V / 50Hz grids with low-voltage startup protection and energy-saving operation suitable for UPS and solar power systems.",
          },
          {
            id: "faq-7",
            question: "How do I claim my warranty or arrange appliance installation?",
            answer:
              "Each appliance comes with a serial-numbered manufacturer warranty card inside the box. Official brand technicians handle installation and warranty service directly—our support team is also happy to help coordinate service visits.",
          },
          {
            id: "faq-8",
            question: "How can I track or modify my order after placing it?",
            answer:
              "Once your order is submitted, you receive a unique order reference number (e.g. ZS-1001). Message us via WhatsApp or the Contact page with your order number for real-time tracking or modifications before shipment.",
          },
        ]
  );

  const handleAddFaq = () => {
    setFaqs([
      ...faqs,
      { id: `faq-${Date.now()}`, question: "", answer: "" },
    ]);
  };

  const handleRemoveFaq = (index: number) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const payload = {
        hero_badges: heroBadges,
        home_features: homeFeatures,
        why_choose_us: whyChooseUs,
        about_page: aboutPage,
        legal_privacy: legalPrivacy,
        legal_terms: legalTerms,
        legal_warranty: legalWarranty,
        faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      };

      const res = await updateSiteContent(payload);
      if (!res.ok) throw new Error(res.error || "Failed to update site content");

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message || "Failed to save content");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Site Content & Marketing Copy (CMS)
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Modify home page trust badges, value propositions, about page story, and legal policy pages dynamically.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-slate-950/10 active:scale-95 transition-all shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{loading ? "Publishing Changes..." : "Publish Content"}</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>Site content updated successfully! The storefront pages will render your new copy immediately.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SECTION 1: Hero Trust Badges */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Hero Banner Highlights & Trust Badges</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Warranty Badge Title
            </label>
            <input
              type="text"
              value={heroBadges.warrantyTitle || ""}
              onChange={(e) => setHeroBadges({ ...heroBadges, warrantyTitle: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Warranty Badge Subtitle
            </label>
            <input
              type="text"
              value={heroBadges.warrantySubtitle || ""}
              onChange={(e) => setHeroBadges({ ...heroBadges, warrantySubtitle: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Discount / Promo Pill
            </label>
            <input
              type="text"
              value={heroBadges.discountBadge || ""}
              onChange={(e) => setHeroBadges({ ...heroBadges, discountBadge: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Store Trust Subtitle
            </label>
            <input
              type="text"
              value={heroBadges.trustTitle || ""}
              onChange={(e) => setHeroBadges({ ...heroBadges, trustTitle: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: Home Feature Cards */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Home Feature Cards (Why Shop With Us)</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {homeFeatures.map((f, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Feature #{idx + 1}</span>
              <input
                type="text"
                placeholder="Title"
                value={f.title}
                onChange={(e) => {
                  const copy = [...homeFeatures];
                  copy[idx].title = e.target.value;
                  setHomeFeatures(copy);
                }}
                className="w-full text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <textarea
                rows={2}
                placeholder="Description"
                value={f.description}
                onChange={(e) => {
                  const copy = [...homeFeatures];
                  copy[idx].description = e.target.value;
                  setHomeFeatures(copy);
                }}
                className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 3: Why Choose Us (Steps) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-blue-600" />
          <span>Value Proposition Steps</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {whyChooseUs.map((w, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <span className="text-xs font-black text-blue-600 font-mono">Step {w.step}</span>
              <input
                type="text"
                value={w.title}
                onChange={(e) => {
                  const copy = [...whyChooseUs];
                  copy[idx].title = e.target.value;
                  setWhyChooseUs(copy);
                }}
                className="w-full text-xs font-bold px-3 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <textarea
                rows={2}
                value={w.description}
                onChange={(e) => {
                  const copy = [...whyChooseUs];
                  copy[idx].description = e.target.value;
                  setWhyChooseUs(copy);
                }}
                className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 4: About Page */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <span>About Us Page Story & CTA</span>
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Story Tagline
          </label>
          <input
            type="text"
            value={aboutPage.tagline || ""}
            onChange={(e) => setAboutPage({ ...aboutPage, tagline: e.target.value })}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Main Headline Title
          </label>
          <input
            type="text"
            value={aboutPage.title || ""}
            onChange={(e) => setAboutPage({ ...aboutPage, title: e.target.value })}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Narrative Description
          </label>
          <textarea
            rows={4}
            value={aboutPage.description || ""}
            onChange={(e) => setAboutPage({ ...aboutPage, description: e.target.value })}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bottom Banner Title
            </label>
            <input
              type="text"
              value={aboutPage.bannerTitle || ""}
              onChange={(e) => setAboutPage({ ...aboutPage, bannerTitle: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bottom Banner Subtitle
            </label>
            <input
              type="text"
              value={aboutPage.bannerSubtitle || ""}
              onChange={(e) => setAboutPage({ ...aboutPage, bannerSubtitle: e.target.value })}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>
      </div>

      {/* SECTION 5: Legal Policies */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          <span>Legal & Policy Pages Content</span>
        </h2>

        {/* Privacy Policy */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Privacy Policy Text (/privacy)
          </label>
          <textarea
            rows={4}
            value={legalPrivacy.content || ""}
            onChange={(e) => setLegalPrivacy({ ...legalPrivacy, content: e.target.value })}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Terms of Service */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Terms of Service (/terms)
          </label>
          <textarea
            rows={4}
            value={legalTerms.content || ""}
            onChange={(e) => setLegalTerms({ ...legalTerms, content: e.target.value })}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        {/* Warranty Policy */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Warranty Policy (/warranty)
          </label>
          <textarea
            rows={4}
            value={legalWarranty.content || ""}
            onChange={(e) => setLegalWarranty({ ...legalWarranty, content: e.target.value })}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* SECTION 6: Help & FAQs Manager */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
          <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-blue-600" />
            <span>Help & FAQs Manager (/faq)</span>
          </h2>
          <button
            type="button"
            onClick={handleAddFaq}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add New FAQ</span>
          </button>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={faq.id || idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase">FAQ #{idx + 1}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveFaq(idx)}
                  className="text-slate-400 hover:text-red-500 p-1 transition-colors"
                  title="Remove FAQ"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                placeholder="Question..."
                value={faq.question}
                onChange={(e) => {
                  const updated = [...faqs];
                  updated[idx].question = e.target.value;
                  setFaqs(updated);
                }}
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold bg-white"
              />
              <textarea
                rows={2}
                placeholder="Answer..."
                value={faq.answer}
                onChange={(e) => {
                  const updated = [...faqs];
                  updated[idx].answer = e.target.value;
                  setFaqs(updated);
                }}
                className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

