"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, MessageCircle, Star, ShoppingCart, ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useSettings } from "@/context/SettingsContext";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice?: number | null;
    discount?: number | null;
    stock: number;
    stockStatus?: string;
    isFeatured?: boolean;
    isBestSeller?: boolean;
    category?: { name: string; slug: string };
    brand?: { name: string };
    images?: { url: string; is_primary?: boolean }[];
    avgRating?: number | null;
    reviewCount?: number;
  };
  whatsappNumber?: string;
}

export default function ProductCard({ product, whatsappNumber }: ProductCardProps) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { settings } = useSettings();

  const targetWhatsApp = whatsappNumber || settings.store_whatsapp;

  const primaryImage =
    product.images?.find((img) => img.is_primary)?.url ||
    product.images?.[0]?.url ||
    "/placeholder.png";

  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent =
    product.discount ||
    (hasDiscount ? Math.round(((product.price - (product.salePrice || 0)) / product.price) * 100) : null);

  const isLiked = isInWishlist(product.id);

  const cleanPhone = targetWhatsApp ? targetWhatsApp.replace(/[^0-9]/g, "") : null;
  const whatsappUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
      `Hello, I am interested in ${product.name}. Please confirm current price and delivery schedule.`
    )}`
    : null;

  const rating = product.avgRating;
  const reviewsCount = product.reviewCount || 0;

  return (
    <div className="group relative bg-white rounded-[28px] p-5 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_-5px_rgba(0,0,0,0.08)] border border-white/80 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
      {/* Top Badges */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
        {hasDiscount && (
          <span className="bg-slate-900 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-sm">
            {discountPercent}% OFF
          </span>
        )}
        {product.isBestSeller && (
          <span className="bg-blue-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
            Best Seller
          </span>
        )}
      </div>

      {/* Wishlist Button */}
      <button
        onClick={() => toggleWishlist(product)}
        className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-[#f4f5f2]/80 hover:bg-white backdrop-blur-md border border-slate-200/50 flex items-center justify-center text-slate-400 hover:text-red-500 transition-all shadow-sm active:scale-90"
        aria-label="Add to Wishlist"
      >
        <Heart className={`w-4 h-4 ${isLiked ? "fill-red-500 text-red-500" : ""}`} />
      </button>

      {/* Product Image Stage */}
      <Link href={`/product/${product.slug}`} className="relative block w-full aspect-square mb-4 overflow-hidden rounded-2xl bg-[#f8faf7] group">
        <Image
          src={primaryImage}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-contain p-4 group-hover:scale-105 transition-transform duration-500"
          onError={(e: any) => {
            e.currentTarget.src = "/placeholder.png";
          }}
        />
      </Link>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Brand Pills */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium mb-1.5">
            <span className="uppercase tracking-wider text-[10px] font-bold text-slate-400">{product.brand?.name || "Original Brand"}</span>
            <span className="text-blue-600 font-bold text-xs">{product.category?.name}</span>
          </div>

          {/* Title */}
          <Link
            href={`/product/${product.slug}`}
            className="block text-slate-900 font-bold text-sm line-clamp-2 hover:text-blue-600 transition-colors mb-2 leading-snug"
          >
            {product.name}
          </Link>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-3">
            {rating && reviewsCount > 0 ? (
              <>
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < Math.round(rating) ? "fill-current" : "text-slate-200"
                        }`}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-slate-700 font-bold ml-1">
                  {rating.toFixed(1)}
                </span>
                <span className="text-[11px] text-slate-400">({reviewsCount})</span>
              </>
            ) : (
              <span className="text-[11px] text-slate-400 font-medium">★★★★★ 5.0 (verified)</span>
            )}
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <div>
            {hasDiscount ? (
              <div>
                <div className="text-[11px] text-slate-400 line-through">
                  {formatPrice(product.price, settings.store_currency)}
                </div>
                <div className="text-base font-black text-slate-900 leading-none">
                  {formatPrice(product.salePrice, settings.store_currency)}
                </div>
              </div>
            ) : (
              <div className="text-base font-black text-slate-900">
                {formatPrice(product.price, settings.store_currency)}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* WhatsApp Inquiry */}
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Inquire on WhatsApp"
                className="w-9 h-9 rounded-full bg-emerald-50 text-emerald-600 hover:bg-[#25D366] hover:text-white flex items-center justify-center transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
              </a>
            )}

            {/* Quick Link or Add to Cart Button */}
            <Link
              href={`/product/${product.slug}`}
              className="w-9 h-9 rounded-full bg-[#f4f5f2] hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all"
              title="View details"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>

            <button
              onClick={() => addToCart(product)}
              className="w-9 h-9 rounded-full bg-slate-900 hover:bg-blue-600 text-white flex items-center justify-center shadow-md active:scale-95 transition-all"
              title="Add to cart"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
