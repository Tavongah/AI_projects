import { Link, useOutletContext } from "react-router-dom";

interface SiteContext {
  site?: Record<string, unknown>;
  primary?: string;
}

export function PublicHomePage() {
  const { site, primary } = useOutletContext<SiteContext>();
  const business = site as {
    name?: string;
    heroHeadline?: string;
    heroSubheadline?: string;
    heroCtaText?: string;
    aboutContent?: string;
    services?: Array<{ id: string; name: string; description?: string; priceCents?: number }>;
    serviceAreas?: Array<{ name: string }>;
    brandPrimaryColor?: string;
  };

  const brand = primary ?? business.brandPrimaryColor ?? "#2563eb";

  return (
    <div>
      <section className="hero" style={{ background: `${brand}14` }}>
        <h1 style={{ color: brand }}>{business.heroHeadline ?? business.name}</h1>
        <p>{business.heroSubheadline ?? "Professional local services"}</p>
        <Link className="btn btn-primary" to="/book" style={{ background: brand }}>
          {business.heroCtaText ?? "Book a Service"}
        </Link>
      </section>

      <section className="section container">
        <h2>About us</h2>
        <p>{business.aboutContent ?? "We provide trusted services in your area."}</p>
      </section>

      <section className="section container">
        <h2>Services</h2>
        <div className="grid-2">
          {(business.services ?? []).map((service) => (
            <div className="card" key={service.id}>
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              {service.priceCents != null && <strong>${(service.priceCents / 100).toFixed(2)}</strong>}
            </div>
          ))}
        </div>
      </section>

      <section className="section container">
        <h2>Service areas</h2>
        <p>{(business.serviceAreas ?? []).map((a) => a.name).join(" · ") || "Contact us for availability."}</p>
      </section>
    </div>
  );
}
