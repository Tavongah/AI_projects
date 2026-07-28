import { z } from "zod";
import { websiteSectionTypes } from "./schemas.js";

const faqItemSchema = z.object({
  question: z.string().min(1).max(300),
  answer: z.string().min(1).max(2000)
});

const testimonialItemSchema = z.object({
  name: z.string().min(1).max(80),
  quote: z.string().min(1).max(600),
  role: z.string().max(80).optional()
});

const galleryItemSchema = z.object({
  url: z.string().url().max(2048),
  alt: z.string().max(160).optional(),
  caption: z.string().max(200).optional()
});

/** Per-section content contracts — AI and owners write validated JSON only. */
export const sectionContentSchemas = {
  HEADER: z.object({
    tagline: z.string().max(120).optional(),
    showCta: z.boolean().optional()
  }),
  HERO: z.object({
    headline: z.string().max(200).optional(),
    subheadline: z.string().max(400).optional(),
    ctaText: z.string().max(60).optional(),
    secondaryCtaText: z.string().max(60).optional(),
    imageUrl: z.string().url().max(2048).optional(),
    imageHint: z.string().max(200).optional()
  }),
  ABOUT: z.object({
    title: z.string().max(120).optional(),
    body: z.string().max(10000).optional(),
    highlights: z.array(z.string().max(120)).max(6).optional()
  }),
  SERVICES: z.object({
    title: z.string().max(120).optional(),
    intro: z.string().max(400).optional(),
    layout: z.enum(["grid", "list", "cards"]).optional()
  }),
  PRICING: z.object({
    title: z.string().max(120).optional(),
    intro: z.string().max(400).optional(),
    note: z.string().max(400).optional()
  }),
  SERVICE_AREAS: z.object({
    title: z.string().max(120).optional(),
    intro: z.string().max(400).optional()
  }),
  GALLERY: z.object({
    title: z.string().max(120).optional(),
    items: z.array(galleryItemSchema).max(24).optional()
  }),
  TESTIMONIALS: z.object({
    title: z.string().max(120).optional(),
    items: z.array(testimonialItemSchema).max(12).optional()
  }),
  FAQ: z.object({
    title: z.string().max(120).optional(),
    items: z.array(faqItemSchema).max(20).optional()
  }),
  BOOKING_CTA: z.object({
    title: z.string().max(120).optional(),
    body: z.string().max(400).optional(),
    ctaText: z.string().max(60).optional()
  }),
  CONTACT: z.object({
    title: z.string().max(120).optional(),
    body: z.string().max(400).optional(),
    showForm: z.boolean().optional()
  }),
  FOOTER: z.object({
    blurb: z.string().max(240).optional(),
    showPolicies: z.boolean().optional()
  })
} as const;

export type SectionType = (typeof websiteSectionTypes)[number];

export function parseSectionContent(type: SectionType, content: unknown) {
  const schema = sectionContentSchemas[type];
  return schema.parse(content ?? {});
}

export function safeParseSectionContent(type: SectionType, content: unknown) {
  const schema = sectionContentSchemas[type];
  return schema.safeParse(content ?? {});
}

export const websiteDocumentMetaSchema = z.object({
  layoutFamily: z.enum(["CLASSIC", "EDITORIAL", "BOLD_SPLIT", "MINIMAL_STACK"]).optional(),
  heroVariant: z.enum(["CENTERED", "SPLIT", "OVERLAY", "MINIMAL"]).optional(),
  themeId: z.enum(["CLEAN_MODERN", "PREMIUM", "MINIMAL", "BOLD"]).optional()
});
