import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getCmsProducts, getCmsProductById } from "@/lib/cms-store";

export interface ProductFilterOptions {
  search?: string;
  category?: string;
  brand?: string;
  featured?: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  offer?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  all?: boolean;
}

export async function getProducts(options: ProductFilterOptions = {}) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        search,
        category,
        brand,
        featured,
        bestSeller,
        newArrival,
        offer,
        minPrice,
        maxPrice,
        sort = "latest",
        page = 1,
        limit = 20,
        all = false,
      } = options;

      let query = supabase.from("products").select(`
      *,
      category:categories!inner(id, name, slug),
      brand:brands(id, name, slug),
      images:product_images(url, public_id, is_primary, sort_order)
    `, { count: "exact" });

      if (!all) {
        query = query.eq("is_active", true);
      }

      if (search && search.trim()) {
        const s = search.trim();
        query = query.or(`name.ilike.%${s}%,description.ilike.%${s}%,sku.ilike.%${s}%`);
      }

      if (category) {
        query = query.or(`category.slug.eq.${category},category_id.eq.${category}`);
      }

      if (brand) {
        query = query.or(`brand.slug.eq.${brand},brand_id.eq.${brand}`);
      }

      if (featured) query = query.eq("is_featured", true);
      if (bestSeller) query = query.eq("is_bestseller", true);
      if (newArrival) query = query.eq("is_new_arrival", true);
      if (offer) query = query.eq("is_offer", true);

      if (minPrice !== undefined && !isNaN(minPrice)) query = query.gte("price", minPrice);
      if (maxPrice !== undefined && !isNaN(maxPrice)) query = query.lte("price", maxPrice);

      // Sorting
      if (sort === "price-asc") query = query.order("price", { ascending: true });
      else if (sort === "price-desc") query = query.order("price", { ascending: false });
      else if (sort === "name-asc") query = query.order("name", { ascending: true });
      else if (sort === "name-desc") query = query.order("name", { ascending: false });
      else if (sort === "popular") query = query.order("is_bestseller", { ascending: false }).order("created_at", { ascending: false });
      else query = query.order("created_at", { ascending: false });

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to);

      const { data, count, error } = await query;
      if (!error && data && data.length > 0) {
        const productIds = data.map((p: any) => p.id);
        const ratingMap: Record<string, { avg_rating: number; review_count: number }> = {};

        if (productIds.length > 0) {
          const { data: stats } = await supabase
            .from("product_rating_stats")
            .select("product_id, avg_rating, review_count")
            .in("product_id", productIds);

          (stats || []).forEach((st: any) => {
            ratingMap[st.product_id] = {
              avg_rating: Number(st.avg_rating) || 0,
              review_count: Number(st.review_count) || 0,
            };
          });
        }

        const products = data.map((p: any) => {
          const images = (p.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order);
          const stats = ratingMap[p.id] || { avg_rating: null, review_count: 0 };

          return {
            id: p.id,
            name: p.name,
            slug: p.slug,
            sku: p.sku,
            price: Number(p.price),
            salePrice: p.sale_price ? Number(p.sale_price) : null,
            discount: p.discount,
            stock: p.stock,
            stockStatus: p.stock_status,
            isActive: p.is_active,
            isFeatured: p.is_featured,
            isBestSeller: p.is_bestseller,
            isNewArrival: p.is_new_arrival,
            isOffer: p.is_offer,
            shortDesc: p.short_desc,
            description: p.description,
            specifications: typeof p.specifications === "string" ? p.specifications : JSON.stringify(p.specifications || []),
            warranty: p.warranty,
            tags: Array.isArray(p.tags) ? p.tags.join(", ") : (p.tags || ""),
            seoTitle: p.seo_title,
            seoDescription: p.seo_description,
            category: p.category,
            brand: p.brand,
            images,
            avgRating: stats.avg_rating,
            reviewCount: stats.review_count,
          };
        });

        return {
          products,
          count: count || products.length,
          totalPages: Math.ceil((count || products.length) / limit),
        };
      }
    } catch (err) {
      // fallback
    }
  }

  const { products, total } = getCmsProducts(options);
  const limit = options?.limit || 20;
  return {
    products,
    count: total,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProductById(id: string) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: p, error } = await supabase
        .from("products")
        .select(`
        *,
        category:categories(id, name, slug),
        brand:brands(id, name, slug),
        images:product_images(id, url, public_id, is_primary, sort_order)
      `)
        .eq("id", id)
        .single();

      if (!error && p) {
        const images = (p.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order);
        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          sku: p.sku,
          price: Number(p.price),
          salePrice: p.sale_price ? Number(p.sale_price) : null,
          discount: p.discount,
          stock: p.stock,
          stockStatus: p.stock_status,
          isActive: p.is_active,
          isFeatured: p.is_featured,
          isBestSeller: p.is_bestseller,
          isNewArrival: p.is_new_arrival,
          isOffer: p.is_offer,
          shortDesc: p.short_desc,
          description: p.description,
          specifications: typeof p.specifications === "string" ? p.specifications : JSON.stringify(p.specifications || []),
          warranty: p.warranty,
          tags: Array.isArray(p.tags) ? p.tags.join(", ") : (p.tags || ""),
          seoTitle: p.seo_title,
          seoDescription: p.seo_description,
          categoryId: p.category_id,
          brandId: p.brand_id,
          category: p.category,
          brand: p.brand,
          images,
        };
      }
    } catch (err) {
      // fallback
    }
  }

  return getCmsProductById(id);
}

export async function getProductBySlug(slug: string) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data: p, error } = await supabase
        .from("products")
        .select(`
        *,
        category:categories(id, name, slug),
        brand:brands(id, name, slug),
        images:product_images(url, public_id, is_primary, sort_order)
      `)
        .eq("slug", slug)
        .single();

      if (!error && p) {
        // Fetch approved reviews
        const { data: reviews } = await supabase
          .from("reviews")
          .select("id, customer_name, rating, comment, created_at")
          .eq("product_id", p.id)
          .eq("is_approved", true)
          .order("created_at", { ascending: false });

        // Fetch rating stats
        const { data: stat } = await supabase
          .from("product_rating_stats")
          .select("avg_rating, review_count")
          .eq("product_id", p.id)
          .single();

        const images = (p.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order);

        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          sku: p.sku,
          categoryId: p.category_id,
          brandId: p.brand_id,
          price: Number(p.price),
          salePrice: p.sale_price ? Number(p.sale_price) : null,
          discount: p.discount,
          stock: p.stock,
          stockStatus: p.stock_status,
          isActive: p.is_active,
          isFeatured: p.is_featured,
          isBestSeller: p.is_bestseller,
          isNewArrival: p.is_new_arrival,
          isOffer: p.is_offer,
          shortDesc: p.short_desc,
          description: p.description,
          specifications: typeof p.specifications === "string" ? p.specifications : JSON.stringify(p.specifications || []),
          warranty: p.warranty,
          tags: Array.isArray(p.tags) ? p.tags.join(", ") : (p.tags || ""),
          seoTitle: p.seo_title,
          seoDescription: p.seo_description,
          category: p.category,
          brand: p.brand,
          images,
          reviews: (reviews || []).map((r: any) => ({
            id: r.id,
            customerName: r.customer_name,
            rating: r.rating,
            comment: r.comment,
            createdAt: r.created_at,
          })),
          avgRating: stat ? Number(stat.avg_rating) : null,
          reviewCount: stat ? Number(stat.review_count) : 0,
        };
      }
    } catch (err) {
      // fallback
    }
  }

  return getCmsProductById(slug);
}

export async function getFeaturedProducts(limit = 8) {
  const result = await getProducts({ featured: true, limit });
  return result.products;
}

export async function getBestSellers(limit = 4) {
  const result = await getProducts({ bestSeller: true, limit });
  return result.products;
}

export async function getNewArrivals(limit = 4) {
  const result = await getProducts({ newArrival: true, limit });
  if (result.products.length > 0) return result.products;
  const fallback = await getProducts({ limit });
  return fallback.products;
}

export async function getOffers(limit = 4) {
  const result = await getProducts({ offer: true, limit });
  if (result.products.length > 0) return result.products;
  const fallback = await getProducts({ limit });
  return fallback.products;
}

export async function getRelatedProducts(categoryId: string, currentProductId: string, limit = 4) {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from("products")
        .select(`
        id, name, slug, price, sale_price, discount, stock, is_bestseller,
        category:categories(name, slug),
        brand:brands(name),
        images:product_images(url, is_primary, sort_order)
      `)
        .eq("category_id", categoryId)
        .neq("id", currentProductId)
        .eq("is_active", true)
        .limit(limit);

      if (!error && data && data.length > 0) {
        const productIds = data.map((p: any) => p.id);
        const ratingMap: Record<string, { avg_rating: number; review_count: number }> = {};
        if (productIds.length > 0) {
          const { data: stats } = await supabase
            .from("product_rating_stats")
            .select("product_id, avg_rating, review_count")
            .in("product_id", productIds);

          (stats || []).forEach((st: any) => {
            ratingMap[st.product_id] = {
              avg_rating: Number(st.avg_rating) || 0,
              review_count: Number(st.review_count) || 0,
            };
          });
        }

        return data.map((p: any) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: Number(p.price),
          salePrice: p.sale_price ? Number(p.sale_price) : null,
          discount: p.discount,
          stock: p.stock,
          isBestSeller: p.is_bestseller,
          category: p.category,
          brand: p.brand,
          images: (p.images || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
          avgRating: ratingMap[p.id]?.avg_rating ?? null,
          reviewCount: ratingMap[p.id]?.review_count ?? 0,
        }));
      }
    } catch (err) {
      // fallback
    }
  }

  const { products } = getCmsProducts({ category: categoryId, limit: limit + 1 });
  return products.filter((p) => p.id !== currentProductId).slice(0, limit);
}
