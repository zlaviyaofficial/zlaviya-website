import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().optional().nullable(),
  subject: z.string().optional().nullable(),
  message: z.string().min(5, "Message must be at least 5 characters"),
  bot_field: z.string().optional().nullable(),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

