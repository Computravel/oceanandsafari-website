// Google Analytics 4 with Consent Mode v2.
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "G-1WD5JYB221";
export const CONSENT_KEY = "os_consent_v1"; // "granted" | "denied"

// GDPR / UK GDPR regions: analytics stays off until the visitor accepts.
// Elsewhere (incl. South Africa) analytics runs by default and the banner
// lets visitors decline. Advertising signals are off everywhere until accepted.
const OPT_IN_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
  "IS", "IE", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO",
  "SK", "SI", "ES", "SE", "GB", "CH",
];

/**
 * Inline bootstrap, run in <head> before gtag.js loads, so the consent
 * defaults are in place before any measurement happens.
 */
export const gaBootstrap = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
var denied = {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
gtag('consent','default', Object.assign({region:${JSON.stringify(OPT_IN_REGIONS)}, wait_for_update:500}, denied));
gtag('consent','default', Object.assign({}, denied, {analytics_storage:'granted'}));
try {
  var c = localStorage.getItem('${CONSENT_KEY}');
  if (c === 'granted') gtag('consent','update',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
  if (c === 'denied') gtag('consent','update',denied);
} catch (e) {}
gtag('js', new Date());
if (location.pathname.indexOf('/studio') !== 0) gtag('config','${GA_ID}');
`;

type Gtag = (...args: unknown[]) => void;

/** Send a GA4 event. Safe before gtag loads (queues) and on the server. */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: Gtag };
  try {
    w.gtag?.("event", name, params);
  } catch {
    // Never let analytics break the page.
  }
}

export function setConsent(choice: "granted" | "denied") {
  try {
    localStorage.setItem(CONSENT_KEY, choice);
  } catch {
    // Storage blocked: the choice applies for this page view only.
  }
  const w = window as unknown as { gtag?: Gtag };
  w.gtag?.("consent", "update", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
}
