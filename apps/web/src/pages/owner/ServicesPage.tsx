import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { api } from "../../lib/api";

export function ServicesPage() {
  const { businessId, isLoading } = useActiveBusiness();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [priceCents, setPriceCents] = useState(15000);

  const { data: services = [] } = useQuery({
    queryKey: ["services", businessId],
    enabled: Boolean(businessId),
    queryFn: () => api<Array<Record<string, unknown>>>(`/platform/businesses/${businessId}/services`)
  });

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  async function addService() {
    await api(`/platform/businesses/${businessId}/services`, {
      method: "POST",
      body: JSON.stringify({
        name,
        pricingType: "FIXED",
        priceCents,
        durationMinutes: 120,
        isBookable: true
      })
    });
    setName("");
    queryClient.invalidateQueries({ queryKey: ["services", businessId] });
  }

  return (
    <div className="container" style={{ paddingTop: "1.5rem" }}>
      <h1>Services</h1>
      <div className="card" style={{ marginBottom: "1rem" }}>
        <div className="field">
          <label className="label">Service name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <label className="label">Price (cents)</label>
          <input
            className="input"
            type="number"
            value={priceCents}
            onChange={(e) => setPriceCents(Number(e.target.value))}
          />
        </div>
        <button className="btn btn-primary" onClick={addService}>
          Add service
        </button>
      </div>
      <table className="table card">
        <thead>
          <tr>
            <th>Name</th>
            <th>Price</th>
            <th>Bookable</th>
          </tr>
        </thead>
        <tbody>
          {services.map((s) => (
            <tr key={String(s.id)}>
              <td>{String(s.name)}</td>
              <td>${((Number(s.priceCents) || 0) / 100).toFixed(2)}</td>
              <td>{s.isBookable ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
