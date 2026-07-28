import { Link, Navigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, getToken } from "../../lib/api";

export function ClientPortalPage() {
  if (!getToken()) return <Navigate to="/login" replace />;

  const { data } = useQuery({
    queryKey: ["client-portal"],
    queryFn: () =>
      api<{ bookings: Array<Record<string, unknown>> }>("/public/portal", {}, { tenant: true })
  });

  const bookings = data?.bookings ?? [];

  return (
    <div className="container" style={{ paddingTop: "1.5rem" }}>
      <h1>My appointments</h1>
      {bookings.length === 0 ? (
        <p>
          No bookings yet. <Link to="/book">Book a Service</Link>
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
            {bookings.map((b) => {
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
