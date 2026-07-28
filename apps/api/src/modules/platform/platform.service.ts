import {
  BusinessIndustry,
  BusinessMembershipRole,
  BusinessPolicyType,
  HeroVariant,
  LayoutFamily,
  UserRole,
  WebsiteSectionType,
  WebsiteStatus,
  WebsiteThemeId
} from "@prisma/client";
import {
  DEFAULT_WEBSITE_SECTIONS,
  getIndustryConfig,
  getLocaleProfile,
  platformRegisterSchema,
  businessUpdateSchema,
  type PlatformRegisterInput,
  type BusinessUpdateInput
} from "@gigflow/shared";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../lib/errors.js";
import { hashPassword } from "../../lib/password.js";
import { issueToken, sanitizeUser } from "../auth/auth.service.js";
import { writeAuditLog } from "../../middleware/tenant-auth.js";
import { buildDefaultSectionContent } from "../website/website.document.js";

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = slugify(base);
  if (!slug) slug = "business";
  let candidate = slug;
  let i = 1;
  while (await prisma.business.findUnique({ where: { slug: candidate } })) {
    candidate = `${slug}-${i++}`;
  }
  return candidate;
}

const DEFAULT_HOURS = {
  monday: { open: "09:00", close: "17:00", closed: false },
  tuesday: { open: "09:00", close: "17:00", closed: false },
  wednesday: { open: "09:00", close: "17:00", closed: false },
  thursday: { open: "09:00", close: "17:00", closed: false },
  friday: { open: "09:00", close: "17:00", closed: false },
  saturday: { open: "10:00", close: "14:00", closed: false },
  sunday: { open: "00:00", close: "00:00", closed: true }
};

export async function registerPlatformOwner(input: PlatformRegisterInput) {
  const parsed = platformRegisterSchema.parse(input);
  const email = parsed.ownerEmail.toLowerCase();
  const industry = getIndustryConfig(parsed.industry);
  const locale = getLocaleProfile(parsed.country);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError("EMAIL_IN_USE", 409, "EMAIL_IN_USE");
  }

  const slug = await uniqueSlug(parsed.businessName);
  const passwordHash = await hashPassword(parsed.password);
  const sectionDefaults = buildDefaultSectionContent({
    industry: parsed.industry,
    businessName: parsed.businessName.trim(),
    heroHeadline: industry.heroHeadline,
    heroSubheadline: industry.heroSubheadline,
    heroCtaText: industry.heroCtaText,
    aboutContent: `${parsed.businessName.trim()} — ${industry.aboutSeed}`,
    country: locale.country
  });

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        fullName: parsed.ownerName.trim(),
        phoneNumber: parsed.phoneNumber,
        passwordHash,
        roles: [UserRole.BUSINESS_OWNER],
        defaultRole: UserRole.BUSINESS_OWNER,
        profileCompleted: true,
        country: locale.country
      }
    });

    const business = await tx.business.create({
      data: {
        name: parsed.businessName.trim(),
        slug,
        industry: parsed.industry as BusinessIndustry,
        phoneNumber: parsed.phoneNumber,
        email,
        country: locale.country,
        currency: locale.currency,
        locale: locale.locale,
        timezone: locale.timezone,
        ownerId: user.id,
        websiteStatus: WebsiteStatus.DRAFT,
        themeId: industry.defaultThemeId as WebsiteThemeId,
        layoutFamily: industry.layoutFamily as LayoutFamily,
        heroVariant: industry.heroVariant as HeroVariant,
        brandPrimaryColor: industry.defaultBrandPrimary,
        brandSecondaryColor: industry.defaultBrandSecondary,
        brandTone: industry.brandTone,
        businessHours: DEFAULT_HOURS,
        heroHeadline: industry.heroHeadline,
        heroSubheadline: industry.heroSubheadline,
        heroCtaText: industry.heroCtaText,
        aboutContent: `${parsed.businessName.trim()} — ${industry.aboutSeed}`
      }
    });

    await tx.businessMembership.create({
      data: {
        businessId: business.id,
        userId: user.id,
        role: BusinessMembershipRole.OWNER
      }
    });

    await tx.subscription.create({
      data: { businessId: business.id }
    });

    for (const section of DEFAULT_WEBSITE_SECTIONS) {
      const enabledExtra = industry.enabledExtraSections as readonly string[];
      let enabled = section.enabled;
      if (section.type === "GALLERY") enabled = enabledExtra.includes("GALLERY");
      if (section.type === "PRICING") enabled = enabledExtra.includes("PRICING") || section.enabled;
      if (section.type === "TESTIMONIALS") {
        enabled = enabledExtra.includes("TESTIMONIALS") || section.enabled;
      }

      await tx.websiteSection.create({
        data: {
          businessId: business.id,
          type: section.type as WebsiteSectionType,
          enabled,
          sortOrder: section.sortOrder,
          content: sectionDefaults[section.type as keyof typeof sectionDefaults] ?? {}
        }
      });
    }

    for (const [index, svc] of industry.suggestedServices.entries()) {
      await tx.service.create({
        data: {
          businessId: business.id,
          name: svc.name,
          description: svc.description,
          pricingType: svc.pricingType,
          priceCents: svc.priceCents,
          durationMinutes: svc.durationMinutes,
          sortOrder: index
        }
      });
    }

    await tx.businessPolicy.create({
      data: {
        businessId: business.id,
        type: BusinessPolicyType.CANCELLATION,
        title: "Cancellation Policy",
        content: "Please provide at least 24 hours notice to cancel or reschedule."
      }
    });

    return { user, business };
  });

  await writeAuditLog({
    actorId: result.user.id,
    businessId: result.business.id,
    action: "BUSINESS_REGISTERED",
    entity: "Business",
    entityId: result.business.id
  });

  const token = issueToken(result.user);
  return {
    token,
    user: sanitizeUser(result.user),
    business: result.business
  };
}

export async function getBusinessForOwner(userId: string, businessId: string) {
  const membership = await prisma.businessMembership.findUnique({
    where: { businessId_userId: { businessId, userId } }
  });
  if (!membership) {
    throw new AppError("FORBIDDEN", 403, "FORBIDDEN");
  }

  return prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    include: {
      services: { where: { isArchived: false }, orderBy: { sortOrder: "asc" } },
      serviceAreas: true,
      websiteSections: { orderBy: { sortOrder: "asc" } },
      policies: true,
      subscription: true,
      _count: { select: { clients: true, bookings: true } }
    }
  });
}

export async function listBusinessesForUser(userId: string) {
  const memberships = await prisma.businessMembership.findMany({
    where: { userId },
    include: { business: true }
  });
  return memberships.map((m) => ({ ...m.business, membershipRole: m.role }));
}

export async function updateBusiness(businessId: string, userId: string, input: BusinessUpdateInput) {
  const parsed = businessUpdateSchema.parse(input);
  await prisma.businessMembership.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  const data = { ...parsed } as BusinessUpdateInput & {
    currency?: string;
    locale?: string;
    timezone?: string;
  };

  if (parsed.country) {
    const locale = getLocaleProfile(parsed.country);
    data.currency = parsed.currency ?? locale.currency;
    data.locale = parsed.locale ?? locale.locale;
    data.timezone = parsed.timezone ?? locale.timezone;
  }

  const business = await prisma.business.update({
    where: { id: businessId },
    data
  });

  await writeAuditLog({
    actorId: userId,
    businessId,
    action: "BUSINESS_UPDATED",
    entity: "Business",
    entityId: businessId,
    metadata: { fields: Object.keys(parsed) }
  });

  return business;
}

export async function getOwnerDashboard(businessId: string, userId: string) {
  await prisma.businessMembership.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  const [business, upcomingBookings, newRequests, recentBookings, clientCount] = await Promise.all([
    prisma.business.findUniqueOrThrow({ where: { id: businessId } }),
    prisma.booking.count({
      where: {
        businessId,
        status: { in: ["CONFIRMED", "IN_PROGRESS"] },
        scheduledAt: { gte: new Date() }
      }
    }),
    prisma.booking.count({ where: { businessId, status: "REQUESTED" } }),
    prisma.booking.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { service: true, client: { include: { user: { select: { fullName: true, email: true } } } } }
    }),
    prisma.businessClient.count({ where: { businessId, isActive: true } })
  ]);

  const setupSteps = [
    { key: "profile", done: Boolean(business.description && business.phoneNumber) },
    { key: "services", done: (await prisma.service.count({ where: { businessId, isArchived: false } })) > 0 },
    { key: "website", done: business.websiteStatus === "PUBLISHED" },
    { key: "policies", done: (await prisma.businessPolicy.count({ where: { businessId } })) > 0 }
  ];

  return {
    websiteStatus: business.websiteStatus,
    slug: business.slug,
    totalClients: clientCount,
    upcomingBookings,
    newBookingRequests: newRequests,
    recentActivity: recentBookings,
    setupProgress: {
      completed: setupSteps.filter((s) => s.done).length,
      total: setupSteps.length,
      steps: setupSteps
    }
  };
}

export async function exportBusinessData(businessId: string, userId: string, type: "clients" | "services" | "bookings") {
  await prisma.businessMembership.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  if (type === "clients") {
    const clients = await prisma.businessClient.findMany({
      where: { businessId },
      include: { user: { select: { fullName: true, email: true, phoneNumber: true, createdAt: true } } }
    });
    return clients.map((c) => ({
      id: c.id,
      name: c.user.fullName,
      email: c.user.email,
      phone: c.user.phoneNumber,
      active: c.isActive,
      joinedAt: c.createdAt
    }));
  }

  if (type === "services") {
    return prisma.service.findMany({ where: { businessId } });
  }

  const bookings = await prisma.booking.findMany({
    where: { businessId },
    include: {
      service: true,
      client: { include: { user: { select: { fullName: true, email: true } } } }
    },
    orderBy: { scheduledAt: "desc" }
  });

  return bookings.map((b) => ({
    id: b.id,
    status: b.status,
    service: b.service.name,
    client: b.client.user.fullName,
    email: b.client.user.email,
    scheduledAt: b.scheduledAt,
    address: b.formattedAddress ?? `${b.addressLine1}, ${b.city}`,
    estimatedCents: b.estimatedCents
  }));
}

function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]!);
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h];
          const str = val instanceof Date ? val.toISOString() : String(val ?? "");
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
  ];
  return lines.join("\n");
}

export function exportAsCsv(rows: Record<string, unknown>[]): string {
  return toCsv(rows);
}
