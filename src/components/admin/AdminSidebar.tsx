"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Package,
  Bookmark,
  ShoppingCart,
  Image as ImageIcon,
  MessageSquare,
  Settings,
  LogOut,
  ExternalLink,
  Zap,
  Star,
  FileText,
  Users,
  X,
} from "lucide-react";
import { signOut } from "@/actions/auth";
import type { AuthProfile } from "@/lib/auth-guards";

interface AdminSidebarProps {
  user?: AuthProfile;
  onClose?: () => void;
}

export default function AdminSidebar({ user, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
    router.refresh();
  };

  const role = user?.role || "ADMIN";
  const isFullAdmin = role === "SUPER_ADMIN" || role === "ADMIN";
  const isContentManager = role === "CONTENT_MANAGER";
  const isCustomStaff = role === "STAFF";
  const perms = user?.permissions || [];

  const canAccess = (permKey: string, defaultVisible: boolean) => {
    if (isCustomStaff) return perms.includes(permKey);
    return defaultVisible;
  };

  // Navigation Items with RBAC & Custom Role Permissions visibility
  const navItems = [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard, visible: canAccess("dashboard", true) },
    { label: "Categories", href: "/admin/categories", icon: Layers, visible: canAccess("categories", true) },
    { label: "Products", href: "/admin/products", icon: Package, visible: canAccess("products", true) },
    { label: "Brands", href: "/admin/brands", icon: Bookmark, visible: canAccess("brands", true) },
    { label: "Orders", href: "/admin/orders", icon: ShoppingCart, visible: canAccess("orders", !isContentManager) },
    { label: "Product Reviews", href: "/admin/reviews", icon: Star, visible: canAccess("reviews", true) },
    { label: "Hero & Promo Banners", href: "/admin/banners", icon: ImageIcon, visible: canAccess("banners", true) },
    { label: "Inquiries / Messages", href: "/admin/messages", icon: MessageSquare, visible: canAccess("messages", true) },
    { label: "Site Content & FAQs", href: "/admin/content", icon: FileText, visible: canAccess("content", true) },
    { label: "Store & Deal Settings", href: "/admin/settings", icon: Settings, visible: canAccess("settings", !isContentManager) },
    { label: "Staff & Role Access", href: "/admin/users", icon: Users, visible: canAccess("users", isFullAdmin) },
  ];

  return (
      <aside className="w-64 bg-[#0d121c] text-slate-300 h-full min-h-screen flex flex-col justify-between border-r border-slate-800/80 shrink-0">
        <div>
          {/* Admin Brand */}
          <div className="p-5 sm:p-6 border-b border-slate-800/80 flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center text-white shadow-md">
                  <Zap className="w-4 h-4 fill-current text-[#d4f868]" />
                </div>
                <div>
                  <div className="font-extrabold text-white text-base tracking-tight leading-none">
                    Zlaviya<span className="text-blue-500">Admin</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
                    Control Center
                  </div>
                </div>
            </Link>

            {/* Close button on mobile */}
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-1">
              <div className="px-3 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Management
              </div>

              {navItems
                .filter((item) => item.visible)
                .map((item) => {
                  const isActive =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className={`w - 4 h - 4 ${ isActive? "text-white": "text-slate-400" }`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
        </nav>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-800 space-y-2">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
        >
          <span className="flex items-center gap-2">
            <ExternalLink className="w-4 h-4" /> Live Website
          </span>
          <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-blue-400">View</span>
        </Link>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
