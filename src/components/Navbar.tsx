"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  Phone,
  ShieldCheck,
  LayoutDashboard,
  Zap,
  Home,
  Store,
  Grid,
  Info,
  Mail,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useSettings } from "@/context/SettingsContext";
import { createClient } from "@/lib/supabase/client";

interface NavbarProps {
  categories?: any[];
}

export default function Navbar({ categories = [] }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems } = useCart();
  const { totalWishlist } = useWishlist();
  const { settings } = useSettings();

  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: string; email?: string; role?: string; name?: string } | null>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);

  const browseCategories = categories || [];

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(event.target as Node)) {
        setCategoryMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url || url.includes("placeholder") || url.includes("your-project")) {
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase
          .from("profiles")
          .select("role, full_name")
          .eq("id", user.id)
          .single()
          .then(({ data: profile }) => {
            setCurrentUser({
              id: user.id,
              email: user.email,
              role: profile?.role || "CUSTOMER",
              name: profile?.full_name || user.email?.split("@")[0] || "User",
            });
          });
      } else {
        setCurrentUser(null);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        supabase
          .from("profiles")
          .select("role, full_name")
          .eq("id", session.user.id)
          .single()
          .then(({ data: profile }) => {
            setCurrentUser({
              id: session.user.id,
              email: session.user.email,
              role: profile?.role || "CUSTOMER",
              name: profile?.full_name || session.user.email?.split("@")[0] || "User",
            });
          });
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: "Home", href: "/", icon: Home },
    { name: "Shop All", href: "/shop", icon: Store },
    { name: "Categories", href: "/categories", icon: Grid },
    { name: "About Us", href: "/about", icon: Info },
    { name: "Contact", href: "/contact", icon: Mail },
  ];

  const storePhone = settings.store_phone;
  const cleanPhone = storePhone ? storePhone.replace(/[^0-9+]/g, "") : "";
  const isStaff = currentUser?.role === "SUPER_ADMIN" || currentUser?.role === "ADMIN" || currentUser?.role === "CONTENT_MANAGER";

  return (
    <header className="w-full sticky top-0 z-40 bg-[#eaede8]/90 backdrop-blur-md transition-all">
      {/* Top Utility Bar */}
      <div className="bg-[#e2e6e0]/80 text-slate-600 text-xs py-1.5 px-4 border-b border-black/5 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-blue-600 transition-colors">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-blue-600 transition-colors">
              Contact
            </Link>
            <span className="text-slate-300">|</span>
            <span className="text-slate-600 font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>100% Genuine Brand Warranties</span>
            </span>
          </div>

          <div className="flex items-center gap-6">
            {storePhone && (
              <a
                href={`tel:${cleanPhone}`}
                className="flex items-center gap-1.5 text-slate-700 hover:text-blue-600 font-semibold transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-blue-600" />
                <span>Support: {storePhone}</span>
              </a>
            )}

            {isStaff && (
              <Link
                href="/admin"
                className="flex items-center gap-1 text-blue-700 hover:text-blue-800 font-bold transition-colors bg-blue-100/80 border border-blue-200 px-3 py-0.5 rounded-full text-[11px]"
              >
                <LayoutDashboard className="w-3 h-3" />
                <span>Admin Portal</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Header - Floating Ceramic Bento Island */}
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="bg-white rounded-2xl sm:rounded-full px-4 sm:px-6 py-2.5 shadow-sm border border-black/5 flex items-center justify-between gap-4">
          {/* Logo (Sleek minimalist typography with dark badge) */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-full bg-slate-950 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <Zap className="w-4 h-4 fill-current text-[#d4f868]" />
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 leading-none">
                zlaviya<span className="text-blue-600">.</span>
              </div>
              <div className="text-[9px] tracking-widest uppercase font-bold text-slate-400 mt-0.5">
                Premium Store
              </div>
            </div>
          </Link>

          {/* Center Pill Search Bar (Inspired by the Reference Dribbble Layout) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center relative flex-1 max-w-xl bg-[#f0f3ee] hover:bg-[#e9ece6] focus-within:bg-white border border-black/5 focus-within:border-blue-600/40 focus-within:ring-2 focus-within:ring-blue-600/10 rounded-full p-1 pl-4 transition-all"
          >
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                placeholder="Search products, appliances, LED TVs, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            {/* Circular Dark Search Button */}
            <button
              type="submit"
              aria-label="Search"
              className="w-8 h-8 rounded-full bg-slate-950 hover:bg-black text-white flex items-center justify-center transition-all active:scale-95 shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Action Icons & User Button */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Mobile search toggle */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden w-9 h-9 rounded-full bg-[#f0f3ee] flex items-center justify-center text-slate-700 hover:text-blue-600 transition-colors"
              aria-label="Open search drawer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative w-9 h-9 rounded-full bg-[#f0f3ee] hover:bg-slate-200/70 flex items-center justify-center text-slate-700 hover:text-blue-600 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4" />
              {totalWishlist > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {totalWishlist}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative w-9 h-9 rounded-full bg-[#f0f3ee] hover:bg-slate-200/70 flex items-center justify-center text-slate-700 hover:text-blue-600 transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* User Account Capsule */}
            <Link
              href={currentUser ? (isStaff ? "/admin" : "/account") : "/login"}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-[#f0f3ee] hover:bg-slate-200/70 text-slate-800 text-xs font-bold transition-all"
            >
              <User className="w-3.5 h-3.5 text-slate-700" />
              <span>{currentUser ? currentUser.name : "Sign In"}</span>
            </Link>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-full bg-[#f0f3ee] flex items-center justify-center text-slate-700 hover:text-blue-600 transition-colors"
              aria-label="Open mobile navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          BROWSE CATEGORIES SUB-NAV (Desktop - Sleek Bento Style)
          ======================================================== */}
      <div className="max-w-7xl mx-auto px-4 hidden lg:block pb-2">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-8">
            {/* The Sleek Graphite BROWSE CATEGORIES Button with Hover Dropdown */}
            <div
              className="relative"
              ref={categoryDropdownRef}
              onMouseEnter={() => setCategoryMenuOpen(true)}
              onMouseLeave={() => setCategoryMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoryMenuOpen(!categoryMenuOpen)}
                className="flex items-center gap-2.5 bg-slate-900 hover:bg-black text-white font-bold text-xs tracking-wide px-5 py-2.5 rounded-full transition-all shadow-sm group"
              >
                <Menu className="w-3.5 h-3.5 text-[#d4f868]" />
                <span>Browse Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-white transition-transform duration-200 ${categoryMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Vertical Category Menu Box */}
              {categoryMenuOpen && (
                <div className="absolute top-full left-0 mt-1 w-72 bg-white border border-black/5 shadow-2xl rounded-2xl overflow-hidden z-50 divide-y divide-slate-100 text-slate-800 animate-in fade-in slide-in-from-top-2 duration-150">
                  {browseCategories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/shop?category=${cat.slug}`}
                      onClick={() => setCategoryMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-3 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition-colors group"
                    >
                      <span className="group-hover:translate-x-1 transition-transform">{cat.name}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 transition-colors" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Horizontal Nav */}
            <nav className="flex items-center gap-6 text-xs font-bold text-slate-600">
              <Link href="/" className="hover:text-slate-950 transition-colors">Home</Link>
              <Link href="/shop" className="hover:text-slate-950 transition-colors">Shop All</Link>
              <Link href="/categories" className="hover:text-slate-950 transition-colors">Categories</Link>
              <Link href="/about" className="hover:text-slate-950 transition-colors">About Us</Link>
              <Link href="/contact" className="hover:text-slate-950 transition-colors">Contact</Link>
            </nav>
          </div>

          <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Fast Nationwide Delivery Across Pakistan</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          MOBILE SLIDE-OVER DRAWER & BACKDROP
          ======================================================== */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="fixed inset-y-0 right-0 w-full max-w-xs sm:max-w-sm bg-white shadow-2xl z-50 flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out">
            <div>
              {/* Drawer Top Header */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-slate-950 flex items-center justify-center text-white">
                    <Zap className="w-4 h-4 fill-current text-[#d4f868]" />
                  </div>
                  <span className="font-extrabold text-sm text-slate-900 tracking-tight">
                    Zlaviya<span className="text-blue-600">.</span>
                  </span>
                </div>

                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Search */}
              <div className="p-4 border-b border-slate-100">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    placeholder="Search appliances, brands, SKUs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#f0f3ee] text-xs rounded-xl pl-9 pr-4 py-2.5 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                </form>
              </div>

              {/* Browse Categories for Mobile */}
              <div className="p-4 border-b border-slate-100">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
                  <span>Browse Categories</span>
                  <span className="text-[10px] text-blue-600 font-semibold">{browseCategories.length} Departments</span>
                </div>
                <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                  {browseCategories.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/shop?category=${c.slug}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                    >
                      <span>{c.name}</span>
                      <ChevronRight className="w-3 h-3 text-slate-300" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Main Navigation Links */}
              <div className="p-4 space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
                  Navigation
                </div>
                {navLinks.map((link) => {
                  const isActive = pathname === link.href;
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive
                          ? "bg-blue-50 text-blue-600 font-bold"
                          : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                        <span>{link.name}</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-3">
              {currentUser ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{currentUser.name}</div>
                    <div className="text-[10px] text-slate-400">{currentUser.email}</div>
                  </div>
                  {isStaff && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      Admin
                    </Link>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-slate-950 text-white text-xs font-bold hover:bg-black transition-colors"
                >
                  <User className="w-4 h-4" />
                  <span>Sign In / Register</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
