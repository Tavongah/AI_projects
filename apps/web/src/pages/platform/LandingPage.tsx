import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div>
      <section className="platform-hero">
        <div className="platform-hero-copy">
          <p className="platform-brand">DUTS</p>
          <h1>Describe your business. AI builds the website and customer app.</h1>
          <p>
            An AI website builder for service businesses — branded site, booking, and client portal in one
            controlled platform. Cleaning and landscaping first; more industries next.
          </p>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.5rem" }}>
            <Link className="btn btn-primary" to="/register" style={{ background: "#0f766e" }}>
              Create with AI
            </Link>
            <Link className="btn btn-secondary" to="/login">
              Owner log in
            </Link>
          </div>
        </div>
        <div className="platform-hero-visual">
          <span>From a sentence to a live branded booking site.</span>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: "4rem" }}>
        <h2 style={{ fontFamily: "Fraunces, Georgia, serif", fontSize: "2rem", maxWidth: "18ch" }}>
          Built as an AI creation platform — not bolt-on cleaning software.
        </h2>
        <div className="grid-2" style={{ marginTop: "1.5rem" }}>
          <div>
            <h3>Conversational setup</h3>
            <p className="muted">
              Owners describe the business; AI proposes branding, structure, services and booking — then
              renders a preview you can refine in chat.
            </p>
          </div>
          <div>
            <h3>Website + customer app</h3>
            <p className="muted">
              Public pages and a business-branded client portal for bookings, history and account management.
            </p>
          </div>
          <div>
            <h3>Controlled generation</h3>
            <p className="muted">
              Themes, layout families and validated section schemas — personalized output without unsafe
              generated code.
            </p>
          </div>
          <div>
            <h3>Industry-ready architecture</h3>
            <p className="muted">
              Cleaning and landscaping launch configurations sit on a shared platform ready for handyman,
              beauty, tutoring and more.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
