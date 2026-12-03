"use server";

import { createClient } from "@/lib/supabase/server";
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

    // Always persist to CMS store
    const cmsCategory = saveCmsCategory({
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

    try {
      const supabase = await createClient();
      await supabase.from("categories").insert(parsed.data);
      await supabase.from("activity_logs").insert({
        actor_id: staff.id,
        actor_name: staff.fullName,
        actor_email: staff.email,
        action: "CREATE_CATEGORY",
        entity: "category",
        entity_id: cmsCategory.id,
        metadata: { name: cmsCategory.name },
      });
    } catch (err) {
      // Supabase offline, local CMS store is primary
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { ok: true, data: cmsCategory };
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

    // Always persist to CMS store
    const cmsCategory = saveCmsCategory({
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

    try {
      const supabase = await createClient();
      await supabase.from("categories").update(parsed.data).eq("id", id);
      await supabase.from("activity_logs").insert({
        actor_id: staff.id,
        actor_name: staff.fullName,
        actor_email: staff.email,
        action: "UPDATE_CATEGORY",
        entity: "category",
        entity_id: id,
        metadata: { name: cmsCategory.name },
      });
    } catch (err) {
      // Supabase offline, local CMS store is primary
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath(`/admin/categories/${id}`);
    revalidatePath("/categories");

    return { ok: true, data: cmsCategory };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update category" };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    deleteCmsCategory(id);

    try {
      const supabase = await createClient();
      await supabase.from("categories").delete().eq("id", id);
      await supabase.from("activity_logs").insert({
        actor_id: staff.id,
        actor_name: staff.fullName,
        actor_email: staff.email,
        action: "DELETE_CATEGORY",
        entity: "category",
        entity_id: id,
      });
    } catch (err) {
      // Supabase offline, local CMS store is primary
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/categories");
    revalidatePath("/categories");

    return { ok: true, data: { id } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete category" };
  }
}
