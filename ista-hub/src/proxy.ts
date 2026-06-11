import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const path = request.nextUrl.pathname;

  // 1. Let public auth callbacks, static assets, and api routes through immediately
  if (path.startsWith("/_next") || path.startsWith("/api/") || path === "/auth/callback") {
    return supabaseResponse;
  }

  // 2. Define protected and auth-only routes
  const adminOnlyRoutes = [
    "/users",
    "/registrations",
    "/attendance/manage",
    "/academic-management",
    "/admin",
    "/settings"
  ];
  const adminOrTrainerRoutes = [
    "/profiles",
    "/club-members"
  ];
  const protectedRoutes = [
    "/dashboard",
    "/profiles",
    "/clubs",
    "/club-members",
    "/events",
    "/notifications",
    "/opportunities",
    "/registrations",
    "/resources",
    "/settings",
    "/users",
    "/attendance"
  ];

  const isProtectedPath = protectedRoutes.some(route => path.startsWith(route));
  const isAuthPage = path === "/login" || path === "/register" || path === "/forgot-password";
  const isAdminPath = adminOnlyRoutes.some(route => path.startsWith(route));
  const isTrainerPath = adminOrTrainerRoutes.some(route => path.startsWith(route));

  // If the path is not a protected path, and not an auth page, and not an admin/trainer page,
  // we don't need to authenticate the user in the proxy. Just let them through immediately.
  // This bypasses Supabase network calls for public routes (e.g. the homepage "/"), avoiding hangs.
  if (!isProtectedPath && !isAuthPage && !isAdminPath && !isTrainerPath) {
    return supabaseResponse;
  }

  // 3. Initialize Supabase and authenticate only when required
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Fetch role & status if logged in
  let role = "student";
  let isSuspended = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, department")
      .eq("id", user.id)
      .maybeSingle();

    if (profile) {
      role = profile.role || "student";
      isSuspended = profile.department === "Suspended";
    }
  }

  // Intercept suspended accounts
  if (user && isSuspended && path !== "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("suspended", "true");
    const response = NextResponse.redirect(url);
    // Clear cookies
    response.cookies.delete("sb-access-token");
    response.cookies.delete("sb-refresh-token");
    return response;
  }

  // Redirect unauthenticated
  if (!user && isProtectedPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", path);
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users trying to access login/register
  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Enforce Admin only routes
  if (user && isAdminPath && role !== "admin") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Enforce Admin/Trainer only routes
  if (user && isTrainerPath && role !== "admin" && role !== "trainer") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
