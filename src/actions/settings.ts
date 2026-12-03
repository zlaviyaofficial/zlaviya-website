"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireAdminOrManager } from "@/lib/auth-guards";
import { revalidatePath, revalidateTag } from "next/cache";
import { saveCmsSettings } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function updateStoreSettings(settings: Record<string, any>): Promise<ActionResult> {
  try {
    const admin = await requireAdminOrManager();

    // Always persist in local CMS store
    saveCmsSettings(settings);

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const upsertRows = Object.entries(settings).map(([key, value]) => ({
          key,
          value: typeof value === "string" ? value : JSON.parse(JSON.stringify(value)),
          updated_at: new Date().toISOString(),
        }));

        await supabase.from("store_settings").upsert(upsertRows, { onConflict: "key" });
        await supabase.from("activity_logs").insert({
          actor_id: admin.id,
          actor_name: admin.fullName,
          actor_email: admin.email,
          action: "UPDATE_STORE_SETTINGS",
          entity: "store_settings",
          metadata: { updatedKeys: Object.keys(settings) },
        });
      } catch {
        // Local CMS store already updated
      }
    }

    revalidateTag("settings");
    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");

    return { ok: true, data: { success: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to save store settings" };
  }
}
