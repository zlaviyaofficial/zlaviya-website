import { z } from "zod";

export const bannerSchema = z.object({
  title: z.string().min(2, "Title is required"),
  subtitle: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  image_url: z.string().min(1, "Image is required"),
  image_public_id: z.string().optional().nullable(),
  cta_text: z.string().default("Shop Now"),
  cta_url: z.string().default("/shop"),
  position: z.enum(["HERO", "PROMO_MIDDLE", "PROMO_BOTTOM"]).default("HERO"),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export type BannerFormInput = z.infer<typeof bannerSchema>;

