import React from "react";
import { getFaqs } from "@/lib/data/reviews";
import { getSiteContent } from "@/lib/data/content";
import { HelpCircle, ChevronDown } from "lucide-react";

export const revalidate = 0;

const DEFAULT_RESEARCHED_FAQS = [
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
      "No. Guest checkout is available for all customers. You can browse, add products to your cart, and complete your order directly without signing up. Creating an account is completely optional if you wish to save your wishlist or view past orders.",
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
      "Deliveries to major cities in Pakistan typically take 2–4 working days, while nationwide deliveries take 3–6 working days via insured logistics. For international shipping inquiries, please contact our support team via WhatsApp or the Contact page for custom freight quotes.",
  },
  {
    id: "faq-5",
    question: "What should I do if a product arrives damaged in transit?",
    answer:
      "All appliances are shipped with heavy-duty protective packaging. We recommend inspecting the outer carton upon arrival and recording a short unboxing video. If any transit damage occurs, report it to our support team within 24 hours with photos/video for a prompt replacement or claim resolution.",
  },
  {
    id: "faq-6",
    question: "Are inverter appliances compatible with local voltage and UPS/solar setups?",
    answer:
      "Yes. Our inverter air conditioners, refrigerators, and washing machines are built for 220V–240V / 50Hz grids with low-voltage startup protection and energy-efficient operation suitable for UPS and solar power systems.",
  },
  {
    id: "faq-7",
    question: "How do I claim my warranty or arrange appliance installation?",
    answer:
      "Each appliance comes with a serial-numbered manufacturer warranty card inside the box. Official brand technicians handle installation and warranty service directly—our support team is also happy to help coordinate service visits for you.",
  },
  {
    id: "faq-8",
    question: "How can I track or modify my order after placing it?",
    answer:
      "Once your order is submitted, you receive a unique order reference number (e.g. ZS-1001). You can message us via WhatsApp or the Contact page with your order number for real-time dispatch tracking or modifications before shipment.",
  },
];

export default async function FAQPage() {
  const [dbFaqs, siteContent] = await Promise.all([getFaqs(), getSiteContent()]);
  const cmsFaqs = Array.isArray(siteContent.faqs) && siteContent.faqs.length > 0 ? siteContent.faqs : null;
  const faqs = cmsFaqs || (dbFaqs && dbFaqs.length > 0 ? dbFaqs : DEFAULT_RESEARCHED_FAQS);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center space-y-2">
        <span className="text-blue-600 text-xs font-bold uppercase tracking-wider">
          Help & Support Center
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-slate-500 text-sm max-w-lg mx-auto">
          Find clear answers regarding official brand warranties, payment methods, nationwide & international delivery, and order tracking.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq: any, idx: number) => (
          <details
            key={faq.id || idx}
            className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm transition-all open:ring-2 open:ring-blue-600/20"
          >
            <summary className="font-bold text-slate-800 text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-4">
              <span className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-blue-600 shrink-0" />
                {faq.question}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0" />
            </summary>
            <div className="mt-3 pt-3 border-t border-slate-100 text-slate-600 text-xs sm:text-sm leading-relaxed pl-8">
              {faq.answer}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
