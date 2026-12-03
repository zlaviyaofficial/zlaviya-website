"use server";

import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth-guards";
import { bannerSchema, type BannerFormInput } from "@/lib/validation/banners";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { saveCmsBanner, deleteCmsBanner } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createBanner(input: BannerFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = bannerSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    // Always persist to CMS store
    const cmsBanner = saveCmsBanner({
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      description: parsed.data.description,
      image_url: parsed.data.image_url,
      image_public_id: parsed.data.image_public_id,
      cta_text: parsed.data.cta_text,
      cta_url: parsed.data.cta_url,
      position: parsed.data.position,
      is_active: parsed.data.is_active,
      sort_order: parsed.data.sort_order,
    });

    try {
      const supabase = await createClient();
      await supabase.from("banners").insert(parsed.data);
      await supabase.from("activity_logs").insert({
        actor_id: staff.id,
        actor_name: staff.fullName,
        actor_email: staff.email,
        action: "CREATE_BANNER",
        entity: "banner",
        entity_id: cmsBanner.id,
        metadata: { title: cmsBanner.title, position: cmsBanner.position },
      });
    } catch (err) {
      // Supabase offline, local CMS store is primary
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/banners");

    return { ok: true, data: cmsBanner };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create banner" };
  }
}

export async function updateBanner(id: string, input: BannerFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = bannerSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    // Always persist to CMS store
    const cmsBanner = saveCmsBanner({
      id,
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      description: parsed.data.description,
      image_url: parsed.data.image_url,
      image_public_id: parsed.data.image_public_id,
      cta_text: parsed.data.cta_text,
      cta_url: parsed.data.cta_url,
      position: parsed.data.position,
      is_active: parsed.data.is_active,
      sort_order: parsed.data.sort_order,
    });

    try {
      const supabase = await createClient();
      await supabase.from("banners").update(parsed.data).eq("id", id);
      await supabase.from("activity_logs").insert({
        actor_id: staff.id,
        actor_name: staff.fullName,
        actor_email: staff.email,
        action: "UPDATE_BANNER",
        entity: "banner",
        entity_id: id,
        metadata: { title: cmsBanner.title, position: cmsBanner.position },
      });
    } catch (err) {
      // Supabase offline, local CMS store is primary
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/banners");

    return { ok: true, data: cmsBanner };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update banner" };
  }
}

export async function deleteBanner(id: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    deleteCmsBanner(id);

    try {
      const supabase = await createClient();
      await supabase.from("banners").delete().eq("id", id);
      await supabase.from("activity_logs").insert({
        actor_id: staff.id,
        actor_name: staff.fullName,
        actor_email: staff.email,
        action: "DELETE_BANNER",
        entity: "banner",
        entity_id: id,
      });
    } catch (err) {
      // Supabase offline, local CMS store is primary
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/banners");

    return { ok: true, data: { id } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete banner" };
  }
}
