import "server-only";
import * as fs from "node:fs";
import * as path from "node:path";

export interface CmsCategory {
  id: string;
  name: string;
  slug: string;
  parent_id?: string | null;
  short_desc?: string | null;
  description?: string | null;
  thumbnail_image_url?: string | null;
  thumbnail_image_public_id?: string | null;
  cover_image_url?: string | null;
  cover_image_public_id?: string | null;
  display_order: number;
  is_featured: boolean;
  is_active: boolean;
  spec_template?: string[];
  seo_title?: string | null;
  seo_description?: string | null;
  created_at?: string;
  updated_at?: string;
  _count?: { products: number };
}

export interface CmsBrand {
  id: string;
  name: string;
  slug: string;
  logo_url?: string | null;
  logo_public_id?: string | null;
  description?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CmsBanner {
  id: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  image_url: string;
  image_public_id?: string | null;
  cta_text?: string | null;
  cta_url?: string | null;
  position: "HERO" | "PROMO_MIDDLE" | "PROMO_BOTTOM";
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CmsProduct {
  id: string;
  name: string;
  slug: string;
  sku?: string | null;
  brand_id?: string | null;
  category_id: string;
  short_desc?: string | null;
  description?: string | null;
  specifications?: any;
  warranty?: string | null;
  tags?: string[] | string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  price: number;
  sale_price?: number | null;
  discount?: number | null;
  stock: number;
  stock_status: "IN_STOCK" | "OUT_OF_STOCK" | "LOW_STOCK" | "PRE_ORDER";
  is_active: boolean;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_offer: boolean;
  avg_rating?: number;
  review_count?: number;
  images: Array<{ url: string; public_id?: string | null; is_primary: boolean; sort_order: number }>;
  created_at?: string;
  updated_at?: string;
}

export interface CmsFaq {
  id: string;
  question: string;
  answer: string;
  category?: string;
  display_order: number;
  is_active: boolean;
}

export interface CmsData {
  categories: CmsCategory[];
  brands?: CmsBrand[];
  banners: CmsBanner[];
  products: CmsProduct[];
  settings?: Record<string, any>;
  content?: Record<string, any>;
  faqs?: CmsFaq[];
}

const CMS_FILE = path.join(process.cwd(), ".zlaviya-cms.json");

export const SEED_BRANDS: CmsBrand[] = [
  { id: "brand-canon", name: "Canon", slug: "canon", description: "Leading Pakistani manufacturer of instant gas geysers, electric storage heaters, and ceramic room heaters.", is_active: true },
  { id: "brand-nasgas", name: "Nasgas", slug: "nasgas", description: "Heavy-gauge storage geysers, instant digital geysers, and room gas heaters in Pakistan.", is_active: true },
  { id: "brand-superasia", name: "Super Asia", slug: "super-asia", description: "Pakistan's trusted choice for instant water heaters, standalone cloth dryers, and room coolers.", is_active: true },
  { id: "brand-delonghi", name: "DeLonghi", slug: "delonghi", description: "European-engineered silent oil-filled room radiators and premium winter heating tech.", is_active: true },
  { id: "brand-westpoint", name: "Westpoint", slug: "westpoint", description: "Safety-certified ceramic fan heaters, halogen heaters, and home appliances.", is_active: true },
  { id: "brand-anex", name: "Anex", slug: "anex", description: "Electric heaters, rapid kettles, digital microwave ovens, and kitchen tech with 2-year warranty.", is_active: true },
  { id: "brand-dawlance", name: "Dawlance", slug: "dawlance", description: "Heated front-load washers, inverter refrigerators, and ACs with 12-year warranties.", is_active: true },
  { id: "brand-haier", name: "Haier", slug: "haier", description: "Shock-proof electric geysers, direct-motion inverter washer-dryers, refrigerators, and ACs.", is_active: true },
  { id: "brand-xiaomi", name: "Xiaomi", slug: "xiaomi", description: "True HEPA smart air purifiers & humidifiers for Pakistan's winter smog season.", is_active: true },
  { id: "brand-gree", name: "Gree", slug: "gree", description: "Heavy-duty Heat & Cool DC inverter split air conditioners for summer and winter climate control.", is_active: true },
  { id: "brand-kenwood", name: "Kenwood", slug: "kenwood", description: "Premium inverter air conditioners, electric kettles, and food processors.", is_active: true },
  { id: "brand-homage", name: "Homage", slug: "homage", description: "Hot & cold 3-tap glass-door water dispensers and home power solutions.", is_active: true },
  { id: "brand-tcl", name: "TCL", slug: "tcl", description: "4K UHD Google Smart LED and QLED televisions.", is_active: true },
  { id: "brand-boss", name: "Boss", slug: "boss", description: "Heavy-duty desert and solar room air coolers.", is_active: true },
];

export const SEED_CATEGORIES: CmsCategory[] = [
  {
    id: "cat-geyser",
    name: "Geysers",
    slug: "geysers",
    display_order: 1,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/geyser.jpg",
    thumbnail_image_public_id: "local:catalog/geyser.jpg",
    cover_image_url: "/uploads/catalog/electric-geyser.svg",
    cover_image_public_id: "local:catalog/electric-geyser.svg",
    short_desc: "Zero-pressure instant gas, fast electric & dual hybrid water geysers for winter.",
    spec_template: ["Capacity / Flow Rate", "Fuel Type", "Heat Exchanger", "Safety Protection", "Warranty"],
  },
  {
    id: "cat-heater",
    name: "Room Heaters",
    slug: "room-heaters",
    display_order: 2,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/room-heater.svg",
    thumbnail_image_public_id: "local:catalog/room-heater.svg",
    cover_image_url: "/uploads/catalog/gas-heater.svg",
    cover_image_public_id: "local:catalog/gas-heater.svg",
    short_desc: "Oil-filled silent radiators, triple-plate ceramic gas heaters & oscillating fan heaters.",
    spec_template: ["Heating Type", "Power / Plates", "Safety Cut-Off", "Room Size", "Warranty"],
  },
  {
    id: "cat-purifier",
    name: "Air Purifier and Humidifiers",
    slug: "air-purifiers",
    display_order: 3,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/air-purifier.jpg",
    thumbnail_image_public_id: "local:catalog/air-purifier.jpg",
    cover_image_url: "/uploads/catalog/air-purifier.jpg",
    cover_image_public_id: "local:catalog/air-purifier.jpg",
    short_desc: "True HEPA smog & PM2.5 winter air purifiers and ultrasonic humidifiers.",
    spec_template: ["Filter Grade", "Coverage Area", "CADR Rating", "Noise Level"],
  },
  {
    id: "cat-wm",
    name: "Washing Machines and Dryers",
    slug: "washing-machines",
    display_order: 4,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/washing-machine.jpg",
    thumbnail_image_public_id: "local:catalog/washing-machine.jpg",
    cover_image_url: "/uploads/catalog/clothes-dryer.svg",
    cover_image_public_id: "local:catalog/clothes-dryer.svg",
    short_desc: "Heated front-load washers & high-speed clothes dryers for rapid winter drying.",
    spec_template: ["Capacity (kg)", "Loader / Dryer Type", "Motor Type", "Spin Speed", "Warranty"],
  },
  {
    id: "cat-small",
    name: "Small Appliances",
    slug: "small-appliances",
    display_order: 5,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/small-appliances.svg",
    thumbnail_image_public_id: "local:catalog/small-appliances.svg",
    cover_image_url: "/uploads/catalog/small-appliances.svg",
    cover_image_public_id: "local:catalog/small-appliances.svg",
    short_desc: "Rapid stainless electric kettles, coffee makers & heavy-duty steam irons.",
    spec_template: ["Power (Watts)", "Capacity", "Warranty"],
  },
  {
    id: "cat-kitchen",
    name: "Kitchen Appliances",
    slug: "kitchen-appliances",
    display_order: 6,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/kitchen-appliances.svg",
    thumbnail_image_public_id: "local:catalog/kitchen-appliances.svg",
    cover_image_url: "/uploads/catalog/kitchen-appliances.svg",
    cover_image_public_id: "local:catalog/kitchen-appliances.svg",
    short_desc: "Digital baking microwaves, oven toasters, sandwich makers & air fryers.",
    spec_template: ["Capacity (Liters)", "Power (Watts)", "Control Type", "Warranty"],
  },
  {
    id: "cat-ac",
    name: "Air Conditioners",
    slug: "air-conditioners",
    display_order: 7,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/air-conditioner.jpg",
    thumbnail_image_public_id: "local:catalog/air-conditioner.jpg",
    cover_image_url: "/uploads/catalog/air-conditioner.jpg",
    cover_image_public_id: "local:catalog/air-conditioner.jpg",
    short_desc: "All-season Heat & Cool DC inverter split ACs from Gree, Haier, and Dawlance.",
    spec_template: ["Capacity (Tons)", "Compressor Type", "Energy Saving", "Low Voltage Start", "Warranty"],
  },
  {
    id: "cat-fridge",
    name: "Refrigerators",
    slug: "refrigerators",
    display_order: 8,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/refrigerator.jpg",
    thumbnail_image_public_id: "local:catalog/refrigerator.jpg",
    cover_image_url: "/uploads/catalog/refrigerator.jpg",
    cover_image_public_id: "local:catalog/refrigerator.jpg",
    short_desc: "Double-door glass & chrome inverter refrigerators built for low voltage operation.",
    spec_template: ["Capacity (Cu.Ft)", "Finish", "Compressor", "Voltage Range", "Warranty"],
  },
  {
    id: "cat-freezer",
    name: "Freezers",
    slug: "freezers",
    display_order: 9,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/freezer.jpg",
    thumbnail_image_public_id: "local:catalog/freezer.jpg",
    cover_image_url: "/uploads/catalog/freezer.jpg",
    cover_image_public_id: "local:catalog/freezer.jpg",
    short_desc: "Inverter single-lid and double-door deep chest freezers with 100hr cooling hold.",
    spec_template: ["Capacity (Cu.Ft)", "Door Type", "Min Temperature", "Warranty"],
  },
  {
    id: "cat-dispenser",
    name: "Water Dispensers",
    slug: "water-dispensers",
    display_order: 10,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/water-dispenser.jpg",
    thumbnail_image_public_id: "local:catalog/water-dispenser.jpg",
    cover_image_url: "/uploads/catalog/water-dispenser.jpg",
    cover_image_public_id: "local:catalog/water-dispenser.jpg",
    short_desc: "3-tap instant hot & cold glass-door water dispensers with bottom fridge cabinet.",
    spec_template: ["Taps", "Bottom Compartment", "Tank Material", "Warranty"],
  },
  {
    id: "cat-tv",
    name: "LED TV",
    slug: "led-tv",
    display_order: 11,
    is_featured: true,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/led-tv.jpg",
    thumbnail_image_public_id: "local:catalog/led-tv.jpg",
    cover_image_url: "/uploads/catalog/led-tv.jpg",
    cover_image_public_id: "local:catalog/led-tv.jpg",
    short_desc: "4K UHD frameless Google Smart & Android LED TVs with Dolby Vision.",
    spec_template: ["Screen Size", "Resolution", "Operating System", "Audio", "Warranty"],
  },
  {
    id: "cat-cooler",
    name: "Air Cooler",
    slug: "air-cooler",
    display_order: 12,
    is_featured: false,
    is_active: true,
    thumbnail_image_url: "/uploads/catalog/air-cooler.jpg",
    thumbnail_image_public_id: "local:catalog/air-cooler.jpg",
    cover_image_url: "/uploads/catalog/air-cooler-jumbo.jpg",
    cover_image_public_id: "local:catalog/air-cooler-jumbo.jpg",
    short_desc: "Energy-efficient Super Asia & Boss room and desert air coolers for UPS & Solar.",
    spec_template: ["Tank Capacity", "Cooling Pads", "Ice Box", "Power Compatibility", "Warranty"],
  },
];

export const SEED_BANNERS: CmsBanner[] = [
  {
    id: "banner-hero-1",
    title: "Winter Heating & Comfort Appliances.",
    subtitle: "Winter Season 2026 • Official Dealership",
    description: "Stay warm with genuine Nasgas & Canon instant geysers, DeLonghi oil radiators, smog purifiers, clothes dryers, and Heat & Cool inverter ACs.",
    image_url: "/uploads/catalog/room-heater.svg",
    image_public_id: "local:catalog/room-heater.svg",
    cta_text: "Shop Winter Deals",
    cta_url: "/shop",
    position: "HERO",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "banner-flash-1",
    title: "Instant & Electric Geysers",
    subtitle: "WINTER ESSENTIALS",
    description: "Zero-pressure gas & shock-proof electric storage water heaters.",
    image_url: "/uploads/catalog/geyser.jpg",
    image_public_id: "local:catalog/geyser.jpg",
    cta_text: "Explore Geysers",
    cta_url: "/shop?category=geysers",
    position: "PROMO_BOTTOM",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "banner-promo-middle",
    title: "Winter Laundry Dryers & Smog Care",
    subtitle: "Seasonal Winter Savings",
    description: "Dry winter laundry in minutes with Dawlance Heated Washers & Super Asia Spinners, and protect indoor air with Xiaomi True HEPA Purifiers.",
    image_url: "/uploads/catalog/washing-machine.jpg",
    image_public_id: "local:catalog/washing-machine.jpg",
    cta_text: "Explore Winter Collection",
    cta_url: "/shop?category=washing-machines",
    position: "PROMO_MIDDLE",
    sort_order: 3,
    is_active: true,
  },
];

export const SEED_PRODUCTS: CmsProduct[] = [
  // ================= WINTER SEASON FEATURED PRODUCTS (17 ITEMS) =================
  {
    id: "prod-geyser-1",
    name: "Nasgas DG-601 6L Digital Instant Gas Water Geyser",
    slug: "nasgas-dg-601-instant-gas-geyser",
    sku: "NAS-DG601",
    brand_id: "brand-nasgas",
    category_id: "cat-geyser",
    short_desc: "6L/min tankless instant gas geyser with pure copper tank & zero-pressure start.",
    description: "Engineered for Pakistani winters and low overhead tank pressure, the Nasgas DG-601 delivers instant hot water within seconds. Built with a heavy-duty pure copper heat exchanger, LED digital °C temperature readout, summer/winter gas burner controls, and automatic flame-failure shut-off.",
    specifications: [
      { key: "Flow Rate", value: "6 Liters / Minute" },
      { key: "Heat Exchanger", value: "100% Pure Copper Tank" },
      { key: "Ignition", value: "Zero-Pressure Automatic Battery Start" },
      { key: "Safety", value: "Flame Failure & Overheat Auto Cut-off" },
    ],
    warranty: "1 Year Official Nasgas Pakistan Warranty",
    price: 24500,
    sale_price: 21900,
    discount: 11,
    stock: 24,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 164,
    images: [{ url: "/uploads/catalog/geyser.jpg", public_id: "local:catalog/geyser.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-geyser-2",
    name: "Canon IGWH-24DD 10L Digital Instant Gas Geyser",
    slug: "canon-igwh-24dd-10l-instant-gas-geyser",
    sku: "CANON-24DD",
    brand_id: "brand-canon",
    category_id: "cat-geyser",
    short_desc: "High-flow 10L/min dual-bathroom instant geyser with anti-freeze & digital display.",
    description: "The Canon IGWH-24DD 10-Liter Digital Instant Water Heater comfortably supplies continuous hot water for multi-bathroom Pakistani homes. Equipped with pure oxygen-free copper heat exchanger, dual winter/summer flame selectors, and anti-freeze cold weather protection.",
    specifications: [
      { key: "Flow Rate", value: "10 Liters / Minute" },
      { key: "Heat Exchanger", value: "Pure Copper Coil" },
      { key: "Control", value: "Digital LED Temp + Dual Burner Knobs" },
      { key: "Protection", value: "Anti-Freeze & Over-Temperature Sensor" },
    ],
    warranty: "2 Years Official Canon Pakistan Warranty",
    price: 34500,
    sale_price: 30900,
    discount: 10,
    stock: 15,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: true,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 92,
    images: [{ url: "/uploads/catalog/geyser.jpg", public_id: "local:catalog/geyser.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-geyser-3",
    name: "Super Asia GH-510Di Plus 10L Instant Gas Water Heater",
    slug: "super-asia-gh-510di-plus-10l-geyser",
    sku: "SA-GH510DI",
    brand_id: "brand-superasia",
    category_id: "cat-geyser",
    short_desc: "10L instant gas heater built for low gas pressure with digital thermal display.",
    description: "Built to perform consistently even during winter Sui gas pressure drops across Lahore, Islamabad, and Rawalpindi, the Super Asia GH-510Di Plus offers instant hot water ignition, rust-proof outer frame, and automatic overheat protection.",
    specifications: [
      { key: "Capacity", value: "10 Liters / Minute" },
      { key: "Gas Pressure", value: "Low-Pressure Compatible Burner" },
      { key: "Body", value: "Anti-Rust Coated Steel" },
    ],
    warranty: "1 Year Official Super Asia Warranty",
    price: 27900,
    sale_price: 24900,
    discount: 11,
    stock: 18,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.8,
    review_count: 78,
    images: [{ url: "/uploads/catalog/geyser.jpg", public_id: "local:catalog/geyser.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-geyser-4",
    name: "Canon FEWH-50LY 50L Fast Electric Storage Geyser (2000W)",
    slug: "canon-fewh-50ly-50l-electric-geyser",
    sku: "CANON-FEWH50",
    brand_id: "brand-canon",
    category_id: "cat-geyser",
    short_desc: "50-Liter storage electric geyser with ELCB shock protection for gas-shortage areas.",
    description: "Ideal for apartments and Pakistani neighborhoods facing winter gas load-shedding, the Canon FEWH-50LY stores 50 liters of piping-hot water with thick polyurethane heat-retention insulation, a 2000W rapid copper heating element, and ELCB double electrical leakage protection.",
    specifications: [
      { key: "Tank Capacity", value: "50 Liters (Storage Electric)" },
      { key: "Power Output", value: "2000W Fast Copper Element" },
      { key: "Safety Tech", value: "ELCB Shock-Proof + Auto Cut-off" },
      { key: "Insulation", value: "High-Density Heat Retention Foam" },
    ],
    warranty: "3 Years Tank & 1 Year Element Official Canon Warranty",
    price: 46500,
    sale_price: 42900,
    discount: 8,
    stock: 12,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 63,
    images: [{ url: "/uploads/catalog/electric-geyser.svg", public_id: "local:catalog/electric-geyser.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-geyser-5",
    name: "Haier ES30V-Q1 30L Shock-Proof Digital Electric Geyser",
    slug: "haier-es30v-q1-30l-electric-water-heater",
    sku: "HAIER-ES30V",
    brand_id: "brand-haier",
    category_id: "cat-geyser",
    short_desc: "30L enamel-coated tank with SafeCare shock-proof technology & digital temperature dial.",
    description: "Featuring Haier's patented SafeCare anti-shock protection and a triple-layer enamel-coated steel tank engineered to resist hard Pakistani water scaling, the ES30V-Q1 keeps water warm all day with minimal electricity consumption.",
    specifications: [
      { key: "Capacity", value: "30 Liters" },
      { key: "Tank Lining", value: "Decarburized Enamel Anti-Scale" },
      { key: "Safety", value: "Patented SafeCare Shock-Proof Tech" },
      { key: "Control", value: "Digital LED °C Display & Thermostat" },
    ],
    warranty: "5 Years Inner Tank Official Haier Pakistan Warranty",
    price: 42000,
    sale_price: 38900,
    discount: 7,
    stock: 14,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 55,
    images: [{ url: "/uploads/catalog/electric-geyser.svg", public_id: "local:catalog/electric-geyser.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-heater-1",
    name: "DeLonghi TRRS0920 9-Fin Silent Oil-Filled Room Radiator",
    slug: "delonghi-trrs0920-9-fin-oil-filled-radiator",
    sku: "DLG-TRRS0920",
    brand_id: "brand-delonghi",
    category_id: "cat-heater",
    short_desc: "2000W European silent oil radiator that preserves indoor humidity without drying air.",
    description: "The gold standard for cozy, breathable winter bedroom heating in Pakistan. Unlike harsh fan or coil heaters, the DeLonghi TRRS0920 circulates radiant heat silently across 9 thermal fins without burning oxygen or drying out skin and throats—making it ideal for bedrooms, nurseries, and overnight sleep.",
    specifications: [
      { key: "Heating Output", value: "2000W (3 Power Levels + Eco Mode)" },
      { key: "Radiator Design", value: "9 Patented Thermal Slot Fins" },
      { key: "Operation", value: "100% Silent, Zero Air-Drying" },
      { key: "Mobility", value: "Pre-Assembled Folding Castor Wheels" },
    ],
    warranty: "1 Year Official Brand Warranty",
    price: 52000,
    sale_price: 47500,
    discount: 9,
    stock: 9,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: true,
    is_offer: true,
    avg_rating: 5.0,
    review_count: 84,
    images: [{ url: "/uploads/catalog/room-heater.svg", public_id: "local:catalog/room-heater.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-heater-2",
    name: "Canon 815-S Triple-Plate Ceramic Gas Room Heater",
    slug: "canon-815s-triple-plate-gas-room-heater",
    sku: "CANON-815S",
    brand_id: "brand-canon",
    category_id: "cat-heater",
    short_desc: "Heavy-duty 3 ceramic burner gas heater with piezo auto-ignition & ODS safety cut-off.",
    description: "Built to heat large Pakistani drawing rooms and lounges quickly at low running cost, the Canon 815-S features 3 high-efficiency infrared ceramic plates, enamel-coated heavy-gauge steel cabinet, protective safety mesh, and Oxygen Depletion Sensor (ODS) automatic shut-off.",
    specifications: [
      { key: "Burner Plates", value: "3 High-Efficiency Ceramic Plates" },
      { key: "Ignition", value: "Piezo Auto-Ignition" },
      { key: "Safety", value: "ODS Oxygen Depletion Cut-Off + Protective Grill" },
      { key: "Fuel", value: "Natural Gas (Sui Gas)" },
    ],
    warranty: "1 Year Official Canon Pakistan Warranty",
    price: 15800,
    sale_price: 13900,
    discount: 12,
    stock: 26,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 141,
    images: [{ url: "/uploads/catalog/gas-heater.svg", public_id: "local:catalog/gas-heater.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-heater-3",
    name: "Nasgas DG-888 Dual-Plate Ceramic Gas Room Heater",
    slug: "nasgas-dg-888-dual-plate-gas-room-heater",
    sku: "NAS-DG888",
    brand_id: "brand-nasgas",
    category_id: "cat-heater",
    short_desc: "Economical twin ceramic burner gas heater engineered for standard bedrooms.",
    description: "Compact, sturdy, and economical on winter Sui gas consumption, the Nasgas DG-888 features dual infrared ceramic heating plates behind a heat-proof steel mesh guard, adjustable flame valve, and durable enamel chassis.",
    specifications: [
      { key: "Burner Plates", value: "2 Ceramic Infrared Plates" },
      { key: "Body", value: "Heavy-Gauge Enamel Finish" },
      { key: "Room Coverage", value: "Standard Bedrooms & Home Offices" },
    ],
    warranty: "1 Year Official Nasgas Pakistan Warranty",
    price: 10500,
    sale_price: 9200,
    discount: 12,
    stock: 30,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.8,
    review_count: 97,
    images: [{ url: "/uploads/catalog/gas-heater.svg", public_id: "local:catalog/gas-heater.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-heater-4",
    name: "Westpoint WF-5147 2000W Ceramic Oscillating Fan Heater",
    slug: "westpoint-wf-5147-ceramic-fan-heater",
    sku: "WP-WF5147",
    brand_id: "brand-westpoint",
    category_id: "cat-heater",
    short_desc: "Instant 1000W/2000W warm air blower with tip-over safety switch & overheat protection.",
    description: "Perfect for instant bedroom or home office warmth where gas is unavailable, the Westpoint WF-5147 circulates fast warm air using dual 1000W/2000W heat modes, precision thermostat dial, wide oscillation, and automatic tip-over + thermal cut-off safety.",
    specifications: [
      { key: "Power Settings", value: "1000W Eco / 2000W Turbo + Cool Fan" },
      { key: "Safety Features", value: "Auto Tip-Over Switch + Overheat Cut-Off" },
      { key: "Airflow", value: "Wide-Angle Oscillation" },
    ],
    warranty: "2 Years Official Westpoint Pakistan Warranty",
    price: 13500,
    sale_price: 11800,
    discount: 13,
    stock: 21,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.8,
    review_count: 89,
    images: [{ url: "/uploads/catalog/room-heater.svg", public_id: "local:catalog/room-heater.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-heater-5",
    name: "Anex AG-5014 Deluxe Dual-Stage Electric Fan Heater",
    slug: "anex-ag-5014-deluxe-electric-fan-heater",
    sku: "ANEX-5014",
    brand_id: "brand-anex",
    category_id: "cat-heater",
    short_desc: "Portable electric room heater with adjustable thermostat, carry handle & 2-year warranty.",
    description: "Reliable portable spot-heating from Anex Pakistan. Offers rapid coil-assisted fan airflow, dual wattage selection, adjustable room thermostat, integrated cool-touch carrying handle, and 2 years official Anex after-sales warranty.",
    specifications: [
      { key: "Wattage", value: "1000W / 2000W Selectable" },
      { key: "Thermostat", value: "Adjustable Room Temp Control" },
      { key: "Safety", value: "Thermal Fuse & Safety Cut-Off" },
    ],
    warranty: "2 Years Official Anex Pakistan Warranty",
    price: 11500,
    sale_price: 9900,
    discount: 14,
    stock: 25,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_offer: true,
    avg_rating: 4.8,
    review_count: 68,
    images: [{ url: "/uploads/catalog/room-heater.svg", public_id: "local:catalog/room-heater.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-purifier-1",
    name: "Xiaomi Smart Air Purifier 4 Lite (Winter Smog True HEPA)",
    slug: "xiaomi-smart-air-purifier-4-lite",
    sku: "MI-AP4LITE",
    brand_id: "brand-xiaomi",
    category_id: "cat-purifier",
    short_desc: "360 m³/h CADR True HEPA filtration eliminating 99.97% of Lahore/urban winter smog.",
    description: "Essential indoor protection during Pakistan's winter smog season (Nov–Feb). Captures 99.97% of PM2.5 smog particles, smoke, dust, and pollen down to 0.3 microns, displaying live indoor AQI on a crisp LED readout with quiet 33.4 dB sleep mode and Wi-Fi Mi Home app control.",
    specifications: [
      { key: "CADR Rating", value: "360 m³/h Clean Air Delivery" },
      { key: "Filtration", value: "True HEPA (99.97% PM2.5 Smog Removal)" },
      { key: "Room Coverage", value: "25 – 43 m² Bedrooms" },
      { key: "Controls", value: "LED PM2.5 Screen + Wi-Fi App" },
    ],
    warranty: "1 Year Official Xiaomi Pakistan Warranty",
    price: 58000,
    sale_price: 52900,
    discount: 9,
    stock: 16,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 5.0,
    review_count: 132,
    images: [{ url: "/uploads/catalog/air-purifier.jpg", public_id: "local:catalog/air-purifier.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-purifier-2",
    name: "Xiaomi Smart Air Purifier 4 Pro (500 m³/h Smog Master)",
    slug: "xiaomi-smart-air-purifier-4-pro",
    sku: "MI-AP4PRO",
    brand_id: "brand-xiaomi",
    category_id: "cat-purifier",
    short_desc: "High-capacity 500 m³/h CADR purifier for large lounges (up to 60 m²) with OLED PM2.5/PM10 sensor.",
    description: "Designed for open living lounges and large family rooms across Lahore and Islamabad during severe smog alerts. Cleans a 40 m² room in just 15 minutes with a dual-effect PM2.5/PM10 laser sensor, negative ionizer, and OLED touch display.",
    specifications: [
      { key: "CADR Rating", value: "500 m³/h Heavy-Duty Flow" },
      { key: "Coverage", value: "35 – 60 m² Large Living Areas" },
      { key: "Sensors", value: "Dual PM2.5 & PM10 Laser + Temp/Humidity" },
    ],
    warranty: "1 Year Official Xiaomi Pakistan Warranty",
    price: 94000,
    sale_price: 87900,
    discount: 6,
    stock: 8,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_offer: false,
    avg_rating: 5.0,
    review_count: 61,
    images: [{ url: "/uploads/catalog/air-purifier.jpg", public_id: "local:catalog/air-purifier.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-wm-dawlance",
    name: "Dawlance DWF-8200 X INV 8kg Heated Steam Front-Load Washer",
    slug: "dawlance-dwf-8200-x-inv-8kg-front-load-washer",
    sku: "DWL-8200XINV",
    brand_id: "brand-dawlance",
    category_id: "cat-wm",
    short_desc: "Built-in water heater + 1400 RPM high-speed spin for fast winter clothes drying.",
    description: "Winter laundry made effortless: Dawlance's ProSmart Inverter DWF-8200 heats water internally up to 90°C for deep hygiene on heavy winter jackets and blankets, while spinning at up to 1400 RPM to remove excess moisture so clothes dry cleanly even on cloudy foggy days.",
    specifications: [
      { key: "Wash Capacity", value: "8 kg Front-Load Inverter" },
      { key: "Water Heating", value: "Built-in Heater + Steam Therapy" },
      { key: "Spin Speed", value: "1400 RPM Winter Quick-Dry Extract" },
      { key: "Motor", value: "ProSmart Brushless Inverter" },
    ],
    warranty: "10 Years Motor & 1 Year Parts Official Dawlance Warranty",
    price: 215000,
    sale_price: 196000,
    discount: 9,
    stock: 7,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: true,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 74,
    images: [{ url: "/uploads/catalog/washing-machine.jpg", public_id: "local:catalog/washing-machine.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-dryer-1",
    name: "Super Asia SD-555 Heavy-Duty 10kg Clothes Dryer Spinner",
    slug: "super-asia-sd-555-10kg-clothes-dryer-spinner",
    sku: "SA-SD555",
    brand_id: "brand-superasia",
    category_id: "cat-wm",
    short_desc: "10kg standalone winter spinner dryer that spins out dampness in minutes.",
    description: "A winter household essential across Pakistan when sunlight is limited. The Super Asia SD-555 10kg Standalone Dryer uses high-speed centrifugal extraction inside a rust-proof stainless drum and shock-proof plastic body to extract up to 90% moisture from winter sweaters, towels, and bedsheets.",
    specifications: [
      { key: "Capacity", value: "10 kg Extra Large Dryer Drum" },
      { key: "Cabinet", value: "Shock & Rust-Proof Engineering Plastic" },
      { key: "Safety", value: "Instant Lid-Open Spin Brake" },
      { key: "Motor", value: "Pure Copper Heavy-Duty Winding" },
    ],
    warranty: "1 Year Official Super Asia Motor Warranty",
    price: 28500,
    sale_price: 25900,
    discount: 9,
    stock: 20,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 152,
    images: [{ url: "/uploads/catalog/clothes-dryer.svg", public_id: "local:catalog/clothes-dryer.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-small-1",
    name: "Anex AG-4066 Stainless Electric Kettle & Ceramic Steam Iron Set",
    slug: "anex-ag-4066-electric-kettle-steam-iron",
    sku: "ANEX-4066SET",
    brand_id: "brand-anex",
    category_id: "cat-small",
    short_desc: "1.8L 1500W 304 stainless steel rapid-boil kettle for winter tea/coffee + 2200W steam iron.",
    description: "Stay ready through cold mornings with Anex's 1.8L cordless stainless steel electric kettle (boils water for chai, green tea, or coffee in minutes without needing gas) paired with a 2200W ceramic-soleplate anti-drip steam iron for crisp winter woolens.",
    specifications: [
      { key: "Kettle Capacity", value: "1.8 Liters (1500W Rapid Boil)" },
      { key: "Iron Soleplate", value: "Ceramic Non-Stick (2200W)" },
      { key: "Safety", value: "Auto Shut-Off & Boil-Dry Protection" },
    ],
    warranty: "2 Years Official Anex Pakistan Warranty",
    price: 13500,
    sale_price: 11900,
    discount: 12,
    stock: 25,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.8,
    review_count: 79,
    images: [{ url: "/uploads/catalog/small-appliances.svg", public_id: "local:catalog/small-appliances.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-kitchen-1",
    name: "Anex AG-9031 28L Digital Grill Convection Microwave Oven",
    slug: "anex-ag-9031-digital-grill-microwave-oven",
    sku: "ANEX-9031",
    brand_id: "brand-anex",
    category_id: "cat-kitchen",
    short_desc: "28-liter stainless digital microwave with grill heating, winter soup presets & speed defrost.",
    description: "Built for everyday Pakistani kitchens, the Anex AG-9031 offers generous 28L reheating and grilling space, LED digital controls, crisp grill element, weight/time defrost settings, and child safety lock.",
    specifications: [
      { key: "Capacity", value: "28 Liters" },
      { key: "Power", value: "900W Microwave + 1000W Grill" },
      { key: "Panel", value: "LED Digital Touch & Rotary Dial" },
    ],
    warranty: "2 Years Official Anex Pakistan Warranty",
    price: 38000,
    sale_price: 34500,
    discount: 9,
    stock: 18,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.8,
    review_count: 59,
    images: [{ url: "/uploads/catalog/kitchen-appliances.svg", public_id: "local:catalog/kitchen-appliances.svg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-ac-1",
    name: "Gree GS-18PITH11W Pular 1.5 Ton Heat & Cool DC Inverter AC",
    slug: "gree-pular-1-5-ton-dc-inverter-ac",
    sku: "GREE-18PITH11W",
    brand_id: "brand-gree",
    category_id: "cat-ac",
    short_desc: "All-season Heat & Cool DC Inverter providing rapid electric room heating in winter & cooling in summer.",
    description: "Dual-season comfort engineered for Pakistan: heats bedrooms efficiently during winter gas shortages via heat-pump reverse cycle and delivers turbo T3 cooling in peak summer with up to 75% electricity savings.",
    specifications: [
      { key: "Mode", value: "Heat & Cool Full DC Inverter" },
      { key: "Capacity", value: "1.5 Ton (18,000 BTU)" },
      { key: "Energy Saving", value: "Up to 75% Inverter Savings" },
      { key: "Voltage Start", value: "Low Voltage Start (150V)" },
    ],
    warranty: "10 Years Compressor & 4 Years PCB Official Gree Warranty",
    price: 192000,
    sale_price: 179900,
    discount: 6,
    stock: 15,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: true,
    is_bestseller: true,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 5.0,
    review_count: 234,
    images: [{ url: "/uploads/catalog/air-conditioner.jpg", public_id: "local:catalog/air-conditioner.jpg", is_primary: true, sort_order: 0 }],
  },

  // ================= ADDITIONAL YEAR-ROUND CATALOG APPLIANCES =================
  {
    id: "prod-wm-1",
    name: "Haier HWM 120-1708 12kg Top-Load Automatic Washing Machine",
    slug: "haier-hwm-120-1708-12kg-washing-machine",
    sku: "HAIER-120-1708",
    brand_id: "brand-haier",
    category_id: "cat-wm",
    short_desc: "12kg heavy-duty automatic washer with Pillow Drum & Near-Zero water pressure valve.",
    description: "Engineered for large Pakistani families and winter blankets, the Haier HWM 120-1708 features a gentle Pillow Drum, dual lint filters, rear digital controls, and near-zero pressure water inlet.",
    specifications: [
      { key: "Wash Capacity", value: "12 kg" },
      { key: "Wash Type", value: "Fully Automatic Top Load" },
      { key: "Water Pressure", value: "Near-Zero Pressure Inlet Technology" },
    ],
    warranty: "10 Years Motor & 2 Years Parts Official Haier Warranty",
    price: 104000,
    sale_price: 94900,
    discount: 9,
    stock: 10,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 98,
    images: [{ url: "/uploads/catalog/washing-machine.jpg", public_id: "local:catalog/washing-machine.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-dispenser-1",
    name: "Homage HWD-49322S 3-Tap Glass-Door Standing Water Dispenser",
    slug: "homage-hwd-49322s-3-tap-water-dispenser",
    sku: "HMG-49322S",
    brand_id: "brand-homage",
    category_id: "cat-dispenser",
    short_desc: "Instant Hot, Normal & Cold 3-tap dispenser with tempered glass door & mini-fridge.",
    description: "Ideal year-round—instant piping-hot water for winter tea & coffee at the touch of a child-safe tap, paired with fast compressor cooling for summer and a 16L refrigerated cabinet.",
    specifications: [
      { key: "Taps", value: "3 Push Taps (Hot, Normal & Cold)" },
      { key: "Lower Cabinet", value: "16L Refrigerated Mini Cabinet" },
      { key: "Safety", value: "Child-Safe Hot Water Lock" },
    ],
    warranty: "1 Year Official Homage Pakistan Warranty",
    price: 34500,
    sale_price: 31500,
    discount: 9,
    stock: 17,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: true,
    avg_rating: 4.9,
    review_count: 77,
    images: [{ url: "/uploads/catalog/water-dispenser.jpg", public_id: "local:catalog/water-dispenser.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-fridge-1",
    name: "Dawlance 9173 WB Chrome Pro 13 Cu.Ft Inverter Refrigerator",
    slug: "dawlance-9173-wb-chrome-pro-inverter-refrigerator",
    sku: "DWL-9173WB",
    brand_id: "brand-dawlance",
    category_id: "cat-fridge",
    short_desc: "Double-door 13 Cu.Ft inverter refrigerator with Low Voltage Start (135V) & Vitamin Fresh.",
    description: "Pakistan's dependable family refrigerator, operating without an external stabilizer down to 135V while slashing electricity usage by up to 55%.",
    specifications: [
      { key: "Gross Capacity", value: "13 Cu.Ft (Two Door)" },
      { key: "Low Voltage Start", value: "Runs down to 135V" },
      { key: "Cooling Tech", value: "Nature Lock & Vitamin Fresh LED" },
    ],
    warranty: "12 Years Official Dawlance Compressor Warranty",
    price: 96000,
    sale_price: 89900,
    discount: 6,
    stock: 11,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: false,
    avg_rating: 4.9,
    review_count: 193,
    images: [{ url: "/uploads/catalog/refrigerator.jpg", public_id: "local:catalog/refrigerator.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-freezer-1",
    name: "Haier HDF-345IG 12.2 Cu.Ft Inverter Deep Chest Freezer",
    slug: "haier-hdf-345ig-inverter-deep-freezer",
    sku: "HAIER-345IG",
    brand_id: "brand-haier",
    category_id: "cat-freezer",
    short_desc: "Balanced cooling inverter freezer reaching -28°C with 105V-260V wide voltage operation.",
    description: "Built with 100-hour cooling retention during power outages, super-freeze down to -28°C, and stabilizer-free inverter compressor.",
    specifications: [
      { key: "Capacity", value: "12.2 Cu.Ft (Single Lid)" },
      { key: "Minimum Temp", value: "-28°C Super-Freeze Function" },
    ],
    warranty: "10 Years Compressor Official Haier Warranty",
    price: 91000,
    sale_price: 85900,
    discount: 6,
    stock: 10,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: false,
    avg_rating: 4.9,
    review_count: 85,
    images: [{ url: "/uploads/catalog/freezer.jpg", public_id: "local:catalog/freezer.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-tv-1",
    name: "TCL 55P755 55-Inch 4K UHD Google Smart LED TV",
    slug: "tcl-55p755-55-inch-4k-google-tv",
    sku: "TCL-55P755",
    brand_id: "brand-tcl",
    category_id: "cat-tv",
    short_desc: "Slim bezelless 4K UHD display with AiPQ Engine, Dolby Vision, Atmos & Google TV OS.",
    description: "Enjoy winter family movie nights on a crisp 55-inch 4K UHD bezelless Google Smart TV with HDR10+, Dolby Vision, and Dolby Atmos sound.",
    specifications: [
      { key: "Screen Size", value: "55 Inches (4K UHD)" },
      { key: "Platform", value: "Google TV OS + Voice Remote" },
    ],
    warranty: "2 Years Official TCL Pakistan Warranty",
    price: 148000,
    sale_price: 134900,
    discount: 9,
    stock: 13,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: false,
    avg_rating: 5.0,
    review_count: 156,
    images: [{ url: "/uploads/catalog/led-tv.jpg", public_id: "local:catalog/led-tv.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-cooler-1",
    name: "Super Asia ECM-6500 Plus Fast Cool Room Air Cooler",
    slug: "super-asia-ecm-6500-plus-air-cooler",
    sku: "SA-ECM6500P",
    brand_id: "brand-superasia",
    category_id: "cat-cooler",
    short_desc: "70L tank capacity with 3-side honeycomb pads, top ice chamber & UPS/Solar compatibility.",
    description: "Evaporative room air cooler featuring a 70L water tank, pure copper motor, 3-sided honeycomb cooling pads, and top ice box.",
    specifications: [
      { key: "Water Tank", value: "70 Liters" },
      { key: "Cooling Media", value: "3-Side Honeycomb Pads + Ice Box" },
    ],
    warranty: "1 Year Official Super Asia Motor Warranty",
    price: 38500,
    sale_price: 35900,
    discount: 7,
    stock: 22,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: false,
    avg_rating: 4.9,
    review_count: 148,
    images: [{ url: "/uploads/catalog/air-cooler.jpg", public_id: "local:catalog/air-cooler.jpg", is_primary: true, sort_order: 0 }],
  },
  {
    id: "prod-cooler-2",
    name: "Boss ECM-9000 IB Jumbo Desert Air Cooler (115L)",
    slug: "boss-ecm-9000-ib-jumbo-air-cooler",
    sku: "BOSS-9000IB",
    brand_id: "brand-boss",
    category_id: "cat-cooler",
    short_desc: "115L jumbo capacity with 18.5-inch heavy-duty propeller fan & honeycomb pads.",
    description: "Heavy-duty jumbo air cooler engineered for large lounges and commercial spaces.",
    specifications: [
      { key: "Water Tank", value: "115 Liters (Jumbo Size)" },
      { key: "Fan Size", value: "18.5-Inch Propeller Blade" },
    ],
    warranty: "1 Year Official Boss Pakistan Warranty",
    price: 43500,
    sale_price: 39900,
    discount: 8,
    stock: 14,
    stock_status: "IN_STOCK",
    is_active: true,
    is_featured: false,
    is_bestseller: false,
    is_new_arrival: false,
    is_offer: false,
    avg_rating: 4.9,
    review_count: 96,
    images: [{ url: "/uploads/catalog/air-cooler-jumbo.jpg", public_id: "local:catalog/air-cooler-jumbo.jpg", is_primary: true, sort_order: 0 }],
  },
];

export const SEED_FAQS: CmsFaq[] = [
  {
    id: "faq-1",
    question: "Are all winter geysers, heaters, and appliances at Zlaviya Store 100% genuine?",
    answer: "Yes. Every geyser, room heater, clothes dryer, and appliance sold on Zlaviya Store is factory-sealed with verified manufacturer serial numbers and official Pakistani warranty cards from Canon, Nasgas, Super Asia, DeLonghi, Dawlance, and Haier.",
    category: "Warranty & Authenticity",
    display_order: 1,
    is_active: true,
  },
  {
    id: "faq-2",
    question: "Should I buy an Instant Gas Geyser or a Fast Electric Geyser for Pakistani winters?",
    answer: "If your area has reliable Sui gas pressure, Instant Gas Geysers (Nasgas DG-601, Canon IGWH-24DD, Super Asia GH-510Di) heat water on demand with zero standby cost. If you experience winter gas load-shedding, an Electric Storage Geyser (Canon FEWH-50LY or Haier ES30V-Q1) guarantees hot water 24/7.",
    category: "Winter Buying Guide",
    display_order: 2,
    is_active: true,
  },
  {
    id: "faq-3",
    question: "Which room heater is safest for overnight bedroom use without drying the air?",
    answer: "The DeLonghi TRRS0920 9-Fin Silent Oil-Filled Radiator provides steady silent warmth without fan noise or dry air. For gas heating, choose models with Oxygen Depletion Sensors (ODS) such as the Canon 815-S, keeping slight room ventilation.",
    category: "Room Heaters",
    display_order: 3,
    is_active: true,
  },
  {
    id: "faq-4",
    question: "How does nationwide delivery work across Pakistan?",
    answer: "We dispatch appliances securely via insured logistics across Lahore, Karachi, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, and all major cities in Pakistan within 2–5 working days.",
    category: "Shipping & Delivery",
    display_order: 4,
    is_active: true,
  },
];

export function getCmsData(): CmsData {
  try {
    if (fs.existsSync(CMS_FILE)) {
      const raw = fs.readFileSync(CMS_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.banners)) {
        if (!Array.isArray(parsed.brands) || parsed.brands.length === 0) {
          parsed.brands = SEED_BRANDS;
        }
        if (!Array.isArray(parsed.faqs) || parsed.faqs.length === 0) {
          parsed.faqs = SEED_FAQS;
        }
        if (!parsed.settings || typeof parsed.settings !== "object") {
          parsed.settings = {};
        }
        if (!parsed.content || typeof parsed.content !== "object") {
          parsed.content = {};
        }
        return parsed;
      }
    }
  } catch (err) {
    console.error("Error reading CMS store file:", err);
  }

  const initial: CmsData = {
    categories: SEED_CATEGORIES,
    brands: SEED_BRANDS,
    banners: SEED_BANNERS,
    products: SEED_PRODUCTS,
    settings: {},
    content: {},
    faqs: SEED_FAQS,
  };
  saveCmsData(initial);
  return initial;
}

export function saveCmsData(data: CmsData): void {
  try {
    fs.writeFileSync(CMS_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing CMS store file:", err);
  }
}

export function getCmsBrands(options?: { all?: boolean }): any[] {
  const data = getCmsData();
  let list = data.brands || SEED_BRANDS;
  if (!options?.all) {
    list = list.filter((b) => b.is_active);
  }
  return list
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((b) => ({
      ...b,
      logo: b.logo_url || null,
      isActive: b.is_active,
      _count: {
        products: data.products.filter((p) => p.brand_id === b.id).length,
      },
    }));
}

export function saveCmsBrand(brand: Partial<CmsBrand> & { name: string; slug: string }): CmsBrand {
  const data = getCmsData();
  const list = data.brands || [...SEED_BRANDS];
  const existingIdx = list.findIndex((b) => (brand.id && b.id === brand.id) || b.slug === brand.slug);

  if (existingIdx >= 0) {
    const updated = {
      ...list[existingIdx],
      ...brand,
      updated_at: new Date().toISOString(),
    };
    list[existingIdx] = updated;
    data.brands = list;
    saveCmsData(data);
    return updated;
  } else {
    const newBrand: CmsBrand = {
      id: brand.id || `brand-${Date.now()}`,
      name: brand.name,
      slug: brand.slug,
      logo_url: brand.logo_url || null,
      logo_public_id: brand.logo_public_id || null,
      description: brand.description || null,
      is_active: brand.is_active ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    list.push(newBrand);
    data.brands = list;
    saveCmsData(data);
    return newBrand;
  }
}

export function deleteCmsBrand(id: string): boolean {
  const data = getCmsData();
  const list = data.brands || [...SEED_BRANDS];
  const next = list.filter((b) => b.id !== id && b.slug !== id);
  if (next.length !== list.length) {
    data.brands = next;
    saveCmsData(data);
    return true;
  }
  return false;
}

export function getCmsCategories(options?: { all?: boolean; featured?: boolean }): any[] {
  const data = getCmsData();
  let list = data.categories;
  if (!options?.all) {
    list = list.filter((c) => c.is_active);
  }
  if (options?.featured) {
    list = list.filter((c) => c.is_featured);
  }
  return list
    .slice()
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
    .map((c) => ({
      ...c,
      coverImage: c.cover_image_url,
      thumbnailImage: c.thumbnail_image_url,
      displayOrder: c.display_order,
      isFeatured: c.is_featured,
      isActive: c.is_active,
      shortDesc: c.short_desc,
      specTemplate: c.spec_template || [],
      seoTitle: c.seo_title,
      seoDescription: c.seo_description,
      _count: {
        products: data.products.filter((p) => p.category_id === c.id).length,
      },
    }));
}

export function getCmsCategoryById(id: string): any | null {
  const data = getCmsData();
  const c = data.categories.find((cat) => cat.id === id || cat.slug === id);
  if (!c) return null;
  return {
    ...c,
    coverImage: c.cover_image_url,
    thumbnailImage: c.thumbnail_image_url,
    displayOrder: c.display_order,
    isFeatured: c.is_featured,
    isActive: c.is_active,
    shortDesc: c.short_desc,
    specTemplate: c.spec_template || [],
    seoTitle: c.seo_title,
    seoDescription: c.seo_description,
  };
}

export function saveCmsCategory(cat: Partial<CmsCategory> & { name: string; slug: string }): CmsCategory {
  const data = getCmsData();
  const existingIdx = data.categories.findIndex((c) => (cat.id && c.id === cat.id) || c.slug === cat.slug);

  if (existingIdx >= 0) {
    const updated = {
      ...data.categories[existingIdx],
      ...cat,
      updated_at: new Date().toISOString(),
    };
    data.categories[existingIdx] = updated;
    saveCmsData(data);
    return updated;
  } else {
    const newCat: CmsCategory = {
      id: cat.id || `cat-${Date.now()}`,
      name: cat.name,
      slug: cat.slug,
      parent_id: cat.parent_id || null,
      short_desc: cat.short_desc || null,
      description: cat.description || null,
      thumbnail_image_url: cat.thumbnail_image_url || null,
      thumbnail_image_public_id: cat.thumbnail_image_public_id || null,
      cover_image_url: cat.cover_image_url || null,
      cover_image_public_id: cat.cover_image_public_id || null,
      display_order: cat.display_order ?? data.categories.length + 1,
      is_featured: cat.is_featured ?? true,
      is_active: cat.is_active ?? true,
      spec_template: cat.spec_template || [],
      seo_title: cat.seo_title || null,
      seo_description: cat.seo_description || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    data.categories.push(newCat);
    saveCmsData(data);
    return newCat;
  }
}

export function deleteCmsCategory(id: string): boolean {
  const data = getCmsData();
  const initialLen = data.categories.length;
  data.categories = data.categories.filter((c) => c.id !== id && c.slug !== id);
  if (data.categories.length !== initialLen) {
    saveCmsData(data);
    return true;
  }
  return false;
}

export function getCmsBanners(position?: "HERO" | "PROMO_MIDDLE" | "PROMO_BOTTOM"): any[] {
  const data = getCmsData();
  let list = data.banners;
  if (position) {
    list = list.filter((b) => b.position === position);
  }
  return list
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map((b) => ({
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

export function saveCmsBanner(banner: Partial<CmsBanner> & { title: string; image_url: string }): CmsBanner {
  const data = getCmsData();
  const existingIdx = data.banners.findIndex((b) => banner.id && b.id === banner.id);

  if (existingIdx >= 0) {
    const updated = {
      ...data.banners[existingIdx],
      ...banner,
      updated_at: new Date().toISOString(),
    };
    data.banners[existingIdx] = updated;
    saveCmsData(data);
    return updated;
  } else {
    const newBanner: CmsBanner = {
      id: banner.id || `banner-${Date.now()}`,
      title: banner.title,
      subtitle: banner.subtitle || null,
      description: banner.description || null,
      image_url: banner.image_url,
      image_public_id: banner.image_public_id || null,
      cta_text: banner.cta_text || "Explore More",
      cta_url: banner.cta_url || "/shop",
      position: banner.position || "HERO",
      sort_order: banner.sort_order ?? data.banners.length + 1,
      is_active: banner.is_active ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    data.banners.push(newBanner);
    saveCmsData(data);
    return newBanner;
  }
}

export function deleteCmsBanner(id: string): boolean {
  const data = getCmsData();
  const initialLen = data.banners.length;
  data.banners = data.banners.filter((b) => b.id !== id);
  if (data.banners.length !== initialLen) {
    saveCmsData(data);
    return true;
  }
  return false;
}

function mapProductRow(p: CmsProduct, data: CmsData) {
  const cat = data.categories.find((c) => c.id === p.category_id);
  const brand = (data.brands || SEED_BRANDS).find((b) => b.id === p.brand_id);
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    price: p.price,
    salePrice: p.sale_price,
    discount: p.discount,
    stock: p.stock,
    stockStatus: p.stock_status,
    isActive: p.is_active,
    isFeatured: p.is_featured,
    isBestSeller: p.is_bestseller,
    isNewArrival: p.is_new_arrival,
    isOffer: p.is_offer,
    shortDesc: p.short_desc || "",
    description: p.description || "",
    specifications: typeof p.specifications === "string" ? p.specifications : JSON.stringify(p.specifications || []),
    warranty: p.warranty || "",
    tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
    seoTitle: p.seo_title || "",
    seoDescription: p.seo_description || "",
    avgRating: p.avg_rating || 5.0,
    reviewCount: p.review_count || 10,
    category: cat ? { id: cat.id, name: cat.name, slug: cat.slug } : { id: "unknown", name: "Appliances", slug: "appliances" },
    categoryId: p.category_id,
    brand: brand ? { id: brand.id, name: brand.name, slug: brand.slug } : null,
    brandId: p.brand_id || null,
    images: p.images || [],
    primaryImage: p.images?.[0]?.url || "/placeholder.png",
  };
}

export function getCmsProducts(options: any = {}): { products: any[]; total: number } {
  const data = getCmsData();
  const brandsList = data.brands || SEED_BRANDS;
  let list = data.products;

  if (!options?.all) {
    list = list.filter((p) => p.is_active);
  }
  if (options?.featured) {
    list = list.filter((p) => p.is_featured);
  }
  if (options?.bestSeller) {
    list = list.filter((p) => p.is_bestseller);
  }
  if (options?.newArrival) {
    list = list.filter((p) => p.is_new_arrival);
  }
  if (options?.offer) {
    list = list.filter((p) => p.is_offer);
  }
  if (options?.category) {
    const targetCat = data.categories.find((c) => c.slug === options.category || c.id === options.category);
    if (targetCat) {
      const childIds = data.categories.filter((c) => c.parent_id === targetCat.id).map((c) => c.id);
      const validIds = new Set([targetCat.id, ...childIds]);
      list = list.filter((p) => validIds.has(p.category_id));
    } else {
      list = [];
    }
  }
  if (options?.brand) {
    const targetBrand = brandsList.find((b) => b.slug === options.brand || b.id === options.brand);
    if (targetBrand) {
      list = list.filter((p) => p.brand_id === targetBrand.id);
    } else {
      list = [];
    }
  }
  if (options?.minPrice !== undefined && !isNaN(options.minPrice)) {
    list = list.filter((p) => (p.sale_price || p.price) >= options.minPrice);
  }
  if (options?.maxPrice !== undefined && !isNaN(options.maxPrice)) {
    list = list.filter((p) => (p.sale_price || p.price) <= options.maxPrice);
  }
  if (options?.search) {
    const s = options.search.toLowerCase().trim();
    list = list.filter((p) => {
      const cat = data.categories.find((c) => c.id === p.category_id);
      const br = brandsList.find((b) => b.id === p.brand_id);
      return (
        p.name.toLowerCase().includes(s) ||
        (p.short_desc && p.short_desc.toLowerCase().includes(s)) ||
        (p.description && p.description.toLowerCase().includes(s)) ||
        (p.sku && p.sku.toLowerCase().includes(s)) ||
        (cat && cat.name.toLowerCase().includes(s)) ||
        (br && br.name.toLowerCase().includes(s))
      );
    });
  }

  const sorted = list.slice();
  switch (options?.sort) {
    case "price-asc":
      sorted.sort((a, b) => (a.sale_price || a.price) - (b.sale_price || b.price));
      break;
    case "price-desc":
      sorted.sort((a, b) => (b.sale_price || b.price) - (a.sale_price || a.price));
      break;
    case "name-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "name-desc":
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "popular":
      sorted.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller) || (b.review_count || 0) - (a.review_count || 0));
      break;
    default:
      break;
  }

  const total = sorted.length;
  const page = Math.max(1, Number(options?.page) || 1);
  const limit = Number(options?.limit) || 0;
  const sliced = limit > 0 ? sorted.slice((page - 1) * limit, page * limit) : sorted;

  return {
    products: sliced.map((p) => mapProductRow(p, data)),
    total,
  };
}

export function getCmsProductById(id: string): any | null {
  const data = getCmsData();
  const p = data.products.find((prod) => prod.id === id || prod.slug === id);
  if (!p) return null;
  return {
    ...mapProductRow(p, data),
    reviews: [],
  };
}

export function saveCmsProduct(product: Partial<CmsProduct> & { name: string; slug: string; price: number; category_id: string }): CmsProduct {
  const data = getCmsData();
  const existingIdx = data.products.findIndex((p) => (product.id && p.id === product.id) || p.slug === product.slug);

  if (existingIdx >= 0) {
    const updated = {
      ...data.products[existingIdx],
      ...product,
      updated_at: new Date().toISOString(),
    };
    data.products[existingIdx] = updated;
    saveCmsData(data);
    return updated;
  } else {
    const newProd: CmsProduct = {
      id: product.id || `prod-${Date.now()}`,
      name: product.name,
      slug: product.slug,
      sku: product.sku || null,
      brand_id: product.brand_id || null,
      category_id: product.category_id,
      short_desc: product.short_desc || null,
      description: product.description || null,
      specifications: product.specifications || [],
      warranty: product.warranty || null,
      tags: product.tags || [],
      seo_title: product.seo_title || null,
      seo_description: product.seo_description || null,
      price: product.price,
      sale_price: product.sale_price || null,
      discount: product.discount || null,
      stock: product.stock ?? 10,
      stock_status: product.stock_status || "IN_STOCK",
      is_active: product.is_active ?? true,
      is_featured: product.is_featured ?? false,
      is_bestseller: product.is_bestseller ?? false,
      is_new_arrival: product.is_new_arrival ?? false,
      is_offer: product.is_offer ?? false,
      avg_rating: 5.0,
      review_count: 0,
      images: product.images || [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    data.products.push(newProd);
    saveCmsData(data);
    return newProd;
  }
}

export function deleteCmsProduct(id: string): boolean {
  const data = getCmsData();
  const initialLen = data.products.length;
  data.products = data.products.filter((p) => p.id !== id && p.slug !== id);
  if (data.products.length !== initialLen) {
    saveCmsData(data);
    return true;
  }
  return false;
}

export function getCmsSettings(): Record<string, any> {
  return getCmsData().settings || {};
}

export function saveCmsSettings(updates: Record<string, any>): void {
  const data = getCmsData();
  data.settings = { ...(data.settings || {}), ...updates };
  saveCmsData(data);
}

export function getCmsContent(): Record<string, any> {
  return getCmsData().content || {};
}

export function saveCmsContent(updates: Record<string, any>): void {
  const data = getCmsData();
  data.content = { ...(data.content || {}), ...updates };
  saveCmsData(data);
}

export function getCmsFaqs(): CmsFaq[] {
  const list = getCmsData().faqs || SEED_FAQS;
  return list.filter((f) => f.is_active).sort((a, b) => a.display_order - b.display_order);
}

export function saveCmsFaq(faq: Omit<CmsFaq, "id"> & { id?: string }): CmsFaq {
  const data = getCmsData();
  const list = data.faqs || [...SEED_FAQS];
  const created: CmsFaq = {
    id: faq.id || `faq-${Date.now()}`,
    question: faq.question,
    answer: faq.answer,
    category: faq.category || "General",
    display_order: faq.display_order ?? list.length + 1,
    is_active: faq.is_active ?? true,
  };
  list.push(created);
  data.faqs = list;
  saveCmsData(data);
  return created;
}

export function deleteCmsFaq(id: string): void {
  const data = getCmsData();
  data.faqs = (data.faqs || [...SEED_FAQS]).filter((f) => f.id !== id);
  saveCmsData(data);
}
