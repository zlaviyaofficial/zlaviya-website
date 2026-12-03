import "server-only";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "demo",
  api_key: process.env.CLOUDINARY_API_KEY || "123456789012345",
  api_secret: process.env.CLOUDINARY_API_SECRET || "placeholder-secret",
  secure: true,
});

export default cloudinary;
export { cloudinary };

/**
 * Permanently deletes an asset from Cloudinary by its public ID
 */
export async function destroyCloudinaryAsset(publicId: string): Promise<boolean> {
  if (!publicId) return false;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result?.result === "ok";
  } catch (error) {
    console.error("Cloudinary destruction error:", error);
    return false;
  }
}

/**
 * Generates an optimized Cloudinary delivery URL with f_auto, q_auto
 */
export function getOptimizedImageUrl(publicIdOrUrl: string, width?: number, height?: number): string {
  if (!publicIdOrUrl) return "/placeholder.png";
  if (!publicIdOrUrl.includes("res.cloudinary.com")) {
    return publicIdOrUrl;
  }

  const transforms = ["f_auto", "q_auto"];
  if (width) transforms.push(`w_${width}`);
  if (height) transforms.push(`h_${height}`, "c_limit");

  return publicIdOrUrl.replace("/upload/", `/upload/${transforms.join(",")}/`);
}

