import { useOutletContext } from "react-router-dom";
import { SiteRenderer, type SiteDocumentView } from "../../components/site/SiteRenderer";

interface SiteContext {
  site?: SiteDocumentView;
  primary?: string;
}

export function PublicHomePage() {
  const { site } = useOutletContext<SiteContext>();

  if (!site?.business) {
    return <p className="container">Loading website...</p>;
  }

  return <SiteRenderer document={site} />;
}
