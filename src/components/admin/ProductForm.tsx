"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check, AlertCircle, Plus, Trash2 } from "lucide-react";
import { slugify } from "@/lib/utils";
import ImageUploader, { type UploadedImage } from "@/components/ImageUploader";
import { createProduct, updateProduct } from "@/actions/products";

interface ProductFormProps {
  initialData?: any;
  categories: any[];
  brands: any[];
}

export default function ProductForm({ initialData, categories, brands }: ProductFormProps) {
  const router = useRouter();
  const isEditing = !!initialData;

  // 1. General
  const [name, setName] = useState(initialData?.name || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [sku, setSku] = useState(initialData?.sku || "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || initialData?.category_id || (categories[0]?.id || ""));
  const [brandId, setBrandId] = useState(initialData?.brandId || initialData?.brand_id || "");
  const [shortDesc, setShortDesc] = useState(initialData?.shortDesc || initialData?.short_desc || "");
  const [description, setDescription] = useState(initialData?.description || "");

  // 2. Pricing
  const [price, setPrice] = useState(initialData?.price ? String(initialData.price) : "");
  const [salePrice, setSalePrice] = useState(initialData?.salePrice ? String(initialData.salePrice) : (initialData?.sale_price ? String(initialData.sale_price) : ""));
  const [discount, setDiscount] = useState(initialData?.discount ? String(initialData.discount) : "");

  // 3. Inventory
  const [stock, setStock] = useState(initialData?.stock ?? 10);
  const [stockStatus, setStockStatus] = useState(initialData?.stockStatus || initialData?.stock_status || "IN_STOCK");

  // 4. Media (Uploads & Links)
  const [images, setImages] = useState<UploadedImage[]>(() => {
    if (initialData?.images && Array.isArray(initialData.images)) {
      return initialData.images.map((i: any) => ({
        url: i.url,
        public_id: i.public_id || i.publicId || `prod-${Date.now()}`,
        is_primary: !!i.is_primary || !!i.isPrimary,
      }));
    }
    return [];
  });
  const [newImageUrl, setNewImageUrl] = useState("");

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    if (images.length >= 15) {
      alert("Maximum 15 images allowed");
      return;
    }
    setImages((prev) => [
      ...prev,
      {
        url: newImageUrl.trim(),
        public_id: `url:${Date.now()}`,
        is_primary: prev.length === 0,
      },
    ]);
    setNewImageUrl("");
  };

  // 5. Attributes & Specs derived from selected category's spec_template
  const [specList, setSpecList] = useState<{ key: string; value: string }[]>(() => {
    try {
      if (initialData?.specifications) {
        const parsed = typeof initialData.specifications === "string"
          ? JSON.parse(initialData.specifications)
          : initialData.specifications;
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) { }

    // Derive from selected category's spec template
    const selectedCat = categories.find((c) => c.id === categoryId);
    if (selectedCat?.specTemplate && Array.isArray(selectedCat.specTemplate) && selectedCat.specTemplate.length > 0) {
      return selectedCat.specTemplate.map((keyName: string) => ({ key: keyName, value: "" }));
    }
    return [];
  });

  const [warranty, setWarranty] = useState(initialData?.warranty || "");
  const [tags, setTags] = useState(initialData?.tags || "");

  // 6. Visibility
  const [isActive, setIsActive] = useState(initialData?.isActive ?? initialData?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? initialData?.is_featured ?? false);
  const [isBestSeller, setIsBestSeller] = useState(initialData?.isBestSeller ?? initialData?.is_bestseller ?? false);
  const [isNewArrival, setIsNewArrival] = useState(initialData?.isNewArrival ?? initialData?.is_new_arrival ?? false);
  const [isOffer, setIsOffer] = useState(initialData?.isOffer ?? initialData?.is_offer ?? false);

  // 7. SEO
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || initialData?.seo_title || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || initialData?.seo_description || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Update spec template if category changes and specs are empty
  const handleCategoryChange = (newCatId: string) => {
    setCategoryId(newCatId);
    if (!isEditing && specList.length === 0) {
      const selectedCat = categories.find((c) => c.id === newCatId);
      if (selectedCat?.specTemplate && Array.isArray(selectedCat.specTemplate)) {
        setSpecList(selectedCat.specTemplate.map((keyName: string) => ({ key: keyName, value: "" })));
      }
    }
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isEditing) {
      setSlug(slugify(val));
    }
  };

  const handleAddSpecRow = () => {
    setSpecList((prev) => [...prev, { key: "", value: "" }]);
  };

  const handleSpecChange = (index: number, field: "key" | "value", val: string) => {
    setSpecList((prev) => {
      const copy = [...prev];
      copy[index][field] = val;
      return copy;
    });
  };

  const handleRemoveSpec = (index: number) => {
    setSpecList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload: any = {
        name: name.trim(),
        slug: slugify(slug || name),
        sku: sku.trim() || null,
        category_id: categoryId,
        brand_id: brandId || null,
        short_desc: shortDesc.trim() || null,
        description: description.trim() || null,
        price: Number(price),
        sale_price: salePrice ? Number(salePrice) : null,
        discount: discount ? Number(discount) : null,
        stock: Number(stock) || 0,
        stock_status: stockStatus,
        is_active: isActive,
        is_featured: isFeatured,
        is_bestseller: isBestSeller,
        is_new_arrival: isNewArrival,
        is_offer: isOffer,
        specifications: specList.filter((s) => s.key.trim() && s.value.trim()),
        warranty: warranty.trim() || null,
        tags: tags ? tags.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
        seo_title: seoTitle.trim() || null,
        seo_description: seoDescription.trim() || null,
        images: images.map((img, i) => ({
          url: img.url,
          public_id: img.public_id,
          is_primary: img.is_primary || i === 0,
          sort_order: i,
        })),
      };

      const result = isEditing
        ? await updateProduct(initialData.id, payload)
        : await createProduct(payload);

      if (!result.ok) {
        throw new Error(result.error);
      }

      setSuccess("Product saved successfully!");
      setTimeout(() => {
        router.push("/admin/products");
        router.refresh();
      }, 1000);
    } catch (err: any) {
      setError(err?.message || "Failed to save product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl space-y-8 pb-16">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </Link>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-sm active:scale-95 transition-all"
        >
          {loading ? "Saving..." : isEditing ? "Update Product" : "Save Product"}
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Basic Info */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
          Basic Product Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Product Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Samsung Inverter Refrigerator 580L"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              URL Slug *
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => handleCategoryChange(e.target.value)}
              required
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Brand
            </label>
            <select
              value={brandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
            >
              <option value="">Select Brand</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              SKU / Model Number
            </label>
            <input
              type="text"
              placeholder="e.g. SAM-RF-580"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Short Tagline / Quick Highlight
          </label>
          <input
            type="text"
            placeholder="e.g. Twin Cooling Plus, SpaceMax Technology with 20-year compressor warranty"
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Full Description
          </label>
          <textarea
            rows={4}
            placeholder="Comprehensive description of cooling features, energy efficiency, voltage stabilization..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 2. Media Upload & Product Gallery */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div>
          <h2 className="font-bold text-slate-900 text-sm pb-1">
            Product Gallery (Upload Multiple Images or Add Links)
          </h2>
          <p className="text-xs text-slate-400">
            Select multiple images at once from your device (hold Ctrl / Shift) or paste web image URLs below.
          </p>
        </div>

        {/* Quick URL adder */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Paste image link (https://...) and click Add to Gallery..."
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-[11px]"
          />
          <button
            type="button"
            onClick={handleAddImageUrl}
            className="px-4 py-2 bg-slate-950 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Link</span>
          </button>
        </div>

        <ImageUploader
          images={images}
          onChange={setImages}
          folder="zlaviya/products"
          maxFiles={15}
          multiple={true}
        />
      </div>

      {/* 3. Pricing & Inventory */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
          Pricing & Stock Management
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Regular Price (PKR) *
            </label>
            <input
              type="number"
              required
              placeholder="e.g. 185000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Sale / Discounted Price (Optional)
            </label>
            <input
              type="number"
              placeholder="e.g. 169999"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Discount Percentage (Optional %)
            </label>
            <input
              type="number"
              placeholder="e.g. 10"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Current Available Stock Units *
            </label>
            <input
              type="number"
              required
              min={0}
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Stock Status
            </label>
            <select
              value={stockStatus}
              onChange={(e) => setStockStatus(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
            >
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Specifications & Warranty */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h2 className="font-bold text-slate-900 text-sm">
            Technical Specifications
          </h2>
          <button
            type="button"
            onClick={handleAddSpecRow}
            className="flex items-center gap-1 text-xs text-blue-600 font-bold hover:underline"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Row</span>
          </button>
        </div>

        {specList.length === 0 ? (
          <p className="text-xs text-slate-400">
            No specifications added. Click &quot;Add Row&quot; to define attributes like Capacity, Compressor, Voltage, Dimensions.
          </p>
        ) : (
          <div className="space-y-2">
            {specList.map((spec, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Attribute (e.g. Capacity)"
                  value={spec.key}
                  onChange={(e) => handleSpecChange(i, "key", e.target.value)}
                  className="w-1/3 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. 580 Liters)"
                  value={spec.value}
                  onChange={(e) => handleSpecChange(i, "value", e.target.value)}
                  className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSpec(i)}
                  className="p-2 text-slate-400 hover:text-red-500"
                  title="Remove row"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2">
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Warranty Details
          </label>
          <input
            type="text"
            placeholder="e.g. 10 Years Compressor Warranty, 1 Year Comprehensive Parts"
            value={warranty}
            onChange={(e) => setWarranty(e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* 5. Visibility Flags */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
          Product Badges & Visibility
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-600"
            />
            <span>Active in Store</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-600"
            />
            <span>Featured Deal</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isBestSeller}
              onChange={(e) => setIsBestSeller(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-600"
            />
            <span>Best Seller</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isNewArrival}
              onChange={(e) => setIsNewArrival(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-600"
            />
            <span>New Arrival</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={isOffer}
              onChange={(e) => setIsOffer(e.target.checked)}
              className="rounded text-blue-600 focus:ring-blue-600"
            />
            <span>Special Offer</span>
          </label>
        </div>
      </div>
    </form>
  );
}
