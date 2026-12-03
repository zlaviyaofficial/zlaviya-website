import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Package,
  Layers,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  Clock,
  ArrowRight,
  Plus,
  Settings,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { getAdminStats } from "@/lib/data/orders";
import { getStoreSettings } from "@/lib/data/settings";

export const revalidate = 0;

export default async function AdminDashboardPage() {
  const [stats, settings] = await Promise.all([
    getAdminStats(),
    getStoreSettings(),
  ]);

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
            Real-time business performance and catalog management metrics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </Link>

          <Link
            href="/admin/settings"
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-xs shadow-sm transition-all"
          >
            <Settings className="w-4 h-4 text-slate-500" />
            <span>Settings</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Sales Volume
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {formatPrice(stats.totalRevenue, settings.store_currency)}
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">
              From {stats.totalOrders} customer orders
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Orders */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Orders
            </div>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {stats.totalOrders}
            </div>
              <div className="text-[11px] text-blue-600 font-semibold mt-1">
                {stats.pendingOrders} awaiting dispatch
              </div>
            </div>
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <ShoppingCart className="w-6 h-6" />
              </div>
            </div>

            {/* Total Products */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Active Products
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {stats.totalProducts}
                </div>
                <div className="text-[11px] text-slate-500 font-semibold mt-1">
                  Across {stats.totalCategories} categories
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Package className="w-6 h-6" />
              </div>
            </div>

            {/* Low Stock Alert */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Low Stock Warnings
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1">
                  {stats.lowStockCount}
                </div>
                <div className="text-[11px] text-amber-600 font-semibold mt-1">
                  Items under 5 units
                </div>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Recent Orders Table */}
            <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-blue-600" />
                  <span>Recent Customer Orders</span>
                </h2>
                <Link
                  href="/admin/orders"
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {stats.recentOrders.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">No recent orders yet.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-100 font-bold">
                        <th className="pb-3">Order #</th>
                        <th className="pb-3">Customer</th>
                        <th className="pb-3">Total</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {stats.recentOrders.map((o: any) => (
                        <tr key={o.id} className="hover:bg-slate-50/70">
                          <td className="py-3 font-mono font-bold text-slate-900">
                            {o.orderNumber}
                          </td>
                          <td className="py-3 font-semibold text-slate-800">
                            {o.customerName}
                          </td>
                          <td className="py-3 font-black text-slate-900">
                            {formatPrice(o.total, settings.store_currency)}
                          </td>
                          <td className="py-3">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700">
                                {o.status}
                              </span>
                          </td>
                          <td className="py-3 text-right text-slate-400">
                            {new Date(o.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Activity Feed */}
            <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>Activity Audit Trail</span>
                </h2>
              </div>

              {stats.activityLogs.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">No activity recorded yet.</div>
              ) : (
                <div className="space-y-3">
                  {stats.activityLogs.map((log: any) => (
                    <div key={log.id} className="text-xs p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{log.action}</span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(log.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      <div className="text-slate-500 text-[11px]">
                        By: {log.actor_name || log.actor_email || "System"}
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
