import { NextRequest, NextResponse } from "next/server";
import * as fs from "node:fs";
import * as path from "node:path";
import { cloudinary } from "@/lib/cloudinary";
import { requireStaff } from "@/lib/auth-guards";

const ALLOWED_IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const ALLOWED_FOLDERS = new Set([
  "zlaviya/products",
  "zlaviya/categories",
  "zlaviya/brands",
  "zlaviya/banners",
  "zlaviya/content",
]);
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25MB

export async function POST(req: NextRequest) {
  try {
    // Enforce staff authentication — never allow anonymous file uploads
    try {
      await requireStaff();
    } catch {
      return NextResponse.json({ ok: false, error: "Unauthorized: Staff login required" }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const requestedFolder = (formData.get("folder") as string) || "zlaviya/products";
    const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : "zlaviya/products";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "No file provided" }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "File size must be between 1 byte and 25MB" },
        { status: 400 }
      );
    }

    const rawExt = path.extname(file.name).toLowerCase();
    const ext = rawExt || ".png";
    if (!ALLOWED_IMAGE_EXTENSIONS.has(ext) || (file.type && !ALLOWED_MIME_TYPES.has(file.type))) {
      return NextResponse.json(
        { ok: false, error: "Only PNG, JPEG, WEBP, and GIF image files are allowed" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 1. Check if real Cloudinary credentials exist
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    const hasRealCloudinary =
      cloudName &&
      cloudName !== "demo" &&
      cloudName !== "your-cloud-name" &&
      apiKey &&
      apiKey !== "123456789012345" &&
      apiKey !== "your-api-key" &&
      apiSecret &&
      apiSecret !== "placeholder-secret" &&
      apiSecret !== "your-api-secret";

    if (hasRealCloudinary) {
      try {
        const uploadResult = await new Promise<{ secure_url: string; public_id: string }>(
          (resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
              {
                folder,
                resource_type: "image",
              },
              (error, result) => {
                if (error || !result) reject(error || new Error("Cloudinary upload failed"));
                else resolve(result);
              }
            );
            stream.end(buffer);
          }
        );

        return NextResponse.json({
          ok: true,
          data: {
            url: uploadResult.secure_url,
            public_id: uploadResult.public_id,
          },
        });
      } catch (cloudErr) {
        console.warn("Cloudinary upload failed, using local storage:", cloudErr);
      }
    }

    // 2. Save directly to public/uploads/ with sanitized filename
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const safeBase = path.basename(file.name, path.extname(file.name)).replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60) || "image";
    const uniqueName = `${Date.now()}_${safeBase}${ext}`;
    const destinationPath = path.join(uploadsDir, uniqueName);

    fs.writeFileSync(destinationPath, buffer);

    return NextResponse.json({
      ok: true,
      data: {
        url: `/api/media/${uniqueName}`,
        public_id: `local:${uniqueName}`,
      },
    });
  } catch (error: any) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      { ok: false, error: error?.message || "Failed to upload file" },
      { status: 500 }
    );
  }
}
