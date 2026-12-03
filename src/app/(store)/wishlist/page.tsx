"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist, totalWishlist } = useWishlist();

  if (totalWishlist === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-red-50 text-red-500 mx-auto flex items-center justify-center">
          <Heart className="w-10 h-10" />
        </div>
        <h1 className="text-2xl font-black text-slate-900">Your wishlist is empty</h1>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Save your favorite air conditioners, refrigerators, and electronics to keep track of prices and stock.
        </p>
        <div className="pt-4">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-sm shadow-md transition-colors"
          >
            <span>Explore Products</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          My Saved Wishlist ({totalWishlist} items)
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Items you saved to purchase or inquire about later.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {wishlist.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
