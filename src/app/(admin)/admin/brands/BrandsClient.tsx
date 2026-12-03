"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Plus, Edit2, Trash2, Bookmark, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { slugify } from "@/lib/utils";
import ImageUploader from "@/components/ImageUploader";
import { createBrand, updateBrand, deleteBrand } from "@/actions/brands";

interface BrandsClientProps {
  initialBrands: any[];
}

export default function BrandsClient({ initialBrands }: BrandsClientProps) {
  const [brands, setBrands] = useState(initialBrands);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [logoPublicId, setLogoPublicId] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setLogoUrl("");
    setLogoPublicId("");
    setError(null);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingId) {
      setSlug(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const payload = {
        name: name.trim(),
        slug: slugify(slug || name),
        description: description.trim() || null,
        logo_url: logoUrl || null,
        logo_public_id: logoPublicId || null,
        is_active: true,
      };

      const res = editingId
        ? await updateBrand(editingId, payload)
        : await createBrand(payload);

      if (!res.ok) {
        throw new Error(res.error || "Failed to save brand");
      }

      if (editingId) {
        setBrands((prev) =>
          prev.map((b) => (b.id === editingId ? { ...b, ...res.data, logo: res.data.logo_url } : b))
        );
      } else {
        setBrands((prev) => [
          { ...res.data, logo: res.data.logo_url, _count: { products: 0 } },
          ...prev,
        ]);
      }

      resetForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save brand");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (brand: any) => {
    setEditingId(brand.id);
    setName(brand.name);
    setSlug(brand.slug);
    setDescription(brand.description || "");
    setLogoUrl(brand.logo_url || brand.logo || "");
    setLogoPublicId(brand.logo_public_id || "");
    setError(null);
  };

  const handleDelete = async (id: string, brandName: string) => {
    if (!confirm(`Delete brand "${brandName}"? This action cannot be undone.`)) return;

    setDeletingId(id);
    try {
      const res = await deleteBrand(id);
      if (res.ok) {
        setBrands((prev) => prev.filter((b) => b.id !== id));
        if (editingId === id) resetForm();
      } else {
        alert(res.error || "Failed to delete brand");
      }
    } catch (e: any) {
      alert(e?.message || "Error deleting brand");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Left Col: Add/Edit Form */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 h-fit">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-blue-600" />
          <span>{editingId ? "Edit Brand" : "Add New Brand"}</span>
        </h2>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Brand Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dawlance, Gree, Haier"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Slug *
            </label>
            <input
              type="text"
              required
              placeholder="dawlance"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Brand Description
            </label>
            <textarea
              rows={3}
              placeholder="Company background and warranty commitment..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Brand Logo
            </label>
            <ImageUploader
              images={logoUrl ? [{ url: logoUrl, public_id: logoPublicId }] : []}
              onChange={(imgs) => {
                if (imgs.length > 0) {
                  setLogoUrl(imgs[0].url);
                  setLogoPublicId(imgs[0].public_id);
                } else {
                  setLogoUrl("");
                  setLogoPublicId("");
                }
              }}
              folder="zlaviya/brands"
              maxFiles={1}
              multiple={false}
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-slate-950/10 transition-all flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{loading ? "Saving..." : editingId ? "Update Brand" : "Create Brand"}</span>
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Right Col: Brands Table */}
      <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-bold text-xs text-slate-800">Available Brands ({brands.length})</span>
        </div>

        {brands.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">No brands found. Create one using the form.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Logo</th>
                  <th className="py-3 px-4">Brand</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">Products</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {brands.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 overflow-hidden relative">
                        <Image
                          src={b.logo_url || b.logo || "/placeholder.png"}
                          alt={b.name}
                          fill
                          sizes="40px"
                          className="object-contain p-1"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{b.name}</div>
                      {b.description && (
                        <div className="text-[11px] text-slate-400 line-clamp-1">{b.description}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">{b.slug}</td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full text-[11px]">
                        {b._count?.products || 0} items
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(b)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                          title="Edit Brand"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b.id, b.name)}
                          disabled={deletingId === b.id}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                          title="Delete Brand"
                        >
                          {deletingId === b.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

