import { z } from "zod";

export const brandSchema = z.object({
  name: z.string().min(2, "Brand name is required"),
  slug: z.string().min(2, "Slug is required"),
  logo_url: z.string().optional().nullable(),
  logo_public_id: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

export type BrandFormInput = z.infer<typeof brandSchema>;

