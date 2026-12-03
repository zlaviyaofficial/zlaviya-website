import { createClient } from "@supabase/supabase-js";
import { execSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";

function loadEnv() {
  const envFiles = [".env.local", ".env"];
  for (const file of envFiles) {
    const fullPath = path.resolve(process.cwd(), file);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, "utf-8");
      for (const line of content.split("\n")) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith("#") && trimmed.includes("=")) {
          const [key, ...vals] = trimmed.split("=");
          const val = vals.join("=").replace(/^["']|["']$/g, "").trim();
          if (!process.env[key.trim()]) {
            process.env[key.trim()] = val;
          }
        }
      }
    }
  }
}

loadEnv();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes("placeholder")) {
  console.error("Error: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  const dbPath = path.resolve(process.cwd(), "prisma/dev.db");
  if (!fs.existsSync(dbPath)) {
    console.log("No prisma/dev.db found to migrate.");
    return;
  }

  console.log("Reading data from prisma/dev.db using python bridge...");

  const dumpScript = `
import sqlite3, json, sys

conn = sqlite3.connect("prisma/dev.db")
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

def dump_table(name):
    try:
        cursor.execute(f"SELECT * FROM {name}")
        return [dict(row) for row in cursor.fetchall()]
    except Exception as e:
        return []

data = {
    "users": dump_table("User"),
    "categories": dump_table("Category"),
    "brands": dump_table("Brand"),
    "products": dump_table("Product"),
    "images": dump_table("ProductImage"),
    "banners": dump_table("Banner"),
    "settings": dump_table("StoreSetting"),
    "faqs": dump_table("FAQ"),
}

with open("temp_sqlite_dump.json", "w", encoding="utf-8") as f:
    json.dump(data, f, default=str)
print("Dump completed.")
`;

  fs.writeFileSync("temp_dump.py", dumpScript, "utf-8");
  try {
    execSync("python temp_dump.py", { stdio: "inherit" });
  } finally {
    if (fs.existsSync("temp_dump.py")) fs.unlinkSync("temp_dump.py");
  }

  if (!fs.existsSync("temp_sqlite_dump.json")) {
    console.error("Failed to dump SQLite database.");
    return;
  }

  const dump = JSON.parse(fs.readFileSync("temp_sqlite_dump.json", "utf-8"));
  fs.unlinkSync("temp_sqlite_dump.json");

  console.log(`Loaded SQLite dump:
  - Categories: ${dump.categories?.length || 0}
  - Brands: ${dump.brands?.length || 0}
  - Products: ${dump.products?.length || 0}
  - Images: ${dump.images?.length || 0}
  - Banners: ${dump.banners?.length || 0}
  - Settings: ${dump.settings?.length || 0}
  - FAQs: ${dump.faqs?.length || 0}`);

  // Migrate Store Settings
  if (dump.settings?.length) {
    console.log("Migrating store settings...");
    for (const s of dump.settings) {
      await supabase.from("store_settings").upsert({
        key: s.key,
        value: s.value,
      }, { onConflict: "key" });
    }
  }

  // Migrate Brands
  const brandIdMap: Record<string, string> = {};
  if (dump.brands?.length) {
    console.log("Migrating brands...");
    for (const b of dump.brands) {
      const { data } = await supabase.from("brands").upsert({
        name: b.name,
        slug: b.slug,
        description: b.description,
        is_active: b.isActive ?? true,
      }, { onConflict: "slug" }).select("id, slug").single();

      if (data) brandIdMap[b.id] = data.id;
    }
  }

  // Migrate Categories
  const catIdMap: Record<string, string> = {};
  if (dump.categories?.length) {
    console.log("Migrating categories...");
    for (const c of dump.categories) {
      const { data } = await supabase.from("categories").upsert({
        name: c.name,
        slug: c.slug,
        short_desc: c.shortDesc,
        description: c.description,
        thumbnail_image_url: c.thumbnailImage || "/placeholder.png",
        cover_image_url: c.coverImage || "/placeholder.png",
        display_order: c.displayOrder || 0,
        is_featured: c.isFeatured ?? false,
        is_active: c.isActive ?? true,
        seo_title: c.seoTitle,
        seo_description: c.seoDescription,
      }, { onConflict: "slug" }).select("id, slug").single();

      if (data) catIdMap[c.id] = data.id;
    }
  }

  // Migrate Products
  if (dump.products?.length) {
    console.log("Migrating products...");
    for (const p of dump.products) {
      const newCatId = p.categoryId ? catIdMap[p.categoryId] : null;
      const newBrandId = p.brandId ? brandIdMap[p.brandId] : null;

      let specs = [];
      try {
        if (p.specifications) specs = JSON.parse(p.specifications);
      } catch (e) {}

      const { data: newProd } = await supabase.from("products").upsert({
        name: p.name,
        slug: p.slug,
        sku: p.sku || `SKU-${Date.now()}-${Math.floor(Math.random()*1000)}`,
        price: p.price,
        sale_price: p.salePrice || null,
        discount: p.discount || null,
        stock: p.stock ?? 10,
        stock_status: p.stockStatus || "IN_STOCK",
        category_id: newCatId,
        brand_id: newBrandId,
        is_active: p.isActive ?? true,
        is_featured: p.isFeatured ?? false,
        is_bestseller: p.isBestSeller ?? false,
        is_new_arrival: p.isNewArrival ?? false,
        is_offer: p.isOffer ?? false,
        short_desc: p.shortDesc,
        description: p.description,
        specifications: specs,
        warranty: p.warranty,
        seo_title: p.seoTitle,
        seo_description: p.seoDescription,
      }, { onConflict: "slug" }).select("id").single();

      if (newProd && dump.images?.length) {
        const prodImages = dump.images.filter((img: any) => img.productId === p.id);
        for (let idx = 0; idx < prodImages.length; idx++) {
          const img = prodImages[idx];
          await supabase.from("product_images").upsert({
            product_id: newProd.id,
            url: img.url || "/placeholder.png",
            public_id: `prod-${newProd.id}-${idx}`,
            is_primary: img.isPrimary ?? (idx === 0),
            sort_order: img.displayOrder ?? idx,
          }, { onConflict: "product_id,sort_order" });
        }
      }
    }
  }

  // Migrate FAQs
  if (dump.faqs?.length) {
    console.log("Migrating FAQs...");
    for (const f of dump.faqs) {
      await supabase.from("faqs").insert({
        question: f.question,
        answer: f.answer,
        display_order: f.displayOrder || 0,
        is_active: f.isActive ?? true,
      });
    }
  }

  console.log("SQLite migration to Supabase completed successfully!");
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});

