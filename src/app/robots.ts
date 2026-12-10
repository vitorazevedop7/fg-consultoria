import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";

// Necessário com `output: "export"`: gera o arquivo no build.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Prévias (SITE_NOINDEX=1) bloqueiam os buscadores por completo.
  if (process.env.SITE_NOINDEX === "1") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
