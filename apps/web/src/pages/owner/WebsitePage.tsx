import { Navigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { api } from "../../lib/api";

export function WebsitePage() {
  const { businessId, business, isLoading } = useActiveBusiness();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ["website", businessId],
    enabled: Boolean(businessId),
    queryFn: () => api<{ business: Record<string, unknown>; previewUrl: string; published: boolean }>(
      `/platform/businesses/${businessId}/website`
    )
  });

  const publishMutation = useMutation({
    mutationFn: (publish: boolean) =>
      api(`/platform/businesses/${businessId}/website/publish`, {
        method: "POST",
        body: JSON.stringify({ publish })
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["website", businessId] })
  });

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  const previewSlug = business?.slug;
  const previewUrl = previewSlug ? `/?tenant=${previewSlug}` : "#";

  return (
    <div className="container" style={{ paddingTop: "1.5rem" }}>
      <h1>Website</h1>
      <p>Theme: {(data?.business as { themeId?: string })?.themeId ?? "CLEAN_MODERN"}</p>
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        <a className="btn btn-secondary" href={previewUrl} target="_blank" rel="noreferrer">
          Preview website
        </a>
        <button
          className="btn btn-primary"
          onClick={() => publishMutation.mutate(!data?.published)}
        >
          {data?.published ? "Unpublish" : "Publish website"}
        </button>
      </div>
      <div className="card">
        <h3>Sections</h3>
        <ul>
          {((data?.business as { websiteSections?: Array<{ type: string; enabled: boolean }> })?.websiteSections ??
            []
          ).map((section) => (
            <li key={section.type}>
              {section.type} — {section.enabled ? "Enabled" : "Disabled"}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
