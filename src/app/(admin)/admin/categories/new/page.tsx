import React from "react";
import CategoryForm from "@/components/admin/CategoryForm";
import { getCategories } from "@/lib/data/categories";

  export default async function NewCategoryPage() {
    const categories = await getCategories({ all: true });

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Create New Category
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Define category names, parent hierarchy, image banners, and SEO properties.
          </p>
        </div>

        <CategoryForm availableParentCategories={categories} />
      </div>
    );
  }
