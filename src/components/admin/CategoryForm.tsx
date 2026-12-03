"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, AlertCircle, Plus, X } from "lucide-react";
import { slugify } from "@/lib/utils";
import ImageUploader, { UploadedImage } from "@/components/ImageUploader";
import { createCategory, updateCategory } from "@/actions/categories";

interface CategoryFormProps {
  initialData?: any;
  availableParentCategories?: any[];
}

export default function CategoryForm({ initialData, availableParentCategories = [] }: CategoryFormProps) {
  const router = useRouter();
  const isEditing = !!initialData?.id;

  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [parentId, setParentId] = useState<string>(initialData?.parent_id || "");
  const [shortDesc, setShortDesc] = useState(initialData?.short_desc || initialData?.shortDesc || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [thumbnailUrl, setThumbnailUrl] = useState(
    initialData?.thumbnail_image_url || initialData?.thumbnailImage || ""
  );
  const [thumbnailPublicId, setThumbnailPublicId] = useState(
    initialData?.thumbnail_image_public_id || ""
  );
  const [coverUrl, setCoverUrl] = useState(
    initialData?.cover_image_url || initialData?.coverImage || ""
  );
  const [coverPublicId, setCoverPublicId] = useState(
    initialData?.cover_image_public_id || ""
  );
  const [displayOrder, setDisplayOrder] = useState<number>(
    initialData?.display_order ?? initialData?.displayOrder ?? 0
  );
  const [isFeatured, setIsFeatured] = useState<boolean>(
    initialData?.is_featured ?? initialData?.isFeatured ?? false
  );
  const [isActive, setIsActive] = useState<boolean>(
    initialData?.is_active ?? initialData?.isActive ?? true
  );
  const [seoTitle, setSeoTitle] = useState(
    initialData?.seo_title || initialData?.seoTitle || ""
  );
  const [seoDescription, setSeoDescription] = useState(
    initialData?.seo_description || initialData?.seoDescription || ""
  );

  // Dynamic spec template
  const initialSpecs: string[] = Array.isArray(initialData?.spec_template)
    ? initialData.spec_template
    : [];
  const [specTemplate, setSpecTemplate] = useState<string[]>(initialSpecs);
  const [newSpecField, setNewSpecField] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing) {
      setSlug(slugify(val));
    }
  };

  const handleAddSpecField = () => {
    const trimmed = newSpecField.trim();
    if (trimmed && !specTemplate.includes(trimmed)) {
      setSpecTemplate([...specTemplate, trimmed]);
      setNewSpecField("");
    }
  };

  const handleRemoveSpecField = (index: number) => {
    setSpecTemplate(specTemplate.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        slug: slugify(slug || name),
        parent_id: parentId ? parentId : null,
        short_desc: shortDesc.trim() || null,
        description: description.trim() || null,
        thumbnail_image_url: thumbnailUrl || null,
        thumbnail_image_public_id: thumbnailPublicId || null,
        cover_image_url: coverUrl || null,
        cover_image_public_id: coverPublicId || null,
        display_order: Number(displayOrder) || 0,
        is_featured: isFeatured,
        is_active: isActive,
        spec_template: specTemplate,
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
      };

      const res = isEditing
        ? await updateCategory(initialData.id, payload)
        : await createCategory(payload);

      if (!res.ok) {
        throw new Error(res.error || "Failed to save category");
      }

      setSuccess("Category saved successfully!");
      setTimeout(() => {
        router.push("/admin/categories");
        router.refresh();
      }, 700);
    } catch (err: any) {
      setError(err?.message || "Failed to save category");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-6">
      {/* Top action bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/categories"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Categories</span>
        </Link>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-sm active:scale-95 transition-all"
          >
            {loading ? "Saving..." : isEditing ? "Update Category" : "Save Category"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Basic Information
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Refrigerators, Smart TVs, Inverter ACs"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                URL Slug *
              </label>
              <input
                type="text"
                required
                placeholder="refrigerators"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-[11px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Parent Category (Optional - select if this is a subcategory)
              </label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
              >
                <option value="">None (Top-Level Category)</option>
                {availableParentCategories
                  .filter((cat) => !initialData?.id || cat.id !== initialData.id)
                  .map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Leave as None for main department categories (e.g. Refrigerators, Air Conditioners), or pick a parent to create a subcategory.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Short Description
              </label>
              <input
                type="text"
                placeholder="Brief summary for category cards..."
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Detailed Description
              </label>
              <textarea
                rows={3}
                placeholder="Comprehensive description for category page..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Dynamic Specifications Template */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Specification Template</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Define standard attribute fields that products under this category should specify (e.g. Capacity, Energy Rating, Compressor Type).
              </p>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add specification key (e.g. Energy Rating)..."
                value={newSpecField}
                onChange={(e) => setNewSpecField(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSpecField();
                  }
                }}
                className="flex-1 text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={handleAddSpecField}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {specTemplate.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {specTemplate.map((spec, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-xs rounded-lg font-medium"
                  >
                    <span>{spec}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSpecField(idx)}
                      className="text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* SEO Metadata */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Search Engine Optimization (SEO)
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                SEO Meta Title
              </label>
              <input
                type="text"
                placeholder="Buy Inverter Refrigerators Online | Zlaviya Store"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                placeholder="Meta description for search engine results..."
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Right 1 Col: Media & Settings */}
        <div className="space-y-6">
          {/* Media */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-5">
            <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Media & Images
            </h2>

            {/* Thumbnail */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Thumbnail Image (Card display)
              </label>
              <input
                type="text"
                placeholder="https://... or upload below"
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 mb-2 font-mono text-[11px]"
              />
              <ImageUploader
                images={thumbnailUrl ? [{ url: thumbnailUrl, public_id: thumbnailPublicId }] : []}
                onChange={(imgs) => {
                  if (imgs.length > 0) {
                    setThumbnailUrl(imgs[0].url);
                    setThumbnailPublicId(imgs[0].public_id);
                  } else {
                    setThumbnailUrl("");
                    setThumbnailPublicId("");
                  }
                }}
                folder="zlaviya/categories"
                maxFiles={1}
                multiple={false}
              />
            </div>

            {/* Cover Image */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cover Image (Banner display)
              </label>
              <input
                type="text"
                placeholder="https://... or upload below"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 mb-2 font-mono text-[11px]"
              />
              <ImageUploader
                images={coverUrl ? [{ url: coverUrl, public_id: coverPublicId }] : []}
                onChange={(imgs) => {
                  if (imgs.length > 0) {
                    setCoverUrl(imgs[0].url);
                    setCoverPublicId(imgs[0].public_id);
                  } else {
                    setCoverUrl("");
                    setCoverPublicId("");
                  }
                }}
                folder="zlaviya/categories"
                maxFiles={1}
                multiple={false}
              />
            </div>
          </div>

          {/* Visibility and Display order */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
              Display & Visibility
            </h2>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Display Order Priority
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Lower numbers appear first</span>
            </div>

            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                />
                <span className="text-xs font-bold text-slate-800">Active (Visible on Website)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
                />
                <span className="text-xs font-bold text-slate-800">Featured Category (Home Page)</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
