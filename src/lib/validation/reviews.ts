import { z } from "zod";

export const reviewSubmitSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  customerName: z.string().min(2, "Name is required"),
  customerEmail: z.string().email().optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5, "Rating must be between 1 and 5"),
  comment: z.string().min(5, "Comment must be at least 5 characters"),
  // Honeypot field for bot protection
  website_url: z.string().max(0, "Bot detected").optional(),
});

export const reviewModerationSchema = z.object({
  reviewId: z.string().uuid("Invalid review ID"),
  isApproved: z.boolean(),
});

