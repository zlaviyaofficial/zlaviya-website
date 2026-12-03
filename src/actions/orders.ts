"use server";

import { createClient } from "@/lib/supabase/server";
import { getOptionalUser, requireAdminOrManager } from "@/lib/auth-guards";
import { checkoutSchema, orderStatusUpdateSchema, type CheckoutInput } from "@/lib/validation/orders";
import { revalidatePath } from "next/cache";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function placeOrder(input: CheckoutInput): Promise<ActionResult> {
  try {
    const parsed = checkoutSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const user = await getOptionalUser();
    const supabase = await createClient();

    // Format items array for RPC
    const itemsPayload = parsed.data.items.map((i) => ({
      product_id: i.productId,
      quantity: i.quantity,
    }));

    // Call transactional place_order RPC in Supabase Postgres
    const { data: orderResult, error } = await supabase.rpc("place_order", {
      p_customer_name: parsed.data.customerName,
      p_customer_email: parsed.data.customerEmail || null,
      p_customer_phone: parsed.data.customerPhone,
      p_customer_address: parsed.data.customerAddress,
      p_city: parsed.data.city,
      p_items: itemsPayload,
      p_payment_method: parsed.data.paymentMethod,
      p_notes: parsed.data.notes || null,
      p_user_id: user?.id || null,
    });

    if (error || !orderResult) {
      return {
        ok: false,
        error: error?.message || "Order placement failed. Please verify stock availability.",
      };
    }

    revalidatePath("/admin/orders");
    if (user) {
      revalidatePath("/account");
    }

    return {
      ok: true,
      data: orderResult,
    };
  } catch (error: any) {
    return {
      ok: false,
      error: error?.message || "Failed to place order",
    };
  }
}

export async function updateOrderStatus(orderId: string, status: string): Promise<ActionResult> {
  try {
    const staff = await requireAdminOrManager();
    const parsed = orderStatusUpdateSchema.safeParse({ orderId, status });
    if (!parsed.success) {
      return { ok: false, error: "Invalid status" };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("orders")
      .update({ status: parsed.data.status })
      .eq("id", orderId)
      .select()
      .single();

    if (error) return { ok: false, error: error.message };

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "UPDATE_ORDER_STATUS",
      entity: "order",
      entity_id: orderId,
      metadata: { newStatus: status, orderNumber: data.order_number },
    });

    revalidatePath("/admin/orders");
    revalidatePath("/account");

    return { ok: true, data };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update order status" };
  }
}

