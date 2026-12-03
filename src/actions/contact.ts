"use server";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth-guards";
import { contactFormSchema } from "@/lib/validation/contact";
import { revalidatePath } from "next/cache";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function submitContactMessage(prevState: any, formData: FormData): Promise<ActionResult> {
  try {
    const rawData = {
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone") || undefined,
      subject: formData.get("subject") || undefined,
      message: formData.get("message"),
      bot_field: formData.get("bot_field") || undefined,
    };

    const parsed = contactFormSchema.safeParse(rawData);
    if (!parsed.success) {
      return { ok: false, error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    // Bot honeypot check
    if (parsed.data.bot_field) {
      return { ok: false, error: "Spam submission rejected" };
    }

    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      subject: parsed.data.subject || "Customer Website Inquiry",
      message: parsed.data.message,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/admin/messages");

    return {
      ok: true,
      data: {
        message: "Thank you! Your message has been sent successfully. Our team will contact you shortly.",
      },
    };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to submit message" };
  }
}

export async function markMessageRead(messageId: string, isRead: boolean = true): Promise<ActionResult> {
  try {
    await requireStaff();
    const supabase = await createClient();

    const { error } = await supabase
      .from("contact_messages")
      .update({ is_read: isRead })
      .eq("id", messageId);

    if (error) return { ok: false, error: error.message };

    revalidatePath("/admin/messages");
    return { ok: true, data: { is_read: isRead } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update message" };
  }
}
