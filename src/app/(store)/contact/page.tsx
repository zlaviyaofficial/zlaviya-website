"use client";

import React, { useActionState } from "react";
import { Phone, Mail, MapPin, Clock, MessageCircle, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useSettings } from "@/context/SettingsContext";
import { submitContactMessage } from "@/actions/contact";

export default function ContactPage() {
  const { settings } = useSettings();
  const [state, formAction, isPending] = useActionState(submitContactMessage, null);

  const storePhone = settings.store_phone;
  const storeWhatsApp = settings.store_whatsapp;
  const storeEmail = settings.store_email;
  const storeAddress = settings.store_address;
  const storeHours = settings.store_opening_hours;

  const cleanPhone = storeWhatsApp ? storeWhatsApp.replace(/[^0-9]/g, "") : null;
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        "Hello, I would like to inquire about your electronics and appliances."
      )}`
    : null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-12">
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-blue-600 text-xs font-bold uppercase tracking-wider">
          Get In Touch
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          We&apos;re Here to Assist You
        </h1>
        <p className="text-slate-500 text-sm">
          Have questions regarding appliance models, stock availability, warranties, or delivery? Reach out to our online support team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Contact Info Col */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="bg-[#182229] text-white p-8 rounded-3xl flex-1 flex flex-col justify-between space-y-8 shadow-xl">
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold">Store Contact Details</h2>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">
                  Dedicated online consultation for product recommendations, bulk orders, and nationwide shipping.
                </p>
              </div>

              <div className="space-y-5 text-sm">
                {storeAddress && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-200">Address</div>
                      <div className="text-slate-400 text-xs mt-1 leading-relaxed">
                        {storeAddress}
                      </div>
                    </div>
                  </div>
                )}

                {storePhone && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-200">Direct Phone</div>
                      <a
                        href={`tel:${storePhone.replace(/[^0-9+]/g, "")}`}
                        className="text-slate-400 text-xs mt-1 block hover:text-white"
                      >
                        {storePhone}
                      </a>
                    </div>
                  </div>
                )}

                {storeEmail && (
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-200">Email Address</div>
                      <a
                        href={`mailto:${storeEmail}`}
                        className="text-slate-400 text-xs mt-1 block hover:text-white"
                      >
                        {storeEmail}
                      </a>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/15 text-blue-400 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-200">Online Support Hours</div>
                    <div className="text-slate-400 text-xs mt-1">
                      {storeHours || "Monday – Saturday: 10:00 AM – 9:00 PM (PKT)"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct WhatsApp CTA Button or Info */}
            <div className="pt-6 border-t border-slate-700/60 space-y-3">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Instant WhatsApp Consultation</span>
                </a>
              ) : (
                <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/60 text-xs text-slate-300 leading-relaxed">
                  Use the inquiry form on the right to send us a direct message. Our team responds promptly to all product and order inquiries.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form Col */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6 flex-1">
            <h2 className="text-xl font-bold text-slate-900">Send Us an Inquiry</h2>

            {state?.ok && (
              <div className="p-4 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-2xl text-xs font-semibold flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{state.data.message}</span>
              </div>
            )}

            {state?.ok === false && (
              <div className="p-4 bg-red-50 text-red-600 border border-red-200 rounded-2xl text-xs font-semibold flex items-center gap-3">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{state.error}</span>
              </div>
            )}

            <form action={formAction} className="space-y-4">
              {/* Bot Honeypot */}
              <input
                type="text"
                name="bot_field"
                className="hidden"
                tabIndex={-1}
                autoComplete="off"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="e.g. Asif Ali"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="name@example.com"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="e.g. 0300 1234567"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    placeholder="e.g. Price inquiry for 1.5 ton Inverter AC"
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Message *
                </label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  placeholder="Tell us what you are looking for..."
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="px-8 py-3.5 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-slate-950/10 active:scale-95 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>{isPending ? "Sending Inquiry..." : "Send Message"}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
