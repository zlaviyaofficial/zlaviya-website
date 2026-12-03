import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCmsCategories, getCmsCategoryById } from "@/lib/cms-store";

export async function getCategories(options?: { all?: boolean; featured?: boolean }) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from("categories").select("*, products(count)").order("display_order", { ascending: true });

      if (!options?.all) {
        query = query.eq("is_active", true);
      }
      if (options?.featured) {
        query = query.eq("is_featured", true);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((cat: any) => ({
          ...cat,
          coverImage: cat.cover_image_url,
          thumbnailImage: cat.thumbnail_image_url,
          displayOrder: cat.display_order,
          isFeatured: cat.is_featured,
          isActive: cat.is_active,
          shortDesc: cat.short_desc,
          specTemplate: cat.spec_template,
          seoTitle: cat.seo_title,
          seoDescription: cat.seo_description,
          _count: {
            products: cat.products?.[0]?.count || 0,
          },
        }));
      }
    } catch {
      // fallback to CMS store
    }
  }

  return getCmsCategories(options);
}

export async function getCategoryById(id: string) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        return {
          ...data,
          coverImage: data.cover_image_url,
          thumbnailImage: data.thumbnail_image_url,
          displayOrder: data.display_order,
          isFeatured: data.is_featured,
          isActive: data.is_active,
          shortDesc: data.short_desc,
          specTemplate: data.spec_template,
          seoTitle: data.seo_title,
          seoDescription: data.seo_description,
        };
      }
    } catch {
      // fallback
    }
  }

  return getCmsCategoryById(id);
}

export async function getCategoryBySlug(slug: string) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("categories")
        .select("*")
        .eq("slug", slug)
        .single();

      if (!error && data) {
        return {
          ...data,
          coverImage: data.cover_image_url,
          thumbnailImage: data.thumbnail_image_url,
          displayOrder: data.display_order,
          isFeatured: data.is_featured,
          isActive: data.is_active,
          shortDesc: data.short_desc,
          specTemplate: data.spec_template,
          seoTitle: data.seo_title,
          seoDescription: data.seo_description,
        };
      }
    } catch {
      // fallback
    }
  }

  return getCmsCategoryById(slug);
}
