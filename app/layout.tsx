import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import BarLinks from "./components/BarLinks";
import Footer from "./components/Footer";
import { getSite, jsonLd, e164 } from "@/lib/site";
import type { L } from "@/lib/cartui";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSite();
  const title = /shopping/i.test(s.name)
    ? `${s.name} | Cash on Delivery in Pakistan`
    : `${s.name} – Online Shopping in Pakistan | Cash on Delivery`;
  const images = s.logo ? [s.logo] : [];
  return {
    metadataBase: s.url ? new URL(s.url) : null,
    title,
    description: s.description,
    applicationName: s.name,
    openGraph: { type: "website", siteName: s.name, title, description: s.description, locale: "en_PK", images },
    twitter: { card: "summary", title, description: s.description, images },
    verification: s.verify ? { google: s.verify } : undefined,
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const v = (await cookies()).get("lang")?.value;
  const lang: L = v === "ro" || v === "ur" ? v : "en";
  const s = await getSite();

  const org: Record<string, unknown> = { "@type": "Organization", "@id": `${s.url}/#org`, name: s.name, url: s.url };
  if (s.logo) org.logo = s.logo;
  if (s.social.length) org.sameAs = s.social;
  const tel = e164(s.phone);
  if (tel || s.email) {
    org.contactPoint = {
      "@type": "ContactPoint", contactType: "customer service", areaServed: "PK",
      availableLanguage: ["English", "Urdu"],
      ...(tel ? { telephone: tel } : {}), ...(s.email ? { email: s.email } : {}),
    };
  }
  const ld = {
    "@context": "https://schema.org",
    "@graph": [org, { "@type": "WebSite", "@id": `${s.url}/#site`, url: s.url, name: s.name, inLanguage: "en" }],
  };

  return (
    <html lang={lang === "ur" ? "ur" : "en"} dir={lang === "ur" ? "rtl" : "ltr"}>
      <body>
        <style>{`body{display:flex;flex-direction:column;min-height:100vh;min-height:100dvh}.pg{flex:1 0 auto}footer{margin-top:40px}`}</style>
        {s.url && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />}
        <BarLinks lang={lang} />
        <div className="pg">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
