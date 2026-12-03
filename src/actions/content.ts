"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth-guards";
import { revalidatePath, revalidateTag } from "next/cache";
import { saveCmsContent } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function updateSiteContent(contents: Record<string, any>): Promise<ActionResult> {
  try {
    const staff = await requireStaff();

    // Always persist locally in CMS store
    saveCmsContent(contents);

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const upsertRows = Object.entries(contents).map(([key, value]) => ({
          key,
          value: JSON.parse(JSON.stringify(value)),
          updated_at: new Date().toISOString(),
        }));

        await supabase.from("site_content").upsert(upsertRows, { onConflict: "key" });
        await supabase.from("activity_logs").insert({
          actor_id: staff.id,
          actor_name: staff.fullName,
          actor_email: staff.email,
          action: "UPDATE_SITE_CONTENT",
          entity: "site_content",
          metadata: { updatedKeys: Object.keys(contents) },
        });
      } catch {
        // Local CMS store already saved
      }
    }

    revalidateTag("content");
    revalidatePath("/", "layout");
    revalidatePath("/about");
    revalidatePath("/admin/content");

    return { ok: true, data: { success: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update site content" };
  }
}
