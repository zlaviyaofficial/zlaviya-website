import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCmsBrands } from "@/lib/cms-store";

export async function getBrands(options?: { all?: boolean }) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      let query = supabase.from("brands").select("*, products(count)").order("name", { ascending: true });

      if (!options?.all) {
        query = query.eq("is_active", true);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((b: any) => ({
          ...b,
          logo: b.logo_url,
          isActive: b.is_active,
          _count: {
            products: b.products?.[0]?.count || 0,
          },
        }));
      }
    } catch {
      // Fallback to local CMS store
    }
  }

  return getCmsBrands(options);
}
