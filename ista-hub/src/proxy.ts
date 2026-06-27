import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

const ROLES = {
  ADMIN: "admin",
  TRAINER: "trainer",
  STUDENT: "student",
  CLUB_LEADER: "club_leader",
} as const;

const adminOnlyRoutes = [
  "/users",
  "/registrations",
  "/attendance/manage",
  "/academic-management",
  "/admin",
  "/settings",
  "/insights",
];

const staffRoutes = [
  "/profiles",
  "/club-members",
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
  "/attendance",
  "/calendar",
  "/profile",
  "/messages",
  "/assistant",
];

function isRouteMatch(path: string, routes: string[]): boolean {
  return routes.some(route => path === route || path.startsWith(route + "/"));
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next();

  const path = request.nextUrl.pathname;

  if (path.startsWith("/_next") || path.startsWith("/api/") || path === "/auth/callback") {
    return supabaseResponse;
  }

  const isProtectedPath = isRouteMatch(path, protectedRoutes);
  const isAuthPage = path === "/login" || path === "/register" || path === "/forgot-password";
  const isAdminPath = isRouteMatch(path, adminOnlyRoutes);
  const isStaffPath = isRouteMatch(path, staffRoutes);

  if (!isProtectedPath && !isAuthPage && !isAdminPath && !isStaffPath) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll(); },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && isProtectedPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", path);
    return NextResponse.redirect(url);
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  const metadataCookie = request.cookies.get("user-metadata");
  let role: string = ROLES.STUDENT;
  let isSuspended = false;
  let cookieValid = false;

  if (metadataCookie && user) {
    try {
      const parsed = JSON.parse(metadataCookie.value);
      if (parsed.userId === user.id) {
        role = parsed.role;
        isSuspended = parsed.isSuspended;
        cookieValid = true;
      }
    } catch {}
  }

  if (metadataCookie && user && !cookieValid) {
    // Clear stale cookie from previous user sessions
    supabaseResponse.cookies.delete("user-metadata");
  }

  if (!cookieValid && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, department")
      .eq("id", user.id)
      .maybeSingle();

    if (profile) {
      role = profile.role || ROLES.STUDENT;
      isSuspended = profile.department === "Suspended" || profile.department === "Deleted";

      supabaseResponse.cookies.set("user-metadata", JSON.stringify({ userId: user.id, role, isSuspended }), {
        maxAge: 900,
        path: "/",
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }
  }

  if (user && isSuspended && path !== "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("suspended", "true");
    const response = NextResponse.redirect(url);
    
    // Dynamically clear all Supabase-related cookies
    request.cookies.getAll().forEach((cookie) => {
      if (cookie.name.startsWith("sb-")) {
        response.cookies.delete(cookie.name);
      }
    });
    response.cookies.delete("user-metadata");
    return response;
  }

  if (user && isAdminPath && role !== ROLES.ADMIN) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (user && isStaffPath && !([ROLES.ADMIN, ROLES.TRAINER, ROLES.CLUB_LEADER] as string[]).includes(role)) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}
