"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Edit2, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import ImageUploader from "@/components/ImageUploader";
import { createBanner, updateBanner, deleteBanner } from "@/actions/banners";

interface BannersClientProps {
  initialBanners: any[];
}

export default function BannersClient({ initialBanners }: BannersClientProps) {
  const [banners, setBanners] = useState(initialBanners);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePublicId, setImagePublicId] = useState("");
  const [buttonText, setButtonText] = useState("Explore more");
  const [buttonUrl, setButtonUrl] = useState("/shop");
  const [position, setPosition] = useState<"HERO" | "PROMO_MIDDLE" | "PROMO_BOTTOM">("HERO");
  const [displayOrder, setDisplayOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSubtitle("");
    setDescription("");
    setImageUrl("");
    setImagePublicId("");
    setButtonText("Explore more");
    setButtonUrl("/shop");
    setPosition("HERO");
    setDisplayOrder(0);
    setIsActive(true);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl) {
      setError("Title and image are required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload = {
        title: title.trim(),
        subtitle: subtitle.trim() || null,
        description: description.trim() || null,
        image_url: imageUrl,
        image_public_id: imagePublicId || null,
        cta_text: buttonText.trim() || "Explore more",
        cta_url: buttonUrl.trim() || "/shop",
        position,
        sort_order: Number(displayOrder) || 0,
        is_active: isActive,
      };

      const res = editingId
        ? await updateBanner(editingId, payload)
        : await createBanner(payload);

      if (!res.ok) {
        throw new Error(res.error || "Failed to save banner");
      }

      if (editingId) {
        setBanners((prev) =>
          prev.map((b) => (b.id === editingId ? { ...b, ...payload, image: payload.image_url, buttonText: payload.cta_text, buttonUrl: payload.cta_url, displayOrder: payload.sort_order } : b))
        );
      } else {
        setBanners((prev) => [
          ...prev,
          { ...res.data, image: payload.image_url, buttonText: payload.cta_text, buttonUrl: payload.cta_url, displayOrder: payload.sort_order },
        ]);
      }

      resetForm();
    } catch (err: any) {
      setError(err?.message || "Failed to save banner");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (banner: any) => {
    setEditingId(banner.id);
    setTitle(banner.title);
    setSubtitle(banner.subtitle || "");
    setDescription(banner.description || "");
    setImageUrl(banner.imageUrl || banner.image || "");
    setImagePublicId(banner.imagePublicId || banner.image_public_id || "");
    setButtonText(banner.buttonText || banner.cta_text || "Explore more");
    setButtonUrl(banner.buttonUrl || banner.cta_url || "/shop");
    setPosition(banner.position || "HERO");
    setDisplayOrder(banner.displayOrder ?? banner.sort_order ?? 0);
    setIsActive(banner.isActive ?? banner.is_active ?? true);
    setError(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner? This action cannot be undone.")) return;

    setDeletingId(id);
    try {
      const res = await deleteBanner(id);
      if (res.ok) {
        setBanners((prev) => prev.filter((b) => b.id !== id));
        if (editingId === id) resetForm();
      } else {
        alert(res.error || "Failed to delete banner");
      }
    } catch (e: any) {
      alert(e?.message || "Error deleting banner");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Create / Edit Form */}
      <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 h-fit">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <Plus className="w-4 h-4 text-blue-600" />
          <span>{editingId ? "Edit Promotional Banner" : "Create Promotional Banner"}</span>
        </h2>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Headline Title *
            </label>
            <input
              type="text"
              required
              placeholder="Choose Your Latest Electronics Products"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Subtitle Tagline
            </label>
            <input
              type="text"
              placeholder="Upgrade Your Everyday with Smarter Electronics"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Description Body
            </label>
            <textarea
              rows={2}
              placeholder="Promotional bullet points or highlight text..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Button Text
              </label>
              <input
                type="text"
                placeholder="Explore more"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Button Target URL
              </label>
              <input
                type="text"
                placeholder="/shop"
                value={buttonUrl}
                onChange={(e) => setButtonUrl(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Placement Position
              </label>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as any)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
              >
                <option value="HERO">Homepage Hero</option>
                <option value="PROMO_MIDDLE">Promo Banner Middle</option>
                <option value="PROMO_BOTTOM">Promo Banner Bottom</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Banner Image URL *
            </label>
            <input
              type="text"
              placeholder="https://... or upload below"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 mb-2 font-mono text-[11px]"
            />
            <ImageUploader
              images={imageUrl ? [{ url: imageUrl, public_id: imagePublicId }] : []}
              onChange={(imgs) => {
                if (imgs.length > 0) {
                  setImageUrl(imgs[0].url);
                  setImagePublicId(imgs[0].public_id);
                } else {
                  setImageUrl("");
                  setImagePublicId("");
                }
              }}
              folder="zlaviya/banners"
              maxFiles={1}
              multiple={false}
            />
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-600 w-4 h-4"
              />
              <span className="text-xs font-bold text-slate-800">Active (Visible on website)</span>
            </label>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-slate-950/10 transition-all flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{loading ? "Saving..." : editingId ? "Update Banner" : "Publish Banner"}</span>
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

      {/* Right Column: Existing Banners */}
      <div className="lg:col-span-7 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm">
          Active Store Banners ({banners.length})
        </h2>

        {banners.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-slate-200/80 text-center text-xs text-slate-400">
            No banners configured yet. Use the form to publish the first one.
          </div>
        ) : (
          <div className="space-y-4">
            {banners.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col sm:flex-row group hover:border-slate-300 transition-colors"
              >
                <div className="sm:w-48 aspect-video sm:aspect-auto relative bg-slate-100 shrink-0">
                  <Image
                    src={b.imageUrl || b.image || "/placeholder.png"}
                    alt={b.title}
                    fill
                    sizes="200px"
                    className="object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-slate-900/80 backdrop-blur-md text-white font-bold text-[9px] px-2 py-0.5 rounded-md uppercase tracking-wider">
                    {b.position}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                        Order #{b.displayOrder ?? b.sort_order ?? 0}
                      </span>
                      {b.isActive ?? b.is_active ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> Live
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 font-bold text-[10px]">
                          <XCircle className="w-3 h-3" /> Paused
                        </span>
                      )}
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm mt-1">{b.title}</h3>
                    {b.subtitle && (
                      <p className="text-xs text-blue-600 font-semibold mt-0.5">{b.subtitle}</p>
                    )}
                    {b.description && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{b.description}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100">
                    <span className="text-[11px] text-slate-500 font-medium">
                      Button: <strong className="text-slate-700">{b.buttonText || b.cta_text}</strong> ({b.buttonUrl || b.cta_url})
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(b)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                        title="Edit Banner"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(b.id)}
                        disabled={deletingId === b.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                        title="Delete Banner"
                      >
                        {deletingId === b.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

