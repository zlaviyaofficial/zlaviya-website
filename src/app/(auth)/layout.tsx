import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, Award, Zap } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eaede8] flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Minimal Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Zap className="w-4 h-4 fill-current text-[#d4f868]" />
          </div>
          <div>
            <div className="text-xl font-black tracking-tight text-slate-900 leading-none">
              zlaviya<span className="text-blue-600">.</span>
            </div>
            <div className="text-[9px] tracking-widest uppercase font-bold text-slate-400 mt-0.5">
              Premium Store
            </div>
          </div>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-slate-950 text-slate-700 hover:text-white border border-black/5 text-xs font-bold shadow-sm transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Store</span>
        </Link>
      </header>

      {/* Main Split-Screen Auth Container */}
      <main className="max-w-5xl w-full mx-auto my-auto py-6">
        <div className="bg-white rounded-[32px] border border-black/5 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          {/* Left Brand Feature Panel (Deep Onyx) */}
          <div className="lg:col-span-5 bg-[#0b0f17] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6">
              <div className="inline-block px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-[10px] font-bold uppercase tracking-widest text-slate-300">
                Zlaviya Store
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight text-white">
                  Precision Appliances &amp; Genuine Electronics.
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Shop factory-sealed home appliances, inverter air conditioners, and 4K entertainment backed by official manufacturer warranties.
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-4 my-8 pt-6 border-t border-slate-800/90">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-800/80 text-blue-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Official Brand Warranties</div>
                  <div className="text-[11px] text-slate-400">Verified serials &amp; authorized service centers</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-800/80 text-[#d4f868] flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Insured Nationwide Dispatch</div>
                  <div className="text-[11px] text-slate-400">Safe doorstep delivery across Pakistan</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-800/80 text-emerald-400 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white">100% Authentic Inventory</div>
                  <div className="text-[11px] text-slate-400">Direct manufacturer-sourced appliances</div>
                </div>
              </div>
            </div>

            <div className="relative z-10 text-[11px] text-slate-500">
              © {new Date().getFullYear()} Zlaviya Store. All rights reserved.
            </div>
          </div>

          {/* Right Form Area */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-white">
            <div className="w-full max-w-md mx-auto">{children}</div>
          </div>
        </div>
      </main>

      {/* Subtle Minimal Footer Strip */}
      <footer className="max-w-5xl w-full mx-auto text-center text-[11px] text-slate-500 flex flex-wrap items-center justify-center gap-4">
        <Link href="/privacy" className="hover:text-slate-800 transition-colors">
          Privacy Policy
        </Link>
        <span className="text-slate-300">•</span>
        <Link href="/terms" className="hover:text-slate-800 transition-colors">
          Terms of Service
        </Link>
        <span className="text-slate-300">•</span>
        <Link href="/faq" className="hover:text-slate-800 transition-colors">
          Help &amp; FAQs
        </Link>
      </footer>
    </div>
  );
}
