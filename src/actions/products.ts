"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireStaff } from "@/lib/auth-guards";
import { productSchema, type ProductFormInput } from "@/lib/validation/products";
import { destroyCloudinaryAsset } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { saveCmsProduct, deleteCmsProduct } from "@/lib/cms-store";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createProduct(input: ProductFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const { images, ...productData } = parsed.data;

    const supabase = createAdminClient();
    const { data: created, error: dbError } = await supabase
      .from("products")
      .insert({
        name: productData.name,
        slug: productData.slug,
        sku: productData.sku || null,
        brand_id: productData.brand_id || null,
        category_id: productData.category_id,
        short_desc: productData.short_desc || null,
        description: productData.description || null,
        price: productData.price,
        sale_price: productData.sale_price || null,
        discount: productData.discount || null,
        stock: productData.stock,
        stock_status: productData.stock_status,
        is_active: productData.is_active,
        is_featured: productData.is_featured,
        is_bestseller: productData.is_bestseller,
        is_new_arrival: productData.is_new_arrival,
        is_offer: productData.is_offer,
        specifications: productData.specifications,
        warranty: productData.warranty || null,
        tags: productData.tags,
        seo_title: productData.seo_title || null,
        seo_description: productData.seo_description || null,
      })
      .select()
      .single();

    if (dbError || !created) {
      return { ok: false, error: dbError?.message || "Failed to create product in database" };
    }

    if (images && images.length > 0) {
      const imageRows = images.map((img, index) => ({
        product_id: created.id,
        url: img.url,
        public_id: img.public_id,
        is_primary: img.is_primary || index === 0,
        sort_order: index,
      }));
      await supabase.from("product_images").insert(imageRows);
    }

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "CREATE_PRODUCT",
      entity: "product",
      entity_id: created.id,
      metadata: { name: created.name, sku: created.sku },
    });

    try {
      saveCmsProduct({
        id: created.id,
        name: productData.name,
        slug: productData.slug,
        sku: productData.sku || null,
        brand_id: productData.brand_id || null,
        category_id: productData.category_id,
        short_desc: productData.short_desc || null,
        description: productData.description || null,
        specifications: productData.specifications || [],
        warranty: productData.warranty || null,
        tags: productData.tags || [],
        seo_title: productData.seo_title || null,
        seo_description: productData.seo_description || null,
        price: productData.price,
        sale_price: productData.sale_price || null,
        discount: productData.discount || null,
        stock: productData.stock,
        stock_status: productData.stock_status,
        is_active: productData.is_active,
        is_featured: productData.is_featured,
        is_bestseller: productData.is_bestseller,
        is_new_arrival: productData.is_new_arrival,
        is_offer: productData.is_offer,
        images: (images || []).map((img, idx) => ({
          url: img.url,
          public_id: img.public_id,
          is_primary: img.is_primary || idx === 0,
          sort_order: idx,
        })),
      });
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/products");
    revalidatePath("/shop");

    return { ok: true, data: created };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create product" };
  }
}

export async function updateProduct(id: string, input: ProductFormInput): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const parsed = productSchema.safeParse(input);

    if (!parsed.success) {
      return {
        ok: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const { images, ...productData } = parsed.data;

    const supabase = createAdminClient();
    const { data: updated, error: dbError } = await supabase
      .from("products")
      .update({
        name: productData.name,
        slug: productData.slug,
        sku: productData.sku || null,
        brand_id: productData.brand_id || null,
        category_id: productData.category_id,
        short_desc: productData.short_desc || null,
        description: productData.description || null,
        price: productData.price,
        sale_price: productData.sale_price || null,
        discount: productData.discount || null,
        stock: productData.stock,
        stock_status: productData.stock_status,
        is_active: productData.is_active,
        is_featured: productData.is_featured,
        is_bestseller: productData.is_bestseller,
        is_new_arrival: productData.is_new_arrival,
        is_offer: productData.is_offer,
        specifications: productData.specifications,
        warranty: productData.warranty || null,
        tags: productData.tags,
        seo_title: productData.seo_title || null,
        seo_description: productData.seo_description || null,
      })
      .eq("id", id)
      .select()
      .single();

    if (dbError || !updated) {
      return { ok: false, error: dbError?.message || "Failed to update product in database" };
    }

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "UPDATE_PRODUCT",
      entity: "product",
      entity_id: id,
      metadata: { name: updated.name, sku: updated.sku },
    });

    try {
      saveCmsProduct({
        id,
        name: productData.name,
        slug: productData.slug,
        sku: productData.sku || null,
        brand_id: productData.brand_id || null,
        category_id: productData.category_id,
        short_desc: productData.short_desc || null,
        description: productData.description || null,
        specifications: productData.specifications || [],
        warranty: productData.warranty || null,
        tags: productData.tags || [],
        seo_title: productData.seo_title || null,
        seo_description: productData.seo_description || null,
        price: productData.price,
        sale_price: productData.sale_price || null,
        discount: productData.discount || null,
        stock: productData.stock,
        stock_status: productData.stock_status,
        is_active: productData.is_active,
        is_featured: productData.is_featured,
        is_bestseller: productData.is_bestseller,
        is_new_arrival: productData.is_new_arrival,
        is_offer: productData.is_offer,
        images: (images || []).map((img, idx) => ({
          url: img.url,
          public_id: img.public_id,
          is_primary: img.is_primary || idx === 0,
          sort_order: idx,
        })),
      });
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${id}`);
    revalidatePath("/shop");

    return { ok: true, data: updated };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update product" };
  }
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  try {
    const staff = await requireStaff();
    const supabase = createAdminClient();
    const { error: dbError } = await supabase.from("products").delete().eq("id", id);
    if (dbError) {
      return { ok: false, error: dbError.message };
    }

    await supabase.from("activity_logs").insert({
      actor_id: staff.id,
      actor_name: staff.fullName,
      actor_email: staff.email,
      action: "DELETE_PRODUCT",
      entity: "product",
      entity_id: id,
    });

    try {
      deleteCmsProduct(id);
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/", "layout");
    revalidatePath("/admin/products");
    revalidatePath("/shop");

    return { ok: true, data: { deleted: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete product" };
  }
}

export async function toggleProductActive(id: string, isActive: boolean): Promise<ActionResult> {
  try {
    await requireStaff();
    const supabase = createAdminClient();
    const { error: dbError } = await supabase
      .from("products")
      .update({ is_active: isActive })
      .eq("id", id);

    if (dbError) {
      return { ok: false, error: dbError.message };
    }

    try {
      saveCmsProduct({ id, is_active: isActive } as any);
    } catch {
      // Ignore read-only filesystem on serverless/Vercel
    }

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    return { ok: true, data: { is_active: isActive } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to toggle status" };
  }
}
