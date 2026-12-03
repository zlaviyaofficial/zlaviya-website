"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth-guards";
import { loginSchema, registerSchema, forgotPasswordSchema, resetPasswordSchema, updateProfileSchema } from "@/lib/validation/auth";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getCustomStaffList } from "@/lib/staff-store";
import { signSessionToken } from "@/lib/session-crypto";

const MAIN_ADMIN_EMAILS = new Set(
  [
    "admin@zlaviyastore.com",
    ...(process.env.SEED_ADMIN_EMAIL ? [process.env.SEED_ADMIN_EMAIL.toLowerCase().trim()] : []),
  ]
);

const isSupabaseConfigured = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return Boolean(url && !url.includes("placeholder") && !url.includes("your-project"));
};

export type ActionResult<T = any> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> };

export async function signIn(prevState: any, formData: FormData): Promise<ActionResult> {
  try {
    const rawData = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const parsed = loginSchema.safeParse(rawData);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Please enter a valid email address and password (min 6 characters).",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const email = parsed.data.email.toLowerCase().trim();
    const password = parsed.data.password;

    // 1. Strict main admin authentication (only whitelisted main store email & admin123 / env secret)
    const validAdminPasswords = new Set(
      ["admin123", process.env.SEED_ADMIN_PASSWORD].filter(Boolean) as string[]
    );
    const isMainAdmin = MAIN_ADMIN_EMAILS.has(email) && validAdminPasswords.has(password);

    if (isMainAdmin) {
      const signedToken = await signSessionToken({
        id: "zlaviya-admin-super",
        email,
        fullName: "Zlaviya Store Admin",
        role: "SUPER_ADMIN",
        roleTitle: "Admin",
      });

      const cookieStore = await cookies();
      cookieStore.delete("zlaviya_staff_session");
      cookieStore.set("zlaviya_admin_session", signedToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      revalidatePath("/", "layout");
      return {
        ok: true,
        data: {
          id: "zlaviya-admin-super",
          email,
          role: "SUPER_ADMIN",
          isStaff: true,
          redirectTo: "/admin",
        },
      };
    }

    // 2. Check custom staff roles created via Admin Panel
    const customStaff = await getCustomStaffList();
    const matchedStaff = customStaff.find(
      (s) => s.email.toLowerCase().trim() === email && s.password === password
    );

    if (matchedStaff) {
      const signedStaffToken = await signSessionToken({
        id: matchedStaff.id,
        email: matchedStaff.email,
        fullName: matchedStaff.fullName,
        role: "STAFF",
        roleTitle: matchedStaff.roleTitle,
        permissions: matchedStaff.permissions,
      });

      const cookieStore = await cookies();
      cookieStore.delete("zlaviya_admin_session");
      cookieStore.set("zlaviya_staff_session", signedStaffToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });

      revalidatePath("/", "layout");
      return {
        ok: true,
        data: {
          id: matchedStaff.id,
          email: matchedStaff.email,
          role: "STAFF",
          isStaff: true,
          redirectTo: "/admin",
        },
      };
    }

    // 3. Reject unknown emails cleanly if customer database auth is not configured
    if (!isSupabaseConfigured()) {
      return {
        ok: false,
        error: "Invalid email or password",
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        ok: false,
        error: error?.message || "Invalid email or password",
      };
    }

    // Fetch user profile role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", data.user.id)
      .single();

    const role = profile?.role || "CUSTOMER";
    const isStaff = role === "SUPER_ADMIN" || role === "ADMIN" || role === "CONTENT_MANAGER";

    // Record login activity if staff
    if (isStaff) {
      try {
        await supabase.from("activity_logs").insert({
          actor_id: data.user.id,
          actor_name: profile?.full_name || data.user.email,
          actor_email: data.user.email,
          action: "STAFF_LOGIN",
          entity: "auth",
          entity_id: data.user.id,
        });
      } catch (e) { }
    }

    revalidatePath("/", "layout");

    return {
      ok: true,
      data: {
        id: data.user.id,
        email: data.user.email,
        role,
        isStaff,
        redirectTo: isStaff ? "/admin" : "/account",
      },
    };
  } catch (error: any) {
    return {
      ok: false,
      error: error?.message || "Failed to sign in",
    };
  }
}

export async function signUp(prevState: any, formData: FormData): Promise<ActionResult> {
  try {
    const rawData = {
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      password: formData.get("password"),
      phone: formData.get("phone") || undefined,
    };

    const parsed = registerSchema.safeParse(rawData);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
          role: "CUSTOMER",
        },
      },
    });

    if (error) {
      return {
        ok: false,
        error: error.message,
      };
    }

    return {
      ok: true,
      data: {
        user: data.user,
        session: data.session,
        needsConfirmation: !data.session,
      },
    };
  } catch (error: any) {
    return {
      ok: false,
      error: error?.message || "Registration failed",
    };
  }
}

export async function signOut(): Promise<ActionResult> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("zlaviya_admin_session");
    cookieStore.delete("zlaviya_staff_session");
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    return { ok: true, data: { success: true } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Sign out failed" };
  }
}

export async function forgotPassword(prevState: any, formData: FormData): Promise<ActionResult> {
  try {
    const email = formData.get("email");
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      return { ok: false, error: "Valid email is required" };
    }

    const supabase = await createClient();
    const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      data: { message: "Password reset link sent to your email" },
    };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Password reset request failed" };
  }
}

export async function resetPassword(prevState: any, formData: FormData): Promise<ActionResult> {
  try {
    const password = formData.get("password");
    const parsed = resetPasswordSchema.safeParse({ password });
    if (!parsed.success) {
      return { ok: false, error: "Password must be at least 6 characters" };
    }

    const supabase = await createClient();
    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return {
      ok: true,
      data: { message: "Password successfully updated" },
    };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Password update failed" };
  }
}

export async function updateProfile(prevState: any, formData: FormData): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const rawData = {
      fullName: formData.get("fullName"),
      phone: formData.get("phone") || undefined,
    };

    const parsed = updateProfileSchema.safeParse(rawData);
    if (!parsed.success) {
      return { ok: false, error: "Validation failed" };
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
      })
      .eq("id", user.id);

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/account");
    return { ok: true, data: { message: "Profile updated successfully" } };
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to update profile" };
  }
}
