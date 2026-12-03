import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Truck, Award } from "lucide-react";
import { getSiteContent } from "@/lib/data/content";
import { getBrands } from "@/lib/data/brands";
import { APP_CONFIG } from "@/lib/config";

export const revalidate = 0;

export default async function AboutPage() {
  const [siteContent, brands] = await Promise.all([
    getSiteContent(),
    getBrands(),
  ]);

  const about = siteContent.about_page || {
    tagline: "About Our Store",
    title: "Your Trusted Home Electronics & Appliance Partner",
    description: "Welcome to Zlaviya Store. We deliver 100% genuine home appliances, inverter air conditioners, refrigerators, deep freezers, washing machines, and LED televisions with official brand warranties across Pakistan.",
    values: [
      { title: "100% Genuine Guaranteed", description: "Every product we sell comes in original manufacturer packaging with verified serial numbers and official stamped warranty cards." },
      { title: "Official Brand Warranty", description: "Up to 10-year compressor and motor warranties honored at official brand service centers across Pakistan." },
      { title: "Safe Nationwide Delivery", description: "Careful doorstep delivery and unboxing assistance to ensure your new electronic appliance arrives in pristine factory condition." },
    ],
  };

  const brandNames = brands.length > 0 ? brands.map((b) => b.name) : ["SAMSUNG", "DAWLANCE", "HAIER", "LG", "SONY", "GREE", "ORIENT", "PHILIPS"];
  const valueIcons = [Award, ShieldCheck, Truck];

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
          <span className="text-blue-600 text-xs font-bold uppercase tracking-wider">
            {about.tagline || "About Zlaviya Store"}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            {about.title}
          </h1>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {about.description}
            </p>
          </div>

          {/* Values Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(about.values || []).map((val, idx) => {
                const Icon = valueIcons[idx % valueIcons.length];
                return (
                      <div key={idx} className="p-8 rounded-[28px] bg-white border border-black/5 shadow-sm space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                          <Icon className="w-6 h-6" />
                        </div>
                        <h3 className="text-base sm:text-lg font-black text-slate-900">{val.title}</h3>
                        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                          {val.description}
                        </p>
                      </div>
                      );
        })}
                    </div>

                            {/* Brand Partners - Professional Bento Grid */}
                            <div className="bg-white rounded-[32px] p-8 sm:p-12 text-center border border-black/5 shadow-sm space-y-6">
                              <div className="space-y-1">
                                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                                  Official Dealerships
                                </span>
                                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                  World-Class Appliance & Electronics Brands
                                </h2>
                                <p className="text-xs text-slate-500 max-w-lg mx-auto">
                                  Authorized distributor providing genuine products with official stamped manufacturer warranties.
                                </p>
                              </div>

                              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 pt-2">
                                {brandNames.map((name) => (
                                  <div
                                    key={name}
                                    className="rounded-2xl bg-[#f0f3ee] hover:bg-slate-950 hover:text-white p-4 flex items-center justify-center text-xs font-black tracking-wider uppercase text-slate-800 transition-all shadow-sm select-none"
                                  >
                                    <span>{name}</span>
            </div>
          ))}
                            </div>
                          </div>
    </div>
                      );
}
