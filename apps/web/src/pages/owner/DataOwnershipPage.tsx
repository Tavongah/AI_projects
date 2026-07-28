import { Navigate } from "react-router-dom";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { getToken } from "../../lib/api";

async function downloadExport(businessId: string, type: string) {
  const token = getToken();
  const res = await fetch(
    `${import.meta.env.VITE_API_URL ?? "http://localhost:4000/v1"}/platform/businesses/${businessId}/export/${type}?format=csv`,
    { headers: token ? { Authorization: `Bearer ${token}` } : {} }
  );
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${type}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function DataOwnershipPage() {
  const { businessId, isLoading } = useActiveBusiness();

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  return (
    <div className="container" style={{ paddingTop: "1.5rem", maxWidth: 720 }}>
      <h1>Data ownership</h1>
      <div className="card">
        <ul>
          <li>You own your client data, booking records, website content, and uploaded media.</li>
          <li>You can export your data at any time.</li>
          <li>The platform will not market competing businesses to your clients.</li>
        </ul>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginTop: "1rem" }}>
          <button className="btn btn-secondary" onClick={() => downloadExport(businessId, "clients")}>
            Export clients (CSV)
          </button>
          <button className="btn btn-secondary" onClick={() => downloadExport(businessId, "services")}>
            Export services (CSV)
          </button>
          <button className="btn btn-secondary" onClick={() => downloadExport(businessId, "bookings")}>
            Export bookings (CSV)
          </button>
        </div>
      </div>
    </div>
  );
}
