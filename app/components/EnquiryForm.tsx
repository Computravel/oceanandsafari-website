"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/app/lib/supabase";

interface Props {
  experienceTitle?: string;
  experienceUrl?: string;
}

const TRAVELLERS = ["2 adults", "1 adult", "Family with children", "Group of 3–6", "Group of 7+"];
// Per-person bands help consultants prioritise and prepare the right options.
const BUDGETS = [
  "R50,000 – R100,000 pp",
  "R100,000 – R200,000 pp",
  "R200,000 – R400,000 pp",
  "R400,000+ pp",
  "Under R50,000 pp",
  "Flexible / please advise",
];
const CONTACT_PREFS = ["WhatsApp", "Phone call", "Email"];

const FIRST_TOUCH_KEY = "os_first_touch";

/** Where the visitor first came from: UTM tags, referrer and landing page. */
function readAttribution() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const current = {
    utm_source: params.get("utm_source") || "",
    utm_medium: params.get("utm_medium") || "",
    utm_campaign: params.get("utm_campaign") || "",
    referrer: document.referrer || "",
    landingPage: window.location.href,
  };
  try {
    const stored = sessionStorage.getItem(FIRST_TOUCH_KEY);
    if (stored) return JSON.parse(stored);
    sessionStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(current));
  } catch {
    // Storage blocked (private mode): fall back to the current page.
  }
  return current;
}

const labelStyle: React.CSSProperties = {
  fontFamily: "var(--font-jost), sans-serif",
  fontSize: "14px",
  letterSpacing: "0.08em",
  color: "var(--charcoal)",
  display: "block",
  marginBottom: "6px",
  fontWeight: 500,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "13px 16px",
  border: "0.5px solid var(--border)",
  borderRadius: "4px",
  fontFamily: "var(--font-jost), sans-serif",
  fontSize: "15px",
  color: "var(--charcoal)",
  background: "white",
  outline: "none",
};

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  destination: "",
  travelDates: "",
  travellers: "",
  budget: "",
  contactPreference: "",
  message: "",
};

export default function EnquiryForm({ experienceTitle, experienceUrl }: Props) {
  const [formData, setFormData] = useState({ ...EMPTY, destination: experienceTitle || "" });
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "invalid">("idle");
  // Captured on mount so first-touch source survives in-site navigation.
  const attributionRef = useRef<Record<string, string>>({});
  useEffect(() => {
    attributionRef.current = readAttribution();
  }, []);

  const set = (key: keyof typeof EMPTY) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setFormData({ ...formData, [key]: e.target.value });

  const handleSubmit = async () => {
    if (!formData.name.trim() || !/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      setStatus("invalid");
      return;
    }
    setStatus("sending");
    const attribution = attributionRef.current;

    // The enquiries table stores a single message column, so the qualifying
    // details are prepended to it to keep them with the lead record.
    const details = [
      formData.travelDates && `Travel dates: ${formData.travelDates}`,
      formData.travellers && `Travellers: ${formData.travellers}`,
      formData.budget && `Budget: ${formData.budget}`,
      formData.contactPreference && `Preferred contact: ${formData.contactPreference}`,
      attribution.referrer && `Referrer: ${attribution.referrer}`,
      attribution.utm_source && `UTM: ${attribution.utm_source} / ${attribution.utm_medium} / ${attribution.utm_campaign}`,
    ].filter(Boolean).join("\n");
    const storedMessage = details ? `${details}\n\n${formData.message}` : formData.message;

    const { error } = await supabase
      .from("enquiries")
      .insert([{
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        destination: formData.destination,
        message: storedMessage,
      }]);

    if (error) {
      console.error(error);
      setStatus("error");
      return;
    }

    try {
      await fetch("/api/send-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          experienceUrl: experienceUrl || "",
          pageUrl: typeof window !== "undefined" ? window.location.href : "",
          ...attribution,
        }),
      });
    } catch (emailError) {
      console.error("Email notification failed:", emailError);
    }

    // Conversion signal for GA4 / Google Ads / Meta once a tag is installed.
    // A no-op until then.
    try {
      const w = window as unknown as { dataLayer?: object[] };
      (w.dataLayer = w.dataLayer || []).push({
        event: "generate_lead",
        enquiry_destination: formData.destination,
        enquiry_budget: formData.budget,
      });
    } catch {
      // Ignore analytics failures; the lead is already saved.
    }

    setStatus("success");
    setFormData({ ...EMPTY, destination: experienceTitle || "" });
  };

  if (status === "success") {
    return (
      <div style={{
        background: "rgba(29,165,160,0.1)",
        border: "0.5px solid var(--teal)",
        borderRadius: "8px",
        padding: "40px",
        textAlign: "center",
      }}>
        <div style={{
          fontFamily: "var(--font-cormorant), serif",
          fontSize: "28px",
          color: "var(--teal-text)",
          marginBottom: "12px",
        }}>Thank you for your enquiry</div>
        <p style={{
          fontFamily: "var(--font-jost), sans-serif",
          fontSize: "16px",
          color: "var(--muted)",
          lineHeight: 1.7,
        }}>
          One of our consultants will be in touch within 24 hours
          to begin crafting your personalised journey.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* enquiry-grid stacks to one column on phones (mobile.css) */}
      <div className="enquiry-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div>
          <label htmlFor="enq-name" style={labelStyle}>Full name *</label>
          <input id="enq-name" type="text" autoComplete="name" required placeholder="Your name"
            value={formData.name} onChange={set("name")} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="enq-email" style={labelStyle}>Email address *</label>
          <input id="enq-email" type="email" autoComplete="email" required placeholder="your@email.com"
            value={formData.email} onChange={set("email")} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="enq-phone" style={labelStyle}>Phone / WhatsApp</label>
          <input id="enq-phone" type="tel" autoComplete="tel" placeholder="+27 ..."
            value={formData.phone} onChange={set("phone")} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="enq-destination" style={labelStyle}>Experience or destination</label>
          <input id="enq-destination" type="text" placeholder="e.g. Serengeti & Zanzibar..."
            value={formData.destination} onChange={set("destination")} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="enq-dates" style={labelStyle}>When would you like to travel?</label>
          <input id="enq-dates" type="text" placeholder="e.g. Late June 2027, 10 nights"
            value={formData.travelDates} onChange={set("travelDates")} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="enq-travellers" style={labelStyle}>Travellers</label>
          <select id="enq-travellers" value={formData.travellers} onChange={set("travellers")} style={inputStyle}>
            <option value="">Select…</option>
            {TRAVELLERS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="enq-budget" style={labelStyle}>Approximate budget</label>
          <select id="enq-budget" value={formData.budget} onChange={set("budget")} style={inputStyle}>
            <option value="">Select…</option>
            {BUDGETS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="enq-contact" style={labelStyle}>Preferred contact</label>
          <select id="enq-contact" value={formData.contactPreference} onChange={set("contactPreference")} style={inputStyle}>
            <option value="">Select…</option>
            {CONTACT_PREFS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <label htmlFor="enq-message" style={labelStyle}>Tell us about your dream journey</label>
          <textarea
            id="enq-message"
            placeholder="Special occasions, must-haves, lodges or ships you love, anything else we should know..."
            rows={4}
            value={formData.message}
            onChange={set("message")}
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

        <div style={{ gridColumn: "1 / -1" }}>
          <button
            onClick={handleSubmit}
            disabled={status === "sending"}
            style={{
              width: "100%",
              background: status === "sending" ? "var(--muted)" : "var(--gold)",
              color: "var(--abyss)",
              fontFamily: "var(--font-jost), sans-serif",
              fontSize: "16px",
              fontWeight: 600,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              padding: "16px",
              borderRadius: "4px",
              border: "none",
              cursor: status === "sending" ? "wait" : "pointer",
            }}>
            {status === "sending" ? "Sending..." : "Send My Enquiry"}
          </button>
          <div style={{
            marginTop: "10px",
            textAlign: "center",
            fontFamily: "var(--font-jost), sans-serif",
            fontSize: "13px",
            color: "var(--muted)",
          }}>
            No obligation · A named consultant replies within 24 hours · ASATA member
          </div>
          {(status === "error" || status === "invalid") && (
            <div style={{
              marginTop: "12px",
              textAlign: "center",
              fontFamily: "var(--font-jost), sans-serif",
              fontSize: "14px",
              color: "var(--coral)",
            }}>
              {status === "invalid"
                ? "Please add your name and a valid email address."
                : "Something went wrong — please try again or email us directly."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
