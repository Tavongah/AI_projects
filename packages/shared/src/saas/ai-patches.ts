import { z } from "zod";
import { businessIndustries, servicePricingTypes, websiteSectionTypes, websiteThemeIds } from "./schemas.js";
import { layoutFamilies, heroVariants } from "./themes.js";
import { sectionContentSchemas } from "./section-schemas.js";

const servicePatchSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(2000).optional(),
  pricingType: z.enum(servicePricingTypes),
  priceCents: z.number().int().min(0).nullable().optional(),
  durationMinutes: z.number().int().min(15).nullable().optional()
});

/** Discriminated AI / editor patches — validated before any DB write. */
export const websitePatchSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("setBrand"),
    brandPrimaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    brandSecondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    brandTone: z.string().max(200).optional(),
    logoUrl: z.string().url().max(2048).nullable().optional()
  }),
  z.object({
    op: z.literal("setTheme"),
    themeId: z.enum(websiteThemeIds),
    layoutFamily: z.enum(layoutFamilies).optional(),
    heroVariant: z.enum(heroVariants).optional()
  }),
  z.object({
    op: z.literal("setProfile"),
    businessName: z.string().min(2).max(120).optional(),
    description: z.string().max(5000).optional(),
    phoneNumber: z.string().min(7).max(24).optional(),
    email: z.string().email().optional(),
    addressLine1: z.string().max(150).optional(),
    city: z.string().max(80).optional(),
    region: z.string().max(80).optional(),
    postalCode: z.string().max(20).optional(),
    country: z.string().length(2).optional(),
    industry: z.enum(businessIndustries).optional()
  }),
  z.object({
    op: z.literal("setHero"),
    heroHeadline: z.string().max(200).optional(),
    heroSubheadline: z.string().max(400).optional(),
    heroCtaText: z.string().max(60).optional(),
    aboutContent: z.string().max(10000).optional()
  }),
  z.object({
    op: z.literal("updateSection"),
    type: z.enum(websiteSectionTypes),
    enabled: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
    content: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    op: z.literal("reorderSections"),
    order: z.array(z.enum(websiteSectionTypes)).min(1)
  }),
  z.object({
    op: z.literal("replaceServices"),
    services: z.array(servicePatchSchema).min(1).max(40)
  }),
  z.object({
    op: z.literal("replaceServiceAreas"),
    areas: z.array(z.string().min(2).max(80)).min(1).max(40)
  }),
  z.object({
    op: z.literal("setFaqs"),
    items: z.array(
      z.object({
        question: z.string().min(1).max(300),
        answer: z.string().min(1).max(2000)
      })
    )
  }),
  z.object({
    op: z.literal("setPolicy"),
    type: z.enum(["CANCELLATION", "PRIVACY", "TERMS"]),
    title: z.string().max(120).optional(),
    content: z.string().max(5000)
  }),
  z.object({
    op: z.literal("setBusinessHours"),
    businessHours: z.record(
      z.string(),
      z.object({ open: z.string(), close: z.string(), closed: z.boolean() })
    )
  })
]);

export const websitePatchesSchema = z.object({
  patches: z.array(websitePatchSchema).min(1).max(40),
  summary: z.string().max(500).optional(),
  affectedSections: z.array(z.enum(websiteSectionTypes)).optional(),
  affectsBookings: z.boolean().optional()
});

export type WebsitePatch = z.infer<typeof websitePatchSchema>;
export type WebsitePatchesInput = z.infer<typeof websitePatchesSchema>;

/** Progressive onboarding response: chat + optional validated patches for preview. */
export const aiOnboardingResponseSchema = z.object({
  assistantMessage: z.string().min(1).max(4000),
  patches: z.array(websitePatchSchema).default([]),
  extracted: z.record(z.string(), z.unknown()).optional(),
  followUpQuestion: z.string().max(400).optional(),
  stage: z
    .enum(["identity", "services", "branding", "content", "review", "complete"])
    .optional()
});

export type AiOnboardingResponse = z.infer<typeof aiOnboardingResponseSchema>;

export function validateSectionContentForPatch(
  type: (typeof websiteSectionTypes)[number],
  content: unknown
) {
  return sectionContentSchemas[type].parse(content ?? {});
}
