import { cache } from "react";
import { headers } from "next/headers";
import { getSupabase } from "./supabase";

export type Site = {
  url: string; name: string; description: string; logo: string;
  phone: string; email: string; social: string[]; verify: string;
};

const DEFAULT_DESC =
  "Shop fashion, bags, watches, shoes, beauty and home items online in Pakistan. Cash on Delivery across Pakistan. Order easily or ask on WhatsApp.";

const httpsOnly = (v: string) => /^https:\/\/[^\s"'<>]+$/.test(v);

export function jsonLd(o: unknown): string {
  return JSON.stringify(o).replace(/</g, "\\u003c");
}

export function e164(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("92") && d.length >= 11) return "+" + d;
  if (d.startsWith("0") && d.length >= 10) return "+92" + d.slice(1);
  return "";
}

export const getSite = cache(async (): Promise<Site> => {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const site: Site = {
    url: host ? `https://${host}` : "", name: "Smart Shop", description: DEFAULT_DESC,
    logo: "", phone: "", email: "", social: [], verify: "",
  };
  try {
    const { data } = await getSupabase()
      .from("store_settings")
      .select("key,value")
      .in("key", [
        "store_name", "store_description", "store_logo_url", "contact_phone", "whatsapp_number",
        "store_email", "facebook_url", "instagram_url", "tiktok_url", "site_url", "google_site_verification",
      ]);
    const m: Record<string, string> = {};
    for (const r of data ?? []) m[r.key] = String(r.value ?? "").trim();
    if (m.store_name) site.name = m.store_name.slice(0, 60);
    if (m.store_description && !/discover something beautiful/i.test(m.store_description)) {
      site.description = m.store_description.slice(0, 300);
    }
    if (httpsOnly(m.store_logo_url ?? "")) site.logo = m.store_logo_url;
    site.phone = m.contact_phone || m.whatsapp_number || "";
    if (/^\S+@\S+\.\S+$/.test(m.store_email ?? "")) site.email = m.store_email;
    site.social = [m.facebook_url, m.instagram_url, m.tiktok_url].filter((u) => httpsOnly(u ?? ""));
    const su = (m.site_url ?? "").replace(/\/+$/, "");
    if (/^https:\/\/[a-z0-9.-]+$/i.test(su)) site.url = su;
    if (/^[A-Za-z0-9_-]{10,100}$/.test(m.google_site_verification ?? "")) site.verify = m.google_site_verification;
  } catch {}
  return site;
});
