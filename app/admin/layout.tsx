export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const links: [string, string][] = [
    ["/admin", "Products"],
    ["/admin/orders", "Orders"],
    ["/admin/stock", "Stock"],
    ["/admin/banners", "Banners"],
    ["/admin/reviews", "Reviews"],
    ["/admin/logo", "Logo"],
    ["/admin/import", "Import"],
    ["/admin/settings", "Settings"],
  ];
  const base = { display: "inline-flex", alignItems: "center", minHeight: 44, padding: "0 18px", borderRadius: 999, fontWeight: 600, textDecoration: "none" } as const;
  return (
    <>
      <nav style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center", padding: "10px 16px", background: "#f4f2ec", borderBottom: "1px solid #eceae4" }}>
        {links.map(([h, n]) => (
          <a key={h} href={h} style={{ ...base, background: "#0b1f3a", color: "#fff" }}>{n}</a>
        ))}
        <a href="/admin/reset" style={{ ...base, background: "#fff", color: "#b42318", border: "1px solid #b42318" }}>Fix login</a>
      </nav>
      {children}
    </>
  );
}
