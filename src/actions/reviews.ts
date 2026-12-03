"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser, requireStaff } from "@/lib/auth-guards";
import { reviewSubmitSchema, reviewModerationSchema } from "@/lib/validation/reviews";
import { revalidatePath } from "next/cache";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitReview(input: {
  productId: string;
  customerName: string;
  customerEmail?: string;
  rating: number;
  comment: string;
  website_url?: string;
}): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const parsed = reviewSubmitSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    // Bot honeypot check
    if (parsed.data.website_url) {
      return { ok: false, error: "Spam submission rejected" };
    }

    const supabase = await createClient();

    // Check if user already reviewed this product
    const { data: existing } = await supabase
      .from("reviews")
      .select("id")
      .eq("product_id", parsed.data.productId)
      .eq("user_id", user.id)
      .single();

    if (existing) {
      return { ok: false, error: "You have already submitted a review for this product" };
    }

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: parsed.data.productId,
        user_id: user.id,
        customer_name: parsed.data.customerName,
        customer_email: parsed.data.customerEmail || user.email,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        is_approved: false, // Requires staff moderation
      })
      .select()
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/reviews");

    return {
      ok: true,
      data: {
        message: "Your review has been submitted and is awaiting approval by our staff.",
      },
    };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to submit review" };
  }
}

export async function moderateReview(reviewId: string, isApproved: boolean): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = reviewModerationSchema.safeParse({ reviewId, isApproved });
    if (!parsed.success) return { ok: false, error: "Invalid review ID" };

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reviews")
      .update({ is_approved: parsed.data.isApproved })
      .eq("id", reviewId)
      .select("product_id")
      .single();

    if (error) return { ok: false, error: error.message };

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: isApproved ? "APPROVE_REVIEW" : "UNAPPROVE_REVIEW",
      entity: "review",
      entity_id: reviewId,
    });

    revalidatePath("/admin/reviews");
    revalidatePath("/shop");
    revalidatePath("/", "layout");

    return { ok: true, data: { is_approved: isApproved } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to moderate review" };
  }
}

export async function deleteReview(reviewId: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const supabase = await createClient();

    const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
    if (error) return { ok: false, error: error.message };

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "DELETE_REVIEW",
      entity: "review",
      entity_id: reviewId,
    });

    revalidatePath("/admin/reviews");
    revalidatePath("/", "layout");

    return { ok: true, data: { deleted: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete review" };
  }
}

