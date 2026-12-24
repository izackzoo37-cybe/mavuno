import { Helmet } from "react-helmet-async";
import { siteConfig } from "../data/siteConfig";

interface SEOProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "product" | "article";
  structuredData?: Record<string, unknown> | Record<string, unknown>[];
  noindex?: boolean;
}

// Turn a site-relative path (as Vite gives for imported images) into the
// absolute URL that Google, WhatsApp, Facebook and X require.
function absolute(url: string) {
  if (/^https?:\/\//.test(url)) return url;
  return `${siteConfig.siteUrl}${url.startsWith("/") ? "" : "/"}${url}`;
}

export default function SEO({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  structuredData,
  noindex = false,
}: SEOProps) {
  // Titles that already carry the brand ("About Mavuno | Mavuno Maize Flour")
  // are used as they are, so the brand never appears twice.
  const fullTitle = /mavuno/i.test(title) ? title : `${title} | ${siteConfig.productName}`;
  const url = `${siteConfig.siteUrl}${path === "/" ? "/" : path}`;
  const ogImage = absolute(image ?? "/og-image.jpg");
  const schemas = structuredData
    ? Array.isArray(structuredData)
      ? structuredData
      : [structuredData]
    : [];

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={noindex ? "noindex, follow" : "index, follow, max-image-preview:large"} />
      {!noindex && <link rel="canonical" href={url} />}

      <meta property="og:type" content={type === "product" ? "website" : type} />
      <meta property="og:site_name" content={siteConfig.productName} />
      <meta property="og:locale" content="en_KE" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:alt" content={imageAlt ?? fullTitle} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {schemas.map((schema, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
