import {
  BusinessPolicyType,
  HeroVariant,
  LayoutFamily,
  WebsiteSectionType,
  WebsiteStatus,
  WebsiteThemeId,
  type Prisma
} from "@prisma/client";
import {
  getIndustryConfig,
  getLocaleProfile,
  getWebsiteTheme,
  parseSectionContent,
  safeParseSectionContent,
  websitePatchesSchema,
  websiteSectionUpdateSchema,
  type SectionType,
  type WebsitePatch,
  type WebsitePatchesInput
} from "@gigflow/shared";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../lib/errors.js";

export type WebsiteDocument = {
  business: {
    id: string;
    name: string;
    slug: string;
    industry: string;
    description: string | null;
    phoneNumber: string | null;
    email: string | null;
    addressLine1: string | null;
    city: string | null;
    region: string | null;
    postalCode: string | null;
    country: string;
    timezone: string;
    currency: string;
    locale: string;
    brandPrimaryColor: string;
    brandSecondaryColor: string;
    brandTone: string | null;
    logoUrl: string | null;
    heroHeadline: string | null;
    heroSubheadline: string | null;
    heroCtaText: string;
    aboutContent: string | null;
    themeId: string;
    layoutFamily: string;
    heroVariant: string;
    websiteStatus: string;
    businessHours: unknown;
    customDomain: string | null;
  };
  theme: ReturnType<typeof getWebsiteTheme>;
  locale: ReturnType<typeof getLocaleProfile>;
  industry: ReturnType<typeof getIndustryConfig>;
  sections: Array<{
    id: string;
    type: string;
    enabled: boolean;
    sortOrder: number;
    content: Record<string, unknown>;
  }>;
  services: Array<{
    id: string;
    name: string;
    description: string | null;
    pricingType: string;
    priceCents: number | null;
    durationMinutes: number | null;
    imageUrl: string | null;
    isBookable: boolean;
    sortOrder: number;
  }>;
  serviceAreas: Array<{ id: string; name: string }>;
  policies: Array<{ id: string; type: string; title: string; content: string }>;
  reviews: Array<{
    id: string;
    rating: number;
    comment: string | null;
    clientName: string;
  }>;
  published: boolean;
};

function normalizeSectionContent(type: string, content: unknown): Record<string, unknown> {
  const parsed = safeParseSectionContent(type as SectionType, content);
  if (parsed.success) return parsed.data as Record<string, unknown>;
  return (content && typeof content === "object" ? content : {}) as Record<string, unknown>;
}

export async function getWebsiteDocument(
  businessId: string,
  options: { includeDisabledSections?: boolean } = {}
): Promise<WebsiteDocument> {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    include: {
      services: { where: { isArchived: false }, orderBy: { sortOrder: "asc" } },
      serviceAreas: true,
      websiteSections: {
        where: options.includeDisabledSections ? undefined : { enabled: true },
        orderBy: { sortOrder: "asc" }
      },
      policies: true,
      reviews: {
        where: { flagged: false },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { client: { include: { user: { select: { fullName: true } } } } }
      }
    }
  });

  return {
    business: {
      id: business.id,
      name: business.name,
      slug: business.slug,
      industry: business.industry,
      description: business.description,
      phoneNumber: business.phoneNumber,
      email: business.email,
      addressLine1: business.addressLine1,
      city: business.city,
      region: business.region,
      postalCode: business.postalCode,
      country: business.country,
      timezone: business.timezone,
      currency: business.currency,
      locale: business.locale,
      brandPrimaryColor: business.brandPrimaryColor,
      brandSecondaryColor: business.brandSecondaryColor,
      brandTone: business.brandTone,
      logoUrl: business.logoUrl,
      heroHeadline: business.heroHeadline,
      heroSubheadline: business.heroSubheadline,
      heroCtaText: business.heroCtaText,
      aboutContent: business.aboutContent,
      themeId: business.themeId,
      layoutFamily: business.layoutFamily,
      heroVariant: business.heroVariant,
      websiteStatus: business.websiteStatus,
      businessHours: business.businessHours,
      customDomain: business.customDomain
    },
    theme: getWebsiteTheme(business.themeId),
    locale: getLocaleProfile(business.country),
    industry: getIndustryConfig(business.industry),
    sections: business.websiteSections.map((section) => ({
      id: section.id,
      type: section.type,
      enabled: section.enabled,
      sortOrder: section.sortOrder,
      content: normalizeSectionContent(section.type, section.content)
    })),
    services: business.services.map((service) => ({
      id: service.id,
      name: service.name,
      description: service.description,
      pricingType: service.pricingType,
      priceCents: service.priceCents,
      durationMinutes: service.durationMinutes,
      imageUrl: service.imageUrl,
      isBookable: service.isBookable,
      sortOrder: service.sortOrder
    })),
    serviceAreas: business.serviceAreas.map((area) => ({ id: area.id, name: area.name })),
    policies: business.policies.map((policy) => ({
      id: policy.id,
      type: policy.type,
      title: policy.title,
      content: policy.content
    })),
    reviews: business.reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      clientName: review.client.user.fullName
    })),
    published: business.websiteStatus === WebsiteStatus.PUBLISHED
  };
}

export async function saveWebsiteRevision(params: {
  businessId: string;
  source: string;
  label?: string;
  createdBy?: string;
}) {
  const document = await getWebsiteDocument(params.businessId, { includeDisabledSections: true });
  return prisma.websiteRevision.create({
    data: {
      businessId: params.businessId,
      source: params.source,
      label: params.label,
      createdBy: params.createdBy,
      snapshot: document as unknown as Prisma.InputJsonValue
    }
  });
}

export async function listWebsiteRevisions(businessId: string, take = 20) {
  return prisma.websiteRevision.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      source: true,
      label: true,
      createdBy: true,
      createdAt: true
    }
  });
}

export async function restoreWebsiteRevision(
  businessId: string,
  revisionId: string,
  userId: string
) {
  const revision = await prisma.websiteRevision.findFirst({
    where: { id: revisionId, businessId }
  });
  if (!revision) {
    throw new AppError("NOT_FOUND", 404, "REVISION_NOT_FOUND");
  }

  const snapshot = revision.snapshot as WebsiteDocument;
  await saveWebsiteRevision({
    businessId,
    source: "pre_restore",
    label: `Before restore ${revisionId}`,
    createdBy: userId
  });

  await applyWebsitePatches(
    businessId,
    userId,
    {
      patches: documentToRestorePatches(snapshot),
      summary: `Restored revision ${revisionId}`
    },
    { skipRevision: true }
  );

  await saveWebsiteRevision({
    businessId,
    source: "restore",
    label: `Restored ${revisionId}`,
    createdBy: userId
  });

  return getWebsiteDocument(businessId, { includeDisabledSections: true });
}

function documentToRestorePatches(doc: WebsiteDocument): WebsitePatch[] {
  const patches: WebsitePatch[] = [
    {
      op: "setProfile",
      businessName: doc.business.name,
      description: doc.business.description ?? undefined,
      phoneNumber: doc.business.phoneNumber ?? undefined,
      email: doc.business.email ?? undefined,
      addressLine1: doc.business.addressLine1 ?? undefined,
      city: doc.business.city ?? undefined,
      region: doc.business.region ?? undefined,
      postalCode: doc.business.postalCode ?? undefined,
      country: doc.business.country
    },
    {
      op: "setBrand",
      brandPrimaryColor: doc.business.brandPrimaryColor,
      brandSecondaryColor: doc.business.brandSecondaryColor,
      brandTone: doc.business.brandTone ?? undefined,
      logoUrl: doc.business.logoUrl
    },
    {
      op: "setTheme",
      themeId: doc.business.themeId as "CLEAN_MODERN" | "PREMIUM" | "MINIMAL" | "BOLD",
      layoutFamily: doc.business.layoutFamily as "CLASSIC" | "EDITORIAL" | "BOLD_SPLIT" | "MINIMAL_STACK",
      heroVariant: doc.business.heroVariant as "CENTERED" | "SPLIT" | "OVERLAY" | "MINIMAL"
    },
    {
      op: "setHero",
      heroHeadline: doc.business.heroHeadline ?? undefined,
      heroSubheadline: doc.business.heroSubheadline ?? undefined,
      heroCtaText: doc.business.heroCtaText,
      aboutContent: doc.business.aboutContent ?? undefined
    },
    {
      op: "reorderSections",
      order: doc.sections.map((s) => s.type as SectionType)
    }
  ];

  if (doc.services.length > 0) {
    patches.push({
      op: "replaceServices",
      services: doc.services.map((s) => ({
        name: s.name,
        description: s.description ?? undefined,
        pricingType: s.pricingType as "FIXED" | "HOURLY" | "STARTING_AT" | "QUOTE_REQUIRED",
        priceCents: s.priceCents,
        durationMinutes: s.durationMinutes
      }))
    });
  }

  if (doc.serviceAreas.length > 0) {
    patches.push({
      op: "replaceServiceAreas",
      areas: doc.serviceAreas.map((a) => a.name)
    });
  }

  for (const section of doc.sections) {
    patches.push({
      op: "updateSection",
      type: section.type as SectionType,
      enabled: section.enabled,
      sortOrder: section.sortOrder,
      content: section.content
    });
  }

  return patches;
}

async function applySinglePatch(tx: Prisma.TransactionClient, businessId: string, patch: WebsitePatch) {
  switch (patch.op) {
    case "setBrand": {
      await tx.business.update({
        where: { id: businessId },
        data: {
          brandPrimaryColor: patch.brandPrimaryColor,
          brandSecondaryColor: patch.brandSecondaryColor,
          brandTone: patch.brandTone,
          logoUrl: patch.logoUrl === undefined ? undefined : patch.logoUrl
        }
      });
      break;
    }
    case "setTheme": {
      await tx.business.update({
        where: { id: businessId },
        data: {
          themeId: patch.themeId as WebsiteThemeId,
          layoutFamily: (patch.layoutFamily as LayoutFamily | undefined) ?? undefined,
          heroVariant: (patch.heroVariant as HeroVariant | undefined) ?? undefined
        }
      });
      break;
    }
    case "setProfile": {
      await tx.business.update({
        where: { id: businessId },
        data: {
          name: patch.businessName,
          description: patch.description,
          phoneNumber: patch.phoneNumber,
          email: patch.email,
          addressLine1: patch.addressLine1,
          city: patch.city,
          region: patch.region,
          postalCode: patch.postalCode,
          country: patch.country,
          industry: patch.industry as never
        }
      });
      if (patch.country) {
        const locale = getLocaleProfile(patch.country);
        await tx.business.update({
          where: { id: businessId },
          data: {
            currency: locale.currency,
            locale: locale.locale,
            timezone: locale.timezone
          }
        });
      }
      break;
    }
    case "setHero": {
      await tx.business.update({
        where: { id: businessId },
        data: {
          heroHeadline: patch.heroHeadline,
          heroSubheadline: patch.heroSubheadline,
          heroCtaText: patch.heroCtaText,
          aboutContent: patch.aboutContent
        }
      });
      const heroContent = parseSectionContent("HERO", {
        headline: patch.heroHeadline,
        subheadline: patch.heroSubheadline,
        ctaText: patch.heroCtaText
      });
      const aboutContent = parseSectionContent("ABOUT", {
        title: "About us",
        body: patch.aboutContent
      });
      await tx.websiteSection.updateMany({
        where: { businessId, type: WebsiteSectionType.HERO },
        data: { content: heroContent }
      });
      await tx.websiteSection.updateMany({
        where: { businessId, type: WebsiteSectionType.ABOUT },
        data: { content: aboutContent }
      });
      break;
    }
    case "updateSection": {
      const data: Prisma.WebsiteSectionUpdateInput = {};
      if (patch.enabled !== undefined) data.enabled = patch.enabled;
      if (patch.sortOrder !== undefined) data.sortOrder = patch.sortOrder;
      if (patch.content !== undefined) {
        data.content = parseSectionContent(patch.type as SectionType, patch.content);
      }
      await tx.websiteSection.update({
        where: { businessId_type: { businessId, type: patch.type as WebsiteSectionType } },
        data
      });
      break;
    }
    case "reorderSections": {
      for (const [index, type] of patch.order.entries()) {
        await tx.websiteSection.updateMany({
          where: { businessId, type: type as WebsiteSectionType },
          data: { sortOrder: index }
        });
      }
      break;
    }
    case "replaceServices": {
      await tx.service.deleteMany({ where: { businessId } });
      for (const [index, svc] of patch.services.entries()) {
        await tx.service.create({
          data: {
            businessId,
            name: svc.name,
            description: svc.description,
            pricingType: svc.pricingType,
            priceCents: svc.priceCents,
            durationMinutes: svc.durationMinutes,
            sortOrder: index
          }
        });
      }
      break;
    }
    case "replaceServiceAreas": {
      await tx.serviceArea.deleteMany({ where: { businessId } });
      for (const name of patch.areas) {
        await tx.serviceArea.create({ data: { businessId, name } });
      }
      break;
    }
    case "setFaqs": {
      const content = parseSectionContent("FAQ", { title: "Frequently asked questions", items: patch.items });
      await tx.websiteSection.update({
        where: { businessId_type: { businessId, type: WebsiteSectionType.FAQ } },
        data: { content, enabled: true }
      });
      break;
    }
    case "setPolicy": {
      await tx.businessPolicy.upsert({
        where: {
          businessId_type: {
            businessId,
            type: patch.type as BusinessPolicyType
          }
        },
        create: {
          businessId,
          type: patch.type as BusinessPolicyType,
          title: patch.title ?? `${patch.type[0]}${patch.type.slice(1).toLowerCase()} Policy`,
          content: patch.content
        },
        update: {
          title: patch.title,
          content: patch.content
        }
      });
      break;
    }
    case "setBusinessHours": {
      await tx.business.update({
        where: { id: businessId },
        data: { businessHours: patch.businessHours }
      });
      break;
    }
    default:
      break;
  }
}

export async function applyWebsitePatches(
  businessId: string,
  userId: string,
  rawInput: unknown,
  options: { skipRevision?: boolean; source?: string } = {}
) {
  const parsed: WebsitePatchesInput = websitePatchesSchema.parse(rawInput);

  await prisma.businessMembership.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  if (!options.skipRevision) {
    await saveWebsiteRevision({
      businessId,
      source: options.source ?? "ai_apply",
      label: parsed.summary,
      createdBy: userId
    });
  }

  await prisma.$transaction(async (tx) => {
    for (const patch of parsed.patches) {
      await applySinglePatch(tx, businessId, patch);
    }
  });

  return getWebsiteDocument(businessId, { includeDisabledSections: true });
}

export async function updateWebsiteSection(
  businessId: string,
  sectionType: string,
  rawInput: unknown,
  userId: string
) {
  const parsed = websiteSectionUpdateSchema.parse(rawInput);
  await prisma.businessMembership.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  const content =
    parsed.content !== undefined
      ? parseSectionContent(sectionType as SectionType, parsed.content)
      : undefined;

  const section = await prisma.websiteSection.update({
    where: {
      businessId_type: { businessId, type: sectionType as WebsiteSectionType }
    },
    data: {
      enabled: parsed.enabled,
      sortOrder: parsed.sortOrder,
      content
    }
  });

  return section;
}

/** Seed section content from industry config + business fields. */
export function buildDefaultSectionContent(params: {
  industry: string;
  businessName: string;
  heroHeadline?: string | null;
  heroSubheadline?: string | null;
  heroCtaText?: string | null;
  aboutContent?: string | null;
  country?: string | null;
}) {
  const industry = getIndustryConfig(params.industry);
  const locale = getLocaleProfile(params.country);
  return {
    HEADER: { tagline: industry.tagline, showCta: true },
    HERO: {
      headline: params.heroHeadline ?? industry.heroHeadline,
      subheadline: params.heroSubheadline ?? industry.heroSubheadline,
      ctaText: params.heroCtaText ?? industry.heroCtaText,
      imageHint: `${industry.label} business atmosphere`
    },
    ABOUT: {
      title: `About ${params.businessName}`,
      body: params.aboutContent ?? industry.aboutSeed,
      highlights: industry.intakeHints.slice(0, 3)
    },
    SERVICES: { title: "Services", intro: "Choose the option that fits your needs.", layout: "grid" },
    PRICING: {
      title: "Pricing",
      intro: "Transparent options — request a quote when you need something custom.",
      note: `Prices shown in ${locale.currency}.`
    },
    SERVICE_AREAS: { title: "Service areas", intro: "We proudly serve nearby communities." },
    GALLERY: { title: "Our work", items: [] },
    TESTIMONIALS: {
      title: "What clients say",
      items: [
        {
          name: "Alex M.",
          quote: "Professional, on time, and easy to book online.",
          role: "Local client"
        }
      ]
    },
    FAQ: { title: "Frequently asked questions", items: industry.suggestedFaqs },
    BOOKING_CTA: {
      title: "Ready to get started?",
      body: "Book online in a few minutes — we will confirm shortly.",
      ctaText: industry.heroCtaText
    },
    CONTACT: {
      title: "Contact",
      body: "Questions? Send a message and we will get back to you.",
      showForm: true
    },
    FOOTER: {
      blurb: `${params.businessName} — powered by your own branded website.`,
      showPolicies: true
    }
  } as const;
}
