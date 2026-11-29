"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GA_ID, CONSENT_KEY, setConsent, trackEvent } from "@/app/lib/analytics";

/**
 * Loads gtag.js (the consent defaults are set earlier in <head>), tracks
 * WhatsApp / phone / email clicks as lead events, and shows the cookie
 * banner until the visitor chooses.
 */
export default function Analytics() {
  const pathname = usePathname();
  const isStudio = pathname?.startsWith("/studio");
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(CONSENT_KEY);
    } catch {
      // Storage blocked: show the banner each visit.
    }
    if (!stored) queueMicrotask(() => setShowBanner(true));

    // One delegated listener covers the floating button, footer and About page.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      if (href.startsWith("https://wa.me/")) trackEvent("whatsapp_click", { link_url: href });
      else if (href.startsWith("tel:")) trackEvent("phone_click", { link_url: href });
      else if (href.startsWith("mailto:")) trackEvent("email_click", { link_url: href });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (isStudio) return null;

  const choose = (choice: "granted" | "denied") => {
    setConsent(choice);
    setShowBanner(false);
  };

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      {showBanner && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Cookie preferences"
          className="consent-banner"
          style={{
            position: "fixed",
            left: "16px",
            right: "16px",
            bottom: "16px",
            zIndex: 1100,
            maxWidth: "720px",
            margin: "0 auto",
            background: "var(--abyss)",
            color: "var(--pearl)",
            border: "0.5px solid rgba(201,168,76,0.4)",
            borderRadius: "8px",
            padding: "18px 22px",
            display: "flex",
            gap: "16px",
            alignItems: "center",
            flexWrap: "wrap",
            boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
            fontFamily: "var(--font-jost), sans-serif",
          }}
        >
          <p style={{ flex: "1 1 320px", margin: 0, fontSize: "14px", lineHeight: 1.6, color: "rgba(247,242,234,0.8)" }}>
            We use analytics cookies to understand how travellers find us and improve our service.{" "}
            <Link href="/privacy" style={{ color: "var(--gold)", textDecoration: "underline" }}>Privacy policy</Link>
          </p>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => choose("denied")}
              style={{
                background: "transparent",
                color: "var(--pearl)",
                border: "0.5px solid rgba(247,242,234,0.4)",
                borderRadius: "4px",
                padding: "10px 18px",
                fontSize: "13px",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Decline
            </button>
            <button
              onClick={() => choose("granted")}
              style={{
                background: "var(--gold)",
                color: "var(--abyss)",
                border: "none",
                borderRadius: "4px",
                padding: "10px 18px",
                fontSize: "13px",
                fontWeight: 600,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
