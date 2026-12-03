import React from "react";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/data/products";
import { getCategories } from "@/lib/data/categories";
import { getBrands } from "@/lib/data/brands";

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;

  const [product, categories, brands] = await Promise.all([
    getProductById(id),
    getCategories({ all: true }),
    getBrands({ all: true }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Edit Product: {product.name}
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Update prices, stock, media gallery, and visibility.
        </p>
      </div>

      <ProductForm initialData={product} categories={categories} brands={brands} />
    </div>
  );
}
