// Shared currency rules for showing international visitors an approximate
// price beside our ZAR quotes. ZAR stays the currency we actually quote in.

export type DisplayCurrency = "ZAR" | "USD" | "GBP" | "EUR";

export const FOREIGN_CURRENCIES: Exclude<DisplayCurrency, "ZAR">[] = ["USD", "GBP", "EUR"];

// Southern African Customs Union / Common Monetary Area visitors think in Rand.
const ZAR_COUNTRIES = new Set(["ZA", "NA", "LS", "SZ", "BW"]);
const GBP_COUNTRIES = new Set(["GB", "IM", "JE", "GG"]);
const EUR_COUNTRIES = new Set([
  "AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT",
  "LU", "MT", "NL", "PT", "SK", "SI", "ES", "MC", "SM", "VA", "AD", "ME", "XK",
]);

export function currencyForCountry(country: string | null | undefined): DisplayCurrency {
  const c = (country || "").toUpperCase();
  // No country (local dev, unknown) means no conversion: show Rand only.
  if (!c || ZAR_COUNTRIES.has(c)) return "ZAR";
  if (GBP_COUNTRIES.has(c)) return "GBP";
  if (EUR_COUNTRIES.has(c)) return "EUR";
  return "USD";
}

/** "≈ £2,010" style approximation, rounded so it never looks like a quote. */
export function formatApprox(zar: number, currency: DisplayCurrency, rate: number) {
  const value = zar * rate;
  const step = value >= 10000 ? 100 : value >= 1000 ? 50 : 10;
  const rounded = Math.round(value / step) * step;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(rounded);
}

/** Budget bands for the enquiry form, in round numbers per currency. */
export const BUDGET_BANDS: Record<DisplayCurrency, string[]> = {
  ZAR: [
    "R50,000 – R100,000 pp",
    "R100,000 – R200,000 pp",
    "R200,000 – R400,000 pp",
    "R400,000+ pp",
    "Under R50,000 pp",
  ],
  USD: [
    "US$3,000 – US$6,000 pp",
    "US$6,000 – US$12,000 pp",
    "US$12,000 – US$25,000 pp",
    "US$25,000+ pp",
    "Under US$3,000 pp",
  ],
  GBP: [
    "£2,500 – £5,000 pp",
    "£5,000 – £10,000 pp",
    "£10,000 – £20,000 pp",
    "£20,000+ pp",
    "Under £2,500 pp",
  ],
  EUR: [
    "€3,000 – €6,000 pp",
    "€6,000 – €12,000 pp",
    "€12,000 – €25,000 pp",
    "€25,000+ pp",
    "Under €3,000 pp",
  ],
};
