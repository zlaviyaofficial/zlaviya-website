import { z } from "zod";

export const productImageSchema = z.object({
  url: z.string().min(1, "Image URL or path is required").refine(
    (val) => val.startsWith("/") || val.startsWith("http://") || val.startsWith("https://"),
    "Must be a valid image URL or uploaded file path"
  ),
  public_id: z.string().optional().default("local"),
  is_primary: z.boolean().default(false),
  sort_order: z.number().int().default(0),
});

export const productSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  slug: z.string().min(2, "Slug is required"),
  sku: z.string().optional().nullable(),
  brand_id: z.string().optional().nullable(),
  category_id: z.string().min(1, "Please select a category"),
  short_desc: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive("Price must be greater than zero"),
  sale_price: z.coerce.number().positive("Sale price must be positive").optional().nullable(),
  discount: z.coerce.number().int().min(0).max(100).optional().nullable(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(10),
  stock_status: z.enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK", "PRE_ORDER"]).default("IN_STOCK"),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  is_bestseller: z.boolean().default(false),
  is_new_arrival: z.boolean().default(false),
  is_offer: z.boolean().default(false),
  specifications: z.array(z.object({
    key: z.string().min(1),
    value: z.string().min(1),
  })).default([]),
  warranty: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
  seo_title: z.string().optional().nullable(),
  seo_description: z.string().optional().nullable(),
  images: z.array(productImageSchema).default([]),
});

export type ProductFormInput = z.infer<typeof productSchema>;
