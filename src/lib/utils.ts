import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number | null | undefined, currency = "Rs."): string {
  if (price === null || price === undefined || isNaN(price)) return `${currency} 0`;
  return `${currency} ${price.toLocaleString("en-PK")}`;
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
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
