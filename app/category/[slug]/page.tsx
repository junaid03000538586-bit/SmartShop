import type { Metadata } from "next";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { getSite, jsonLd } from "@/lib/site";
import { x } from "@/lib/extra";
import type { L } from "@/lib/cartui";
import Top from "../../components/Top";
import ProductCard from "../../components/ProductCard";

export const dynamic = "force-dynamic";

const loadCat = cache(async (slug: string) => {
  const { data } = await getSupabase()
    .from("categories")
    .select("id,name,name_ro,name_ur,slug")
    .eq("slug", slug)
    .eq("is_visible", true)
    .maybeSingle();
  return data;
});

function intro(lang: L, name: string, store: string): string {
  if (lang === "ro") {
    return `${store} par ${name} online kharidein. Naye ${name} saaf price aur photos ke saath dekhein, Cash on Delivery se order karein, ya WhatsApp par poochein.`;
  }
  if (lang === "ur") {
    return `${store} سے ${name} آن لائن خریدیں۔ نئے ${name} صاف قیمت اور تصاویر کے ساتھ دیکھیں، کیش آن ڈیلیوری سے آرڈر کریں یا واٹس ایپ پر پوچھیں۔`;
  }
  return `Shop ${name} online in Pakistan at ${store}. Browse the latest ${name} with clear prices and photos, order with Cash on Delivery across Pakistan, or ask us on WhatsApp.`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [cat, site] = await Promise.all([loadCat(slug), getSite()]);
  if (!cat) return { title: "Category not found", robots: { index: false, follow: false } };
  const { count } = await getSupabase()
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("category_id", cat.id)
    .eq("is_visible", true);
  const title = `${cat.name} – Buy Online in Pakistan | ${site.name}`;
  const description = intro("en", cat.name, site.name).slice(0, 158);
  return {
    title,
    description,
    alternates: { canonical: `/category/${slug}` },
    robots: (count ?? 0) > 0 ? undefined : { index: false, follow: true },
    openGraph: { type: "website", title, description, siteName: site.name, locale: "en_PK" },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await loadCat(slug);
  if (!cat) notFound();
  const site = await getSite();

  const cv = (await cookies()).get("lang")?.value;
  const lang: L = cv === "ro" || cv === "ur" ? cv : "en";
  const tx = x[lang];
  const title = (lang === "ur" ? cat.name_ur : lang === "ro" ? cat.name_ro : null) || cat.name;

  const db = getSupabase();
  const [{ data: products }, { data: intros }] = await Promise.all([
    db.from("products")
      .select("id,name,slug,price,original_price,stock,product_images(url,sort_order)")
      .eq("category_id", cat.id)
      .eq("is_visible", true)
      .order("created_at", { ascending: false }),
    db.from("store_settings").select("key,value").in("key", [`cat_intro_${slug}`, `cat_intro_${slug}_ro`, `cat_intro_${slug}_ur`]),
  ]);

  const im: Record<string, string> = {};
  for (const r of intros ?? []) im[r.key] = String(r.value ?? "").trim();
  const custom = (lang === "ur" ? im[`cat_intro_${slug}_ur`] : lang === "ro" ? im[`cat_intro_${slug}_ro`] : "") || im[`cat_intro_${slug}`] || "";
  const text = custom || intro(lang, title, site.name);

  const items = (products ?? []).slice(0, 20);
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
      { "@type": "ListItem", position: 2, name: cat.name, item: `${site.url}/category/${slug}` },
    ],
  };
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/product/${p.slug}` })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(crumbLd) }} />
      {items.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(listLd) }} />}
      <Top />
      <main className="wrap">
        <a className="back" href="/">{tx.back}</a>
        <h1 className="pname" style={{ marginTop: 0 }}>{title}</h1>
        <p style={{ maxWidth: 680, lineHeight: 1.8 }}>{text}</p>
        {products && products.length > 0 ? (
          <div className="grid">
            {products.map((p) => <ProductCard key={p.id} p={p} outLabel={tx.out} />)}
          </div>
        ) : (
          <p className="muted">{tx.empty}</p>
        )}
      </main>
    </>
  );
}
