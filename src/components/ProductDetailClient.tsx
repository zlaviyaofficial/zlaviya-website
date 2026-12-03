"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Heart,
  ShoppingBag,
  MessageCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
  Check,
  Star,
  Share2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useSettings } from "@/context/SettingsContext";

interface ProductDetailClientProps {
  product: any;
  whatsappNumber?: string;
}

export default function ProductDetailClient({
  product,
  whatsappNumber,
}: ProductDetailClientProps) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { settings } = useSettings();

  const targetPhone = whatsappNumber || settings.store_whatsapp;

  const images =
    product.images && product.images.length > 0
      ? product.images.map((i: any) => i.url)
      : ["/placeholder.png"];

  const [activeImage, setActiveImage] = useState(images[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent =
    product.discount ||
    (hasDiscount ? Math.round(((product.price - product.salePrice) / product.price) * 100) : null);

  const effectivePrice = hasDiscount ? product.salePrice : product.price;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const cleanPhone = targetPhone ? targetPhone.replace(/[^0-9]/g, "") : null;
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      `Hello, I am interested in ${product.name} (SKU: ${product.sku || "N/A"}). Please confirm current price of ${formatPrice(effectivePrice, settings.store_currency)} and delivery schedule.`
    )}`
    : null;

  const rating = product.avgRating;
  const reviewsCount = product.reviewCount || 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
      {/* ================= Left: Image Gallery ================= */}
      <div className="lg:col-span-6 space-y-4">
        {/* Main Display Image */}
        <div className="relative w-full aspect-square rounded-3xl bg-white border border-slate-200/80 p-6 flex items-center justify-center overflow-hidden shadow-sm">
          {hasDiscount && (
            <span className="absolute top-4 left-4 z-10 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
              {discountPercent}% OFF
            </span>
          )}

          <div className="relative w-full h-full">
            <Image
              src={activeImage}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {images.map((img: string, index: number) => (
              <button
                key={index}
                onClick={() => setActiveImage(img)}
                className={`relative w-20 h-20 rounded-xl bg-white border-2 p-1 overflow-hidden shrink-0 transition-all ${activeImage === img ? "border-blue-600 shadow-md" : "border-slate-200 hover:border-slate-300"
                  }`}
              >
                <Image
                  src={img}
                  alt={`Thumbnail ${index + 1}`}
                  fill
                  sizes="80px"
                  className="object-contain"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================= Right: Product Info & Actions ================= */}
      <div className="lg:col-span-6 space-y-6">
        {/* Brand & Category badges */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider">
              {product.brand?.name || "Genuine Brand"}
            </span>
            <span className="text-xs text-blue-600 font-semibold">
              {product.category?.name}
            </span>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            SKU: <span className="text-slate-700 font-bold">{product.sku || "N/A"}</span>
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {product.name}
        </h1>

        {/* Real Rating & Stock */}
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            {rating && reviewsCount > 0 ? (
              <>
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < Math.round(rating) ? "fill-current" : "text-slate-200"
                        }`}
                    />
                  ))}
                </div>
                <span className="text-slate-700 font-bold ml-1">{rating.toFixed(1)}</span>
                <span className="text-slate-400">({reviewsCount} reviews)</span>
              </>
            ) : (
              <span className="text-slate-400">No customer reviews yet</span>
            )}
          </div>

          <span className="text-slate-300">|</span>

          <div>
            {product.stock > 0 ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> In Stock ({product.stock} units)
              </span>
            ) : (
              <span className="text-red-500 font-bold">Out of Stock</span>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-baseline gap-4">
          <div className="text-3xl font-black text-slate-900">
            {formatPrice(effectivePrice, settings.store_currency)}
          </div>
          {hasDiscount && (
            <div className="text-base text-slate-400 line-through">
              {formatPrice(product.price, settings.store_currency)}
            </div>
          )}
          {hasDiscount && (
            <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              Save {formatPrice(product.price - product.salePrice, settings.store_currency)}
            </span>
          )}
        </div>

        {/* Short Description */}
        {product.shortDesc && (
          <p className="text-slate-600 text-sm leading-relaxed">
            {product.shortDesc}
          </p>
        )}

        {/* Quantity and Actions */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-4">
            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100"
              >
                -
              </button>
              <span className="w-12 text-center text-sm font-bold text-slate-800">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                className="w-10 h-10 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className="flex-1 py-3 px-6 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-slate-950/10 active:scale-95 transition-all"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{addedToast ? "Added to Cart!" : "Add to Cart"}</span>
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              className="w-11 h-11 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center text-slate-600 transition-colors"
              title="Add to Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${isInWishlist(product.id) ? "fill-red-500 text-red-500" : ""
                  }`}
              />
            </button>
          </div>

          {/* WhatsApp Direct Inquiry */}
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <MessageCircle className="w-4 h-4 fill-current" />
              <span>Inquire / Negotiate via WhatsApp</span>
            </a>
          )}
        </div>

        {/* Trust Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 text-slate-600 text-xs">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 sm:bg-transparent sm:border-0 sm:p-0">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium">Official Brand Warranty</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 sm:bg-transparent sm:border-0 sm:p-0">
            <Truck className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium">Fast Doorstep Delivery</span>
          </div>
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 sm:bg-transparent sm:border-0 sm:p-0">
            <RotateCcw className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium">7 Days Return Policy</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          STICKY MOBILE BOTTOM ACTION BAR (< lg)
          ======================================================== */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
        <div>
          <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Price</div>
          <div className="text-base font-black text-slate-900 leading-tight">
            {formatPrice(effectivePrice, settings.store_currency)}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Inquire on WhatsApp"
              className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 hover:bg-[#25D366] hover:text-white transition-colors"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
            </a>
          )}

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="py-2.5 px-5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-slate-950/10 active:scale-95 transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{addedToast ? "Added!" : "Add to Cart"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
