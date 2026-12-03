import React from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import ShopFilters from "@/components/ShopFilters";
import { getProducts } from "@/lib/data/products";
import { getCategories } from "@/lib/data/categories";
import { getBrands } from "@/lib/data/brands";
import { getStoreSettings } from "@/lib/data/settings";

export const revalidate = 0;

interface ShopPageProps {
  searchParams: Promise<{
    category?: string;
    brand?: string;
    search?: string;
    sort?: string;
    minPrice?: string;
    maxPrice?: string;
    featured?: string;
    bestSeller?: string;
  }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const { category, brand, search, sort = "latest", minPrice, maxPrice, featured, bestSeller } = params;

  const [productsData, categories, brands, settings] = await Promise.all([
    getProducts({
      category,
      brand,
      search,
      sort,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      featured: featured === "true",
      bestSeller: bestSeller === "true",
      limit: 40,
    }),
    getCategories(),
    getBrands(),
    getStoreSettings(),
  ]);

  const products = productsData.products;
  const whatsappNumber = settings.store_whatsapp;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header breadcrumb & title */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
          <Link href="/" className="hover:text-blue-600">
            Home
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-semibold">Shop</span>
          {category && (
            <>
              <span>/</span>
              <span className="text-blue-600 font-semibold capitalize">
                {category.replace(/-/g, " ")}
              </span>
            </>
          )}
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          {category ? `${category.replace(/-/g, " ")} Collection` : "All Electronics & Appliances"}
        </h1>
        <p className="text-slate-500 text-xs sm:text-sm mt-1">
          Showing {products.length} genuine electronics products with official brand warranty.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* ================= Responsive Filters Component ================= */}
        <ShopFilters
          categories={categories}
          brands={brands}
          currentCategory={category}
          currentBrand={brand}
          currentSort={sort}
          totalProducts={products.length}
        />

        {/* ================= Products Grid ================= */}
        <div className="lg:col-span-3 space-y-6">
          {products.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 sm:p-16 text-center border border-slate-200/80 shadow-sm space-y-3">
              <div className="text-3xl">🔍</div>
              <h3 className="text-lg font-bold text-slate-800">No electronics found</h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                We couldn&apos;t find matching products for your selected filters. Try resetting filters to browse our full catalog.
              </p>
              <div className="pt-2">
                <Link
                  href="/shop"
                  className="px-6 py-2 rounded-full bg-blue-600 text-white text-xs font-bold shadow"
                >
                  Clear All Filters
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product as any}
                  whatsappNumber={whatsappNumber}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
