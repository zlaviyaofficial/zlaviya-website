import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCmsSettings } from "@/lib/cms-store";
import { unstable_cache } from "next/cache";

export interface StoreSettingsMap {
  store_name?: string;
  store_tagline?: string;
  store_phone?: string;
  store_whatsapp?: string;
  store_email?: string;
  store_address?: string;
  store_currency?: string;
  store_opening_hours?: string;
  whatsapp_message_template?: string;
  whatsapp_general_message?: string;
  social_facebook?: string;
  social_instagram?: string;
  social_youtube?: string;
  seo_meta_title?: string;
  seo_meta_desc?: string;
  order_prefix?: string;
  shipping_fee?: number;
  free_shipping_threshold?: number;
  default_city?: string;
  [key: string]: any;
}

export const getStoreSettings = unstable_cache(
  async (): Promise<StoreSettingsMap> => {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase.from("store_settings").select("key, value");

        if (!error && data && data.length > 0) {
          const map: StoreSettingsMap = {};
          data.forEach((item) => {
            map[item.key] = item.value;
          });
          return map;
        }
      } catch {
        // fallback to local CMS
      }
    }
    return getCmsSettings();
  },
  ["store_settings_cache"],
  { tags: ["settings"], revalidate: 60 }
);
