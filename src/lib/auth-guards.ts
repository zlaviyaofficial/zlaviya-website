import "server-only";
import { createClient } from "./supabase/server";
import { cookies } from "next/headers";
import { verifySessionToken } from "./session-crypto";
import { getCustomStaffList } from "./staff-store";

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "CONTENT_MANAGER" | "STAFF" | "CUSTOMER";

export interface AuthProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  roleTitle?: string;
  permissions?: string[];
}

/**
 * Ensures user is authenticated via signed session token or Supabase auth.getUser()
 */
export async function requireUser(): Promise<AuthProfile> {
  const cookieStore = await cookies();
  const adminToken = cookieStore.get("zlaviya_admin_session")?.value;
  if (adminToken) {
    const verifiedAdmin = await verifySessionToken(adminToken);
    if (verifiedAdmin && verifiedAdmin.role === "SUPER_ADMIN") {
      return {
        id: verifiedAdmin.id,
        email: verifiedAdmin.email,
        fullName: verifiedAdmin.fullName || "Zlaviya Store Admin",
        phone: null,
        role: "SUPER_ADMIN",
        roleTitle: verifiedAdmin.roleTitle || "Admin",
      };
    }
  }

  const staffToken = cookieStore.get("zlaviya_staff_session")?.value;
  if (staffToken) {
    const verifiedStaff = await verifySessionToken(staffToken);
    if (verifiedStaff && verifiedStaff.role === "STAFF") {
      // Cross-check active staff store so deleted/modified staff accounts are revoked immediately
      const activeStaffList = await getCustomStaffList();
      const activeStaff = activeStaffList.find(
        (s) => s.id === verifiedStaff.id && s.email.toLowerCase().trim() === verifiedStaff.email.toLowerCase().trim()
      );
      if (activeStaff) {
        return {
          id: activeStaff.id,
          email: activeStaff.email,
          fullName: activeStaff.fullName || "Staff Member",
          phone: null,
          role: "STAFF",
          roleTitle: activeStaff.roleTitle || "Staff",
          permissions: Array.isArray(activeStaff.permissions) ? activeStaff.permissions : ["dashboard"],
        };
      }
    }
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl || supabaseUrl.includes("placeholder") || supabaseUrl.includes("your-project")) {
    throw new Error("UNAUTHORIZED: Authentication required");
  }

  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("UNAUTHORIZED: Authentication required");
  }

  // Fetch role and details from profiles
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return {
      id: user.id,
      email: user.email || "",
      fullName: (user.user_metadata?.full_name as string) || (user.user_metadata?.name as string) || "",
      phone: (user.user_metadata?.phone as string) || null,
      role: "CUSTOMER", // Strict security: Never trust client-supplied user_metadata for role authorization!
    };
  }

  return {
    id: user.id,
    email: user.email || "",
    fullName: profile.full_name || "",
    phone: profile.phone,
    role: (profile.role as UserRole) || "CUSTOMER",
  };
}

/**
 * Ensures user has staff role (SUPER_ADMIN, ADMIN, or CONTENT_MANAGER)
 */
export async function requireStaff(): Promise<AuthProfile> {
  const profile = await requireUser();
  const staffRoles: UserRole[] = ["SUPER_ADMIN", "ADMIN", "CONTENT_MANAGER", "STAFF"];

  if (!staffRoles.includes(profile.role)) {
    throw new Error("FORBIDDEN: Staff privileges required");
  }

  return profile;
}

/**
 * Ensures user has admin role (SUPER_ADMIN, ADMIN, or STAFF with settings/orders/users access)
 * Used to protect customer orders, financial summaries, and store configuration
 */
export async function requireAdminOrManager(): Promise<AuthProfile> {
  const profile = await requireUser();
  const adminRoles: UserRole[] = ["SUPER_ADMIN", "ADMIN"];

  if (
    !adminRoles.includes(profile.role) &&
    !(
      profile.role === "STAFF" &&
      (profile.permissions?.includes("settings") ||
        profile.permissions?.includes("orders") ||
        profile.permissions?.includes("users"))
    )
  ) {
    throw new Error("FORBIDDEN: Administrator privileges required");
  }

  return profile;
}

/**
 * Ensures user is Admin or Staff with users permission
 */
export async function requireAdmin(): Promise<AuthProfile> {
  const profile = await requireUser();

  if (
    profile.role !== "SUPER_ADMIN" &&
    profile.role !== "ADMIN" &&
    !(profile.role === "STAFF" && profile.permissions?.includes("users"))
  ) {
    throw new Error("FORBIDDEN: Administrator privileges required");
  }

  return profile;
}

/**
 * Safe identity check that returns null instead of throwing
 */
export async function getOptionalUser(): Promise<AuthProfile | null> {
  try {
    return await requireUser();
  } catch {
    return null;
  }
}

