import { formatMoney, getWebsiteTheme, type WebsiteTheme } from "@gigflow/shared";
import { Link } from "react-router-dom";

export type SiteDocumentView = {
  business: {
    name: string;
    slug?: string;
    industry?: string;
    phoneNumber?: string | null;
    email?: string | null;
    brandPrimaryColor: string;
    brandSecondaryColor?: string;
    logoUrl?: string | null;
    heroHeadline?: string | null;
    heroSubheadline?: string | null;
    heroCtaText?: string;
    aboutContent?: string | null;
    themeId?: string;
    layoutFamily?: string;
    heroVariant?: string;
    currency?: string;
    locale?: string;
    city?: string | null;
    region?: string | null;
  };
  theme?: WebsiteTheme;
  sections: Array<{
    id?: string;
    type: string;
    enabled: boolean;
    sortOrder: number;
    content: Record<string, unknown>;
  }>;
  services: Array<{
    id: string;
    name: string;
    description?: string | null;
    pricingType?: string;
    priceCents?: number | null;
  }>;
  serviceAreas: Array<{ id?: string; name: string }>;
  policies?: Array<{ type: string; title: string; content: string }>;
  reviews?: Array<{ id: string; rating: number; comment?: string | null; clientName: string }>;
};

function contentString(content: Record<string, unknown>, key: string, fallback = "") {
  const value = content[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}

function HeroSection({
  doc,
  content,
  primary
}: {
  doc: SiteDocumentView;
  content: Record<string, unknown>;
  primary: string;
}) {
  const variant = doc.business.heroVariant ?? "CENTERED";
  const headline = contentString(content, "headline", doc.business.heroHeadline ?? doc.business.name);
  const subheadline = contentString(
    content,
    "subheadline",
    doc.business.heroSubheadline ?? "Professional local services"
  );
  const cta = contentString(content, "ctaText", doc.business.heroCtaText ?? "Book now");
  const imageHint = contentString(content, "imageHint", "Service business atmosphere");

  if (variant === "SPLIT") {
    return (
      <section className="site-hero site-hero-split" style={{ background: `${primary}12` }}>
        <div className="site-hero-copy">
          <h1 style={{ color: primary }}>{headline}</h1>
          <p>{subheadline}</p>
          <Link className="btn btn-primary site-cta" to="/book" style={{ background: primary }}>
            {cta}
          </Link>
        </div>
        <div className="site-hero-visual" aria-hidden>
          <div className="site-hero-panel" style={{ background: `linear-gradient(145deg, ${primary}, ${doc.business.brandSecondaryColor ?? primary})` }}>
            <span>{imageHint}</span>
          </div>
        </div>
      </section>
    );
  }

  if (variant === "OVERLAY") {
    return (
      <section
        className="site-hero site-hero-overlay"
        style={{
          background: `linear-gradient(120deg, ${primary}ee, ${doc.business.brandSecondaryColor ?? primary}cc)`
        }}
      >
        <h1>{headline}</h1>
        <p>{subheadline}</p>
        <Link className="btn btn-primary site-cta" to="/book" style={{ background: "#fff", color: primary }}>
          {cta}
        </Link>
      </section>
    );
  }

  if (variant === "MINIMAL") {
    return (
      <section className="site-hero site-hero-minimal">
        <h1>{headline}</h1>
        <p>{subheadline}</p>
        <Link className="btn btn-primary site-cta" to="/book" style={{ background: primary }}>
          {cta}
        </Link>
      </section>
    );
  }

  return (
    <section className="site-hero site-hero-centered" style={{ background: `${primary}14` }}>
      <h1 style={{ color: primary }}>{headline}</h1>
      <p>{subheadline}</p>
      <Link className="btn btn-primary site-cta" to="/book" style={{ background: primary }}>
        {cta}
      </Link>
    </section>
  );
}

function SectionFrame({
  children,
  className = ""
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`site-section container ${className}`}>{children}</section>;
}

export function SiteRenderer({
  document: doc,
  mode = "live"
}: {
  document: SiteDocumentView;
  mode?: "live" | "preview";
}) {
  const theme = doc.theme ?? getWebsiteTheme(doc.business.themeId);
  const primary = doc.business.brandPrimaryColor || "#0f766e";
  const currency = doc.business.currency ?? "USD";
  const locale = doc.business.locale ?? "en-US";
  const sections = [...doc.sections]
    .filter((s) => s.enabled && s.type !== "HEADER" && s.type !== "FOOTER")
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const style = {
    ["--brand" as string]: primary,
    ["--brand-secondary" as string]: doc.business.brandSecondaryColor ?? primary,
    ["--font-heading" as string]: theme.fontHeading,
    ["--font-body" as string]: theme.fontBody,
    ["--radius" as string]: theme.borderRadius,
    background: theme.surfaceGradient,
    fontFamily: theme.fontBody,
    minHeight: mode === "preview" ? "100%" : undefined
  };

  return (
    <div className={`site-root layout-${doc.business.layoutFamily ?? theme.defaultLayoutFamily} card-${theme.cardStyle}`} style={style}>
      {sections.map((section) => {
        const content = section.content ?? {};
        switch (section.type) {
          case "HERO":
            return <HeroSection key={section.type} doc={doc} content={content} primary={primary} />;
          case "ABOUT":
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "About us")}
                </h2>
                <p>{contentString(content, "body", doc.business.aboutContent ?? "")}</p>
                {Array.isArray(content.highlights) && (
                  <ul className="site-highlights">
                    {(content.highlights as string[]).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </SectionFrame>
            );
          case "SERVICES":
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "Services")}
                </h2>
                {contentString(content, "intro") && <p>{contentString(content, "intro")}</p>}
                <div className="grid-2">
                  {doc.services.map((service) => (
                    <div className="site-card" key={service.id}>
                      <h3 style={{ fontFamily: theme.fontHeading }}>{service.name}</h3>
                      <p>{service.description}</p>
                    </div>
                  ))}
                </div>
              </SectionFrame>
            );
          case "PRICING":
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "Pricing")}
                </h2>
                {contentString(content, "intro") && <p>{contentString(content, "intro")}</p>}
                <div className="grid-2">
                  {doc.services.map((service) => (
                    <div className="site-card" key={`price-${service.id}`}>
                      <h3 style={{ fontFamily: theme.fontHeading }}>{service.name}</h3>
                      <strong>
                        {service.priceCents != null
                          ? formatMoney(service.priceCents, currency, locale)
                          : "Quote on request"}
                      </strong>
                      {service.pricingType === "STARTING_AT" && service.priceCents != null && (
                        <p className="muted">Starting at</p>
                      )}
                    </div>
                  ))}
                </div>
                {contentString(content, "note") && <p className="muted">{contentString(content, "note")}</p>}
              </SectionFrame>
            );
          case "SERVICE_AREAS":
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "Service areas")}
                </h2>
                <p>
                  {doc.serviceAreas.map((a) => a.name).join(" · ") ||
                    contentString(content, "intro", "Contact us for availability.")}
                </p>
              </SectionFrame>
            );
          case "GALLERY": {
            const items = Array.isArray(content.items) ? (content.items as Array<{ url?: string; alt?: string; caption?: string }>) : [];
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "Gallery")}
                </h2>
                {items.length === 0 ? (
                  <div className="site-gallery-placeholder" style={{ borderColor: primary }}>
                    Photo gallery ready — add project images anytime.
                  </div>
                ) : (
                  <div className="site-gallery">
                    {items.map((item, index) => (
                      <figure key={`${item.url}-${index}`}>
                        <img src={item.url} alt={item.alt ?? "Gallery image"} />
                        {item.caption && <figcaption>{item.caption}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
              </SectionFrame>
            );
          }
          case "TESTIMONIALS": {
            const items = Array.isArray(content.items)
              ? (content.items as Array<{ name: string; quote: string; role?: string }>)
              : [];
            const reviews =
              items.length > 0
                ? items
                : (doc.reviews ?? []).map((r) => ({
                    name: r.clientName,
                    quote: r.comment ?? `${r.rating}/5`,
                    role: undefined as string | undefined
                  }));
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "Testimonials")}
                </h2>
                <div className="grid-2">
                  {reviews.map((item, index) => (
                    <blockquote className="site-card" key={`${item.name}-${index}`}>
                      <p>“{item.quote}”</p>
                      <footer>
                        <strong>{item.name}</strong>
                        {item.role ? ` · ${item.role}` : ""}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </SectionFrame>
            );
          }
          case "FAQ": {
            const items = Array.isArray(content.items)
              ? (content.items as Array<{ question: string; answer: string }>)
              : [];
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "FAQ")}
                </h2>
                <div className="site-faq">
                  {items.map((item) => (
                    <details key={item.question} className="site-card">
                      <summary>{item.question}</summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </SectionFrame>
            );
          }
          case "BOOKING_CTA":
            return (
              <section
                key={section.type}
                className="site-cta-band"
                style={{ background: `linear-gradient(120deg, ${primary}, ${doc.business.brandSecondaryColor ?? primary})` }}
              >
                <h2>{contentString(content, "title", "Ready to get started?")}</h2>
                <p>{contentString(content, "body", "Book online in a few minutes.")}</p>
                <Link className="btn btn-primary" to="/book" style={{ background: "#fff", color: primary }}>
                  {contentString(content, "ctaText", doc.business.heroCtaText ?? "Book now")}
                </Link>
              </section>
            );
          case "CONTACT":
            return (
              <SectionFrame key={section.type}>
                <h2 style={{ fontFamily: theme.fontHeading }}>
                  {contentString(content, "title", "Contact")}
                </h2>
                <p>{contentString(content, "body", "We would love to hear from you.")}</p>
                <p>
                  {doc.business.email ? <a href={`mailto:${doc.business.email}`}>{doc.business.email}</a> : null}
                  {doc.business.email && doc.business.phoneNumber ? " · " : null}
                  {doc.business.phoneNumber}
                </p>
              </SectionFrame>
            );
          default:
            return null;
        }
      })}
      <footer className="site-footer container">
        <strong>{doc.business.name}</strong>
        <p className="muted">
          {[doc.business.city, doc.business.region].filter(Boolean).join(", ") || "Your local service business"}
        </p>
      </footer>
    </div>
  );
}
