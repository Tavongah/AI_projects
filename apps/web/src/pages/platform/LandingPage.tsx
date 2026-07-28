import { Link } from "react-router-dom";

export function LandingPage() {
  return (
    <div className="container">
      <section className="hero">
        <span className="badge">White-label SaaS</span>
        <h1>Your branded website and booking platform</h1>
        <p style={{ maxWidth: 640, margin: "1rem auto" }}>
          Launch a professional website, accept booking requests, and own every client relationship —
          built for independent service businesses.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="btn btn-primary" to="/register">
            Create your business
          </Link>
          <Link className="btn btn-secondary" to="/login">
            Business owner log in
          </Link>
        </div>
      </section>
      <section className="grid-2">
        <div className="card">
          <h3>Cleaning businesses</h3>
          <p>Regular, deep, and move-out cleaning services with online booking.</p>
        </div>
        <div className="card">
          <h3>Landscaping businesses</h3>
          <p>Lawn care, maintenance, and seasonal services with your brand front and center.</p>
        </div>
      </section>
    </div>
  );
}
