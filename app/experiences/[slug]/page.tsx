import { getExperience, getExperienceSlugs } from "@/sanity/lib/queries";
import { PortableText } from "@portabletext/react";
import EnquiryForm from "@/app/components/EnquiryForm";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { pageMetadata } from "@/app/lib/seo";
import ExperienceGallery from "@/app/components/ExperienceGallery";
import { linkMark } from "@/app/components/portableTextComponents";
import SpecialOfferCard from "@/app/components/SpecialOfferCard";
import SiteNav from "@/app/components/SiteNav";
import { sanityThumb } from "@/app/lib/sanityImage";
import { urlFor } from "@/sanity/lib/image";
import JsonLd from "@/app/components/JsonLd";
import { touristTripSchema, breadcrumbList } from "@/app/lib/jsonld";
import { ApproxPrice } from "@/app/components/Visitor";

// Maps an experience's category to the category page it lists under, for
// both the schema.org breadcrumb below. Coastal/rail/wellness/golf all
// surface under Unique Journeys — see app/unique-journeys/page.tsx.
const CATEGORY_BREADCRUMB: Record<string, { name: string; path: string }> = {
  safari: { name: "African Safaris", path: "/african-safaris" },
  island: { name: "Ocean Islands", path: "/ocean-islands" },
  cruise: { name: "Luxury Cruises", path: "/luxury-cruises" },
  coastal: { name: "Unique Journeys", path: "/unique-journeys" },
  rail: { name: "Unique Journeys", path: "/unique-journeys" },
  wellness: { name: "Unique Journeys", path: "/unique-journeys" },
  golf: { name: "Unique Journeys", path: "/unique-journeys" },
};

export const revalidate = 10;

export async function generateStaticParams() {
  const slugs = await getExperienceSlugs();
  return slugs.map((s: { slug: string }) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const experience = await getExperience(slug);
  return pageMetadata({
    title: experience?.seoTitle || (experience ? `${experience.title} | Ocean & Safari` : "Ocean & Safari"),
    description: experience?.seoDescription || "",
    path: `/experiences/${slug}`,
    image: experience?.heroImage ? urlFor(experience.heroImage).width(1200).height(630).fit("crop").auto("format").url() : null,
  });
}

export default async function ExperiencePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const experience = await getExperience(slug);

  if (!experience) notFound();

  const breadcrumb = CATEGORY_BREADCRUMB[experience.category];

  return (
    <main style={{ fontFamily: "var(--font-jost), sans-serif", background: "var(--pearl)" }}>

      <JsonLd
        data={touristTripSchema({
          title: experience.title,
          seoDescription: experience.seoDescription,
          heroImageUrl: experience.heroImage ? urlFor(experience.heroImage).width(1200).url() : null,
          category: experience.category,
          destination: experience.destination,
          priceFrom: experience.priceFrom,
          path: `/experiences/${experience.slug?.current}`,
        })}
      />
      <JsonLd
        data={breadcrumbList([
          ...(breadcrumb ? [breadcrumb] : []),
          { name: experience.title, path: `/experiences/${experience.slug?.current}` },
        ])}
      />

      {/* ── NAVIGATION ── */}
      <SiteNav ctaHref="#enquire-form" ctaLabel="Enquire Now" />

      {/* ── HERO IMAGE ── */}
      <div style={{
        height: "60vh",
        position: "relative",
        overflow: "hidden",
        background: "var(--abyss)",
      }}>
        {experience.heroImage && (
          <img
            src={urlFor(experience.heroImage).width(1600).height(1000).fit("crop").auto("format").quality(80).url()}
            alt={experience.title}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.85,
            }}
          />
        )}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(11,31,58,0.8) 0%, rgba(11,31,58,0.2) 60%, transparent 100%)",
        }} />
        <div style={{
          position: "absolute",
          bottom: "40px",
          left: "40px",
          right: "40px",
        }}>
          <div style={{
            display: "inline-block",
            fontFamily: "var(--font-jost), sans-serif",
            fontSize: "11px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            fontWeight: 500,
            background: "rgba(29,165,160,0.8)",
            color: "white",
            padding: "4px 12px",
            borderRadius: "2px",
            marginBottom: "12px",
            backdropFilter: "blur(4px)",
          }}>{experience.category}</div>
          <h1 style={{
            fontFamily: "var(--font-cormorant), serif",
            fontSize: "clamp(36px, 5vw, 60px)",
            fontWeight: 400,
            color: "var(--pearl)",
            lineHeight: 1.15,
            marginBottom: "8px",
          }}>{experience.title}</h1>
          <div style={{
            fontFamily: "var(--font-jost), sans-serif",
            fontSize: "18px",
            color: "rgba(247,242,234,0.7)",
          }}>
            {experience.duration} nights · {experience.destination}{experience.country ? `, ${experience.country}` : ""}
          </div>
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="experience-content-grid" style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "60px 40px",
        display: "grid",
        gridTemplateColumns: "1fr 360px",
        gap: "48px",
        alignItems: "start",
      }}>

        {/* LEFT — Main content */}
        <div>

          {/* Description */}
          {experience.description && (
            <div style={{ marginBottom: "48px" }}>
              <h2 style={{
                fontFamily: "var(--font-cormorant), serif",
                fontSize: "32px",
                color: "var(--charcoal)",
                marginBottom: "16px",
              }}>About this Experience</h2>
              <div style={{
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "18px",
                color: "var(--charcoal)",
                lineHeight: 1.85,
              }}>
                <PortableText
  value={experience.description}
  components={{
    marks: {
      strong: ({children}: any) => (
        <strong style={{ fontWeight: 600, color: "var(--abyss)" }}>{children}</strong>
      ),
      link: linkMark,
    },
    types: {
      image: ({value}: any) => {
        const ref = value.asset?._ref || '';
        const imageUrl = value.asset?.url ||
          (ref ? `https://cdn.sanity.io/images/ibvmvzmo/production/${ref.replace('image-', '').replace(/-(\w+)$/, '.$1')}` : null);
        if (!imageUrl) return null;
        return (
          <div style={{ margin: "24px 0" }}>
            <img
              src={sanityThumb(imageUrl, 1000)}
              alt={value.alt || ""}
              loading="lazy"
              style={{ width: "100%", borderRadius: "6px", objectFit: "cover", maxHeight: "400px" }}
            />
          </div>
        );
      },
    },
  }}
/>
              </div>
            </div>
          )}

          {/* Highlights */}
          {experience.highlights && experience.highlights.length > 0 && (
            <div style={{ marginBottom: "48px" }}>
              <h2 style={{
                fontFamily: "var(--font-cormorant), serif",
                fontSize: "32px",
                color: "var(--charcoal)",
                marginBottom: "20px",
              }}>The Experience Highlights</h2>
              <div style={{
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "18px",
                color: "var(--charcoal)",
                lineHeight: 1.8,
              }}>
                <PortableText
                  value={experience.highlights}
                  components={{
                    list: {
                      bullet: ({children}: any) => (
                        <ul style={{ paddingLeft: "0", margin: "8px 0", listStyle: "none" }}>{children}</ul>
                      ),
                    },
                    listItem: {
                      bullet: ({children}: any) => (
                        <li style={{ marginBottom: "10px", display: "flex", alignItems: "flex-start", gap: "12px" }}>
                          <span style={{ color: "var(--teal-text)", flexShrink: 0, marginTop: "4px" }}>◆</span>
                          <span>{children}</span>
                        </li>
                      ),
                    },
                    marks: {
                      strong: ({children}: any) => <strong style={{ fontWeight: 600, color: "var(--abyss)" }}>{children}</strong>,
                      link: linkMark,
                    },
                  }}
                />
              </div>
            </div>
          )}

          {/* Image Gallery */}
          <ExperienceGallery gallery={experience.gallery || []} />

          {/* Itinerary */}
          {experience.itinerary && experience.itinerary.length > 0 && (
            <div style={{ marginBottom: "48px" }}>
              <h2 style={{
                fontFamily: "var(--font-cormorant), serif",
                fontSize: "32px",
                color: "var(--charcoal)",
                marginBottom: "20px",
              }}>Itinerary</h2>
              <div style={{
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "17px",
                color: "var(--charcoal)",
                lineHeight: 1.8,
              }}>
                <PortableText
                  value={experience.itinerary}
                  components={{
                    block: {
                      h2: ({children}: any) => (
                        <h2 style={{
                          fontFamily: "var(--font-cormorant), serif",
                          fontSize: "24px",
                          color: "var(--charcoal)",
                          fontWeight: 400,
                          marginTop: "32px",
                          marginBottom: "12px",
                        }}>{children}</h2>
                      ),
                      h3: ({children}: any) => (
                        <h3 style={{
                          fontFamily: "var(--font-cormorant), serif",
                          fontSize: "20px",
                          color: "var(--charcoal)",
                          fontWeight: 400,
                          marginTop: "24px",
                          marginBottom: "8px",
                        }}>{children}</h3>
                      ),
                      normal: ({children}: any) => (
                        <p style={{ marginBottom: "16px", lineHeight: 1.8 }}>{children}</p>
                      ),
                    },
                    list: {
                      bullet: ({children}: any) => (
                        <ul style={{ paddingLeft: "20px", marginBottom: "16px" }}>{children}</ul>
                      ),
                    },
                    listItem: {
                      bullet: ({children}: any) => (
                        <li style={{
                          marginBottom: "8px",
                          lineHeight: 1.7,
                          listStyleType: "none",
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "10px",
                        }}>
                          <span style={{ color: "var(--teal-text)", flexShrink: 0 }}>◆</span>
                          <span>{children}</span>
                        </li>
                      ),
                    },
                    marks: {
                      strong: ({children}: any) => (
                        <strong style={{ fontWeight: 600, color: "var(--abyss)" }}>{children}</strong>
                      ),
                      link: linkMark,
                    },
                    types: {
                      image: ({value}: any) => {
                        const ref = value.asset?._ref || '';
                        const imageUrl = value.asset?.url ||
                          (ref ? `https://cdn.sanity.io/images/ibvmvzmo/production/${ref.replace('image-', '').replace(/-(\w+)$/, '.$1')}` : null);
                        if (!imageUrl) return null;
                        return (
                          <div style={{ margin: "24px 0" }}>
                            <img
                              src={sanityThumb(imageUrl, 1000)}
                              alt={value.alt || ""}
                              loading="lazy"
                              style={{
                                width: "100%",
                                borderRadius: "6px",
                                objectFit: "cover",
                                maxHeight: "400px",
                              }}
                            />
                            {value.caption && (
                              <p style={{
                                fontFamily: "var(--font-jost), sans-serif",
                                fontSize: "13px",
                                color: "var(--muted)",
                                textAlign: "center",
                                marginTop: "8px",
                                fontStyle: "italic",
                              }}>{value.caption}</p>
                            )}
                          </div>
                        );
                      },
                    },
                  }}
                />
              </div>
            </div>
          )}

{/* Videos */}
          {experience.videos && experience.videos.length > 0 && (
            <div style={{ marginBottom: "48px" }}>
              <h2 style={{
                fontFamily: "var(--font-cormorant), serif",
                fontSize: "32px",
                color: "var(--charcoal)",
                marginBottom: "20px",
              }}>Watch &amp; Explore</h2>
              {experience.videos.map((video: any, i: number) => (
                <div key={i} style={{ marginBottom: "32px" }}>
                  {video._type === 'youtubeEmbed' && video.url && (
                    <div>
                      {(() => {
                        const match = video.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&?\s]+)/);
                        const videoId = match ? match[1] : null;
                        if (!videoId) return null;
                        return (
                          <div style={{ width: "100%", maxWidth: "100%" }}>
                            <div style={{
                              position: "relative",
                              paddingBottom: "56.25%",
                              height: 0,
                              overflow: "hidden",
                              borderRadius: "8px",
                              background: "var(--abyss)",
                              width: "100%",
                              maxWidth: "100%",
                            }}>
                              <iframe
                                src={`https://www.youtube.com/embed/${videoId}`}
                                title={video.caption || "Experience Video"}
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                style={{
                                  position: "absolute",
                                  top: 0,
                                  left: 0,
                                  width: "100%",
                                  height: "100%",
                                  border: "none",
                                }}
                              />
                            </div>
                            {video.caption && (
                              <p style={{
                                fontFamily: "var(--font-jost), sans-serif",
                                fontSize: "14px",
                                color: "var(--muted)",
                                textAlign: "center",
                                marginTop: "10px",
                                fontStyle: "italic",
                              }}>{video.caption}</p>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                  {video._type === 'uploadedVideo' && video.video?.url && (
                    <div>
                      <video
                        controls
                        style={{
                          width: "100%",
                          borderRadius: "8px",
                          background: "var(--abyss)",
                        }}
                      >
                        <source src={video.video.url} type="video/mp4" />
                        Your browser does not support the video tag.
                      </video>
                      {video.caption && (
                        <p style={{
                          fontFamily: "var(--font-jost), sans-serif",
                          fontSize: "14px",
                          color: "var(--muted)",
                          textAlign: "center",
                          marginTop: "10px",
                          fontStyle: "italic",
                        }}>{video.caption}</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Included / Not Included */}
          {(experience.included?.length > 0 || experience.notIncluded?.length > 0) && (
            <div style={{ marginBottom: "48px" }}>
              <h2 style={{
                fontFamily: "var(--font-cormorant), serif",
                fontSize: "32px",
                color: "var(--charcoal)",
                marginBottom: "20px",
              }}>What&apos;s Included</h2>
              <div className="included-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                <div>
                  <div style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--teal-text)",
                    marginBottom: "12px",
                  }}>✓ Included</div>
                  <div style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "17px",
                    color: "var(--charcoal)",
                    lineHeight: 1.7,
                  }}>
                    {experience.included?.length > 0 && (
                      <PortableText
                        value={experience.included}
                        components={{
                          list: {
                            bullet: ({children}: any) => (
                              <ul style={{ paddingLeft: "20px", margin: "8px 0" }}>{children}</ul>
                            ),
                          },
                          listItem: {
                            bullet: ({children}: any) => (
                              <li style={{
                                marginBottom: "8px",
                                listStyleType: "none",
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "10px",
                              }}>
                                <span style={{ color: "var(--teal-text)", flexShrink: 0 }}>✓</span>
                                <span>{children}</span>
                              </li>
                            ),
                          },
                          marks: { link: linkMark },
                        }}
                      />
                    )}
                  </div>
                </div>
                <div>
                  <div style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "14px",
                    fontWeight: 500,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "var(--coral)",
                    marginBottom: "12px",
                  }}>✕ Not Included</div>
                  <div style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "17px",
                    color: "var(--charcoal)",
                    lineHeight: 1.7,
                  }}>
                    {experience.notIncluded?.length > 0 && (
                      <PortableText
                        value={experience.notIncluded}
                        components={{
                          list: {
                            bullet: ({children}: any) => (
                              <ul style={{ paddingLeft: "20px", margin: "8px 0" }}>{children}</ul>
                            ),
                          },
                          listItem: {
                            bullet: ({children}: any) => (
                              <li style={{
                                marginBottom: "8px",
                                listStyleType: "none",
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "10px",
                              }}>
                                <span style={{ color: "var(--coral)", flexShrink: 0 }}>✕</span>
                                <span>{children}</span>
                              </li>
                            ),
                          },
                          marks: { link: linkMark },
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Terms */}
          {experience.termsAndConditions && (
            <div style={{
              padding: "20px 24px",
              background: "var(--ivory)",
              borderRadius: "6px",
              border: "0.5px solid var(--border)",
            }}>
              <div style={{
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "13px",
                fontWeight: 500,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "var(--muted)",
                marginBottom: "10px",
              }}>Terms & Conditions</div>
              <p style={{
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "16px",
                color: "var(--muted)",
                lineHeight: 1.7,
              }}>{experience.termsAndConditions}</p>
            </div>
          )}
        </div>

        {/* RIGHT — Booking sidebar */}
        <div className="experience-sidebar" style={{ position: "sticky", top: "84px" }}>
          <div style={{
            background: "white",
            border: "0.5px solid var(--border)",
            borderRadius: "12px",
            overflow: "hidden",
            boxShadow: "0 4px 24px rgba(11,31,58,0.08)",
          }}>
            {/* Current special, if one is linked to this experience — sits above
                the regular price header so it reads as "here's the current deal
                on this trip", not a bolted-on separate feature */}
            {experience.currentSpecials?.length > 0 && (
              <SpecialOfferCard special={experience.currentSpecials[0]} />
            )}

            {/* Price header */}
            <div style={{ background: "var(--abyss)", padding: "24px" }}>
              {experience.priceFrom ? (
                <>
                  <div style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "14px",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "rgba(247,242,234,0.55)",
                    marginBottom: "8px",
                  }}>From</div>
                  <div style={{
                    fontFamily: "var(--font-cormorant), serif",
                    fontSize: "40px",
                    color: "var(--gold)",
                    lineHeight: 1,
                    marginBottom: "4px",
                  }}>R{experience.priceFrom.toLocaleString()}</div>
                  <div style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "14px",
                    color: "rgba(247,242,234,0.55)",
                  }}>per person<ApproxPrice zar={experience.priceFrom} style={{ display: "block", marginTop: "6px", fontSize: "15px", color: "rgba(247,242,234,0.75)" }} /></div>
                </>
              ) : (
                <div style={{
                  fontFamily: "var(--font-cormorant), serif",
                  fontSize: "28px",
                  color: "var(--gold)",
                  lineHeight: 1.2,
                }}>Price on request</div>
              )}
            </div>

            {/* Trip details */}
            <div style={{ padding: "20px 24px" }}>
              {[
                { label: "Duration", value: experience.duration ? `${experience.duration} nights` : null },
                { label: "Destination", value: experience.destination },
                { label: "Departure city", value: experience.departureCity },
                { label: "Arrival city", value: experience.arrivalCity },
                { label: "Flights", value: experience.flights === "included" ? "✓ Included" : experience.flights === "not-included" ? "Not included" : null },
                { label: "Transfers", value: experience.transfers === "included" ? "✓ Included" : experience.transfers === "not-included" ? "Not included" : null },
                { label: "Ship", value: experience.shipName },
                { label: "Cruise line", value: experience.cruiseLine },
                { label: "Departure date", value: experience.departureDate },
                { label: "Valid from", value: experience.validFrom },
                { label: "Valid to", value: experience.validTo },
                { label: "Offer expires", value: experience.offerExpires },
                { label: "Visas", value: experience.needVisas },
                { label: "Trip reference", value: experience.tripReference },
              ].filter(item => item.value).map((item, i) => (
                <div key={i} style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  padding: "10px 0",
                  borderBottom: "0.5px solid var(--border)",
                  gap: "12px",
                }}>
                  <span style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "15px",
                    color: "var(--muted)",
                    flexShrink: 0,
                  }}>{item.label}</span>
                  <span style={{
                    fontFamily: "var(--font-jost), sans-serif",
                    fontSize: "15px",
                    color: "var(--charcoal)",
                    fontWeight: 500,
                    textAlign: "right",
                  }}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Enquire button */}
            <div style={{ padding: "0 24px 24px" }}>
              <a href="#enquire-form" style={{
                display: "block",
                width: "100%",
                background: "var(--gold)",
                color: "var(--abyss)",
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "16px",
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                padding: "16px",
                borderRadius: "6px",
                textDecoration: "none",
                textAlign: "center",
              }}>Enquire About This Experience</a>
              <div style={{
                fontFamily: "var(--font-jost), sans-serif",
                fontSize: "14px",
                color: "var(--muted)",
                textAlign: "center",
                marginTop: "12px",
                lineHeight: 1.5,
              }}>
                One of our consultants will be in touch within 24 hours
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── ENQUIRY FORM ── */}
      <section id="enquire-form" style={{
        padding: "80px 40px",
        background: "var(--ivory)",
        borderTop: "0.5px solid var(--border)",
      }}>
        <div style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div style={{
            fontFamily: "var(--font-jost), sans-serif",
            fontSize: "13px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--teal-text)",
            fontWeight: 500,
            marginBottom: "12px",
            textAlign: "center",
          }}>Enquire About This Experience</div>
          <h2 style={{
            fontFamily: "var(--font-cormorant), serif",
            fontSize: "clamp(28px, 4vw, 40px)",
            color: "var(--charcoal)",
            textAlign: "center",
            marginBottom: "12px",
          }}>{experience.title}</h2>
          <p style={{
            fontFamily: "var(--font-jost), sans-serif",
            fontSize: "16px",
            color: "var(--muted)",
            textAlign: "center",
            lineHeight: 1.7,
            marginBottom: "40px",
          }}>
            One of our consultants will be in touch within 24 hours
            to begin crafting your personalised itinerary.
          </p>
          <EnquiryForm
            experienceTitle={experience.title}
            experienceUrl={`https://oceanandsafari.com/experiences/${experience.slug?.current}`}
          />
        </div>
      </section>

    </main>
  );
}