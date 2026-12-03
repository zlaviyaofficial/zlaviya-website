import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  slug: z.string().min(2, "Slug is required"),
  parent_id: z.string().optional().nullable(),
  short_desc: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  cover_image_url: z.string().optional().nullable(),
  cover_image_public_id: z.string().optional().nullable(),
  thumbnail_image_url: z.string().optional().nullable(),
  thumbnail_image_public_id: z.string().optional().nullable(),
  display_order: z.coerce.number().int().default(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  spec_template: z.array(z.string()).default([]),
  seo_title: z.string().optional().nullable(),
  seo_description: z.string().optional().nullable(),
});

export type CategoryFormInput = z.infer<typeof categorySchema>;
