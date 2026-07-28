import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, setToken } from "../../lib/api";

export function RegisterPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const result = await api<{ token: string }>(
        "/platform/register",
        {
          method: "POST",
          body: JSON.stringify({
            ownerName: form.get("ownerName"),
            ownerEmail: form.get("ownerEmail"),
            password: form.get("password"),
            confirmPassword: form.get("confirmPassword"),
            businessName: form.get("businessName"),
            industry: form.get("industry"),
            country: form.get("country") ?? "US",
            phoneNumber: form.get("phoneNumber")
          })
        },
        { auth: false }
      );
      setToken(result.token);
      navigate("/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: 520, paddingTop: "2rem" }}>
      <div className="card">
        <h1>Create your AI website</h1>
        <p>Start with a short business profile — then describe the rest in chat.</p>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label className="label">Your name</label>
            <input className="input" name="ownerName" required />
          </div>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" name="ownerEmail" required />
          </div>
          <div className="field">
            <label className="label">Phone</label>
            <input className="input" name="phoneNumber" required />
          </div>
          <div className="field">
            <label className="label">Business name</label>
            <input className="input" name="businessName" required />
          </div>
          <div className="field">
            <label className="label">Industry</label>
            <select className="select" name="industry" required defaultValue="CLEANING">
              <option value="CLEANING">Cleaning</option>
              <option value="LANDSCAPING">Landscaping</option>
            </select>
          </div>
          <div className="field">
            <label className="label">Country</label>
            <select className="select" name="country" required defaultValue="US">
              <option value="US">United States</option>
              <option value="GB">United Kingdom</option>
              <option value="CA">Canada</option>
              <option value="AU">Australia</option>
            </select>
          </div>
          <div className="field">
            <label className="label">Password</label>
            <input className="input" type="password" name="password" required minLength={8} />
          </div>
          <div className="field">
            <label className="label">Confirm password</label>
            <input className="input" type="password" name="confirmPassword" required minLength={8} />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ background: "#0f766e" }}>
            {loading ? "Creating..." : "Continue to AI setup"}
          </button>
        </form>
      </div>
    </div>
  );
}
