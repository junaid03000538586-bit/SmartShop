import type { Metadata } from "next";
import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";
import { getSite, jsonLd } from "@/lib/site";
import { x } from "@/lib/extra";
import type { L } from "@/lib/cartui";
import Top from "../../components/Top";
import AddToCart from "../../components/AddToCart";
import WishButton from "../../components/WishButton";

export const dynamic = "force-dynamic";

const load = cache(async (slug: string) => {
  const { data } = await getSupabase()
    .from("products")
    .select("id,sku,name,description,price,original_price,stock,sizes,colors,category_id,product_images(url,sort_order)")
    .eq("slug", slug)
    .maybeSingle();
  return data;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const [p, site] = await Promise.all([load(slug), getSite()]);
  if (!p) return { title: "Product not found", robots: { index: false, follow: false } };
  const imgs = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const price = Number(p.price);
  const extra = String(p.description ?? "").replace(/\s+/g, " ").trim();
  const description = `Buy ${p.name} online in Pakistan for Rs. ${price.toLocaleString("en-PK")}. Cash on Delivery.${extra ? " " + extra : ""}`.slice(0, 158);
  const title = `${p.name} | ${site.name}`;
  return {
    title,
    description,
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      type: "website", title, description, siteName: site.name, locale: "en_PK",
      images: imgs[0] ? [{ url: imgs[0].url, alt: p.name }] : [],
    },
    twitter: { card: imgs[0] ? "summary_large_image" : "summary", title, description, images: imgs[0] ? [imgs[0].url] : [] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p) notFound();
  const site = await getSite();

  const v = (await cookies()).get("lang")?.value;
  const lang: L = v === "ro" || v === "ur" ? v : "en";
  const tx = x[lang];
  const url = `${site.url}/product/${slug}`;

  const db = getSupabase();
  const { data: s } = await db.from("store_settings").select("value").eq("key", "whatsapp_number").maybeSingle();
  const wa = String(s?.value ?? "").replace(/\D/g, "");
  let cat: { name: string; slug: string } | null = null;
  if (p.category_id) {
    const { data } = await db.from("categories").select("name,slug").eq("id", p.category_id).maybeSingle();
    cat = data;
  }
  const msg = `${p.name}\n${tx.sku}: ${p.sku}\n${url}`;

  const imgs = [...(p.product_images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const price = Number(p.price);
  const old = p.original_price ? Number(p.original_price) : 0;
  const off = old > price ? Math.round(((old - price) / old) * 100) : 0;

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.sku,
    description: String(p.description ?? p.name).slice(0, 500),
    image: imgs.map((i) => i.url),
    url,
    ...(cat ? { category: cat.name } : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "PKR",
      price: price.toFixed(2),
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
  const crumbs: [string, string][] = [["Home", `${site.url}/`]];
  if (cat) crumbs.push([cat.name, `${site.url}/category/${cat.slug}`]);
  crumbs.push([p.name, url]);
  const crumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(productLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(crumbLd) }} />
      <Top />
      <main className="wrap">
        <a className="back" href="/">{tx.back}</a>
        {imgs.length > 0 && (
          <div className="gallery">
            {imgs.map((im, i) => (
              <img key={i} src={im.url} alt={`${p.name} (${i + 1})`} loading={i === 0 ? "eager" : "lazy"} />
            ))}
          </div>
        )}
        <h1 className="pname">{p.name}</h1>
        <div className="price" style={{ fontSize: "1.4rem" }}>
          Rs. {price.toLocaleString("en-PK")}
          {old > price && <span className="old">Rs. {old.toLocaleString("en-PK")}</span>}
          {off > 0 && <span className="badge">{off}{tx.off}</span>}
        </div>
        <p className={p.stock > 0 ? "stock-ok" : "stock-out"}>{p.stock > 0 ? tx.inStock : tx.out}</p>
        <AddToCart
          lang={lang}
          p={{ id: p.id, slug, name: p.name, price, image: imgs[0]?.url ?? null, stock: p.stock, sizes: p.sizes ?? [], colors: p.colors ?? [] }}
        />
        <WishButton productId={p.id} lang={lang} />
        {p.description && <p style={{ whiteSpace: "pre-line" }}>{p.description}</p>}
        <p className="muted">{tx.sku}: {p.sku}</p>
        {wa && (
          <a className="btn" style={{ background: "#1f8f4e", color: "#fff" }} href={`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`}>
            {tx.ask}
          </a>
        )}
      </main>
    </>
  );
}
