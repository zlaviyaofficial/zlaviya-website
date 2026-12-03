import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingBag,
  ArrowUpRight,
  Clock,
  ShieldCheck,
  CheckCircle,
  Truck,
  Zap,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import CountdownTimer from "@/components/home/CountdownTimer";
import { getCategories } from "@/lib/data/categories";
import {
  getFeaturedProducts,
  getBestSellers,
  getNewArrivals,
  getOffers,
} from "@/lib/data/products";
import {
  getHeroBanner,
  getPromoMiddleBanner,
  getPromoBottomBanner,
} from "@/lib/data/banners";
import { getStoreSettings } from "@/lib/data/settings";
import { formatPrice } from "@/lib/utils";
import { APP_CONFIG } from "@/lib/config";

export const revalidate = 0;

export default async function HomePage() {
  const [
    categories,
    featuredProducts,
    bestSellers,
    newArrivals,
    offers,
    heroBanner,
    promoMiddleBanner,
    promoBottomBanner,
    settings,
  ] = await Promise.all([
    getCategories(),
    getFeaturedProducts(16),
    getBestSellers(4),
    getNewArrivals(3),
    getOffers(8),
    getHeroBanner(),
    getPromoMiddleBanner(),
    getPromoBottomBanner(),
    getStoreSettings(),
  ]);

  const whatsappNumber = settings.store_whatsapp;

  // Fully dynamic slices from Admin CMS
  const displayCategories = categories;
  const todayDealsRow1 = featuredProducts.slice(0, 8);
  const todayDealsRow2 =
    featuredProducts.length >= 12
      ? featuredProducts.slice(8, 16)
      : offers.slice(0, 8);
  const displayNewArrivals = newArrivals.slice(0, 3);

  // Dynamic banner images with clean fallbacks
  const heroImage = heroBanner?.imageUrl || heroBanner?.image;
  const flashSaleImage = promoBottomBanner?.imageUrl || promoBottomBanner?.image;
  const promoMiddleImage = promoMiddleBanner?.imageUrl || promoMiddleBanner?.image;

  // Top categories for the highlight bento pod
  const highlightCategories = displayCategories.slice(0, 4);

  return (
    <div className="w-full min-h-screen text-slate-800 space-y-10 sm:space-y-14 py-4 pb-20">
      {/* ========================================================
          1. LUXURY BENTO HERO GRID (Inspired by Reference Design)
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4">
        {/* Bento Top Cluster */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Main Large Bento Card (~8 of 12 cols) */}
          <div className="lg:col-span-8 bg-white rounded-[32px] p-6 sm:p-10 lg:p-12 shadow-sm border border-black/5 relative overflow-hidden flex flex-col justify-between min-h-[460px] lg:min-h-[500px] group">
            {/* Subtle soft backdrop gradient */}
            <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-50/60 rounded-full blur-3xl pointer-events-none" />

            {/* Top Pill Chip */}
            <div className="relative z-10 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f0f3ee] text-xs font-bold text-slate-700 tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>{heroBanner?.subtitle || settings.hero_subtitle || "Official Brand Dealership"}</span>
              </span>

              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-widest hidden sm:block">
                Winter Season 2026 • Pakistan
              </span>
            </div>

            {/* Main Visual & Content split */}
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center my-6">
              <div className="md:col-span-7 space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-[1.08]">
                  {heroBanner?.title || settings.hero_title || "Modern Smart Living."}
                </h1>

                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed max-w-sm">
                  {heroBanner?.description || "Explore authentic inverter appliances, 4K LED TVs, and premium kitchen tech backed by official warranties."}
                </p>

                {/* Iconic Lime Pill Button with Circular Badge (Reference Design Signature) */}
                <div className="pt-4">
                  <Link
                    href={heroBanner?.buttonUrl || "/shop"}
                    className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#d4f868] hover:bg-[#c2ea40] text-slate-950 font-extrabold text-xs sm:text-sm shadow-sm transition-all active:scale-95 group/btn"
                  >
                    <span>{heroBanner?.buttonText || "View All Products"}</span>
                    <span className="w-7 h-7 rounded-full bg-slate-950 text-white flex items-center justify-center group-hover/btn:rotate-45 transition-transform duration-200">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </Link>
                </div>
              </div>

              {/* Showcase Product Image Floating */}
              {heroImage && (
                <div className="md:col-span-5 relative h-56 sm:h-72 lg:h-80 flex items-center justify-center">
                  <Image
                    src={heroImage}
                    alt={heroBanner?.title || "Hero Showcase Product"}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-contain filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.12)] group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              )}
            </div>

            {/* Bottom Trust Ticker */}
            <div className="relative z-10 flex items-center justify-between text-xs text-slate-500 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-4 sm:gap-6">
                <span className="flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  100% Brand Warranty
                </span>
                <span className="flex items-center gap-1.5 font-medium">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  Nationwide Dispatch
                </span>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 text-slate-400 text-[11px]">
                <Clock className="w-3.5 h-3.5" />
                <span>24/7 Verified Ordering</span>
              </div>
            </div>
          </div>

          {/* Right Column Bento Stack (~4 of 12 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-5">
            {/* Top Card: Popular Categories & Quick Features */}
            <div className="bg-white rounded-[28px] p-6 shadow-sm border border-black/5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Quick Access
                  </span>
                  {/* Subtle color dots from the reference design */}
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                  </div>
                </div>

                <h3 className="text-base font-black text-slate-900 tracking-tight mb-2">
                  Popular Categories
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Quickly jump into top departments in high demand.
                </p>

                <div className="flex flex-wrap gap-2">
                  {highlightCategories.map((cat: any) => (
                    <Link
                      key={cat.id}
                      href={`/shop?category=${cat.slug}`}
                      className="px-3 py-1.5 rounded-full bg-[#f0f3ee] hover:bg-slate-200 text-xs font-semibold text-slate-700 transition-colors"
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Card: Flash Deal Spotlight with Circular Arrow Button */}
            {promoBottomBanner?.isActive !== false && (
              <div className="bg-white rounded-[28px] p-6 shadow-sm border border-black/5 flex-1 flex flex-col justify-between relative overflow-hidden group">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">
                      {promoBottomBanner?.subtitle || "Special Offer"}
                    </span>
                    <h3 className="text-lg font-black text-slate-900 tracking-tight mt-2">
                      {promoBottomBanner?.title || "UPTO 40% OFF"}
                    </h3>
                    <p className="text-xs text-slate-500 max-w-[200px] mt-1">
                      {promoBottomBanner?.description || "Seasonal discounts on genuine appliances."}
                    </p>
                  </div>

                  {/* Circular Arrow Button (Reference Signature) */}
                  <Link
                    href={promoBottomBanner?.buttonUrl || "/shop"}
                    className="w-9 h-9 rounded-full bg-slate-950 hover:bg-black text-white flex items-center justify-center transition-all group-hover:scale-105 active:scale-95 shrink-0"
                    aria-label="View deal"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>

                {flashSaleImage && (
                  <div className="relative w-full h-36 mt-4 flex items-center justify-center">
                    <Image
                      src={flashSaleImage}
                      alt={promoBottomBanner?.title || "Flash Sale"}
                      fill
                      sizes="260px"
                      className="object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bento Bottom Row (3 Floating Pods Inspired by Reference Layout) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">
          {/* Pod 1: Catalog Volume Pod */}
          <div className="bg-white rounded-[28px] p-6 shadow-sm border border-black/5 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Full Collection
              </span>
              <div className="text-lg font-black text-slate-900">
                400+ Genuine Appliances
              </div>
              <p className="text-xs text-slate-500">
                Inverters, LEDs, Refrigerators & more.
              </p>
            </div>
            <Link
              href="/shop"
              className="w-9 h-9 rounded-full bg-[#f0f3ee] hover:bg-slate-200 text-slate-800 flex items-center justify-center transition-colors shrink-0"
              aria-label="Browse catalog"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Pod 2: Verified Trust & Warranty */}
          <div className="bg-white rounded-[28px] p-6 shadow-sm border border-black/5 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-xs font-black text-slate-900">4.9 / 5.0 Rating</span>
              </div>
              <div className="text-base font-black text-slate-900">
                Authorized Brand Dealer
              </div>
              <p className="text-xs text-slate-500">
                Direct official warranty cards included.
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          {/* Pod 3: Fast Dispatch Nationwide */}
          <div className="bg-white rounded-[28px] p-6 shadow-sm border border-black/5 flex items-center justify-between sm:col-span-2 lg:col-span-1">
            <div className="space-y-1">
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                Safe Logistics
              </span>
              <div className="text-base font-black text-slate-900">
                Express Doorstep Delivery
              </div>
              <p className="text-xs text-slate-500">
                Careful insured transit across Pakistan.
              </p>
            </div>
            <div className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          2. SHOP BY CATEGORY (Dynamic Bento Pods from Admin)
          ======================================================== */}
      {displayCategories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Winter Essentials &amp; Departments
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/categories"
              className="text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-600 flex items-center gap-1 transition-colors"
            >
              <span>All Categories</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {displayCategories.slice(0, 8).map((cat: any) => {
              const catImage =
                cat.thumbnailImage ||
                cat.coverImage ||
                cat.thumbnail_image_url ||
                cat.image ||
                APP_CONFIG.defaultPlaceholderImage;

              return (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="group bg-white rounded-[28px] p-5 border border-black/5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between min-h-[240px]"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                        {cat.name}
                      </h3>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {cat._count?.products || 0} Products
                      </span>
                    </div>

                    {/* Circular Arrow Badge */}
                    <span className="w-7 h-7 rounded-full bg-[#f0f3ee] group-hover:bg-slate-950 group-hover:text-white text-slate-700 flex items-center justify-center transition-all">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {/* Soft Grey Image Pedestal */}
                  <div className="relative w-full h-32 my-3 rounded-2xl bg-[#f0f3ee] flex items-center justify-center overflow-hidden">
                    <Image
                      src={catImage}
                      alt={cat.name}
                      fill
                      sizes="220px"
                      className="object-contain p-3 group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>

                  <div className="text-[11px] font-bold text-slate-500 group-hover:text-blue-600 transition-colors flex items-center justify-between">
                    <span>Explore Department</span>
                    <span>→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================
          3. TODAY'S GREAT DEALS (Row 1: Dynamic Products)
          ======================================================== */}
      {todayDealsRow1.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Winter Season &bull; Pakistan
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {settings.featured_section_title || "Winter Season Collection"}
              </h2>
            </div>
            <Link
              href="/shop?sort=popular"
              className="text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-600 flex items-center gap-1 group transition-colors"
            >
              <span>View All</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {todayDealsRow1.map((product: any) => (
              <ProductCard
                key={product.id}
                product={product as any}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}

      {/* ========================================================
          4. PROMO MIDDLE BANNER (Onyx Bento Countdown Deal)
          ======================================================== */}
      {promoMiddleBanner?.isActive !== false && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="rounded-[32px] p-8 sm:p-12 text-white relative overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl group">
            {/* Subtle radial glow */}
            <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-bold uppercase tracking-wider">
                    {promoMiddleBanner?.subtitle || "Deal of the Week"}
                  </span>
                </div>

                <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                  {promoMiddleBanner?.title || "Exclusive Home Appliances Collection"}
                </h3>

                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-md">
                  {promoMiddleBanner?.description || "Upgrade your everyday with premium energy-efficient appliances with official warranty."}
                </p>

                {/* Lime Pill Button */}
                <div className="pt-2">
                  <Link
                    href={promoMiddleBanner?.buttonUrl || "/shop"}
                    className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#d4f868] hover:bg-[#c2ea40] text-slate-950 font-extrabold text-xs sm:text-sm shadow-xl transition-all active:scale-95 group/btn"
                  >
                    <span>{promoMiddleBanner?.buttonText || "Shop Collection"}</span>
                    <span className="w-7 h-7 rounded-full bg-slate-950 text-white flex items-center justify-center group-hover/btn:rotate-45 transition-transform duration-200">
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </Link>
                </div>

                {settings.show_countdown_timer !== "false" && (
                  <div className="pt-2">
                    <CountdownTimer
                      initialDays={Number(settings.countdown_days) || 1}
                      initialHours={Number(settings.countdown_hours) || 11}
                      initialMinutes={Number(settings.countdown_minutes) || 38}
                      initialSeconds={57}
                    />
                  </div>
                )}
              </div>

              {promoMiddleImage && (
                <div className="lg:col-span-5 relative flex items-center justify-center">
                  <div className="relative w-72 h-72 sm:w-96 sm:h-96">
                    <Image
                      src={promoMiddleImage}
                      alt={promoMiddleBanner?.title || "Appliances Collection"}
                      fill
                      className="object-contain filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.8)]"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          5. GREAT DEALS (Row 2: Dynamic Products)
          ======================================================== */}
      {todayDealsRow2.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {todayDealsRow2.map((product: any) => (
              <ProductCard
                key={product.id}
                product={product as any}
                whatsappNumber={whatsappNumber}
              />
            ))}
          </div>
        </section>
      )}

      {/* ========================================================
          6. NEW ARRIVAL PRODUCTS (Bento Card Container)
          ======================================================== */}
      {displayNewArrivals.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="bg-white p-8 sm:p-12 rounded-[32px] border border-black/5 shadow-sm space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                  Just In
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  New Arrival Products
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Explore the latest genuine additions to our electronics & home appliance catalog.
                </p>
              </div>

              <Link
                href="/shop?sort=new"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm transition-all active:scale-95 shrink-0"
              >
                <span>Explore All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {displayNewArrivals.map((prod: any) => {
                const img =
                  prod.images?.[0]?.url || prod.primaryImage || APP_CONFIG.defaultPlaceholderImage;
                return (
                  <div
                    key={prod.id}
                    className="bg-[#f0f3ee] rounded-[24px] p-5 space-y-3 group hover:bg-white hover:shadow-xl transition-all duration-300 flex flex-col justify-between border border-transparent hover:border-black/5"
                  >
                    <div>
                      <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white mb-3">
                        <Image
                          src={img}
                          alt={prod.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>

                      <div className="text-[10px] text-blue-600 font-bold uppercase tracking-wider">
                        {prod.category?.name || "New Arrival"}
                      </div>

                      <Link
                        href={`/product/${prod.slug}`}
                        className="block font-bold text-sm text-slate-900 hover:text-blue-600 transition-colors line-clamp-1 mt-1"
                      >
                        {prod.name}
                      </Link>

                      <div className="flex items-center gap-1 text-amber-500 text-xs mt-1.5">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span className="text-[11px] font-bold text-slate-700">5.0 (Genuine)</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                      <div>
                        <div className="text-base font-black text-slate-900">
                          {formatPrice(prod.salePrice || prod.price)}
                        </div>
                        {prod.salePrice && prod.salePrice < prod.price && (
                          <div className="text-[11px] text-slate-400 line-through">
                            {formatPrice(prod.price)}
                          </div>
                        )}
                      </div>

                      <Link
                        href={`/product/${prod.slug}`}
                        className="w-8 h-8 rounded-full bg-slate-950 hover:bg-black text-white flex items-center justify-center transition-all active:scale-95"
                        aria-label="View product"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================
          7. NEWSLETTER SECTION (Ceramic White Capsule Pod)
          ======================================================== */}
      {settings.show_newsletter_section !== "false" && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="relative py-14 px-6 sm:px-12 bg-white rounded-[32px] border border-black/5 shadow-sm overflow-hidden text-center">
            <div className="relative z-10 max-w-xl mx-auto space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-wider">
                <CheckCircle className="w-3.5 h-3.5" />
                Stay Updated
              </span>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
                {settings.newsletter_title || "Discover Modern Appliances with Zlaviya Store!"}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {settings.newsletter_subtitle || "Subscribe to receive special promotions, flash discounts, and new appliance release announcements."}
              </p>

              <form
                action="#"
                className="mt-6 flex items-center justify-center max-w-md mx-auto relative shadow-sm rounded-full overflow-hidden border border-slate-200 bg-[#f0f3ee] p-1"
              >
                <input
                  type="email"
                  placeholder="Enter your email address..."
                  required
                  className="w-full pl-5 pr-14 py-3 text-xs sm:text-sm text-slate-800 bg-transparent placeholder-slate-400 outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="w-9 h-9 rounded-full bg-slate-950 hover:bg-black text-white flex items-center justify-center transition-colors shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
