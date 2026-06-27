import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { QueryProvider } from "@/components/providers/QueryProvider";
import ScrollReveal from "@/components/ui/scroll-reveal";
import ServiceWorkerRegister from "@/components/pwa/sw-register";
import InstallPrompt from "@/components/pwa/install-prompt";
import { OrganizationJsonLd, WebsiteJsonLd } from "@/components/seo/json-ld";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ista-hub.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ISTA Hub - Gestion Académique",
    template: "%s | ISTA Hub",
  },
  description: "Plateforme moderne de gestion académique de l'ISTA Kasba Tadla (OFPPT). Suivez vos notes, assiduité, emploi du temps et opportunités.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "ISTA Hub",
    statusBarStyle: "black-translucent",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "ISTA Hub",
    title: "ISTA Hub - Gestion Académique",
    description: "Plateforme moderne de gestion académique de l'ISTA Kasba Tadla (OFPPT).",
    url: siteUrl,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "ISTA Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ISTA Hub - Gestion Académique",
    description: "Plateforme moderne de gestion académique de l'ISTA Kasba Tadla (OFPPT).",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <OrganizationJsonLd />
        <WebsiteJsonLd />
        <link rel="apple-touch-icon" href="/images/pwa-icon.svg" />
        <meta name="application-name" content="ISTA Hub" />
        <meta name="msapplication-TileColor" content="#3B82F6" />
        <meta name="msapplication-TileImage" content="/images/pwa-icon.svg" />
        <meta name="theme-color" content="#3B82F6" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#090E1A" media="(prefers-color-scheme: dark)" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme') || 'system';
                  if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                    document.documentElement.classList.add('dark');
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans" suppressHydrationWarning>
        <ThemeProvider>
          <QueryProvider>
            <AuthProvider>
              <ServiceWorkerRegister />
              <ScrollReveal />
              {children}
              <InstallPrompt />
              <Toaster position="top-right" closeButton richColors />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
