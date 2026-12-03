import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCmsBanners } from "@/lib/cms-store";

export async function getAllBanners() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("banners")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((b: any) => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle,
          description: b.description,
          image: b.image_url,
          imageUrl: b.image_url,
          imagePublicId: b.image_public_id,
          buttonText: b.cta_text,
          buttonUrl: b.cta_url,
          position: b.position,
          isActive: b.is_active,
          displayOrder: b.sort_order,
        }));
      }
    } catch {
      // fallback
    }
  }

  return getCmsBanners();
}

export async function getActiveBanners(position?: "HERO" | "PROMO_MIDDLE" | "PROMO_BOTTOM") {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from("banners").select("*").eq("is_active", true).order("sort_order", { ascending: true });

      if (position) {
        query = query.eq("position", position);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((b: any) => ({
          id: b.id,
          title: b.title,
          subtitle: b.subtitle,
          description: b.description,
          image: b.image_url,
          imageUrl: b.image_url,
          buttonText: b.cta_text,
          buttonUrl: b.cta_url,
          position: b.position,
          isActive: b.is_active,
          displayOrder: b.sort_order,
        }));
      }
    } catch {
      // fallback
    }
  }

  return getCmsBanners(position).filter((b) => b.isActive);
}

export async function getHeroBanner() {
  const banners = await getActiveBanners("HERO");
  return banners[0] || null;
}

export async function getPromoMiddleBanner() {
  const banners = await getActiveBanners("PROMO_MIDDLE");
  return banners[0] || null;
}

export async function getPromoBottomBanner() {
  const banners = await getActiveBanners("PROMO_BOTTOM");
  return banners[0] || null;
}
