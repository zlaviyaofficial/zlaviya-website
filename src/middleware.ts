import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session-crypto";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Immediate bypass for all static assets, Next internal files, and files with extensions
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/public") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // Verify HMAC-signed admin/staff session cookies
  const adminToken = request.cookies.get("zlaviya_admin_session")?.value;
  const staffToken = request.cookies.get("zlaviya_staff_session")?.value;
  const verifiedAdmin = adminToken ? await verifySessionToken(adminToken) : null;
  const verifiedStaff = staffToken ? await verifySessionToken(staffToken) : null;
  const isVerifiedLocalStaff = Boolean(
    (verifiedAdmin && verifiedAdmin.role === "SUPER_ADMIN") ||
      (verifiedStaff && verifiedStaff.role === "STAFF")
  );

  // Skip Supabase network roundtrip if env is placeholder/unconfigured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  const hasSupabase =
    Boolean(supabaseUrl) &&
    !supabaseUrl.includes("placeholder") &&
    !supabaseUrl.includes("your-project");

  let user: any = null;
  let supabase: ReturnType<typeof createServerClient> | null = null;

  if (hasSupabase) {
    supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    user = data?.user || null;
  }

  // 1. Account route protection
  if (pathname.startsWith("/account")) {
    if (!user && !isVerifiedLocalStaff) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(redirectUrl);
    }
  }

  // 2. Admin portal route protection
  if (pathname.startsWith("/admin")) {
    if (isVerifiedLocalStaff) {
      return response;
    }

    if (!user || !supabase) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Strict security check: role fetched strictly from database profiles table
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    const role = profile?.role || "CUSTOMER";
    const isStaff = role === "SUPER_ADMIN" || role === "ADMIN" || role === "CONTENT_MANAGER";

    if (!isStaff) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/";
      redirectUrl.searchParams.set("error", "unauthorized_admin");
      return NextResponse.redirect(redirectUrl);
    }
  }

  // 3. Login/Register redirect if already signed in
  if (pathname === "/login" || pathname === "/register") {
    if (isVerifiedLocalStaff) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/admin";
      return NextResponse.redirect(redirectUrl);
    }

    if (user && supabase) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
      const role = profile?.role || "CUSTOMER";
      const isStaff = role === "SUPER_ADMIN" || role === "ADMIN" || role === "CONTENT_MANAGER";

      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = isStaff ? "/admin" : "/account";
      return NextResponse.redirect(redirectUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js|woff|woff2|ttf|eot)$).*)",
  ],
};
