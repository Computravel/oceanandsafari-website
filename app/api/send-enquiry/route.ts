import { Resend } from 'resend';
import { NextRequest, NextResponse } from 'next/server';

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Only links back to our own site are allowed into emails. */
function siteUrl(value: unknown) {
  const url = String(value ?? "");
  return /^https:\/\/(www\.)?oceanandsafari\.com(\/|$)/.test(url) ? escapeHtml(url) : "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Every value is user-supplied: escape before interpolating into HTML
    // so a submission can't inject markup or links into our emails.
    const field = (k: string, max = 2000) => escapeHtml(String(body?.[k] ?? "").slice(0, max));
    const name = field("name", 200);
    const email = String(body?.email ?? "").trim();
    if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "invalid email" }, { status: 400 });
    }
    const phone = field("phone", 50);
    const destination = field("destination", 300);
    const message = field("message").replace(/\r?\n/g, "<br>");
    // Subjects are plain text, so use the raw (length-capped) values there.
    const rawName = String(body?.name ?? "").slice(0, 200);
    const rawDestination = String(body?.destination ?? "").slice(0, 300);
    const experienceUrl = siteUrl(body?.experienceUrl);
    const extraRows = [
      ["Travelling from", field("travellingFrom", 100)],
      ["Travel dates", field("travelDates", 200)],
      ["Travellers", field("travellers", 100)],
      ["Budget", field("budget", 100)],
      ["Preferred contact", field("contactPreference", 50)],
      ["Page", siteUrl(body?.pageUrl)],
      ["Referrer", field("referrer", 500)],
      ["Landing page", field("landingPage", 500)],
      ["UTM", [field("utm_source", 100), field("utm_medium", 100), field("utm_campaign", 100)].filter(Boolean).join(" / ")],
    ]
      .filter(([, v]) => v)
      .map(([k, v]) => `
            <tr style="border-top: 0.5px solid #E0D8C8;">
              <td style="padding: 10px 0; color: #9C8E7A;">${k}</td>
              <td style="padding: 10px 0; color: #2C2420;">${v}</td>
            </tr>`)
      .join("");

    // Email to Lindsay
    await resend.emails.send({
      from: 'Ocean & Safari <enquiries@oceanandsafari.com>',
      to: 'lindsay@computravel.co.za',
      subject: `New Enquiry from ${rawName}${rawDestination ? ` — ${rawDestination}` : ""}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0B1F3A; border-bottom: 2px solid #C9A84C; padding-bottom: 10px;">
            New Website Enquiry
          </h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; color: #9C8E7A; width: 140px;">Name</td>
              <td style="padding: 10px 0; font-weight: 500; color: #2C2420;">${name}</td>
            </tr>
            <tr style="border-top: 0.5px solid #E0D8C8;">
              <td style="padding: 10px 0; color: #9C8E7A;">Email</td>
              <td style="padding: 10px 0; font-weight: 500; color: #2C2420;">
                <a href="mailto:${email}" style="color: #1A6EA8;">${email}</a>
              </td>
            </tr>
            <tr style="border-top: 0.5px solid #E0D8C8;">
              <td style="padding: 10px 0; color: #9C8E7A;">Phone</td>
              <td style="padding: 10px 0; font-weight: 500; color: #2C2420;">${phone}</td>
            </tr>
            <tr style="border-top: 0.5px solid #E0D8C8;">
              <td style="padding: 10px 0; color: #9C8E7A;">Experience</td>
              <td style="padding: 10px 0; font-weight: 500; color: #2C2420;">${destination}</td>
            </tr>
            ${experienceUrl ? `
            <tr style="border-top: 0.5px solid #E0D8C8;">
              <td style="padding: 10px 0; color: #9C8E7A;">Experience URL</td>
              <td style="padding: 10px 0;">
                <a href="${experienceUrl}" style="color: #1A6EA8;">${experienceUrl}</a>
              </td>
            </tr>
            ` : ''}
            ${extraRows}
            <tr style="border-top: 0.5px solid #E0D8C8;">
              <td style="padding: 10px 0; color: #9C8E7A; vertical-align: top;">Message</td>
              <td style="padding: 10px 0; color: #2C2420; line-height: 1.6;">${message}</td>
            </tr>
          </table>
          <div style="margin-top: 24px; padding: 16px; background: #F7F2EA; border-radius: 6px; border-left: 3px solid #C9A84C;">
            <p style="margin: 0; color: #9C8E7A; font-size: 12px;">
              Submitted via oceanandsafari.com · ${new Date().toLocaleDateString('en-ZA', { dateStyle: 'full' })}
            </p>
          </div>
        </div>
      `,
    });

    // Confirmation email to client
    await resend.emails.send({
      from: 'Ocean & Safari <enquiries@oceanandsafari.com>',
      to: email,
      subject: rawDestination ? `Your enquiry about ${rawDestination} — Ocean & Safari` : "Your enquiry — Ocean & Safari",
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 0 16px;">

          <div style="background: #0B1F3A; padding: 32px 24px; text-align: center; border-radius: 8px 8px 0 0;">
            <div style="font-family: Georgia, serif; font-size: 32px; color: #F7F2EA; letter-spacing: 0.1em;">
              O <span style="color: #C9A84C;">&</span> S
            </div>
            <div style="font-size: 11px; letter-spacing: 0.2em; color: rgba(247,242,234,0.5); text-transform: uppercase; margin-top: 4px;">
              Ocean & Safari · Luxury Travel
            </div>
            <div style="font-size: 10px; letter-spacing: 0.16em; color: rgba(201,168,76,0.7); text-transform: uppercase; margin-top: 6px;">
              by Computravel
            </div>
          </div>

          <div style="background: #F7F2EA; padding: 32px 24px; border-radius: 0 0 8px 8px;">
            <h2 style="font-family: Georgia, serif; font-size: 24px; color: #2C2420; font-weight: 400; margin: 0 0 16px 0;">
              Thank you, ${name}
            </h2>
            <p style="color: #6B5E50; line-height: 1.8; font-size: 15px; margin: 0 0 24px 0;">
              We have received your enquiry and one of our luxury travel consultants 
              will be in touch within 24 hours to begin crafting your personalised journey.
            </p>

            <div style="background: white; border-radius: 6px; padding: 20px; border: 0.5px solid #E0D8C8; margin-bottom: 24px;">
              <div style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #9C8E7A; margin-bottom: 16px;">
                Your Enquiry Summary
              </div>

              <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 0.5px solid #E0D8C8;">
                <div style="font-size: 12px; color: #9C8E7A; margin-bottom: 4px;">Experience</div>
                <div style="font-size: 15px; font-weight: 600; color: #2C2420;">${destination}</div>
              </div>

              ${experienceUrl ? `
              <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 0.5px solid #E0D8C8;">
                <div style="font-size: 12px; color: #9C8E7A; margin-bottom: 4px;">View this experience online</div>
                <div style="font-size: 14px;">
                  <a href="${experienceUrl}" style="color: #1A6EA8; word-break: break-all;">${experienceUrl}</a>
                </div>
              </div>
              ` : ''}

              <div style="margin-bottom: 12px; padding-bottom: 12px; border-bottom: 0.5px solid #E0D8C8;">
                <div style="font-size: 12px; color: #9C8E7A; margin-bottom: 4px;">Your message</div>
                <div style="font-size: 15px; color: #2C2420; line-height: 1.6;">${message}</div>
              </div>

              <div>
                <div style="font-size: 12px; color: #9C8E7A; margin-bottom: 4px;">Date submitted</div>
                <div style="font-size: 15px; color: #2C2420;">
                  ${new Date().toLocaleDateString('en-ZA', { dateStyle: 'full' })}
                </div>
              </div>
            </div>

            <p style="color: #9C8E7A; font-size: 14px; line-height: 1.7; margin: 0 0 24px 0;">
              In the meantime, if you have any questions please don't hesitate to 
              contact us directly at 
              <a href="mailto:lindsay@computravel.co.za" style="color: #1A6EA8;">lindsay@computravel.co.za</a>
            </p>

            <div style="border-top: 0.5px solid #E0D8C8; padding-top: 20px; text-align: center;">
              <p style="color: #9C8E7A; font-size: 13px; margin: 0 0 6px 0;">
                Ocean & Safari · A Computravel Company · Luxury Travel Specialists
              </p>
              <p style="color: #C8C0B0; font-size: 12px; margin: 0;">
                ASATA Member · IATA Accredited · 25+ Years Experience
              </p>
            </div>
          </div>

        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error }, { status: 500 });
  }
}