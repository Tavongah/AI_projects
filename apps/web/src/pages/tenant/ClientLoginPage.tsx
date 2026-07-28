import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api, setToken } from "../../lib/api";

export function ClientLoginPage() {
  const navigate = useNavigate();
  const { site } = useOutletContext<{ site?: { name?: string } }>();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      const result = await api<{ token: string }>(
        "/public/login",
        {
          method: "POST",
          body: JSON.stringify({ email: form.get("email"), password: form.get("password") })
        },
        { tenant: true, auth: false }
      );
      setToken(result.token);
      navigate("/portal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    }
  }

  return (
    <div className="container" style={{ maxWidth: 420, paddingTop: "2rem" }}>
      <div className="card">
        <h1>Log in to {site?.name ?? "your service provider"}</h1>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" name="email" required />
          </div>
          <div className="field">
            <label className="label">Password</label>
            <input className="input" type="password" name="password" required />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Log in
          </button>
        </form>
      </div>
    </div>
  );
}
