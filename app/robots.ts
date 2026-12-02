import type { MetadataRoute } from "next";
import { getSite } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { url } = await getSite();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/cart", "/checkout", "/account", "/order/", "/login", "/wishlist", "/search", "/track", "/debug"],
      },
    ],
    sitemap: url ? `${url}/sitemap.xml` : undefined,
  };
}
