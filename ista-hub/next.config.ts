import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";
import type { SentryBuildOptions } from "@sentry/nextjs";
import withBundleAnalyzer from "@next/bundle-analyzer";

const isProd = process.env.NODE_ENV === "production";
const useSsl = isProd && process.env.DISABLE_SSL_UPGRADE !== "true";

const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline';
  img-src 'self' blob: data: https://*.supabase.co https://*.supabase.in;
  font-src 'self';
  connect-src 'self' https://*.supabase.co https://*.supabase.in wss://*.supabase.co wss://*.supabase.in https://*.ingest.sentry.io;
  worker-src 'self' blob:;
  frame-src 'none';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  ${useSsl ? "upgrade-insecure-requests;" : ""}
`;

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
      {
        protocol: "https",
        hostname: "**.supabase.in",
      },
    ],
  },
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "date-fns",
      "recharts",
      "@tanstack/react-table",
      "react-hook-form",
    ],
  },
  serverExternalPackages: ["@sentry/nextjs"],
  async headers() {
    const headersList = [
      {
        key: "Content-Security-Policy",
        value: cspHeader.replace(/\n\s+/g, " ").trim(),
      },
      {
        key: "X-Content-Type-Options",
        value: "nosniff",
      },
      {
        key: "X-Frame-Options",
        value: "DENY",
      },
      {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
      },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=()",
      },
    ];

    if (useSsl) {
      headersList.push({
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      });
    }

    return [
      {
        source: "/(.*)",
        headers: headersList,
      },
    ];
  },
};

const sentryBuildOptions: SentryBuildOptions = {
  tunnelRoute: "/monitoring",
  silent: !process.env.CI,
  webpack: {
    disableSentryConfig: process.env.NODE_ENV === "development",
  },
  sourcemaps: {
    disable: process.env.NODE_ENV === "development",
  },
};

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default withSentryConfig(bundleAnalyzer(nextConfig), sentryBuildOptions);
