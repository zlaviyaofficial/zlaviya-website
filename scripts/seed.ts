import { createClient } from "@supabase/supabase-js";
import * as fs from "node:fs";
import * as path from "node:path";

// Load environment variables from .env.local or .env if present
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
  console.warn(
    "Warning: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be properly configured in .env.local to seed Supabase database."
  );
}

const supabase = createClient(
  supabaseUrl || "https://placeholder.supabase.co",
  serviceRoleKey || "placeholder-key",
  {
    auth: { persistSession: false, autoRefreshToken: false },
  }
);

async function main() {
  console.log("Starting Zlaviya Store Database Seeding...");

  // 1. Admin User
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@zlaviyastore.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "Admin@Zlaviya2025!";

  console.log(`Checking admin user: ${adminEmail}...`);
  try {
    const { data: userList } = await supabase.auth.admin.listUsers();
    const existing = userList?.users.find((u) => u.email === adminEmail);

    let adminId = existing?.id;
    if (!existing) {
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: { full_name: "Zlaviya Admin" },
      });
      if (createError) {
        console.warn("Could not create auth user:", createError.message);
      } else if (newUser?.user) {
        adminId = newUser.user.id;
        console.log(`Created admin auth user: ${adminEmail}`);
      }
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }

    if (adminId) {
      await supabase.from("profiles").upsert({
        id: adminId,
        full_name: "Zlaviya Admin",
        phone: "+92 300 0000000",
        role: "SUPER_ADMIN",
      });
      console.log("Assigned SUPER_ADMIN role to admin profile.");
    }
  } catch (e: any) {
    console.warn("Skipping auth user creation (check credentials):", e.message);
  }

  // 2. Store Settings
  console.log("Seeding Store Settings...");
  const settingsRows = [
    { key: "store_name", value: "Zlaviya Store" },
    { key: "store_tagline", value: "Upgrade Your Everyday with Smarter Electronics" },
    { key: "store_phone", value: "+92 300 0000000" },
    { key: "store_whatsapp", value: "923000000000" },
    { key: "store_email", value: "info@example.com" },
    { key: "store_address", value: "Zlaviya Store, Main Hall Road, Electronics Market, Lahore, Pakistan" },
    { key: "store_currency", value: "Rs." },
    { key: "store_opening_hours", value: "Mon - Sat: 10:00 AM - 09:00 PM" },
    { key: "shipping_fee", value: "0" },
    { key: "free_shipping_threshold", value: "50000" },
    { key: "order_number_prefix", value: "ST-" },
    {
      key: "whatsapp_message_template",
      value: "Hello Zlaviya Store, I am interested in [PRODUCT_NAME]. Please share current availability and best price.",
    },
    {
      key: "whatsapp_general_message",
      value: "Hello Zlaviya Store, I have an inquiry about your electronics products.",
    },
    { key: "social_facebook", value: "https://facebook.com" },
    { key: "social_instagram", value: "https://instagram.com" },
    { key: "social_youtube", value: "https://youtube.com" },
    { key: "seo_meta_title", value: "Zlaviya Store | Premium Home Appliances & Electronics" },
    {
      key: "seo_meta_desc",
      value: "Official retailer for Samsung, Dawlance, Haier, LG, Gree & Orient electronics in Lahore. Fast home delivery, warranty & genuine products.",
    },
  ];

  for (const s of settingsRows) {
    await supabase.from("store_settings").upsert(s, { onConflict: "key" });
  }

  // 3. Site Content (CMS)
  console.log("Seeding Site Content...");
  const siteContentRows: Array<{ key: string; value: any }> = [
    {
      key: "hero_badges",
      value: {
        warrantyTitle: "Official Brand Warranty",
        warrantySubtitle: "100% Genuine Appliances",
        discountBadge: "Special Offers",
        trustTitle: "Trusted Lahore Retailer",
      },
    },
    {
      key: "home_features",
      value: [
        { title: "Authorized Dealer", description: "Direct partner with Dawlance, Samsung, Haier & Gree.", icon: "ShieldCheck" },
        { title: "Safe Fast Delivery", description: "Protected transit & door-to-door delivery across Lahore.", icon: "Truck" },
        { title: "Cash on Delivery", description: "Inspect before you pay for maximum peace of mind.", icon: "Wallet" },
        { title: "WhatsApp Support", description: "Immediate quotation & stock updates via chat.", icon: "MessageCircle" },
      ],
    },
    {
      key: "why_choose_us",
      value: [
        { step: "01", title: "Official Brand Warranty", description: "All appliances carry official company warranty cards and genuine serials." },
        { step: "02", title: "Transparent Pricing", description: "Honest market-competitive prices with no hidden installation charges." },
        { step: "03", title: "Dedicated Support", description: "Direct WhatsApp support for product advice, sizing and quotes." },
        { step: "04", title: "Swift Lahore Delivery", description: "Prompt logistics handling with trusted local technicians." },
      ],
    },
    {
      key: "about_page",
      value: {
        tagline: "Your Trusted Appliance Partner in Lahore",
        title: "Decades of Quality Electronics & Honest Service",
        description:
          "Zlaviya Store is a premier appliance retailer located in Lahore, Pakistan. We specialize in genuine inverter air conditioners, refrigerators, deep freezers, washing machines, and LED televisions from Pakistan's most trusted manufacturers.",
        bannerTitle: "Need Appliance Advice or Bulk Quotation?",
        bannerSubtitle: "Chat with our product specialists on WhatsApp today for immediate assistance.",
      },
    },
    {
      key: "legal_privacy",
      value: {
        title: "Privacy Policy",
        content:
          "At Zlaviya Store, we respect your privacy and are committed to protecting the personal information you share with us. We collect customer names, phone numbers, delivery addresses, and emails solely for order fulfillment, delivery logistics, and customer support. We never sell, rent, or trade your personal data with third-party marketers.",
      },
    },
    {
      key: "legal_terms",
      value: {
        title: "Terms and Conditions",
        content:
          "By placing an order on Zlaviya Store, you agree to our standard sales policies. Orders placed online or via WhatsApp are confirmed via phone call before shipment. Cash on Delivery is available within eligible delivery zones. Prices and availability are subject to market changes without prior notice.",
      },
    },
    {
      key: "legal_warranty",
      value: {
        title: "Warranty & After-Sales Policy",
        content:
          "All electrical appliances sold by Zlaviya Store come with official manufacturer warranty cards valid nationwide across Pakistan. Compressor warranties (up to 10 years on inverter compressors) and panel warranties (for LED televisions) are serviced directly by the authorized brand service centers. Zlaviya Store assists customers with warranty registration and authorized service coordinator contacts.",
      },
    },
  ];

  for (const c of siteContentRows) {
    await supabase.from("site_content").upsert(c, { onConflict: "key" });
  }

  // 4. Brands
  console.log("Seeding Brands...");
  const brandsData = [
    { name: "Samsung", slug: "samsung", description: "Global leader in digital home appliances and consumer electronics." },
    { name: "Dawlance", slug: "dawlance", description: "Reliable household appliances designed for Pakistani homes." },
    { name: "Haier", slug: "haier", description: "Smart life solutions with energy-saving inverter technology." },
    { name: "LG", slug: "lg", description: "Life's Good with cutting-edge electronics and smart appliances." },
    { name: "Gree", slug: "gree", description: "World-class air conditioning and climate control systems." },
    { name: "Orient", slug: "orient", description: "Innovative electronics engineered for maximum performance." },
    { name: "Philips", slug: "philips", description: "Premium personal care and domestic kitchen appliances." },
    { name: "Sony", slug: "sony", description: "World renowned Bravia displays and cinematic audio systems." },
  ];

  const brandMap: Record<string, string> = {};
  for (const b of brandsData) {
    const { data } = await supabase
      .from("brands")
      .upsert({ ...b, is_active: true }, { onConflict: "slug" })
      .select("id, slug")
      .single();

    if (data) brandMap[data.slug] = data.id;
  }

  // 5. Categories
  console.log("Seeding Categories...");
  const categoriesData = [
    {
      name: "Refrigerators",
      slug: "refrigerators",
      short_desc: "Inverter, No-Frost, Glass Door & Deep Freezers",
      display_order: 1,
      is_featured: true,
      spec_template: ["Capacity", "Defrosting Type", "Compressor Type", "Energy Rating", "Refrigerant", "Voltage Range"],
      seo_title: "Buy Latest Inverter Refrigerators Online | Zlaviya Store",
      seo_description: "Explore wide collection of Dawlance, Haier, Samsung refrigerators at best prices in Pakistan.",
    },
    {
      name: "Air Conditioners",
      slug: "air-conditioners",
      short_desc: "T3 Inverter, Heat & Cool, Energy Efficient Split Units",
      display_order: 2,
      is_featured: true,
      spec_template: ["Tonnage", "Inverter Technology", "Cooling & Heating", "Energy Efficiency Ratio (EER)", "Gas Type"],
      seo_title: "Buy Inverter Split Air Conditioners | Zlaviya Store",
      seo_description: "Top rated Gree, Haier, Orient Inverter ACs with fast installation support in Lahore.",
    },
    {
      name: "Smart TVs",
      slug: "smart-tvs",
      short_desc: "4K UHD, Google TV, OLED & QLED Displays",
      display_order: 3,
      is_featured: true,
      spec_template: ["Screen Size", "Resolution", "Operating System", "Display Technology", "HDMI Ports", "Sound Output"],
      seo_title: "Buy 4K Smart Android TVs in Lahore | Zlaviya Store",
      seo_description: "Samsung, Sony Bravia, and Haier Smart LED TVs with genuine manufacturer warranty.",
    },
    {
      name: "Washing Machines",
      slug: "washing-machines",
      short_desc: "Automatic Top Load, Front Load & Semi-Automatic",
      display_order: 4,
      is_featured: true,
      spec_template: ["Capacity (KG)", "Loading Type", "Motor Type", "Spin Speed (RPM)", "Built-in Heater"],
      seo_title: "Automatic Washing Machines for Sale | Zlaviya Store",
      seo_description: "Dawlance and Haier fully automatic washing machines delivered to your door.",
    },
    {
      name: "Kitchen Appliances",
      slug: "kitchen-appliances",
      short_desc: "Microwave Ovens, Air Fryers, Blenders & Food Processors",
      display_order: 5,
      is_featured: false,
      spec_template: ["Capacity", "Power (Watts)", "Functions", "Control Type"],
      seo_title: "Kitchen Small Domestic Appliances | Zlaviya Store",
      seo_description: "Microwave ovens, food processors and blenders with official warranty.",
    },
  ];

  const catMap: Record<string, string> = {};
  for (const c of categoriesData) {
    const { data } = await supabase
      .from("categories")
      .upsert({ ...c, is_active: true }, { onConflict: "slug" })
      .select("id, slug")
      .single();

    if (data) catMap[data.slug] = data.id;
  }

  // 6. Products
  console.log("Seeding Featured Products...");
  const productsData = [
    {
      name: "Dawlance 9191 WB Avante Inverter Refrigerator",
      slug: "dawlance-9191-wb-avante-inverter",
      sku: "DWL-9191-INV",
      price: 135000,
      sale_price: 124999,
      discount: 7,
      stock: 12,
      stock_status: "IN_STOCK",
      category_id: catMap["refrigerators"],
      brand_id: brandMap["dawlance"],
      is_featured: true,
      is_bestseller: true,
      is_new_arrival: false,
      is_offer: true,
      short_desc: "14 cu ft Inverter refrigerator with 55% energy saving and 12 years compressor warranty.",
      description: "The Dawlance 9191 WB Avante Inverter refrigerator is crafted to maintain ideal humidity levels while reducing electricity bills by up to 55%. Engineered specifically for Pakistani voltage fluctuations without requiring an external stabilizer.",
      warranty: "12 Years Compressor Warranty + 1 Year General Parts",
      specifications: [
        { key: "Capacity", value: "14 cu ft (395 Liters)" },
        { key: "Defrosting Type", value: "Direct Cool" },
        { key: "Compressor Type", value: "T-Smart Inverter" },
        { key: "Energy Saving", value: "Up to 55%" },
        { key: "Voltage Range", value: "135V - 260V" },
      ],
      tags: ["refrigerator", "dawlance", "inverter", "energy-saver"],
    },
    {
      name: "Gree 1.5 Ton Fairy Inverter Split AC (Heat & Cool)",
      slug: "gree-1-5-ton-fairy-inverter-split-ac",
      sku: "GREE-18FITH-FAIRY",
      price: 185000,
      sale_price: 172000,
      discount: 7,
      stock: 8,
      stock_status: "IN_STOCK",
      category_id: catMap["air-conditioners"],
      brand_id: brandMap["gree"],
      is_featured: true,
      is_bestseller: true,
      is_new_arrival: false,
      is_offer: false,
      short_desc: "T3 Inverter technology delivering seamless cooling even at 54°C ambient temperature.",
      description: "Gree Fairy Series provides powerful heating and cooling performance with European energy compliance. Comes with Golden Fin condenser for superior corrosion resistance and WiFi smart app control.",
      warranty: "10 Years Compressor + 4 Years PCB Kit Warranty",
      specifications: [
        { key: "Tonnage", value: "1.5 Ton (18,000 BTU)" },
        { key: "Inverter Technology", value: "T3 Inverter" },
        { key: "Function", value: "Heat & Cool" },
        { key: "EER", value: "3.6" },
        { key: "Gas Type", value: "R410A Eco Friendly" },
      ],
      tags: ["air conditioner", "gree", "inverter", "split ac", "t3"],
    },
    {
      name: "Samsung 55 Inch Crystal UHD 4K Smart TV",
      slug: "samsung-55-inch-crystal-uhd-4k-smart-tv",
      sku: "SAM-55-CU7000",
      price: 195000,
      sale_price: 182000,
      discount: 6,
      stock: 6,
      stock_status: "IN_STOCK",
      category_id: catMap["smart-tvs"],
      brand_id: brandMap["samsung"],
      is_featured: true,
      is_bestseller: true,
      is_new_arrival: true,
      is_offer: false,
      short_desc: "Crystal Processor 4K, PurColor vivid colors, and built-in Tizen OS Smart Hub.",
      description: "Immerse yourself in picture quality with 1 billion shades of color. The Samsung 55 CU7000 Crystal UHD TV delivers lifelike realism, Q-Symphony audio pairing, and boundless 3-side bezel-less design.",
      warranty: "2 Years Official Samsung Warranty",
      specifications: [
        { key: "Screen Size", value: "55 Inches" },
        { key: "Resolution", value: "4K UHD (3840 x 2160)" },
        { key: "Processor", value: "Crystal Processor 4K" },
        { key: "Operating System", value: "Tizen Smart TV" },
        { key: "HDMI Ports", value: "3 Ports" },
      ],
      tags: ["tv", "samsung", "4k", "smart tv", "crystal uhd"],
    },
    {
      name: "Haier 12 KG Fully Automatic Washing Machine",
      slug: "haier-12-kg-fully-automatic-washing-machine",
      sku: "HWM-120-1678",
      price: 98000,
      sale_price: 89999,
      discount: 8,
      stock: 10,
      stock_status: "IN_STOCK",
      category_id: catMap["washing-machines"],
      brand_id: brandMap["haier"],
      is_featured: true,
      is_bestseller: false,
      is_new_arrival: true,
      is_offer: true,
      short_desc: "Direct Motion inverter motor with Pillow Drum and One Touch smart wash technology.",
      description: "Haier top-load fully automatic washing machine with 12KG drum capacity ideal for large families and heavy blankets. Silent operation with high-speed spinning for faster drying.",
      warranty: "10 Years Motor + 1 Year Parts Warranty",
      specifications: [
        { key: "Capacity", value: "12 KG" },
        { key: "Loading Type", value: "Top Load" },
        { key: "Motor Type", value: "Direct Motion Inverter" },
        { key: "Spin Speed", value: "1200 RPM" },
      ],
      tags: ["washing machine", "haier", "automatic", "inverter"],
    },
  ];

  for (const p of productsData) {
    if (!p.category_id) continue;

    const { data: prod } = await supabase
      .from("products")
      .upsert({ ...p, is_active: true }, { onConflict: "slug" })
      .select("id")
      .single();

    if (prod) {
      await supabase.from("product_images").upsert(
        {
          product_id: prod.id,
          url: "/placeholder.png",
          public_id: `prod-${prod.id}-primary`,
          is_primary: true,
          sort_order: 0,
        },
        { onConflict: "product_id,sort_order" }
      );
    }
  }

  // 7. Banners
  console.log("Seeding Hero Banner...");
  await supabase.from("banners").upsert(
    {
      position: "HERO",
      title: "Choose Your Latest Electronics Products",
      subtitle: "Upgrade Your Everyday with Smarter Electronics",
      description: "Authorized retailer of Dawlance, Samsung, Haier, and Gree. Experience unmatched efficiency with Pakistan's best inverter appliances.",
      cta_text: "Shop Electronics",
      cta_url: "/shop",
      image_url: "/placeholder.png",
      image_public_id: "banner-hero-1",
      is_active: true,
      sort_order: 1,
    },
    { onConflict: "position,sort_order" }
  );

  // 8. FAQs
  console.log("Seeding FAQs...");
  const faqs = [
    {
      question: "Are all products sold with official brand warranty?",
      answer: "Yes, 100% of our appliances are sourced directly from authorized Pakistani manufacturers and include official warranty cards valid nationwide at authorized service centers.",
      display_order: 1,
    },
    {
      question: "Do you deliver outside Lahore?",
      answer: "We offer express door-to-door delivery within Lahore. For other cities in Punjab and across Pakistan, we coordinate shipping via trusted courier networks.",
      display_order: 2,
    },
    {
      question: "Can I pay Cash on Delivery (COD)?",
      answer: "Yes, Cash on Delivery is available for all eligible orders across Lahore. You can inspect the package upon arrival before making payment.",
      display_order: 3,
    },
  ];

  for (const f of faqs) {
    await supabase.from("faqs").insert({ ...f, is_active: true });
  }

  console.log("Seeding completed successfully!");
}

main().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
