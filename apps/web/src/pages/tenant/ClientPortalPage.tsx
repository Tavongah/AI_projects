import { Link, Navigate, useOutletContext } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, getToken } from "../../lib/api";

export function ClientPortalPage() {
  if (!getToken()) return <Navigate to="/login" replace />;

  const { primary } = useOutletContext<{ primary?: string }>();
  const brand = primary ?? "#0f766e";

  const { data } = useQuery({
    queryKey: ["client-portal"],
    queryFn: () =>
      api<{
        business?: { name?: string };
        bookings: Array<Record<string, unknown>>;
      }>("/public/portal", {}, { tenant: true })
  });

  const bookings = data?.bookings ?? [];
  const upcoming = bookings.filter((b) => ["REQUESTED", "CONFIRMED", "IN_PROGRESS"].includes(String(b.status)));
  const past = bookings.filter((b) => !upcoming.includes(b));

  return (
    <div className="container" style={{ paddingTop: "1.5rem", paddingBottom: "2rem" }}>
      <div
        className="card"
        style={{
          marginBottom: "1rem",
          borderTop: `4px solid ${brand}`,
          background: `linear-gradient(180deg, ${brand}10, white)`
        }}
      >
        <h1 style={{ marginTop: 0 }}>{data?.business?.name ?? "My account"}</h1>
        <p className="muted" style={{ marginBottom: 0 }}>
          Manage upcoming bookings with this business — not a shared marketplace.
        </p>
      </div>

      <h2>Upcoming</h2>
      {upcoming.length === 0 ? (
        <p>
          No upcoming bookings. <Link to="/book">Book a service</Link>
        </p>
      ) : (
        <table className="table card">
          <thead>
            <tr>
              <th>Service</th>
              <th>When</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {upcoming.map((b) => {
              const service = b.service as { name?: string } | undefined;
              return (
                <tr key={String(b.id)}>
                  <td>{service?.name}</td>
                  <td>{new Date(String(b.scheduledAt)).toLocaleString()}</td>
                  <td>{String(b.status)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <h2 style={{ marginTop: "2rem" }}>History</h2>
      {past.length === 0 ? (
        <p className="muted">No past bookings yet.</p>
      ) : (
        <table className="table card">
          <thead>
            <tr>
              <th>Service</th>
              <th>When</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {past.map((b) => {
              const service = b.service as { name?: string } | undefined;
              return (
                <tr key={String(b.id)}>
                  <td>{service?.name}</td>
                  <td>{new Date(String(b.scheduledAt)).toLocaleString()}</td>
                  <td>{String(b.status)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
