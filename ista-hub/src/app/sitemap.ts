import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ista-hub.vercel.app";

  const staticRoutes = [
    { path: "", lastModified: new Date(), changeFrequency: "monthly" as const, priority: 1.0 },
    { path: "/login", lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.4 },
    { path: "/register", lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.5 },
    { path: "/forgot-password", lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.2 },
    { path: "/dashboard", lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.9 },
    { path: "/attendance", lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8 },
    { path: "/grades", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.8 },
    { path: "/schedules", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/clubs", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/events", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/calendar", lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.6 },
    { path: "/resources", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    { path: "/opportunities", lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.8 },
    { path: "/notifications", lastModified: new Date(), changeFrequency: "daily" as const, priority: 0.3 },
    { path: "/profiles", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.5 },
    { path: "/club-members", lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.4 },
  ];

  return staticRoutes.map(({ path, lastModified, changeFrequency, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
