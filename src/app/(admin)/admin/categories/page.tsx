import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getCategories } from "@/lib/data/categories";
import CategoriesTable from "./CategoriesTable";

export default async function AdminCategoriesPage() {
  const categories = await getCategories({ all: true });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Category Management
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Create and organize dynamic product categories displayed across the website.
          </p>
        </div>

        <Link
          href="/admin/categories/new"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-md shadow-slate-950/10 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </Link>
      </div>

      <CategoriesTable initialCategories={categories} />
    </div>
  );
}
