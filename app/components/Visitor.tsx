"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { formatApprox, type DisplayCurrency } from "@/app/lib/currency";

interface VisitorInfo {
  country: string | null;
  currency: DisplayCurrency;
  rate: number | null;
}

const DEFAULT: VisitorInfo = { country: null, currency: "ZAR", rate: null };
const VisitorContext = createContext<VisitorInfo>(DEFAULT);
const STORAGE_KEY = "os_visitor_v1";

/**
 * Looks up the visitor's country and exchange rate once per session. Until it
 * resolves (and for South African visitors) everything renders in Rand only,
 * so the server HTML and first client render always match.
 */
export function VisitorProvider({ children }: { children: React.ReactNode }) {
  const [info, setInfo] = useState<VisitorInfo>(DEFAULT);

  useEffect(() => {
    let cancelled = false;
    // ?country=GB on any page previews another market (and skips the cache).
    const override = new URLSearchParams(window.location.search).get("country");
    if (!override) {
      try {
        const cached = sessionStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as VisitorInfo;
          queueMicrotask(() => !cancelled && setInfo(parsed));
          return () => { cancelled = true; };
        }
      } catch {
        // Storage blocked: fall through to a fresh lookup.
      }
    }
    fetch(`/api/visitor${override ? `?country=${encodeURIComponent(override)}` : ""}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: VisitorInfo | null) => {
        if (!data || cancelled) return;
        setInfo(data);
        try {
          if (!override) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch {
          // Ignore storage failures.
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return <VisitorContext.Provider value={info}>{children}</VisitorContext.Provider>;
}

export function useVisitor() {
  return useContext(VisitorContext);
}

/**
 * Approximate price in the visitor's currency, e.g. " ≈ £2,010". Renders
 * nothing for Rand visitors or when no live rate is available.
 */
export function ApproxPrice({ zar, style }: { zar?: number | null; style?: React.CSSProperties }) {
  const { currency, rate } = useVisitor();
  if (!zar || currency === "ZAR" || !rate) return null;
  return (
    <span
      title="Approximate conversion at today's exchange rate. Quotes are issued in South African Rand."
      style={{ fontSize: "0.8em", color: "var(--muted)", fontWeight: 400, whiteSpace: "nowrap", ...style }}
    >
      {" "}≈ {formatApprox(zar, currency, rate)}
    </span>
  );
}
