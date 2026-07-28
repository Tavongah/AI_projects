import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";

export function DashboardPage() {
  const { businessId, business, isLoading } = useActiveBusiness();

  const { data: dashboard } = useQuery({
    queryKey: ["dashboard", businessId],
    enabled: Boolean(businessId),
    queryFn: () => api<Record<string, unknown>>(`/platform/businesses/${businessId}/dashboard`)
  });

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  const stats = dashboard as {
    websiteStatus?: string;
    totalClients?: number;
    upcomingBookings?: number;
    newBookingRequests?: number;
    setupProgress?: { completed: number; total: number };
  };

  return (
    <div className="container" style={{ paddingTop: "1.5rem" }}>
      <h1>{business?.name}</h1>
      <p>
        Website: <span className="badge">{stats.websiteStatus ?? "DRAFT"}</span> · Subdomain:{" "}
        <code>{business?.slug}.duts.com</code>
      </p>
      <div className="card" style={{ marginTop: "1rem", background: "linear-gradient(135deg, #ecfdf5, #fff)" }}>
        <h3 style={{ marginTop: 0 }}>AI website builder</h3>
        <p className="muted">Describe changes in chat, preview the site, then publish when ready.</p>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link className="btn btn-primary" to="/onboarding" style={{ background: "#0f766e" }}>
            Continue creating
          </Link>
          <Link className="btn btn-secondary" to="/website">
            Open website editor
          </Link>
        </div>
      </div>
      <div className="grid-2" style={{ marginTop: "1rem" }}>
        <div className="card">
          <h3>Clients</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{stats.totalClients ?? 0}</p>
        </div>
        <div className="card">
          <h3>Upcoming bookings</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{stats.upcomingBookings ?? 0}</p>
        </div>
        <div className="card">
          <h3>New requests</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>{stats.newBookingRequests ?? 0}</p>
        </div>
        <div className="card">
          <h3>Setup progress</h3>
          <p style={{ fontSize: "2rem", margin: 0 }}>
            {stats.setupProgress?.completed ?? 0}/{stats.setupProgress?.total ?? 4}
          </p>
        </div>
      </div>
      <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <Link className="btn btn-secondary" to="/bookings">
          Manage bookings
        </Link>
        <Link className="btn btn-secondary" to="/services">
          Edit services
        </Link>
      </div>
    </div>
  );
}
