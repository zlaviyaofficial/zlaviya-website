"use client";

import React from "react";
import Link from "next/link";
import { Plus, Menu, X } from "lucide-react";
import type { AuthProfile } from "@/lib/auth-guards";

interface AdminHeaderProps {
  user?: AuthProfile;
  onToggleSidebar?: () => void;
  isSidebarOpen?: boolean;
}

export default function AdminHeader({ user, onToggleSidebar, isSidebarOpen }: AdminHeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Button */}
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="Toggle admin navigation"
          >
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        )}

        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          Admin Portal
        </span>
        <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
        <span className="hidden sm:inline-block text-xs font-semibold text-emerald-600">
          Zlaviya Store Live
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Quick Add Actions */}
        <Link
          href="/admin/products/new"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950 hover:bg-black text-white font-bold text-xs shadow-sm transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Product</span>
        </Link>

        <Link
          href="/admin/categories/new"
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f0f3ee] hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Category</span>
        </Link>

        {/* User info */}
        <div className="flex items-center gap-2.5 pl-2 sm:border-l sm:border-slate-200">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs">
              {user?.fullName?.[0] || user?.email?.[0]?.toUpperCase() || "A"}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-bold text-slate-800 leading-tight">
                {user?.fullName || "Store Admin"}
              </div>
                <div className="text-[10px] text-blue-600 font-bold leading-tight">
                  {user?.roleTitle || (user?.role === "SUPER_ADMIN" ? "Admin" : user?.role || "Admin")}
                </div>
              </div>
            </div>
          </div>
        </header>
        );
}
