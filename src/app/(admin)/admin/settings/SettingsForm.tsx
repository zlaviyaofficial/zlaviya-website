"use client";

import React, { useState } from "react";
import { Save, Check, AlertCircle, MessageCircle, Phone, Globe, DollarSign, Loader2, ShieldCheck } from "lucide-react";
import { updateStoreSettings } from "@/actions/settings";

interface SettingsFormProps {
  initialSettings: Record<string, string>;
}

export default function SettingsForm({ initialSettings }: SettingsFormProps) {
  const [settings, setSettings] = useState<Record<string, string>>({
    store_name: initialSettings.store_name || "",
    store_tagline: initialSettings.store_tagline || "",
    store_phone: initialSettings.store_phone || "",
    store_whatsapp: initialSettings.store_whatsapp || "",
    store_email: initialSettings.store_email || "",
    store_address: initialSettings.store_address || "",
    store_currency: initialSettings.store_currency || "Rs.",
    store_opening_hours: initialSettings.store_opening_hours || "",
    shipping_fee: initialSettings.shipping_fee || "0",
    free_shipping_threshold: initialSettings.free_shipping_threshold || "50000",
    order_number_prefix: initialSettings.order_number_prefix || "ZS-",
    whatsapp_message_template:
      initialSettings.whatsapp_message_template ||
    "Hello Zlaviya Store, I am interested in [PRODUCT_NAME]. Please share current availability and best price.",
    whatsapp_general_message:
      initialSettings.whatsapp_general_message ||
    "Hello Zlaviya Store, I have an inquiry about your electronics and appliances.",
    social_facebook: initialSettings.social_facebook || "",
    social_instagram: initialSettings.social_instagram || "",
    social_youtube: initialSettings.social_youtube || "",
    seo_meta_title: initialSettings.seo_meta_title || "Zlaviya Store | Premium Home Appliances & Electronics",
    seo_meta_desc: initialSettings.seo_meta_desc || "Shop authentic home appliances, inverter air conditioners, refrigerators, and 4K LED TVs at Zlaviya Store.",
    show_deals_banner: initialSettings.show_deals_banner ?? "true",
    deals_title: initialSettings.deals_title || "Exclusive Home Appliances Collection",
    deals_subtitle:
      initialSettings.deals_subtitle ||
      "Upgrade your everyday with premium energy-efficient appliances. Discover authentic products with official brand warranty.",
    deals_discount_badge: initialSettings.deals_discount_badge || "50% Off",
    show_countdown_timer: initialSettings.show_countdown_timer ?? "true",
    countdown_days: initialSettings.countdown_days || "1",
    countdown_hours: initialSettings.countdown_hours || "11",
    countdown_minutes: initialSettings.countdown_minutes || "38",
    hide_demo_data: initialSettings.hide_demo_data ?? "false",
    hero_title: initialSettings.hero_title || "Premium Home Appliances",
    hero_subtitle:
      initialSettings.hero_subtitle ||
      "Discover authentic inverter ACs, refrigerators, 4K LED TVs, and modern appliances with official brand warranty.",
    show_newsletter_section: initialSettings.show_newsletter_section ?? "true",
    newsletter_title: initialSettings.newsletter_title || "Discover Cool Innovations with Zlaviya Store!",
    newsletter_subtitle:
      initialSettings.newsletter_subtitle ||
      "Subscribe to receive special promotions, flash discounts, and new appliance release announcements.",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await updateStoreSettings(settings);
      if (!res.ok) throw new Error(res.error || "Failed to save settings");

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message || "Failed to save settings");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Store & WhatsApp Settings
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Configure contact telephone, floating WhatsApp number, showroom address and SEO metadata.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-slate-950/10 active:scale-95 transition-all shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{loading ? "Saving Changes..." : "Save Settings"}</span>
        </button>
      </div>

      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>Settings saved! The website and WhatsApp integration have been updated in real-time.</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* SECTION 1: WhatsApp Configuration */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-[#25D366]" />
          <span>WhatsApp Integration Settings</span>
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            WhatsApp Number (with Country Code, digits only) *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. 923000000000"
            value={settings.store_whatsapp || ""}
            onChange={(e) => handleChange("store_whatsapp", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono text-sm font-bold text-emerald-700"
          />
          <p className="text-[11px] text-slate-400 mt-1">
            All WhatsApp buttons (floating button, product inquiry, checkout support) route directly here.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Product WhatsApp Message Template
          </label>
          <textarea
            rows={2}
            value={settings.whatsapp_message_template || ""}
            onChange={(e) => handleChange("whatsapp_message_template", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <p className="text-[10px] text-slate-400 mt-1">
            Use <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">[PRODUCT_NAME]</code> as placeholder for automatic product title insertion.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            General WhatsApp Message Template
          </label>
          <input
            type="text"
            value={settings.whatsapp_general_message || ""}
            onChange={(e) => handleChange("whatsapp_general_message", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* SECTION 2: Store & Showroom Info */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <Phone className="w-4 h-4 text-blue-600" />
          <span>Store & Showroom Contact</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Store Display Name *
            </label>
            <input
              type="text"
              value={settings.store_name || ""}
              onChange={(e) => handleChange("store_name", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Store Tagline
            </label>
            <input
              type="text"
              value={settings.store_tagline || ""}
              onChange={(e) => handleChange("store_tagline", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Telephone / Call Center Number
            </label>
            <input
              type="text"
              value={settings.store_phone || ""}
              onChange={(e) => handleChange("store_phone", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Customer Support Email
            </label>
            <input
              type="email"
              value={settings.store_email || ""}
              onChange={(e) => handleChange("store_email", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Store / Office Address (Displayed in Footer Address Column — Leave blank to keep empty)
          </label>
          <input
            type="text"
            placeholder="Leave blank if online-only, or enter address to display in footer..."
            value={settings.store_address || ""}
            onChange={(e) => handleChange("store_address", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Opening Hours
            </label>
            <input
              type="text"
              value={settings.store_opening_hours || ""}
              onChange={(e) => handleChange("store_opening_hours", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Store Currency Symbol
            </label>
            <input
              type="text"
              value={settings.store_currency || "Rs."}
              onChange={(e) => handleChange("store_currency", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>
        </div>
      </div>

      {/* SECTION 3: Order & Shipping Configuration */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-blue-600" />
          <span>Fulfillment & Order Parameters</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Standard Shipping Fee (Rs.)
            </label>
            <input
              type="number"
              value={settings.shipping_fee || "0"}
              onChange={(e) => handleChange("shipping_fee", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Free Shipping Threshold (Rs.)
            </label>
            <input
              type="number"
              value={settings.free_shipping_threshold || "50000"}
              onChange={(e) => handleChange("free_shipping_threshold", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Order Number Prefix
            </label>
            <input
              type="text"
              value={settings.order_number_prefix || "ST-"}
              onChange={(e) => handleChange("order_number_prefix", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-mono"
            />
          </div>
        </div>
      </div>

      {/* SECTION 4: Homepage Deals & Countdown Timer Controls */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Homepage Deals & Countdown Timer Controls</span>
          </span>
          <span className="text-[11px] text-slate-400 font-normal">Dealer Marketing Manager</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Deals Banner Visibility
            </label>
            <select
              value={settings.show_deals_banner}
              onChange={(e) => handleChange("show_deals_banner", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white font-bold"
            >
              <option value="true">Visible on Homepage (Active)</option>
              <option value="false">Hidden from Homepage</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Discount Badge Text
            </label>
            <input
              type="text"
              value={settings.deals_discount_badge || "50% Off"}
              onChange={(e) => handleChange("deals_discount_badge", e.target.value)}
              placeholder="e.g. 50% Off or Limited Offer"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Deals Headline Title
          </label>
          <input
            type="text"
            value={settings.deals_title || ""}
            onChange={(e) => handleChange("deals_title", e.target.value)}
            placeholder="e.g. Exclusive Home Appliances Collection"
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Deals Subtitle / Description
          </label>
          <textarea
            rows={2}
            value={settings.deals_subtitle || ""}
            onChange={(e) => handleChange("deals_subtitle", e.target.value)}
            placeholder="Marketing message or campaign description..."
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div className="pt-2 border-t border-slate-100">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Countdown Timer
              </label>
              <select
                value={settings.show_countdown_timer}
                onChange={(e) => handleChange("show_countdown_timer", e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white font-bold"
              >
                <option value="true">Timer Active</option>
                <option value="false">Timer Hidden</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Days
              </label>
              <input
                type="number"
                min="0"
                value={settings.countdown_days || "1"}
                onChange={(e) => handleChange("countdown_days", e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Hours
              </label>
              <input
                type="number"
                min="0"
                max="23"
                value={settings.countdown_hours || "11"}
                onChange={(e) => handleChange("countdown_hours", e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Minutes
              </label>
              <input
                type="number"
                min="0"
                max="59"
                value={settings.countdown_minutes || "38"}
                onChange={(e) => handleChange("countdown_minutes", e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4B: Homepage Hero, Newsletter & Demo Catalog */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>Homepage Hero, Newsletter & Catalog Controls</span>
          </span>
          <span className="text-[11px] text-slate-400 font-normal">Replace or Hide Default Demo Content</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Fallback Demo Products & Images
            </label>
            <select
              value={settings.hide_demo_data}
              onChange={(e) => handleChange("hide_demo_data", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white font-bold"
            >
              <option value="false">Show Demo Catalog When Store is Empty</option>
              <option value="true">Hide All Demo Data (Show Only My Products)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Newsletter Section Visibility
            </label>
            <select
              value={settings.show_newsletter_section}
              onChange={(e) => handleChange("show_newsletter_section", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white font-bold"
            >
              <option value="true">Visible on Homepage</option>
              <option value="false">Hidden from Homepage</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Hero Headline Title
            </label>
            <input
              type="text"
              value={settings.hero_title || ""}
              onChange={(e) => handleChange("hero_title", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Newsletter Headline
            </label>
            <input
              type="text"
              value={settings.newsletter_title || ""}
              onChange={(e) => handleChange("newsletter_title", e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={settings.hero_subtitle || ""}
            onChange={(e) => handleChange("hero_subtitle", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Newsletter Subtitle
          </label>
          <textarea
            rows={2}
            value={settings.newsletter_subtitle || ""}
            onChange={(e) => handleChange("newsletter_subtitle", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>

      {/* SECTION 5: SEO Settings */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
          <Globe className="w-4 h-4 text-blue-600" />
          <span>Search Engine Optimization (Default SEO)</span>
        </h2>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Default Meta Title
          </label>
          <input
            type="text"
            value={settings.seo_meta_title || ""}
            onChange={(e) => handleChange("seo_meta_title", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Default Meta Description
          </label>
          <textarea
            rows={2}
            value={settings.seo_meta_desc || ""}
            onChange={(e) => handleChange("seo_meta_desc", e.target.value)}
            className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
      </div>
    </form>
  );
}

