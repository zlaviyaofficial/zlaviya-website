"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface FloatingWhatsAppProps {
  productName?: string;
}

export default function FloatingWhatsApp({ productName }: FloatingWhatsAppProps) {
  const { settings } = useSettings();

  const rawNumber = settings.store_whatsapp;
  if (!rawNumber) return null; // Cleanly hide if no WhatsApp number is configured

  const cleanPhone = rawNumber.replace(/[^0-9]/g, "");

  let message = settings.whatsapp_general_message || "Hello, I have an inquiry about your products.";
  if (productName) {
    if (settings.whatsapp_message_template) {
      message = settings.whatsapp_message_template.replace("[PRODUCT_NAME]", productName);
    } else {
      message = `Hello, I am interested in ${productName}. Please share availability and current price.`;
    }
  }

  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  return (
    <aside aria-label="WhatsApp Support" className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 flex items-center group">
      <div className="hidden md:flex items-center bg-white text-slate-800 text-xs font-semibold px-3 py-2 rounded-full shadow-lg border border-slate-100 mr-3 opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none transform translate-x-2 group-hover:translate-x-0">
        Chat with our Sales Expert
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="relative flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-green-300"
      >
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white"></span>
        </span>
        <MessageCircle className="w-8 h-8 fill-current" />
      </a>
    </aside>
  );
}
