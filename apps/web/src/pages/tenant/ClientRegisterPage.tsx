import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api, setToken } from "../../lib/api";

export function ClientRegisterPage() {
  const navigate = useNavigate();
  const { site } = useOutletContext<{ site?: { name?: string } }>();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    try {
      const result = await api<{ token: string }>(
        "/public/register",
        {
          method: "POST",
          body: JSON.stringify({
            fullName: form.get("fullName"),
            email: form.get("email"),
            phoneNumber: form.get("phoneNumber"),
            password: form.get("password"),
            confirmPassword: form.get("confirmPassword"),
            acceptTerms: true
          })
        },
        { tenant: true, auth: false }
      );
      setToken(result.token);
      navigate("/book");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480, paddingTop: "2rem" }}>
      <div className="card">
        <h1>Create your account with {site?.name ?? "us"}</h1>
        <form onSubmit={onSubmit}>
          <div className="field">
            <label className="label">Full name</label>
            <input className="input" name="fullName" required />
          </div>
          <div className="field">
            <label className="label">Email</label>
            <input className="input" type="email" name="email" required />
          </div>
          <div className="field">
            <label className="label">Phone</label>
            <input className="input" name="phoneNumber" required />
          </div>
          <div className="field">
            <label className="label">Password</label>
            <input className="input" type="password" name="password" required minLength={8} />
          </div>
          <div className="field">
            <label className="label">Confirm password</label>
            <input className="input" type="password" name="confirmPassword" required minLength={8} />
          </div>
          <label>
            <input type="checkbox" required /> I agree to this business&apos;s terms and privacy policy
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit" style={{ marginTop: "1rem" }}>
            Create account
          </button>
        </form>
      </div>
    </div>
  );
}
