import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { WEBSITE_THEMES } from "@gigflow/shared";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { api } from "../../lib/api";
import { SiteRenderer, type SiteDocumentView } from "../../components/site/SiteRenderer";

type WebsiteResponse = SiteDocumentView & {
  previewUrl?: string;
  published?: boolean;
};

type AssistantResult = {
  assistantMessage: string;
  patches: unknown[];
  preview?: {
    summary?: string;
    affectedSections?: string[];
    affectsBookings?: boolean;
  };
  requiresApproval?: boolean;
};

type Revision = {
  id: string;
  source: string;
  label?: string | null;
  createdAt: string;
};

export function WebsitePage() {
  const { businessId, business, isLoading } = useActiveBusiness();
  const queryClient = useQueryClient();
  const [assistantMessage, setAssistantMessage] = useState("Make the website look more premium.");
  const [assistantResult, setAssistantResult] = useState<AssistantResult | null>(null);
  const [error, setError] = useState("");

  const { data } = useQuery({
    queryKey: ["website", businessId],
    enabled: Boolean(businessId),
    queryFn: () => api<WebsiteResponse>(`/platform/businesses/${businessId}/website`)
  });

  const { data: revisions } = useQuery({
    queryKey: ["website-revisions", businessId],
    enabled: Boolean(businessId),
    queryFn: () => api<Revision[]>(`/platform/businesses/${businessId}/website/revisions`)
  });

  const publishMutation = useMutation({
    mutationFn: (publish: boolean) =>
      api(`/platform/businesses/${businessId}/website/publish`, {
        method: "POST",
        body: JSON.stringify({ publish })
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", businessId] });
      queryClient.invalidateQueries({ queryKey: ["website-revisions", businessId] });
    }
  });

  const themeMutation = useMutation({
    mutationFn: (themeId: string) =>
      api(`/platform/businesses/${businessId}/website/patches`, {
        method: "POST",
        body: JSON.stringify({
          patches: [{ op: "setTheme", themeId }],
          summary: `Theme set to ${themeId}`
        })
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website", businessId] })
  });

  const sectionMutation = useMutation({
    mutationFn: ({ type, enabled }: { type: string; enabled: boolean }) =>
      api(`/platform/businesses/${businessId}/website/sections/${type}`, {
        method: "PATCH",
        body: JSON.stringify({ enabled })
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website", businessId] })
  });

  const restoreMutation = useMutation({
    mutationFn: (revisionId: string) =>
      api(`/platform/businesses/${businessId}/website/revisions/${revisionId}/restore`, {
        method: "POST",
        body: JSON.stringify({})
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["website", businessId] });
      queryClient.invalidateQueries({ queryKey: ["website-revisions", businessId] });
    }
  });

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  const previewSlug = business?.slug;
  const previewUrl = previewSlug ? `/?tenant=${previewSlug}` : "#";
  const sections = data?.sections ?? [];

  async function runAssistant() {
    setError("");
    try {
      const result = await api<AssistantResult>(
        `/platform/businesses/${businessId}/ai/assistant/chat`,
        { method: "POST", body: JSON.stringify({ message: assistantMessage }) }
      );
      setAssistantResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Assistant failed");
    }
  }

  async function applyAssistant() {
    if (!assistantResult?.patches?.length) return;
    await api(`/platform/businesses/${businessId}/ai/assistant/apply`, {
      method: "POST",
      body: JSON.stringify({
        patches: assistantResult.patches,
        summary: assistantResult.preview?.summary ?? assistantResult.assistantMessage
      })
    });
    setAssistantResult(null);
    queryClient.invalidateQueries({ queryKey: ["website", businessId] });
    queryClient.invalidateQueries({ queryKey: ["website-revisions", businessId] });
  }

  return (
    <div className="container" style={{ paddingTop: "1.5rem", paddingBottom: "2rem" }}>
      <h1 style={{ fontFamily: "Fraunces, Georgia, serif" }}>Website builder</h1>
      <p className="muted">
        Edit themes and sections, ask AI for changes, preview, then publish your branded site and customer app.
      </p>

      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <a className="btn btn-secondary" href={previewUrl} target="_blank" rel="noreferrer">
          Open customer preview
        </a>
        <button className="btn btn-primary" onClick={() => publishMutation.mutate(!data?.published)}>
          {data?.published ? "Unpublish" : "Publish website"}
        </button>
      </div>

      <div className="creator-split">
        <div>
          <div className="card" style={{ marginBottom: "1rem" }}>
            <h3>Theme</h3>
            <div className="grid-2">
              {Object.values(WEBSITE_THEMES).map((theme) => (
                <button
                  key={theme.id}
                  className="btn btn-secondary"
                  style={{
                    outline: data?.business.themeId === theme.id ? "2px solid var(--brand, #0f766e)" : undefined
                  }}
                  onClick={() => themeMutation.mutate(theme.id)}
                >
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginBottom: "1rem" }}>
            <h3>Sections</h3>
            {sections.map((section) => (
              <div className="section-editor-row" key={section.type}>
                <span>
                  {section.type} · order {section.sortOrder}
                </span>
                <button
                  className="btn btn-secondary"
                  onClick={() =>
                    sectionMutation.mutate({ type: section.type, enabled: !section.enabled })
                  }
                >
                  {section.enabled ? "Disable" : "Enable"}
                </button>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginBottom: "1rem" }}>
            <h3>Ask AI to edit</h3>
            <textarea
              className="textarea"
              rows={3}
              value={assistantMessage}
              onChange={(e) => setAssistantMessage(e.target.value)}
            />
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={runAssistant}>
                Preview AI changes
              </button>
              {assistantResult?.requiresApproval && (
                <button className="btn btn-secondary" onClick={applyAssistant}>
                  Approve changes
                </button>
              )}
            </div>
            {assistantResult && (
              <div style={{ marginTop: "0.75rem" }}>
                <p>{assistantResult.assistantMessage}</p>
                {assistantResult.preview?.affectedSections && (
                  <p className="muted">
                    Affected: {assistantResult.preview.affectedSections.join(", ")}
                    {assistantResult.preview.affectsBookings ? " · May affect booking options" : ""}
                  </p>
                )}
              </div>
            )}
            {error && <p className="error">{error}</p>}
          </div>

          <div className="card">
            <h3>Version history</h3>
            {(revisions ?? []).length === 0 && <p className="muted">No revisions yet.</p>}
            {(revisions ?? []).map((revision) => (
              <div className="section-editor-row" key={revision.id}>
                <div>
                  <strong>{revision.label ?? revision.source}</strong>
                  <div className="muted">{new Date(revision.createdAt).toLocaleString()}</div>
                </div>
                <button className="btn btn-secondary" onClick={() => restoreMutation.mutate(revision.id)}>
                  Restore
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <strong>Preview</strong>
          <div className="preview-frame" style={{ marginTop: "0.5rem" }}>
            {data ? <SiteRenderer document={data} mode="preview" /> : <p className="container">Loading preview...</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
