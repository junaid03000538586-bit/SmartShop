"use client";
import { useState } from "react";

export default function ResetLogin() {
  const [done, setDone] = useState(false);

  function clear() {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith("sb-")) localStorage.removeItem(k);
      for (const k of Object.keys(sessionStorage)) if (k.startsWith("sb-")) sessionStorage.removeItem(k);
    } catch {}
    setDone(true);
  }

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: 16, fontFamily: "system-ui, sans-serif", color: "#1b2430" }}>
      <h1 style={{ fontFamily: "Georgia, serif", color: "#0b1f3a" }}>Fix login</h1>
      <p>If the admin page keeps showing “Loading…”, this clears the old login saved in this browser. Your cart is not touched.</p>
      <ol>
        <li>Close all other tabs of this website.</li>
        <li>Tap the button below.</li>
        <li>Log in again.</li>
      </ol>
      <button
        onClick={clear}
        style={{ minHeight: 52, padding: "0 24px", border: 0, borderRadius: 999, background: "#c9a24b", color: "#0b1f3a", font: "inherit", fontWeight: 700, cursor: "pointer" }}
      >
        Clear old login
      </button>
      {done && (
        <p style={{ background: "#fbf3dc", borderRadius: 12, padding: "10px 14px", marginTop: 16 }}>
          Done. <a href="/admin" style={{ textDecoration: "underline" }}>Go to admin and log in again</a>.
        </p>
      )}
    </main>
  );
}
