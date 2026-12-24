// Shared schema.org data for Google. Uses only confirmed business details.
import { siteConfig } from "./siteConfig";
import { contactInfo, socialLinks } from "./contactInfo";

export const absoluteUrl = (p: string) =>
  /^https?:\/\//.test(p) ? p : `${siteConfig.siteUrl}${p.startsWith("/") ? "" : "/"}${p}`;

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteConfig.siteUrl}/#organization`,
  name: siteConfig.productName,
  alternateName: siteConfig.brandName,
  slogan: siteConfig.slogan,
  url: siteConfig.siteUrl,
  logo: absoluteUrl("/mavuno-logo-512.png"),
  email: contactInfo.email.general,
  telephone: contactInfo.phoneTel,
  address: {
    "@type": "PostalAddress",
    streetAddress: "Makama Road, Njiru, off Kagundo Road",
    addressLocality: "Nairobi",
    addressCountry: "KE",
  },
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: contactInfo.phoneTel,
      email: contactInfo.email.general,
      areaServed: "KE",
      availableLanguage: ["en", "sw"],
    },
    {
      "@type": "ContactPoint",
      contactType: "sales",
      email: contactInfo.email.sales,
      areaServed: "KE",
    },
  ],
  sameAs: socialLinks.map((s) => s.url),
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteConfig.siteUrl}/#website`,
  name: siteConfig.productName,
  url: siteConfig.siteUrl,
  inLanguage: "en-KE",
  publisher: { "@id": `${siteConfig.siteUrl}/#organization` },
};
