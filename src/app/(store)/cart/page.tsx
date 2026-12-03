"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, ShoppingBag, ArrowRight, CheckCircle2, MessageCircle, Loader2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useSettings } from "@/context/SettingsContext";
import { formatPrice } from "@/lib/utils";
import { placeOrder } from "@/actions/orders";
import { APP_CONFIG } from "@/lib/config";

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, clearCart, subtotal, totalItems } = useCart();
  const { settings } = useSettings();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [city, setCity] = useState(settings.default_city || APP_CONFIG.defaultCity);
  const [paymentMethod, setPaymentMethod] = useState<"WHATSAPP_INQUIRY" | "BANK_TRANSFER">("WHATSAPP_INQUIRY");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<any>(null);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      setError("Please fill in your name, contact phone number, and delivery address.");
      return;
    }

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const result = await placeOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim(),
        customerAddress: customerAddress.trim(),
        city: city.trim(),
        paymentMethod,
        notes: notes.trim() || null,
        items: items.map((i) => ({
          productId: i.id,
          quantity: i.quantity,
        })),
      });

      if (!result.ok) {
        throw new Error(result.error);
      }

      setCompletedOrder(result.data);
      clearCart();
    } catch (err: any) {
      setError(err.message || "Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Order Success Screen
  if (completedOrder) {
    const rawWhatsApp = settings.store_whatsapp;
    const cleanPhone = rawWhatsApp ? rawWhatsApp.replace(/[^0-9]/g, "") : null;
    const whatsappOrderUrl = cleanPhone
      ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Hello! I just placed Order #${completedOrder.orderNumber} for total ${formatPrice(completedOrder.total, settings.store_currency)}. Name: ${completedOrder.customerName}. Please confirm my delivery schedule.`
      )}`
      : null;

    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-12 h-12" />
        </div>

        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Thank You! Your Order is Confirmed
        </h1>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-3 text-left">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-sm">
            <span className="text-slate-500 font-medium">Order Number:</span>
            <span className="font-bold text-slate-900">{completedOrder.orderNumber}</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-sm">
            <span className="text-slate-500 font-medium">Recipient Name:</span>
            <span className="font-bold text-slate-900">{completedOrder.customerName}</span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-sm">
            <span className="text-slate-500 font-medium">Total Amount:</span>
            <span className="font-extrabold text-blue-600 text-base">
              {formatPrice(completedOrder.total, settings.store_currency)}
            </span>
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">Payment Mode:</span>
            <span className="font-bold text-slate-900">{completedOrder.paymentMethod}</span>
          </div>
        </div>

        <p className="text-slate-600 text-sm">
          Our sales representative will contact you via phone or WhatsApp to confirm your dispatch and delivery timing.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          {whatsappOrderUrl && (
            <a
              href={whatsappOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Confirm Order on WhatsApp</span>
            </a>
          )}

          <Link
            href="/shop"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // Empty Cart Screen
  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-blue-50 text-blue-600 mx-auto flex items-center justify-center">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Your shopping cart is empty</h2>
        <p className="text-slate-500 text-sm max-w-sm mx-auto">
          Explore our wide range of authentic inverter appliances, televisions, and kitchen electronics.
        </p>
        <div className="pt-4">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-sm shadow-md transition-colors"
          >
            <span>Start Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const shippingFee = settings.shipping_fee ? Number(settings.shipping_fee) : 0;
  const freeThreshold = settings.free_shipping_threshold ? Number(settings.free_shipping_threshold) : 0;
  const effectiveShipping = (freeThreshold > 0 && subtotal >= freeThreshold) ? 0 : shippingFee;
  const grandTotal = subtotal + effectiveShipping;

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">
        Shopping Cart & Checkout ({totalItems} items)
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* ================= Left: Cart Items Table ================= */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="py-4 border-b border-slate-100 last:border-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4"
              >
                {/* Top Row on mobile / Left section on desktop: Image + Title + Unit Price + Delete */}
                <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-slate-50 p-2 border border-slate-200 shrink-0 overflow-hidden">
                    <Image
                      src={item.image || "/placeholder.png"}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/product/${item.slug}`}
                      className="font-bold text-xs sm:text-sm text-slate-900 hover:text-blue-600 transition-colors line-clamp-2 leading-snug"
                    >
                      {item.name}
                    </Link>
                    <div className="text-xs text-blue-600 font-bold mt-1">
                      {formatPrice(item.price, settings.store_currency)}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="sm:hidden text-slate-400 hover:text-red-500 transition-colors p-2 -mr-1"
                    title="Remove item"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Bottom Row on mobile / Right section on desktop: Stepper + Total + Delete */}
                <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pt-1 sm:pt-0 pl-19 sm:pl-0">
                  {/* Quantity Controls */}
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-white">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="w-8 sm:w-9 text-center text-xs font-bold text-slate-800">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-100 active:bg-slate-200"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-sm font-bold text-slate-900 text-right sm:w-24">
                    {formatPrice(item.price * item.quantity, settings.store_currency)}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="hidden sm:block text-slate-400 hover:text-red-500 transition-colors p-1.5"
                    title="Remove item"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs text-slate-400 pt-2 px-2">
            <button
              type="button"
              onClick={clearCart}
              className="text-red-500 hover:underline font-semibold"
            >
              Clear Entire Cart
            </button>
            <Link href="/shop" className="text-blue-600 hover:underline font-semibold">
              ← Continue Browsing Electronics
            </Link>
          </div>
        </div>

        {/* ================= Right: Checkout Form ================= */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-slate-900 pb-3 border-b border-slate-100">
              Delivery & Order Details
            </h2>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleCheckout} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Muhammad Usman"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 0300 1234567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Complete Delivery Address *
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="House / Plaza number, Street, Sector, Area..."
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as any)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600 bg-white"
                >
                  <option value="WHATSAPP_INQUIRY">Direct WhatsApp Order Confirmation</option>
                  <option value="BANK_TRANSFER">Direct Online Bank Transfer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Special Delivery Instructions
                </label>
                <input
                  type="text"
                  placeholder="e.g. Call before delivery, morning preferred"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Cost Summary */}
              <div className="pt-4 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-bold">{formatPrice(subtotal, settings.store_currency)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Charges</span>
                  <span className={effectiveShipping === 0 ? "text-emerald-600 font-bold" : "font-bold text-slate-900"}>
                    {effectiveShipping === 0 ? "FREE" : formatPrice(effectiveShipping, settings.store_currency)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-100">
                  <span>Total Amount</span>
                  <span className="text-blue-600">{formatPrice(grandTotal, settings.store_currency)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-full bg-slate-950 hover:bg-black disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-lg shadow-slate-950/10 active:scale-95 transition-all mt-4 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying Stock & Placing Order...</span>
                  </>
                ) : (
                  <span>Confirm & Place Order</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
