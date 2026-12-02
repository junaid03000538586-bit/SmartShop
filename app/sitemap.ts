import type { MetadataRoute } from "next";
import { getSupabase } from "@/lib/supabase";
import { getSite } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { url: base } = await getSite();
  if (!base) return [];
  const now = new Date();

  const out: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${base}/request`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    ...["about", "contact", "return-policy", "privacy-policy", "terms"].map((s) => ({
      url: `${base}/info/${s}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.3,
    })),
  ];

  try {
    const db = getSupabase();
    const [{ data: cats }, { data: prods }] = await Promise.all([
      db.from("categories").select("id,slug,updated_at"),
      db.from("products").select("slug,category_id,updated_at").eq("is_visible", true).order("created_at", { ascending: false }).limit(1000),
    ]);
    const used = new Set<string>();
    for (const p of prods ?? []) if (p.category_id) used.add(p.category_id);
    for (const c of cats ?? []) {
      if (!used.has(c.id)) continue;
      out.push({ url: `${base}/category/${c.slug}`, lastModified: c.updated_at ? new Date(c.updated_at) : now, changeFrequency: "weekly", priority: 0.7 });
    }
    for (const p of prods ?? []) {
      out.push({ url: `${base}/product/${p.slug}`, lastModified: p.updated_at ? new Date(p.updated_at) : now, changeFrequency: "weekly", priority: 0.8 });
    }
  } catch {}

  return out;
}
