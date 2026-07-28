import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { api } from "../../lib/api";

export function OnboardingPage() {
  const { businessId, isLoading } = useActiveBusiness();
  const [message, setMessage] = useState("");
  const [extracted, setExtracted] = useState<Record<string, unknown> | null>(null);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  async function sendChat() {
    setError("");
    try {
      const result = await api<{ extracted: Record<string, unknown>; assistantMessage: string }>(
        `/platform/businesses/${businessId}/ai/onboarding/chat`,
        { method: "POST", body: JSON.stringify({ message }) }
      );
      setExtracted(result.extracted);
      setReply(result.assistantMessage);
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI request failed");
    }
  }

  async function applyExtraction() {
    if (!extracted) return;
    await api(`/platform/businesses/${businessId}/ai/onboarding/apply`, {
      method: "POST",
      body: JSON.stringify(extracted)
    });
    setReply("Business profile saved. You can publish your website when ready.");
  }

  return (
    <div className="container" style={{ maxWidth: 760, paddingTop: "1.5rem" }}>
      <h1>AI business onboarding</h1>
      <p>Describe your company naturally. Example: "I own Bright Home Cleaning in New Haven..."</p>
      <div className="card">
        <textarea
          className="textarea"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your business..."
        />
        <button className="btn btn-primary" style={{ marginTop: "0.75rem" }} onClick={sendChat}>
          Extract details
        </button>
        {reply && <p style={{ marginTop: "1rem" }}>{reply}</p>}
        {error && <p className="error">{error}</p>}
      </div>
      {extracted && (
        <div className="card" style={{ marginTop: "1rem" }}>
          <h3>Review extracted information</h3>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.85rem" }}>
            {JSON.stringify(extracted, null, 2)}
          </pre>
          <button className="btn btn-primary" onClick={applyExtraction}>
            Approve and save
          </button>
        </div>
      )}
    </div>
  );
}
