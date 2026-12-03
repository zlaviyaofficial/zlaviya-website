import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, MapPin, Phone, Mail, User, ShieldCheck } from "lucide-react";
import { requireAdminOrManager } from "@/lib/auth-guards";
import { getOrderById } from "@/lib/data/orders";
import { formatPrice } from "@/lib/utils";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  await requireAdminOrManager();
  const { id } = await params;

  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  const cleanPhone = (order.customerPhone || "").replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hello ${order.customerName}, this is Zlaviya Store regarding your order #${order.orderNumber}.`
  )}`;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Orders</span>
        </Link>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs shadow-sm transition-all"
        >
          <MessageCircle className="w-4 h-4 fill-current" />
          <span>WhatsApp Customer</span>
        </a>
      </div>

      {/* Header Info */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Order Reference
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-0.5">
            #{order.orderNumber}
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Placed on {new Date(order.createdAt).toLocaleDateString()} at{" "}
            {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-600">Status:</span>
          <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-700">
            {order.status}
          </span>
        </div>
      </div>

      {/* Customer and Shipping Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
            Customer Information
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <User className="w-4 h-4 text-blue-600" />
              <span className="font-bold">{order.customerName}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Phone className="w-4 h-4 text-blue-600" />
              <span>{order.customerPhone}</span>
            </div>
            {order.customerEmail && (
              <div className="flex items-center gap-2 text-slate-700">
                <Mail className="w-4 h-4 text-blue-600" />
                <span>{order.customerEmail}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
            Delivery & Notes
          </h2>
          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2 text-slate-700">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <span>{order.customerAddress}, {order.city}</span>
            </div>
            {order.notes && (
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 text-[11px] mt-2">
                <strong>Customer Notes:</strong> {order.notes}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        <h2 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
          Order Items ({order.items.length})
        </h2>

        <div className="divide-y divide-slate-100 text-xs">
          {order.items.map((item: any) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden relative shrink-0">
                  <Image
                    src={item.productImage || "/placeholder.png"}
                    alt={item.productName}
                    fill
                    sizes="48px"
                    className="object-contain p-1"
                  />
                </div>
                <div>
                  <div className="font-bold text-slate-900">{item.productName}</div>
                  <div className="text-slate-400 text-[11px]">
                    Qty: {item.quantity} × {formatPrice(item.price)}
                  </div>
                </div>
              </div>

              <div className="font-bold text-slate-900 text-right">
                {formatPrice(item.total)}
              </div>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="pt-4 border-t border-slate-100 space-y-1.5 text-xs text-right">
          <div className="text-slate-500">
            Subtotal: <strong className="text-slate-900">{formatPrice(order.subtotal)}</strong>
          </div>
          <div className="text-slate-500">
            Shipping:{" "}
            {order.shippingFee && order.shippingFee > 0 ? (
              <strong className="text-slate-900">{formatPrice(order.shippingFee)}</strong>
            ) : (
              <strong className="text-emerald-600">FREE</strong>
            )}
          </div>
          {order.discount && order.discount > 0 ? (
            <div className="text-slate-500">
              Discount: <strong className="text-red-600">-{formatPrice(order.discount)}</strong>
            </div>
          ) : null}
          <div className="text-base font-black text-slate-900 pt-2 border-t border-slate-100">
            Grand Total: <span className="text-blue-600">{formatPrice(order.total)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
