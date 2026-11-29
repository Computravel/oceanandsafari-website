import { NextRequest, NextResponse } from "next/server";
import { currencyForCountry, FOREIGN_CURRENCIES } from "@/app/lib/currency";

// Returns the visitor's country (from Vercel's edge geolocation header) and
// ZAR exchange rates. Pages stay fully cached and identical for everyone;
// the browser calls this once per session to add approximate prices.
export const dynamic = "force-dynamic";

type Rates = Partial<Record<string, number>>;

async function getRates(): Promise<Rates | null> {
  try {
    // ECB reference rates via Frankfurter (free, no key). Cached for 12h.
    const res = await fetch(
      `https://api.frankfurter.dev/v1/latest?base=ZAR&symbols=${FOREIGN_CURRENCIES.join(",")}`,
      { next: { revalidate: 43200 } },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.rates ?? null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  // ?country=GB lets us preview other markets; otherwise use the edge header.
  const override = request.nextUrl.searchParams.get("country");
  const country = (override || request.headers.get("x-vercel-ip-country") || "").toUpperCase().slice(0, 2);
  const currency = currencyForCountry(country);
  const rates = currency === "ZAR" ? null : await getRates();

  return NextResponse.json(
    {
      country: country || null,
      // Fall back to Rand-only if rates are unavailable rather than guess.
      currency: rates?.[currency] ? currency : "ZAR",
      rate: rates?.[currency] ?? null,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
