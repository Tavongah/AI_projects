import { Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { api } from "../../lib/api";

export function BookingsPage() {
  const { businessId, isLoading } = useActiveBusiness();
  const queryClient = useQueryClient();

  const { data: bookings = [] } = useQuery({
    queryKey: ["bookings", businessId],
    enabled: Boolean(businessId),
    queryFn: () => api<Array<Record<string, unknown>>>(`/platform/businesses/${businessId}/bookings`)
  });

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  async function updateStatus(bookingId: string, status: string) {
    await api(`/platform/businesses/${businessId}/bookings/${bookingId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status })
    });
    queryClient.invalidateQueries({ queryKey: ["bookings", businessId] });
  }

  return (
    <div className="container" style={{ paddingTop: "1.5rem" }}>
      <h1>Bookings</h1>
      <table className="table card">
        <thead>
          <tr>
            <th>Service</th>
            <th>Client</th>
            <th>When</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => {
            const service = b.service as { name?: string } | undefined;
            const client = b.client as { user?: { fullName?: string } } | undefined;
            return (
              <tr key={String(b.id)}>
                <td>{service?.name}</td>
                <td>{client?.user?.fullName}</td>
                <td>{new Date(String(b.scheduledAt)).toLocaleString()}</td>
                <td>{String(b.status)}</td>
                <td style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
                  {b.status === "REQUESTED" && (
                    <>
                      <button className="btn btn-primary" onClick={() => updateStatus(String(b.id), "CONFIRMED")}>
                        Confirm
                      </button>
                      <button className="btn btn-secondary" onClick={() => updateStatus(String(b.id), "REJECTED")}>
                        Reject
                      </button>
                    </>
                  )}
                  {b.status === "CONFIRMED" && (
                    <button className="btn btn-secondary" onClick={() => updateStatus(String(b.id), "COMPLETED")}>
                      Complete
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
