"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, X, Check, ArrowUpDown } from "lucide-react";

interface ShopFiltersProps {
  categories: any[];
  brands: any[];
  currentCategory?: string;
  currentBrand?: string;
  currentSort?: string;
  totalProducts: number;
}

export default function ShopFilters({
  categories,
  brands,
  currentCategory,
  currentBrand,
  currentSort = "latest",
  totalProducts,
}: ShopFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Lock body scroll when mobile filter drawer is open
  useEffect(() => {
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileDrawerOpen]);

  const activeFiltersCount = (currentCategory ? 1 : 0) + (currentBrand ? 1 : 0) + (currentSort && currentSort !== "latest" ? 1 : 0);

  const selectedCategoryObj = categories.find((c) => c.slug === currentCategory);
  const selectedBrandObj = brands.find((b) => b.slug === currentBrand);

  const buildUrl = (newParams: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    return `/shop?${params.toString()}`;
  };

  const handleSortChange = (newSort: string) => {
    router.push(buildUrl({ sort: newSort }));
  };

  const FilterContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <span className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <Filter className="w-4 h-4 text-blue-600" /> Filter Products
        </span>
        {activeFiltersCount > 0 && (
          <Link
            href="/shop"
            onClick={() => isMobile && setMobileDrawerOpen(false)}
            className="text-xs text-blue-600 hover:text-blue-700 font-semibold"
          >
            Reset All
          </Link>
        )}
      </div>

      {/* Sort Options */}
      <div>
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <span>Sort By</span>
        </h4>
        <select
          value={currentSort}
          onChange={(e) => {
            handleSortChange(e.target.value);
            if (isMobile) setMobileDrawerOpen(false);
          }}
          className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white font-medium text-slate-700"
        >
          <option value="latest">Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="featured">Featured First</option>
        </select>
      </div>

      {/* Categories */}
      <div className="pt-2">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
          Categories
        </h4>
        <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
          {categories.map((cat) => {
            const isSelected = currentCategory === cat.slug;
            return (
              <Link
                key={cat.id}
                href={buildUrl({ category: isSelected ? null : cat.slug })}
                onClick={() => isMobile && setMobileDrawerOpen(false)}
                className={`flex items-center justify-between py-2 px-2.5 rounded-xl text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-blue-50 text-blue-600 font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="truncate">{cat.name}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full ml-2 ${
                    isSelected
                      ? "bg-blue-100 text-blue-800 font-bold"
                      : "text-slate-400 bg-slate-100"
                  }`}
                >
                  {cat._count?.products || 0}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Brands */}
      <div className="pt-4 border-t border-slate-100">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
          Authorized Brands
        </h4>
        <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
          {brands.map((b) => {
            const isSelected = currentBrand === b.slug;
            return (
              <Link
                key={b.id}
                href={buildUrl({ brand: isSelected ? null : b.slug })}
                onClick={() => isMobile && setMobileDrawerOpen(false)}
                className={`flex items-center justify-between py-2 px-2.5 rounded-xl text-xs font-medium transition-colors ${
                  isSelected
                    ? "bg-blue-50 text-blue-600 font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span>{b.name}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full ${
                    isSelected
                      ? "bg-blue-100 text-blue-800 font-bold"
                      : "text-slate-400 bg-slate-100"
                  }`}
                >
                  {b._count?.products || 0}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ========================================================
          1. MOBILE TOOLBAR (< lg)
          ======================================================== */}
      <div className="lg:hidden mb-6 space-y-3">
        <div className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm shadow-slate-950/10 active:scale-95 transition-all"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filters & Sort</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-blue-600 text-[10px] font-black flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>

          <div className="text-xs text-slate-500 font-medium">
            <strong className="text-slate-900">{totalProducts}</strong> products
          </div>
        </div>

        {/* Active Filter Chips on Mobile */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {selectedCategoryObj && (
              <Link
                href={buildUrl({ category: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold"
              >
                <span>Category: {selectedCategoryObj.name}</span>
                <X className="w-3 h-3" />
              </Link>
            )}

            {selectedBrandObj && (
              <Link
                href={buildUrl({ brand: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold"
              >
                <span>Brand: {selectedBrandObj.name}</span>
                <X className="w-3 h-3" />
              </Link>
            )}

            <Link
              href="/shop"
              className="text-xs text-slate-400 hover:text-red-500 font-medium px-2 py-1"
            >
              Clear all
            </Link>
          </div>
        )}
      </div>

      {/* ========================================================
          2. MOBILE SLIDE-OVER DRAWER (< lg)
          ======================================================== */}
      {mobileDrawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Body */}
          <div className="fixed inset-y-0 right-0 w-full max-w-xs sm:max-w-sm bg-white shadow-2xl z-50 flex flex-col justify-between overflow-y-auto transform transition-transform duration-300">
            <div>
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <Filter className="w-4 h-4 text-blue-600" />
                  <span>Filter & Refine</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5">
                <FilterContent isMobile={true} />
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center gap-2">
              {activeFiltersCount > 0 && (
                <Link
                  href="/shop"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white border border-slate-200 text-center text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Reset
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-black text-center text-xs font-bold text-white shadow-md shadow-slate-950/10"
              >
                Show {totalProducts} Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          3. DESKTOP SIDEBAR (lg:block)
          ======================================================== */}
      <aside className="hidden lg:block lg:col-span-1 space-y-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm sticky top-24">
          <FilterContent isMobile={false} />
        </div>
      </aside>
    </>
  );
}

