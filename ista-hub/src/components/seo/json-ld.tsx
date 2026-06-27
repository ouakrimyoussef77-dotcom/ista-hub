export function OrganizationJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "ISTA Hub",
    alternateName: "ISTA Kasba Tadla",
    description:
      "Plateforme moderne de gestion académique de l'ISTA Kasba Tadla (OFPPT). Suivez vos notes, assiduité, emploi du temps et opportunités.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://ista-hub.vercel.app",
    logo: `${process.env.NEXT_PUBLIC_SITE_URL || "https://ista-hub.vercel.app"}/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "support",
      email: "support@ista-hub.ma",
    },
    parentOrganization: {
      "@type": "Organization",
      name: "OFPPT",
      url: "https://www.ofppt.ma",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

export function WebsiteJsonLd() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ISTA Hub",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://ista-hub.vercel.app",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${process.env.NEXT_PUBLIC_SITE_URL || "https://ista-hub.vercel.app"}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
