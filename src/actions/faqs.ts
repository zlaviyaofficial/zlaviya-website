"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth-guards";
import { faqSchema } from "@/lib/validation/settings";
import { revalidatePath } from "next/cache";
import { saveCmsFaq, deleteCmsFaq } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createFaq(input: {
  question: string;
  answer: string;
  category?: string;
  display_order?: number;
  is_active?: boolean;
}): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = faqSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Validation failed" };

    const cmsFaq = saveCmsFaq({
      question: parsed.data.question,
      answer: parsed.data.answer,
      category: parsed.data.category,
      display_order: parsed.data.display_order ?? 99,
      is_active: parsed.data.is_active ?? true,
    });

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const { data } = await supabase.from("faqs").insert(parsed.data).select().single();
        if (data) {
          await supabase.from("activity_logs").insert({
            actor_id: staff.id,
            actor_name: staff.fullName,
            actor_email: staff.email,
            action: "CREATE_FAQ",
            entity: "faq",
            entity_id: data.id,
          });
        }
      } catch {
        // Local CMS store already updated
      }
    }

    revalidatePath("/faq");
    revalidatePath("/admin/content");
    return { ok: true, data: cmsFaq };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create FAQ" };
  }
}

export async function deleteFaq(faqId: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    deleteCmsFaq(faqId);

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        await supabase.from("faqs").delete().eq("id", faqId);
        await supabase.from("activity_logs").insert({
          actor_id: staff.id,
          actor_name: staff.fullName,
          actor_email: staff.email,
          action: "DELETE_FAQ",
          entity: "faq",
          entity_id: faqId,
        });
      } catch {
        // Local CMS store already updated
      }
    }

    revalidatePath("/faq");
    revalidatePath("/admin/content");
    return { ok: true, data: { deleted: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete FAQ" };
  }
}
