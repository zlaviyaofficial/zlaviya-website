import React from "react";
import ProductForm from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/data/categories";
import { getBrands } from "@/lib/data/brands";

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([
    getCategories({ all: true }),
    getBrands({ all: true }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Create New Product
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Add a new electrical or home appliance item to your store catalog.
        </p>
      </div>

      <ProductForm categories={categories} brands={brands} />
    </div>
  );
}
