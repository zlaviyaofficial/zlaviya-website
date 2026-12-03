import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { requireAdminOrManager, requireStaff, requireUser } from "@/lib/auth-guards";
import { getCmsData, SEED_BRANDS } from "@/lib/cms-store";

export async function getMyOrders() {
  const user = await requireUser();
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(`
      *,
      items:order_items(*)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching user orders:", error);
    return [];
  }

  return (data || []).map((o: any) => ({
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerEmail: o.customer_email,
    customerPhone: o.customer_phone,
    customerAddress: o.customer_address,
    city: o.city,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shipping_fee),
    discount: Number(o.discount),
    total: Number(o.total),
    status: o.status,
    paymentMethod: o.payment_method,
    notes: o.notes,
    createdAt: o.created_at,
    items: (o.items || []).map((i: any) => ({
      id: i.id,
      productName: i.product_name,
      productImage: i.product_image_url,
      sku: i.sku,
      price: Number(i.unit_price),
      quantity: i.quantity,
      total: Number(i.total),
    })),
  }));
}

export async function getAllOrders(statusFilter?: string) {
  await requireAdminOrManager();
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  let query = supabase.from("orders").select(`
    *,
    items:order_items(*)
  `).order("created_at", { ascending: false });

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    console.error("Error fetching all orders:", error);
    return [];
  }

  return (data || []).map((o: any) => ({
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerEmail: o.customer_email,
    customerPhone: o.customer_phone,
    customerAddress: o.customer_address,
    city: o.city,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shipping_fee),
    discount: Number(o.discount),
    total: Number(o.total),
    status: o.status,
    paymentMethod: o.payment_method,
    notes: o.notes,
    createdAt: o.created_at,
    items: (o.items || []).map((i: any) => ({
      id: i.id,
      productName: i.product_name,
      productImage: i.product_image_url,
      sku: i.sku,
      price: Number(i.unit_price),
      quantity: i.quantity,
      total: Number(i.total),
    })),
  }));
}

export async function getOrderById(id: string) {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data: o, error } = await supabase
    .from("orders")
    .select(`*, items:order_items(*)`)
    .eq("id", id)
    .single();

  if (error || !o) return null;

  return {
    id: o.id,
    orderNumber: o.order_number,
    customerName: o.customer_name,
    customerEmail: o.customer_email,
    customerPhone: o.customer_phone,
    customerAddress: o.customer_address,
    city: o.city,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shipping_fee),
    discount: Number(o.discount),
    total: Number(o.total),
    status: o.status,
    paymentMethod: o.payment_method,
    notes: o.notes,
    createdAt: o.created_at,
    items: (o.items || []).map((i: any) => ({
      id: i.id,
      productId: i.product_id,
      productName: i.product_name,
      productImage: i.product_image_url,
      sku: i.sku,
      price: Number(i.unit_price),
      quantity: i.quantity,
      total: Number(i.total),
    })),
  };
}

export async function getAdminStats() {
  await requireStaff();

  if (!isSupabaseConfigured()) {
    const cms = getCmsData();
    const lowStockCount = cms.products.filter((p) => (p.stock ?? 0) <= 5).length;
    return {
      totalProducts: cms.products.length,
      totalCategories: cms.categories.length,
      totalBrands: (cms.brands || SEED_BRANDS).length,
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      lowStockCount,
      recentOrders: [],
      recentProducts: cms.products.slice(0, 5).map((p) => ({
        ...p,
        images: p.images || [],
      })),
      activityLogs: [],
    };
  }

  const supabase = await createClient();
  const [
    { count: totalProducts },
    { count: totalCategories },
    { count: totalBrands },
    { count: totalOrders },
    { data: ordersData },
    { count: lowStockCount },
    { data: recentOrders },
    { data: recentProducts },
    { data: activityLogs },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("brands").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("total, status"),
    supabase.from("products").select("*", { count: "exact", head: true }).lte("stock", 5),
    supabase.from("orders").select("*, items:order_items(*)").order("created_at", { ascending: false }).limit(5),
    supabase.from("products").select("*, category:categories(name), images:product_images(url)").order("created_at", { ascending: false }).limit(5),
    supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(6),
  ]);

  const orders = ordersData || [];
  const totalRevenue = orders.reduce((sum: number, o: any) => sum + (Number(o.total) || 0), 0);
  const pendingOrders = orders.filter((o: any) => o.status === "PENDING").length;

  return {
    totalProducts: totalProducts || 0,
    totalCategories: totalCategories || 0,
    totalBrands: totalBrands || 0,
    totalOrders: totalOrders || 0,
    totalRevenue,
    pendingOrders,
    lowStockCount: lowStockCount || 0,
    recentOrders: (recentOrders || []).map((o: any) => ({
      ...o,
      orderNumber: o.order_number,
      customerName: o.customer_name,
      total: Number(o.total),
      createdAt: o.created_at,
    })),
    recentProducts: (recentProducts || []).map((p: any) => ({
      ...p,
      price: Number(p.price),
      salePrice: p.sale_price ? Number(p.sale_price) : null,
      images: p.images || [],
    })),
    activityLogs: activityLogs || [],
  };
}
