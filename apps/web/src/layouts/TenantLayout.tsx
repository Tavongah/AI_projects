import { Link, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api, getTenantSlug } from "../lib/api";

export function TenantLayout() {
  const { data: site } = useQuery({
    queryKey: ["public-site"],
    queryFn: () => api<Record<string, unknown>>("/public/preview", {}, { tenant: true, auth: false })
  });

  const business = site as {
    name?: string;
    brandPrimaryColor?: string;
    logoUrl?: string | null;
  } | undefined;

  const primary = business?.brandPrimaryColor ?? "#2563eb";

  return (
    <div style={{ ["--brand" as string]: primary }}>
      <nav
        className="nav container"
        style={{ borderBottomColor: primary, borderBottomWidth: 3, borderBottomStyle: "solid" }}
      >
        <Link to="/" style={{ fontWeight: 800 }}>
          {business?.logoUrl ? (
            <img src={business.logoUrl} alt={business.name} height={32} />
          ) : (
            business?.name ?? getTenantSlug()
          )}
        </Link>
        <Link to="/book">Book a Service</Link>
        <Link to="/portal">My Appointments</Link>
        <Link to="/login">Log in</Link>
      </nav>
      <main>
        <Outlet context={{ site, primary }} />
      </main>
    </div>
  );
}
