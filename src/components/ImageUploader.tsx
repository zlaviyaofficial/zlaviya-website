"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { Upload, X, Star, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { uploadMediaFile, deleteMediaAsset } from "@/actions/media";

export interface UploadedImage {
  url: string;
  public_id: string;
  is_primary?: boolean;
}

interface ImageUploaderProps {
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  folder?: string;
  maxFiles?: number;
  multiple?: boolean;
}

export default function ImageUploader({
  images,
  onChange,
  folder = "zlaviya/products",
  maxFiles = 10,
  multiple = true,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isSingle = !multiple || maxFiles === 1;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = e.target.files;
    if (!rawFiles || rawFiles.length === 0) return;

    setError(null);

    // If single image mode, we replace the existing image
    let filesToProcess: File[] = [];
    if (isSingle) {
      filesToProcess = [rawFiles[0]];
    } else {
      const remainingSlots = Math.max(0, maxFiles - images.length);
      if (remainingSlots <= 0) {
        setError(`Maximum ${maxFiles} images already reached. Delete an image first.`);
        return;
      }
      filesToProcess = Array.from(rawFiles).slice(0, remainingSlots);
      if (rawFiles.length > remainingSlots) {
        setError(`Only ${remainingSlots} more image(s) allowed. Uploading first ${remainingSlots}.`);
      }
    }

    setUploading(true);

    try {
      const newUploaded: UploadedImage[] = [];

      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const apiRes = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const res = await apiRes.json();
        if (!res.ok) {
          throw new Error(res.error || `Failed to upload ${file.name}`);
        }

        newUploaded.push({
          url: res.data.url,
          public_id: res.data.public_id,
          is_primary: isSingle || (images.length === 0 && i === 0),
        });
      }

      if (isSingle) {
        onChange(newUploaded.slice(0, 1));
      } else {
        onChange([...images, ...newUploaded]);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to upload image");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = async (index: number) => {
    const target = images[index];
    if (target?.public_id) {
      deleteMediaAsset(target.public_id).catch(() => { });
    }

    const updated = images.filter((_, i) => i !== index);
    if (target.is_primary && updated.length > 0) {
      updated[0].is_primary = true;
    }
    onChange(updated);
  };

  const handleSetPrimary = (index: number) => {
    const updated = images.map((img, i) => ({
      ...img,
      is_primary: i === index,
    }));
    onChange(updated);
  };

  const handleMove = (index: number, direction: "left" | "right") => {
    const targetIndex = direction === "left" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const copy = [...images];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIndex, 0, moved);
    onChange(copy);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Upload Zone */}
      <div
        onClick={() => !uploading && fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${uploading
            ? "border-blue-300 bg-blue-50/50 cursor-not-allowed"
            : "border-slate-200 hover:border-blue-600 hover:bg-blue-50/30"
          }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
          multiple={!isSingle}
          onChange={handleFileSelect}
          disabled={uploading}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              {uploading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <Upload className="w-6 h-6" />
              )}
            </div>
            <div className="text-xs font-bold text-slate-700">
              {uploading
                ? "Uploading image(s)..."
                : isSingle
                  ? "Click to select or replace image"
                  : "Click to select or drag multiple images"}
            </div>
            <div className="text-[11px] text-slate-400">
              JPEG, PNG, WEBP, SVG up to 25MB {!isSingle && "(Select multiple files at once)"}
            </div>
          </div>
        </div>

        {/* Image Preview Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {images.map((img, index) => (
              <div
                key={img.public_id || index}
                className={`group relative aspect-square rounded-2xl border-2 overflow-hidden bg-slate-50 transition-all ${img.is_primary ? "border-blue-600 shadow-sm" : "border-slate-200"
                  }`}
              >
                <Image
                  src={img.url || "/placeholder.png"}
                  alt="Product preview"
                  fill
                  unoptimized
                  sizes="150px"
                  className="object-contain p-2"
                  onError={(e: any) => {
                    e.currentTarget.src = "/placeholder.png";
                  }}
                />

                {/* Primary badge */}
                {img.is_primary && (
                    <div className="absolute top-2 left-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                      Primary
                    </div>
              )}

                    {/* Actions Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                      <div className="flex justify-between items-center">
                        {!img.is_primary && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSetPrimary(index);
                            }}
                            title="Set as primary"
                            className="p-1 rounded-lg bg-white/90 text-slate-700 hover:text-blue-600 hover:bg-white"
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(index);
                          }}
                          title="Remove image"
                          className="p-1 rounded-lg bg-red-600 text-white hover:bg-red-700 ml-auto"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Move Left / Right */}
                      <div className="flex justify-between items-center">
                        {index > 0 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMove(index, "left");
                            }}
                            title="Move left"
                            className="p-1 rounded-lg bg-white/90 text-slate-700 hover:text-blue-600 hover:bg-white"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        ) : <span />}

                        {index < images.length - 1 ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMove(index, "right");
                            }}
                            title="Move right"
                            className="p-1 rounded-lg bg-white/90 text-slate-700 hover:text-blue-600 hover:bg-white"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        ) : <span />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
}
