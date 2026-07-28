import { useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useActiveBusiness } from "../../hooks/useActiveBusiness";
import { api } from "../../lib/api";
import { SiteRenderer, type SiteDocumentView } from "../../components/site/SiteRenderer";

type ChatTurn = { role: "user" | "assistant"; content: string };

type OnboardingResult = {
  extracted: Record<string, unknown>;
  patches: unknown[];
  assistantMessage: string;
  followUpQuestion?: string;
  stage?: string;
  preview?: {
    summary?: string;
    affectedSections?: string[];
    affectsBookings?: boolean;
  };
  document?: SiteDocumentView;
};

export function OnboardingPage() {
  const { businessId, business, isLoading } = useActiveBusiness();
  const [message, setMessage] = useState(
    "I run a premium residential cleaning business. We offer weekly cleaning, deep cleaning and move-out cleaning. I want an elegant website with online booking."
  );
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [result, setResult] = useState<OnboardingResult | null>(null);
  const [document, setDocument] = useState<SiteDocumentView | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const previewDoc = useMemo(() => {
    if (result?.extracted && business) {
      const extracted = result.extracted as {
        businessName?: string;
        brandPrimaryColor?: string;
        brandSecondaryColor?: string;
        brandTone?: string;
        heroHeadline?: string;
        heroSubheadline?: string;
        heroCtaText?: string;
        aboutContent?: string;
        services?: Array<{
          name: string;
          description?: string;
          pricingType?: string;
          priceCents?: number | null;
        }>;
        serviceAreas?: string[];
        faqs?: Array<{ question: string; answer: string }>;
        country?: string;
      };
      return {
        business: {
          name: extracted.businessName ?? business.name,
          brandPrimaryColor: extracted.brandPrimaryColor ?? "#0f766e",
          brandSecondaryColor: extracted.brandSecondaryColor,
          heroHeadline: extracted.heroHeadline,
          heroSubheadline: extracted.heroSubheadline,
          heroCtaText: extracted.heroCtaText,
          aboutContent: extracted.aboutContent,
          themeId: /premium|elegant|black|gold/i.test(JSON.stringify(extracted.brandTone ?? ""))
            ? "PREMIUM"
            : "CLEAN_MODERN",
          layoutFamily: "EDITORIAL",
          heroVariant: "SPLIT",
          currency: extracted.country === "GB" ? "GBP" : "USD",
          locale: extracted.country === "GB" ? "en-GB" : "en-US"
        },
        sections: [
          {
            type: "HERO",
            enabled: true,
            sortOrder: 1,
            content: {
              headline: extracted.heroHeadline,
              subheadline: extracted.heroSubheadline,
              ctaText: extracted.heroCtaText
            }
          },
          {
            type: "ABOUT",
            enabled: true,
            sortOrder: 2,
            content: { title: "About us", body: extracted.aboutContent }
          },
          {
            type: "SERVICES",
            enabled: true,
            sortOrder: 3,
            content: { title: "Services" }
          },
          {
            type: "PRICING",
            enabled: true,
            sortOrder: 4,
            content: { title: "Pricing" }
          },
          {
            type: "SERVICE_AREAS",
            enabled: true,
            sortOrder: 5,
            content: { title: "Service areas" }
          },
          {
            type: "FAQ",
            enabled: true,
            sortOrder: 6,
            content: { title: "FAQ", items: extracted.faqs ?? [] }
          },
          {
            type: "TESTIMONIALS",
            enabled: true,
            sortOrder: 7,
            content: {
              title: "What clients say",
              items: [{ name: "Jordan", quote: "Easy booking and a polished experience.", role: "Client" }]
            }
          },
          {
            type: "BOOKING_CTA",
            enabled: true,
            sortOrder: 8,
            content: {
              title: "Ready to get started?",
              ctaText: extracted.heroCtaText ?? "Book now"
            }
          },
          {
            type: "CONTACT",
            enabled: true,
            sortOrder: 9,
            content: { title: "Contact" }
          }
        ],
        services: (extracted.services ?? []).map((service, index) => ({
          id: `preview-${index}`,
          name: service.name,
          description: service.description,
          pricingType: service.pricingType,
          priceCents: service.priceCents
        })),
        serviceAreas: (extracted.serviceAreas ?? []).map((name, index) => ({
          id: `area-${index}`,
          name
        }))
      } satisfies SiteDocumentView;
    }
    if (document) return document;
    if (!business) return null;
    return {
      business: {
        name: business.name,
        brandPrimaryColor: "#0f766e",
        heroHeadline: "Your website starts here",
        heroSubheadline: "Describe the business — AI drafts branding, pages and booking.",
        heroCtaText: "Book now",
        themeId: "CLEAN_MODERN",
        layoutFamily: "CLASSIC",
        heroVariant: "CENTERED",
        currency: "USD",
        locale: "en-US"
      },
      sections: [
        {
          type: "HERO",
          enabled: true,
          sortOrder: 1,
          content: {
            headline: "Your website starts here",
            subheadline: "Describe the business — AI drafts branding, pages and booking.",
            ctaText: "Book now"
          }
        },
        {
          type: "ABOUT",
          enabled: true,
          sortOrder: 2,
          content: { title: "About", body: "Preview updates as you chat with the AI builder." }
        },
        {
          type: "SERVICES",
          enabled: true,
          sortOrder: 3,
          content: { title: "Services" }
        },
        {
          type: "BOOKING_CTA",
          enabled: true,
          sortOrder: 4,
          content: { title: "Book online", ctaText: "Book now" }
        }
      ],
      services: [],
      serviceAreas: []
    } satisfies SiteDocumentView;
  }, [business, document, result]);

  if (isLoading) return <p className="container">Loading...</p>;
  if (!businessId) return <Navigate to="/register" replace />;

  async function sendChat() {
    if (!message.trim()) return;
    setError("");
    const userMessage = message.trim();
    setTurns((prev) => [...prev, { role: "user", content: userMessage }]);
    setMessage("");
    try {
      const response = await api<OnboardingResult>(
        `/platform/businesses/${businessId}/ai/onboarding/chat`,
        { method: "POST", body: JSON.stringify({ message: userMessage }) }
      );
      setResult(response);
      setTurns((prev) => [...prev, { role: "assistant", content: response.assistantMessage }]);
      if (response.document) {
        // Optimistic local merge: show current doc until apply; keep baseline site
        setDocument(response.document);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI request failed");
    }
  }

  async function applyExtraction() {
    if (!result) return;
    setSaving(true);
    setError("");
    try {
      const saved = await api<SiteDocumentView>(`/platform/businesses/${businessId}/ai/onboarding/apply`, {
        method: "POST",
        body: JSON.stringify({
          patches: result.patches,
          extracted: result.extracted
        })
      });
      setDocument(saved);
      setTurns((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Website draft saved. You can keep chatting for changes, then publish from Website."
        }
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save draft");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container" style={{ paddingTop: "1.25rem", paddingBottom: "2rem" }}>
      <div style={{ marginBottom: "1rem" }}>
        <h1 style={{ fontFamily: "Fraunces, Georgia, serif", marginBottom: 4 }}>Create with AI</h1>
        <p className="muted" style={{ marginTop: 0 }}>
          Describe the business. Watch the website draft take shape — no design or developer work required.
        </p>
      </div>

      <div className="creator-split">
        <div className="card chat-pane">
          <h3 style={{ marginTop: 0 }}>Conversation</h3>
          {turns.length === 0 && (
            <div className="chat-bubble assistant">
              Tell me about the business you want to run — industry, city, services, and the feel of the brand.
            </div>
          )}
          {turns.map((turn, index) => (
            <div key={`${turn.role}-${index}`} className={`chat-bubble ${turn.role === "assistant" ? "assistant" : ""}`}>
              <strong>{turn.role === "user" ? "You" : "AI"}</strong>
              <p style={{ margin: "0.35rem 0 0" }}>{turn.content}</p>
            </div>
          ))}

          {result?.preview && (
            <div className="card" style={{ background: "#fffbeb", marginBottom: "0.75rem" }}>
              <strong>Before applying</strong>
              <p style={{ marginBottom: 0 }}>{result.preview.summary}</p>
              {result.preview.affectedSections && (
                <p className="muted">Sections: {result.preview.affectedSections.join(", ")}</p>
              )}
            </div>
          )}

          <textarea
            className="textarea"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your business..."
          />
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
            <button className="btn btn-primary" onClick={sendChat}>
              Generate draft
            </button>
            {result && (
              <button className="btn btn-secondary" onClick={applyExtraction} disabled={saving}>
                {saving ? "Saving..." : "Approve & save"}
              </button>
            )}
            <Link className="btn btn-secondary" to="/website">
              Open editor
            </Link>
          </div>
          {result?.followUpQuestion && (
            <p className="muted" style={{ marginTop: "0.75rem" }}>
              Next: {result.followUpQuestion}
            </p>
          )}
          {error && <p className="error">{error}</p>}
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
            <strong>Live website preview</strong>
            <span className="badge">{result?.stage ?? "draft"}</span>
          </div>
          <div className="preview-frame">
            {previewDoc ? <SiteRenderer document={previewDoc} mode="preview" /> : <p className="container">Preparing preview...</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
