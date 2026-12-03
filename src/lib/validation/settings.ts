import { z } from "zod";

export const storeSettingsSchema = z.record(z.string(), z.any());

export const siteContentSchema = z.record(z.string(), z.any());

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(5, "Message must be at least 5 characters"),
  // Honeypot field
  bot_field: z.string().max(0, "Bot detected").optional(),
});

export const faqSchema = z.object({
  question: z.string().min(3, "Question is required"),
  answer: z.string().min(3, "Answer is required"),
  category: z.string().default("General"),
  display_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

