"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireStaff } from "@/lib/auth-guards";
import { categorySchema, type CategoryFormInput } from "@/lib/validation/categories";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { saveCmsCategory, deleteCmsCategory } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createCategory(input: CategoryFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const supabase = createAdminClient();
    const { data: created, error: dbError } = await supabase
      .from("categories")
      .insert(parsed.data)
      .select()
      .single();

    if (dbError || !created) {
      return { ok: false, error: dbError?.message || "Failed to create category in database" };
    }

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "CREATE_CATEGORY",
      entity: "category",
      entity_id: created.id,
      metadata: { name: created.name },
    });

    try {
      saveCmsCategory({
        id: created.id,
        name: parsed.data.name,
        slug: parsed.data.slug,
        parent_id: parsed.data.parent_id,
        short_desc: parsed.data.short_desc,
        description: parsed.data.description,
        thumbnail_image_url: parsed.data.thumbnail_image_url,
        thumbnail_image_public_id: parsed.data.thumbnail_image_public_id,
        cover_image_url: parsed.data.cover_image_url,
        cover_image_public_id: parsed.data.cover_image_public_id,
        display_order: parsed.data.display_order,
        is_featured: parsed.data.is_featured,
        is_active: parsed.data.is_active,
        spec_template: parsed.data.spec_template,
        seo_title: parsed.data.seo_title,
        seo_description: parsed.data.seo_description,
      });
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { ok: true, data: created };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create category" };
  }
}

export async function updateCategory(id: string, input: CategoryFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = categorySchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const supabase = createAdminClient();
    const { data: updated, error: dbError } = await supabase
      .from("categories")
      .update(parsed.data)
      .eq("id", id)
      .select()
      .single();

    if (dbError || !updated) {
      return { ok: false, error: dbError?.message || "Failed to update category in database" };
    }

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "UPDATE_CATEGORY",
      entity: "category",
      entity_id: id,
      metadata: { name: updated.name },
    });

    try {
      saveCmsCategory({
        id,
        name: parsed.data.name,
        slug: parsed.data.slug,
        parent_id: parsed.data.parent_id,
        short_desc: parsed.data.short_desc,
        description: parsed.data.description,
        thumbnail_image_url: parsed.data.thumbnail_image_url,
        thumbnail_image_public_id: parsed.data.thumbnail_image_public_id,
        cover_image_url: parsed.data.cover_image_url,
        cover_image_public_id: parsed.data.cover_image_public_id,
        display_order: parsed.data.display_order,
        is_featured: parsed.data.is_featured,
        is_active: parsed.data.is_active,
        spec_template: parsed.data.spec_template,
        seo_title: parsed.data.seo_title,
        seo_description: parsed.data.seo_description,
      });
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath(`/admin/categories/${id}`);
    revalidatePath("/categories");

    return { ok: true, data: updated };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update category" };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const supabase = createAdminClient();
    const { error: dbError } = await supabase.from("categories").delete().eq("id", id);
    if (dbError) {
      return { ok: false, error: dbError.message };
    }

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "DELETE_CATEGORY",
      entity: "category",
      entity_id: id,
    });

    try {
      deleteCmsCategory(id);
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { ok: true, data: { id } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete category" };
  }
}
