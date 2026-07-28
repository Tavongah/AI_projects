import { Link, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getWebsiteTheme } from "@gigflow/shared";
import { api, getTenantSlug } from "../lib/api";

type PublicDocument = {
  business?: {
    name?: string;
    brandPrimaryColor?: string;
    brandSecondaryColor?: string;
    logoUrl?: string | null;
    themeId?: string;
    heroCtaText?: string;
    websiteStatus?: string;
  };
  published?: boolean;
};

export function TenantLayout() {
  const { data: site } = useQuery({
    queryKey: ["public-site"],
    queryFn: () => api<PublicDocument>("/public/preview", {}, { tenant: true, auth: false })
  });

  const business = site?.business;
  const theme = getWebsiteTheme(business?.themeId);
  const primary = business?.brandPrimaryColor ?? "#0f766e";

  return (
    <div
      style={{
        ["--brand" as string]: primary,
        ["--font-heading" as string]: theme.fontHeading,
        ["--font-body" as string]: theme.fontBody,
        fontFamily: theme.fontBody,
        background: theme.surfaceGradient,
        minHeight: "100vh"
      }}
    >
      <nav
        className="nav container"
        style={{
          borderBottomColor: primary,
          borderBottomWidth: 3,
          borderBottomStyle: "solid",
          background: "rgba(255,255,255,0.9)"
        }}
      >
        <Link to="/" style={{ fontWeight: 800, fontFamily: theme.fontHeading }}>
          {business?.logoUrl ? (
            <img src={business.logoUrl} alt={business.name} height={32} />
          ) : (
            business?.name ?? getTenantSlug()
          )}
        </Link>
        <Link to="/book">{business?.heroCtaText ?? "Book"}</Link>
        <Link to="/portal">My account</Link>
        <Link to="/login">Log in</Link>
      </nav>
      <main>
        <Outlet context={{ site, primary }} />
      </main>
    </div>
  );
}
