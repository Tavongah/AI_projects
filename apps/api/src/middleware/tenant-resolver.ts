import type { NextFunction, Request, Response } from "express";
import { prisma } from "../config/prisma.js";
import { env } from "../config/env.js";

function extractSlugFromHost(host: string): string | null {
  const hostname = host.split(":")[0]?.toLowerCase() ?? "";
  const platformDomain = env.PLATFORM_DOMAIN.toLowerCase();

  if (hostname === platformDomain || hostname === `www.${platformDomain}` || hostname === "localhost") {
    return null;
  }

  if (hostname.endsWith(`.${platformDomain}`)) {
    const slug = hostname.slice(0, -(platformDomain.length + 1));
    if (slug && !slug.includes(".")) {
      return slug;
    }
  }

  // Dev: slug.localhost
  if (hostname.endsWith(".localhost")) {
    return hostname.replace(".localhost", "");
  }

  return null;
}

export async function resolveTenant(req: Request, res: Response, next: NextFunction): Promise<void> {
  const overrideSlug = req.header("x-tenant-slug") ?? (typeof req.query.tenant === "string" ? req.query.tenant : null);
  const slug = overrideSlug ?? extractSlugFromHost(req.hostname);

  if (!slug) {
    next();
    return;
  }

  const business = await prisma.business.findFirst({
    where: {
      OR: [{ slug }, { customDomain: req.hostname.split(":")[0] }]
    },
    select: {
      id: true,
      slug: true,
      name: true,
      websiteStatus: true,
      brandPrimaryColor: true,
      brandSecondaryColor: true,
      logoUrl: true,
      themeId: true
    }
  });

  if (!business) {
    res.status(404).json({ error: "BUSINESS_NOT_FOUND", message: "This business website is not available." });
    return;
  }

  req.tenant = {
    businessId: business.id,
    slug: business.slug,
    name: business.name,
    websiteStatus: business.websiteStatus,
    branding: {
      primaryColor: business.brandPrimaryColor,
      secondaryColor: business.brandSecondaryColor,
      logoUrl: business.logoUrl,
      themeId: business.themeId
    }
  };

  next();
}

export function requirePublishedTenant(req: Request, res: Response, next: NextFunction): void {
  if (!req.tenant) {
    res.status(400).json({ error: "TENANT_REQUIRED" });
    return;
  }

  if (req.tenant.websiteStatus !== "PUBLISHED") {
    res.status(503).json({
      error: "WEBSITE_UNAVAILABLE",
      message: "This website is not published yet."
    });
    return;
  }

  next();
}
