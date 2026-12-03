import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireStaff, requireAdmin } from "@/lib/auth-guards";
import { getCmsFaqs } from "@/lib/cms-store";

export async function getProductReviews(productId: string) {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select("id, customer_name, rating, comment, created_at")
    .eq("product_id", productId)
    .eq("is_approved", true)
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []).map((r: any) => ({
    id: r.id,
    customerName: r.customer_name,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.created_at,
  }));
}

export async function getAllReviews() {
  await requireStaff();
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reviews")
    .select(`
      *,
      product:products(id, name, slug)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching all reviews:", error);
    return [];
  }

  return (data || []).map((r: any) => ({
    id: r.id,
    customerName: r.customer_name,
    customerEmail: r.customer_email,
    rating: r.rating,
    comment: r.comment,
    isApproved: r.is_approved,
    createdAt: r.created_at,
    product: r.product,
  }));
}

export async function getFaqs() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("faqs")
        .select("*")
        .eq("is_active", true)
        .order("display_order", { ascending: true });

      if (!error && data && data.length > 0) return data;
    } catch {
      // fallback to local CMS FAQs
    }
  }
  return getCmsFaqs();
}

export async function getContactMessages() {
  await requireStaff();
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return [];
  return (data || []).map((m: any) => ({
    ...m,
    isRead: m.is_read,
    createdAt: m.created_at,
  }));
}

export async function getUsersList() {
  await requireAdmin();
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) return [];
  return data || [];
}
