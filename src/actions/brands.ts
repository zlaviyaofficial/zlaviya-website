"use server";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/auth-guards";
import { brandSchema, type BrandFormInput } from "@/lib/validation/brands";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { saveCmsBrand, deleteCmsBrand } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createBrand(input: BrandFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = brandSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    const cmsBrand = saveCmsBrand({
      name: parsed.data.name,
      slug: parsed.data.slug,
      logo_url: parsed.data.logo_url || null,
      logo_public_id: parsed.data.logo_public_id || null,
      description: parsed.data.description || null,
      is_active: parsed.data.is_active,
    });

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const { data } = await supabase
          .from("brands")
          .insert(parsed.data)
          .select()
          .single();

        if (data) {
          await supabase.from("activity_logs").insert({
            actor_id: staff.id,
            actor_name: staff.fullName,
            actor_email: staff.email,
            action: "CREATE_BRAND",
            entity: "brand",
            entity_id: data.id,
            metadata: { name: data.name },
          });
        }
      } catch {
        // Local CMS store already updated
      }
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/brands");
    revalidatePath("/shop");
    revalidatePath("/about");

    return { ok: true, data: cmsBrand };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create brand" };
  }
}

export async function updateBrand(id: string, input: BrandFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = brandSchema.safeParse(input);

    if (!parsed.success) {
      return { ok: false, error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors };
    }

    const cmsBrand = saveCmsBrand({
      id,
      name: parsed.data.name,
      slug: parsed.data.slug,
      logo_url: parsed.data.logo_url || null,
      logo_public_id: parsed.data.logo_public_id || null,
      description: parsed.data.description || null,
      is_active: parsed.data.is_active,
    });

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const { data: oldBrand } = await supabase
          .from("brands")
          .select("logo_public_id")
          .eq("id", id)
          .single();

        if (oldBrand?.logo_public_id && oldBrand.logo_public_id !== parsed.data.logo_public_id) {
          destroyCloudinaryAsset(oldBrand.logo_public_id).catch(() => {});
        }

        const { data } = await supabase
          .from("brands")
          .update(parsed.data)
          .eq("id", id)
          .select()
          .single();

        if (data) {
          await supabase.from("activity_logs").insert({
            actor_id: staff.id,
            actor_name: staff.fullName,
            actor_email: staff.email,
            action: "UPDATE_BRAND",
            entity: "brand",
            entity_id: id,
            metadata: { name: data.name },
          });
        }
      } catch {
        // Local CMS store already updated
      }
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/brands");
    revalidatePath("/shop");
    revalidatePath("/about");

    return { ok: true, data: cmsBrand };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update brand" };
  }
}

export async function deleteBrand(id: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    deleteCmsBrand(id);

    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const { data: oldBrand } = await supabase
          .from("brands")
          .select("logo_public_id")
          .eq("id", id)
          .single();

        if (oldBrand?.logo_public_id) {
          destroyCloudinaryAsset(oldBrand.logo_public_id).catch(() => {});
        }

        await supabase.from("brands").delete().eq("id", id);
        await supabase.from("activity_logs").insert({
          actor_id: staff.id,
          actor_name: staff.fullName,
          actor_email: staff.email,
          action: "DELETE_BRAND",
          entity: "brand",
          entity_id: id,
        });
      } catch {
        // Local CMS store already deleted
      }
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/brands");
    revalidatePath("/shop");
    revalidatePath("/about");

    return { ok: true, data: { deleted: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete brand" };
  }
}
