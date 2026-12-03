import React from "react";
import { notFound } from "next/navigation";
import { getCategoryById, getCategories } from "@/lib/data/categories";
import CategoryForm from "@/components/admin/CategoryForm";

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;

  const [category, allCategories] = await Promise.all([
    getCategoryById(id),
    getCategories({ all: true }),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Edit Category: {category.name}
        </h1>
        <p className="text-slate-500 text-xs mt-0.5">
          Modify category information, hierarchy and visibility on the storefront.
        </p>
      </div>

      <CategoryForm initialData={category} availableParentCategories={allCategories} />
    </div>
  );
}
