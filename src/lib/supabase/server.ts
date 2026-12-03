import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return Boolean(url && !url.includes("placeholder") && !url.includes("your-project"));
}

const offlineFastFailFetch: typeof fetch = () =>
  Promise.resolve(
    new Response(JSON.stringify({ message: "Local CMS mode active" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    })
  );

export async function createClient() {
  const cookieStore = await cookies();
  const configured = isSupabaseConfigured();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key",
    {
      ...(configured ? {} : { global: { fetch: offlineFastFailFetch } }),
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing user sessions.
          }
        },
      },
    }
  );
}
