import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getCategories } from "@/lib/data/categories";
import { ArrowRight } from "lucide-react";

export const revalidate = 0;

export default async function CategoriesPage() {
  const categories = await getCategories();

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <span className="text-blue-600 text-xs font-bold uppercase tracking-wider">
          Explore All Categories
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-1 tracking-tight">
          Electronics & Home Appliances
        </h1>
        <p className="text-slate-500 text-sm mt-2">
          Browse by category to find high efficiency inverter appliances, smart home gadgets and kitchenware with official brand warranty.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => {
          const image =
            cat.coverImage ||
            cat.thumbnailImage ||
            "/placeholder.png";

          return (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden bg-[#f0f3ee] mb-5">
                  <Image
                    src={image}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-slate-700 shadow-sm">
                    {cat._count?.products || 0} Products
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <p className="text-slate-500 text-xs sm:text-sm mt-1.5 line-clamp-2">
                  {cat.shortDesc || "Explore our top rated selection in this category."}
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-blue-600">
                <span>View Products</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
