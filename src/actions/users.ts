"use server";

import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth-guards";
import { updateUserRoleSchema } from "@/lib/validation/auth";
import { getCustomStaffList, saveCustomStaffList, type CustomStaffMember } from "@/lib/staff-store";
import { revalidatePath } from "next/cache";

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function createCustomStaffRole(input: {
  fullName: string;
  email: string;
  password: string;
  roleTitle: string;
  permissions: string[];
}): Promise<ActionResult<CustomStaffMember>> {
  try {
    await requireAdmin();

    const fullName = input.fullName?.trim();
    const email = input.email?.toLowerCase().trim();
    const password = input.password;
    const roleTitle = input.roleTitle?.trim() || "Staff";
    const permissions = Array.isArray(input.permissions) && input.permissions.length > 0 ? input.permissions : ["dashboard"];

    if (!fullName || fullName.length < 2) {
      return { ok: false, error: "Full name is required (min 2 characters)" };
    }
    if (!email || !email.includes("@")) {
      return { ok: false, error: "A valid email address is required" };
    }
    if (!password || password.length < 6) {
      return { ok: false, error: "Password must be at least 6 characters" };
    }

    const list = await getCustomStaffList();
    if (list.some((s) => s.email.toLowerCase() === email)) {
      return { ok: false, error: "A staff member with this email already exists" };
    }

    const newMember: CustomStaffMember = {
      id: `staff-${Date.now()}`,
      fullName,
      email,
      password,
      roleTitle,
      permissions,
      createdAt: new Date().toISOString(),
    };

    list.unshift(newMember);
    await saveCustomStaffList(list);

    revalidatePath("/admin/users");
    return { ok: true, data: newMember };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create role" };
  }
}

export async function updateCustomStaffRole(
  id: string,
  input: {
    fullName: string;
    email: string;
    password?: string;
    roleTitle: string;
    permissions: string[];
  }
): Promise<ActionResult<CustomStaffMember>> {
  try {
    await requireAdmin();
    const list = await getCustomStaffList();
    const index = list.findIndex((s) => s.id === id);
    if (index === -1) {
      return { ok: false, error: "Staff role not found" };
    }

    const email = input.email?.toLowerCase().trim();
    if (!email || !email.includes("@")) {
      return { ok: false, error: "A valid email address is required" };
    }
    if (list.some((s) => s.id !== id && s.email.toLowerCase() === email)) {
      return { ok: false, error: "Another staff member already uses this email" };
    }

    const existing = list[index];
    const updated: CustomStaffMember = {
      ...existing,
      fullName: input.fullName?.trim() || existing.fullName,
      email,
      password: input.password && input.password.length >= 6 ? input.password : existing.password,
      roleTitle: input.roleTitle?.trim() || existing.roleTitle,
      permissions: Array.isArray(input.permissions) && input.permissions.length > 0 ? input.permissions : existing.permissions,
    };

    list[index] = updated;
    await saveCustomStaffList(list);

    revalidatePath("/admin/users");
    return { ok: true, data: updated };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update role" };
  }
}

export async function deleteCustomStaffRole(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const list = await getCustomStaffList();
    const filtered = list.filter((s) => s.id !== id);
    await saveCustomStaffList(filtered);

    revalidatePath("/admin/users");
    return { ok: true, data: { deleted: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to delete role" };
  }
}

export async function updateUserRole(userId: string, role: string): Promise<ActionResult> {
  try {
    const admin = await requireAdmin();
    const parsed = updateUserRoleSchema.safeParse({ userId, role });

    if (!parsed.success) {
      return { ok: false, error: "Invalid user role specified" };
    }

    const supabase = await createClient();

    // Prevent demoting self from SUPER_ADMIN
    if (admin.id === userId && parsed.data.role !== "SUPER_ADMIN") {
      return { ok: false, error: "You cannot remove your own SUPER_ADMIN role" };
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({ role: parsed.data.role })
      .eq("id", userId)
      .select("id, full_name, role")
      .single();

    if (error) return { ok: false, error: error.message };

    await supabase.from("activity_logs").insert({
      actor_id: admin.id,
      actor_name: admin.fullName,
      actor_email: admin.email,
      action: "UPDATE_USER_ROLE",
      entity: "profile",
      entity_id: userId,
      metadata: { targetUser: data.full_name, newRole: data.role },
    });

    revalidatePath("/admin/users");
    return { ok: true, data };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update user role" };
  }
}

