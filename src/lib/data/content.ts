import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCmsContent } from "@/lib/cms-store";
import { unstable_cache } from "next/cache";

export interface SiteContentMap {
  hero_badges?: {
    warrantyTitle?: string;
    warrantySubtitle?: string;
    discountBadge?: string;
    trustTitle?: string;
  };
  home_features?: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  why_choose_us?: Array<{
    step: string;
    title: string;
    description: string;
  }>;
  footer_features?: Array<{
    title: string;
    description: string;
  }>;
  about_page?: {
    tagline?: string;
    title?: string;
    description?: string;
    bannerImage?: string;
    bannerTitle?: string;
    bannerSubtitle?: string;
    values?: Array<{ title: string; description: string; icon: string }>;
    brandPartners?: string[];
  };
  legal_privacy?: {
    title: string;
    content: string;
  };
  legal_terms?: {
    title: string;
    content: string;
  };
  legal_warranty?: {
    title: string;
    content: string;
  };
  [key: string]: any;
}

export const getSiteContent = unstable_cache(
  async (): Promise<SiteContentMap> => {
    if (isSupabaseConfigured()) {
      try {
        const supabase = await createClient();
        const { data, error } = await supabase.from("site_content").select("key, value");

        if (!error && data && data.length > 0) {
          const map: SiteContentMap = {};
          data.forEach((item) => {
            map[item.key] = item.value;
          });
          return map;
        }
      } catch {
        // fallback to local CMS store
      }
    }
    return getCmsContent();
  },
  ["site_content_cache"],
  { tags: ["content"], revalidate: 60 }
);
