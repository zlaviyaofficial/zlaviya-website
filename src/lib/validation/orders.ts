import { z } from "zod";

export const orderItemInputSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  customerEmail: z.string().email("Please provide a valid email address").optional().or(z.literal("")).nullable(),
  customerPhone: z.string().min(8, "Phone number is required"),
  customerAddress: z.string().min(5, "Complete address is required"),
  city: z.string().min(2, "City is required"),
  paymentMethod: z.enum(["WHATSAPP_INQUIRY", "BANK_TRANSFER", "COD"]).default("WHATSAPP_INQUIRY"),
  notes: z.string().optional().nullable(),
  items: z.array(orderItemInputSchema).min(1, "Order items cannot be empty"),
});

export const orderStatusUpdateSchema = z.object({
  orderId: z.string().uuid("Invalid order ID"),
  status: z.enum(["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"]),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

