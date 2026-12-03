"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Zap,
  Phone,
  Mail,
  MapPin,
  Clock,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useSettings } from "@/context/SettingsContext";

interface FooterProps {
  categories?: any[];
}

export default function Footer({ categories = [] }: FooterProps) {
  const { settings } = useSettings();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setSubscribed(false);
        setEmail("");
      }, 4000);
    }
  };

  const storePhone = settings.store_phone;
  const storeEmail = settings.store_email;
  const storeAddress = settings.store_address;
  const storeHours = settings.store_opening_hours;

  return (
    <footer className="bg-[#0b0f17] text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        {/* Top Newsletter & Brand Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-12 border-b border-slate-800">
          <div className="space-y-2">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-white shadow-md">
                <Zap className="w-5 h-5 fill-current text-[#d4f868]" />
              </div>
              <div className="text-2xl font-black tracking-tight text-white leading-none">
                {settings.store_name ? (
                  <>
                    {settings.store_name.split(" ")[0]}
                    <span className="text-blue-500"> {settings.store_name.split(" ").slice(1).join(" ") || "Store"}</span>
                  </>
                ) : (
                  <>
                    zlaviya<span className="text-blue-500">.</span>
                  </>
                )}
              </div>
            </Link>
            <p className="text-slate-400 text-xs sm:text-sm max-w-md">
              {settings.store_tagline || "Your premier destination for high-end home appliances, inverter air conditioners, and kitchen tech."}
            </p>
          </div>

          {/* Newsletter Input Box */}
          <div className="w-full max-w-md">
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-2">
              Subscribe to Newsletter
            </div>
            {subscribed ? (
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold py-2.5 px-4 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                <span>Thank you for subscribing to Zlaviya Store!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative flex items-center">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-900 text-xs text-white placeholder-slate-500 rounded-full pl-5 pr-14 py-3 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="absolute right-1.5 w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-all shadow-md active:scale-95"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 4-Column Link Matrix */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-slate-800 text-xs">
          {/* Col 1: Explore Store */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-xs uppercase tracking-wider">
              Explore Store
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link href="/" className="hover:text-blue-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-blue-400 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="hover:text-blue-400 transition-colors">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-blue-400 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-400 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2: Customer Care */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-xs uppercase tracking-wider">
              Customer Care
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link href="/account" className="hover:text-blue-400 transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-blue-400 transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-blue-400 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-blue-400 transition-colors">
                  Help & FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Popular Categories */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-xs uppercase tracking-wider">
              Top Departments
            </h4>
            <ul className="space-y-2 text-slate-400">
              {categories && categories.length > 0 ? (
                categories.slice(0, 5).map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/shop?category=${c.slug}`}
                      className="hover:text-blue-400 transition-colors"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))
              ) : (
                <>
                  <li>
                    <Link href="/shop?category=air-conditioners" className="hover:text-blue-400 transition-colors">
                      Air Conditioners
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=refrigerators" className="hover:text-blue-400 transition-colors">
                      Refrigerators
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=led-tv" className="hover:text-blue-400 transition-colors">
                      LED TVs
                    </Link>
                  </li>
                  <li>
                    <Link href="/shop?category=washing-machines" className="hover:text-blue-400 transition-colors">
                      Washing Machines
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Col 4: Contact & Support */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-xs uppercase tracking-wider">
              Contact & Support
            </h4>
            <ul className="space-y-2.5 text-slate-400">
              {storePhone && (
                <li className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>{storePhone}</span>
                </li>
              )}
              {storeEmail && (
                <li className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>{storeEmail}</span>
                </li>
              )}
              {storeAddress && (
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                  <span>{storeAddress}</span>
                </li>
              )}
              {storeHours && (
                <li className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span>{storeHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Sub-bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 pt-2">
          <div>
            © {new Date().getFullYear()} {settings.store_name || "Zlaviya Store"}. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-slate-400">
              <ShieldCheck className="w-4 h-4 text-blue-500" />
              100% Official Brand Warranty
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
