import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { User, ShoppingBag, LogOut, Clock, ShieldCheck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { requireUser } from "@/lib/auth-guards";
import { getMyOrders } from "@/lib/data/orders";
import { getStoreSettings } from "@/lib/data/settings";
import { signOut } from "@/actions/auth";
import AccountProfileForm from "./AccountProfileForm";

export const revalidate = 0;

export default async function AccountPage() {
  let user;
  try {
    user = await requireUser();
  } catch {
    redirect("/login?redirect=/account");
  }

  const [orders, settings] = await Promise.all([
    getMyOrders(),
    getStoreSettings(),
  ]);

  const isStaff = user.role === "SUPER_ADMIN" || user.role === "ADMIN" || user.role === "CONTENT_MANAGER";

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-black text-2xl">
            {user.fullName?.[0] || user.email[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">{user.fullName || "Valued Customer"}</h1>
            <p className="text-slate-500 text-xs sm:text-sm">{user.email}</p>
            <div className="mt-1">
              <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                {user.role}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isStaff && (
            <Link
              href="/admin"
              className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm transition-all"
            >
              Open Admin Dashboard
            </Link>
          )}

          <form
            action={async () => {
              "use server";
              await signOut();
            }}
          >
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Edit Card */}
        <div className="lg:col-span-1">
          <AccountProfileForm user={user} />
        </div>

        {/* Orders List */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-blue-600" />
              <span>My Orders ({orders.length})</span>
            </h2>
            <Link href="/shop" className="text-xs font-bold text-blue-600 hover:underline">
              Shop More
            </Link>
          </div>

          {orders.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-slate-400 text-xs">You haven&apos;t placed any orders with this account yet.</p>
              <Link
                href="/shop"
                className="inline-block mt-2 px-6 py-2 rounded-full bg-blue-600 text-white text-xs font-bold shadow"
              >
                Browse Appliances
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.map((order: any) => (
                <div key={order.id} className="py-4 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-slate-900 text-sm">
                        Order #{order.orderNumber}
                      </span>
                      <span className="text-slate-400 text-xs ml-3">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-slate-900 text-sm">
                        {formatPrice(order.total, settings.store_currency)}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500">
                    {order.items?.map((item: any) => `${item.productName} (x${item.quantity})`).join(", ")}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
