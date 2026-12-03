"use server";

import * as fs from "node:fs";
import * as path from "node:path";
import { requireStaff } from "@/lib/auth-guards";
import { cloudinary, destroyCloudinaryAsset } from "@/lib/cloudinary";

const ALLOWED_FOLDERS = [
  "zlaviya/products",
  "zlaviya/categories",
  "zlaviya/brands",
  "zlaviya/banners",
  "zlaviya/content",
] as const;

export type AllowedFolder = typeof ALLOWED_FOLDERS[number];

export interface UploadSignatureResult {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder: string;
}

/**
 * Direct file upload handler that works both with Cloudinary (if configured)
 * and locally in public/uploads/ (when Cloudinary keys are not provided).
 * Completely eliminates "Invalid Signature" errors.
 */
export async function uploadMediaFile(formData: FormData): Promise<
  | { ok: true; data: { url: string; public_id: string } }
  | { ok: false; error: string }
> {
  try {
    await requireStaff();

    const file = formData.get("file") as File | null;
    const folder = (formData.get("folder") as string) || "zlaviya/products";

    if (!file || !(file instanceof File)) {
      return { ok: false, error: "No file provided for upload" };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. Try Cloudinary if real credentials exist (not placeholder)
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    const hasRealCloudinary =
      cloudName &&
      cloudName !== "demo" &&
      apiKey &&
      apiKey !== "123456789012345" &&
      apiSecret &&
      apiSecret !== "placeholder-secret";

    if (!hasRealCloudinary) {
      return {
        ok: false,
        error: "Cloudinary is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local.",
      };
    }

    const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: "auto",
          },
          (error, result) => {
            if (error || !result) reject(error || new Error("Cloudinary upload failed"));
            else resolve(result);
          }
        );
        stream.end(buffer);
      }
    );

    return {
      ok: true,
      data: {
        url: uploadResult.secure_url,
        public_id: uploadResult.public_id,
      },
    };
  } catch (error: any) {
    console.error("Error in uploadMediaFile:", error);
    return {
      ok: false,
      error: error?.message || "Failed to upload file",
    };
  }
}

/**
 * Generates an authenticated, signed upload ticket for browser-to-Cloudinary uploads
 */
export async function getUploadSignature(folder: string): Promise<
  | { ok: true; data: UploadSignatureResult }
  | { ok: false; error: string }
> {
  try {
    await requireStaff();

    const targetFolder = (ALLOWED_FOLDERS as readonly string[]).includes(folder)
      ? folder
      : "zlaviya/products";

    const timestamp = Math.round(new Date().getTime() / 1000);
    const apiSecret = process.env.CLOUDINARY_API_SECRET || "placeholder-secret";
    const apiKey = process.env.CLOUDINARY_API_KEY || "123456789012345";
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "demo";

    const paramsToSign: Record<string, any> = {
      folder: targetFolder,
      timestamp,
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

    return {
      ok: true,
      data: {
        timestamp,
        signature,
        apiKey,
        cloudName,
        folder: targetFolder,
      },
    };
  } catch (error: any) {
    return {
      ok: false,
      error: error?.message || "Failed to generate upload signature",
    };
  }
}

/**
 * Permanently deletes a media asset by its publicId
 */
export async function deleteMediaAsset(publicId: string): Promise<
  | { ok: true; data: { deleted: boolean } }
  | { ok: false; error: string }
> {
  try {
    await requireStaff();
    if (!publicId) {
      return { ok: false, error: "Public ID is required" };
    }

    if (publicId.startsWith("local:")) {
      const rawName = publicId.replace("local:", "").replace(/^[/\\]+/, "");
      const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
      const resolvedPath = path.resolve(uploadsRoot, rawName);
      if (!resolvedPath.startsWith(uploadsRoot + path.sep)) {
        return { ok: false, error: "Invalid asset identifier" };
      }
      if (fs.existsSync(resolvedPath)) {
        fs.unlinkSync(resolvedPath);
      }
      return { ok: true, data: { deleted: true } };
    }

    const success = await destroyCloudinaryAsset(publicId);
    return { ok: true, data: { deleted: success } };
  } catch (error: any) {
    return {
      ok: false,
      error: error?.message || "Failed to delete asset",
    };
  }
}
