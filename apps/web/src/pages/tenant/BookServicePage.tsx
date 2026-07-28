import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, getToken } from "../../lib/api";

export function BookServicePage() {
  const navigate = useNavigate();
  const authed = Boolean(getToken());
  const [error, setError] = useState("");

  const { data: services = [] } = useQuery({
    queryKey: ["tenant-services"],
    queryFn: () =>
      api<Array<{ id: string; name: string; priceCents?: number }>>("/public/services", {}, { tenant: true, auth: false })
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!authed) {
      navigate("/register");
      return;
    }
    setError("");
    const form = new FormData(e.currentTarget);
    const date = String(form.get("date"));
    const time = String(form.get("time"));
    try {
      await api(
        "/public/bookings",
        {
          method: "POST",
          body: JSON.stringify({
            serviceId: form.get("serviceId"),
            scheduledAt: new Date(`${date}T${time}:00`).toISOString(),
            addressLine1: form.get("addressLine1"),
            city: form.get("city"),
            region: form.get("region"),
            postalCode: form.get("postalCode"),
            country: "US",
            clientNotes: form.get("clientNotes")
          })
        },
        { tenant: true }
      );
      navigate("/portal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed");
    }
  }

  return (
    <div className="container" style={{ maxWidth: 560, paddingTop: "1.5rem" }}>
      <div className="card">
        <h1>Book a Service</h1>
        {!authed && (
          <p>
            <Link to="/register">Create an account</Link> or <Link to="/login">log in</Link> to submit your request.
          </p>
        )}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label className="label">Service</label>
            <select className="select" name="serviceId" required>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                  {s.priceCents != null ? ` — $${(s.priceCents / 100).toFixed(2)}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="field">
              <label className="label">Date</label>
              <input className="input" type="date" name="date" required />
            </div>
            <div className="field">
              <label className="label">Time</label>
              <input className="input" type="time" name="time" required />
            </div>
          </div>
          <div className="field">
            <label className="label">Service address</label>
            <input className="input" name="addressLine1" required />
          </div>
          <div className="grid-2">
            <div className="field">
              <label className="label">City</label>
              <input className="input" name="city" required />
            </div>
            <div className="field">
              <label className="label">State</label>
              <input className="input" name="region" required />
            </div>
          </div>
          <div className="field">
            <label className="label">Postal code</label>
            <input className="input" name="postalCode" required />
          </div>
          <div className="field">
            <label className="label">Notes</label>
            <textarea className="textarea" name="clientNotes" rows={3} />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Submit booking request
          </button>
        </form>
      </div>
    </div>
  );
}
