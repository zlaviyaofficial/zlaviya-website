import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getProducts } from "@/lib/data/products";
import { getCategories } from "@/lib/data/categories";
import ProductsTable from "./ProductsTable";

export default async function AdminProductsPage() {
  const [{ products }, categories] = await Promise.all([
    getProducts({ all: true, limit: 100 }),
    getCategories({ all: true }),
  ]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Product Management
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Manage electronics inventory, prices, image galleries, and brand warranties.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-md shadow-slate-950/10 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      <ProductsTable initialProducts={products} categories={categories} />
    </div>
  );
}
