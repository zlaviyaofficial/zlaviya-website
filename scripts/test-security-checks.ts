import { checkoutSchema } from "../src/lib/validation/orders";
import { contactFormSchema } from "../src/lib/validation/contact";
import { reviewSubmitSchema } from "../src/lib/validation/reviews";
import { categorySchema } from "../src/lib/validation/categories";
import { productSchema } from "../src/lib/validation/products";
import { updateUserRoleSchema } from "../src/lib/validation/auth";
import { getOptimizedImageUrl } from "../src/lib/utils";

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string, errorDetail?: string) {
  if (condition) {
    console.log(`  ✓ [PASS] ${testName}`);
    passed++;
  } else {
    console.error(`  ✗ [FAIL] ${testName}${errorDetail ? ` - ${errorDetail}` : ""}`);
    failed++;
  }
}

async function runSecurityAndFlowTests() {
  console.log("==================================================================");
  console.log("Zlaviya Store: Security, Access Control & Order Flow Test Suite");
  console.log("==================================================================\n");

  // TEST SUITE 1: Guest Checkout (Order Online Without Account)
  console.log("1. Online Order Flow Without Account (Guest Checkout):");

  const validGuestOrderWithoutEmail = {
    customerName: "Muhammad Bilal",
    customerPhone: "03001234567",
    customerAddress: "House 12, Street 4, Gulberg III",
    city: "Lahore",
    paymentMethod: "COD" as const,
    notes: "Please call before arrival",
    items: [
      { productId: "a0000000-0000-0000-0000-000000000001", quantity: 1 },
      { productId: "a0000000-0000-0000-0000-000000000002", quantity: 2 },
    ],
  };

  const guestResult1 = checkoutSchema.safeParse(validGuestOrderWithoutEmail);
  assert(guestResult1.success, "Guest checkout succeeds without requiring an email address");

  const validGuestOrderWithEmail = {
    ...validGuestOrderWithoutEmail,
    customerEmail: "guest.buyer@gmail.com",
  };
  const guestResult2 = checkoutSchema.safeParse(validGuestOrderWithEmail);
  assert(guestResult2.success, "Guest checkout succeeds with optional email provided");

  const invalidEmptyPhoneOrder = {
    ...validGuestOrderWithoutEmail,
    customerPhone: "123", // Too short
  };
  const guestResult3 = checkoutSchema.safeParse(invalidEmptyPhoneOrder);
  assert(!guestResult3.success, "Rejects guest order with invalid contact phone number");

  const emptyItemsOrder = {
    ...validGuestOrderWithoutEmail,
    items: [],
  };
  const guestResult4 = checkoutSchema.safeParse(emptyItemsOrder);
  assert(!guestResult4.success, "Rejects guest order with zero cart items");

  // TEST SUITE 2: Bot Spam & Honeypot Defenses
  console.log("\n2. Bot Spam & Honeypot Protection Tests:");

  const legitimateContact = {
    name: "Tariq Ali",
    email: "tariq@gmail.com",
    phone: "03217654321",
    message: "Inquiry regarding bulk discount on Dawlance refrigerators.",
  };
  const contactRes1 = contactFormSchema.safeParse(legitimateContact);
  assert(contactRes1.success, "Legitimate contact message accepted");

  const botSpamContact = {
    ...legitimateContact,
    bot_field: "http://spam-link.ru", // Honeypot filled by automated crawler
  };
  const contactRes2 = contactFormSchema.safeParse(botSpamContact);
  assert(contactRes2.success && !!contactRes2.data.bot_field, "Honeypot field captured for rejection");

  const botReview = {
    productId: "a0000000-0000-0000-0000-000000000001",
    customerName: "Spam Bot",
    rating: 5,
    comment: "Visit my link for free coupons!",
    website_url: "http://bot.xyz", // Honeypot filled
  };
  const reviewRes = reviewSubmitSchema.safeParse(botReview);
  assert(!reviewRes.success, "Review honeypot strictly rejects bot submission");

  // TEST SUITE 3: RBAC & Role Elevation Defenses
  console.log("\n3. Role Escalation Defenses & User Role Management:");

  const validRoleUpdate = {
    userId: "a0000000-0000-0000-0000-000000000005",
    role: "CONTENT_MANAGER",
  };
  const roleRes1 = updateUserRoleSchema.safeParse(validRoleUpdate);
  assert(roleRes1.success, "Valid staff role assignment accepted");

  const invalidHackedRole = {
    userId: "a0000000-0000-0000-0000-000000000005",
    role: "GOD_MODE_ROOT",
  };
  const roleRes2 = updateUserRoleSchema.safeParse(invalidHackedRole);
  assert(!roleRes2.success, "Arbitrary / malicious role injection strictly rejected");

  // TEST SUITE 4: Cloudinary Media & Optimization Configuration
  console.log("\n4. Cloudinary Image Transformation & Vercel Bypass:");

  const sampleCloudinaryUrl =
    "https://res.cloudinary.com/zlaviyastore/image/upload/v1234567890/zlaviya/products/refrigerator.jpg";

  const transformedUrl = getOptimizedImageUrl(sampleCloudinaryUrl, 600, 600);
  assert(
    transformedUrl.includes("/upload/f_auto,q_auto,w_600,h_600,c_limit/"),
    "Cloudinary URL injects automatic format (f_auto) and compression (q_auto)"
  );

  const fallbackUrl = getOptimizedImageUrl("", 400);
  assert(fallbackUrl === "/placeholder.png", "Missing image gracefully resolves to local /placeholder.png");

  // TEST SUITE 5: Product & Category Validation (Spec Template & Catalog Integrity)
  console.log("\n5. Product Catalog & Category Specification Template Integrity:");

  const validCategory = {
    name: "Inverter ACs",
    slug: "inverter-acs",
    spec_template: ["Tonnage", "Compressor Type", "EER"],
    is_active: true,
  };
  const catRes = categorySchema.safeParse(validCategory);
  assert(catRes.success, "Category with dynamic specification template validated");

  const validProduct = {
    name: "Dawlance Inverter AC 1.5 Ton",
    slug: "dawlance-inverter-ac-1-5-ton",
    sku: "DWL-AC-15",
    category_id: "c0000000-0000-0000-0000-000000000001",
    price: 155000,
    sale_price: 145000,
    stock: 5,
    specifications: [
      { key: "Tonnage", value: "1.5 Ton" },
      { key: "Compressor Type", value: "T3 Inverter" },
    ],
  };
  const prodRes = productSchema.safeParse(validProduct);
  assert(prodRes.success, "Product with structured JSONB specifications validated");

  // Summary
  console.log("\n==================================================================");
  console.log(`Test Execution Finished: ${passed} Passed, ${failed} Failed`);
  console.log("==================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runSecurityAndFlowTests().catch((e) => {
  console.error("Test suite failed:", e);
  process.exit(1);
});
