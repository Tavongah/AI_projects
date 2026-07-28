import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128)
  .regex(/[A-Za-z]/, "Password must include a letter")
  .regex(/[0-9]/, "Password must include a number");

const emailSchema = z.string().trim().email().transform((v) => v.toLowerCase());

export const businessIndustries = ["CLEANING", "LANDSCAPING"] as const;
export const websiteThemeIds = ["CLEAN_MODERN", "PREMIUM", "MINIMAL", "BOLD"] as const;
export const servicePricingTypes = ["FIXED", "HOURLY", "STARTING_AT", "QUOTE_REQUIRED"] as const;
export const bookingStatuses = [
  "REQUESTED",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED"
] as const;
export const paymentCollectionModes = ["NONE", "DEPOSIT", "FULL", "AFTER_SERVICE"] as const;
export const websiteSectionTypes = [
  "HEADER",
  "HERO",
  "ABOUT",
  "SERVICES",
  "PRICING",
  "SERVICE_AREAS",
  "GALLERY",
  "TESTIMONIALS",
  "FAQ",
  "BOOKING_CTA",
  "CONTACT",
  "FOOTER"
] as const;

export const slugSchema = z
  .string()
  .trim()
  .min(3)
  .max(48)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only");

export const platformRegisterSchema = z
  .object({
    ownerName: z.string().trim().min(2).max(100),
    ownerEmail: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    businessName: z.string().trim().min(2).max(120),
    industry: z.enum(businessIndustries),
    country: z.string().length(2).default("US"),
    phoneNumber: z.string().trim().min(7).max(24)
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"]
  });

export const businessUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().max(5000).optional(),
  phoneNumber: z.string().trim().min(7).max(24).optional(),
  email: emailSchema.optional(),
  formattedAddress: z.string().max(200).optional(),
  addressLine1: z.string().max(150).optional(),
  city: z.string().max(80).optional(),
  region: z.string().max(80).optional(),
  postalCode: z.string().max(20).optional(),
  country: z.string().length(2).optional(),
  timezone: z.string().max(64).optional(),
  currency: z.string().length(3).optional(),
  locale: z.string().max(16).optional(),
  brandPrimaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  brandSecondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
  brandTone: z.string().max(200).optional(),
  heroHeadline: z.string().max(200).optional(),
  heroSubheadline: z.string().max(400).optional(),
  heroCtaText: z.string().max(60).optional(),
  aboutContent: z.string().max(10000).optional(),
  paymentCollectionMode: z.enum(paymentCollectionModes).optional(),
  themeId: z.enum(websiteThemeIds).optional(),
  layoutFamily: z.enum(["CLASSIC", "EDITORIAL", "BOLD_SPLIT", "MINIMAL_STACK"]).optional(),
  heroVariant: z.enum(["CENTERED", "SPLIT", "OVERLAY", "MINIMAL"]).optional(),
  businessHours: z.record(z.string(), z.object({ open: z.string(), close: z.string(), closed: z.boolean() })).optional()
});

export const serviceCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().max(2000).optional(),
  pricingType: z.enum(servicePricingTypes).default("FIXED"),
  priceCents: z.number().int().min(0).nullable().optional(),
  durationMinutes: z.number().int().min(15).max(480).nullable().optional(),
  imageUrl: z.string().url().max(2048).nullable().optional(),
  isBookable: z.boolean().default(true)
});

export const serviceUpdateSchema = serviceCreateSchema.partial().extend({
  isArchived: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional()
});

export const websiteSectionUpdateSchema = z.object({
  enabled: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  content: z.record(z.string(), z.unknown()).optional()
});

export const websiteSectionsReorderSchema = z.object({
  order: z.array(z.enum(websiteSectionTypes)).min(1)
});

export const websitePublishSchema = z.object({
  publish: z.boolean()
});

export const clientRegisterSchema = z
  .object({
    fullName: z.string().trim().min(2).max(100),
    email: emailSchema,
    phoneNumber: z.string().trim().min(7).max(24),
    password: passwordSchema,
    confirmPassword: z.string(),
    addressLine1: z.string().max(150).optional(),
    city: z.string().max(80).optional(),
    region: z.string().max(80).optional(),
    postalCode: z.string().max(20).optional(),
    country: z.string().length(2).default("US"),
    acceptTerms: z.literal(true)
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"]
  });

export const bookingCreateSchema = z.object({
  serviceId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  addressLine1: z.string().min(5).max(150),
  addressLine2: z.string().max(150).optional(),
  city: z.string().min(2).max(80),
  region: z.string().min(2).max(80),
  postalCode: z.string().min(3).max(20),
  country: z.string().length(2).default("US"),
  formattedAddress: z.string().max(200).optional(),
  clientNotes: z.string().max(1000).optional()
});

export const bookingStatusUpdateSchema = z.object({
  status: z.enum(bookingStatuses),
  ownerNotes: z.string().max(2000).optional(),
  scheduledAt: z.string().datetime().optional()
});

export const aiOnboardingMessageSchema = z.object({
  message: z.string().trim().min(1).max(4000)
});

export const aiExtractedBusinessSchema = z.object({
  businessName: z.string().min(2).max(120),
  industry: z.enum(businessIndustries),
  description: z.string().max(5000),
  phoneNumber: z.string().min(7).max(24),
  email: emailSchema,
  addressLine1: z.string().max(150),
  city: z.string().max(80),
  region: z.string().max(80),
  postalCode: z.string().max(20),
  country: z.string().length(2),
  serviceAreas: z.array(z.string().min(2).max(80)).min(1),
  businessHours: z.record(
    z.string(),
    z.object({ open: z.string(), close: z.string(), closed: z.boolean() })
  ),
  services: z.array(
    z.object({
      name: z.string().min(2).max(120),
      description: z.string().max(2000).optional(),
      pricingType: z.enum(servicePricingTypes),
      priceCents: z.number().int().min(0).nullable().optional(),
      durationMinutes: z.number().int().min(15).nullable().optional()
    })
  ),
  brandTone: z.string().max(200),
  brandPrimaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  brandSecondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  heroHeadline: z.string().max(200),
  heroSubheadline: z.string().max(400).optional(),
  heroCtaText: z.string().max(60),
  aboutContent: z.string().max(10000),
  faqs: z.array(z.object({ question: z.string().max(300), answer: z.string().max(2000) })),
  cancellationPolicy: z.string().max(5000),
  contactEmail: emailSchema,
  contactPhone: z.string().min(7).max(24)
});

export const reviewCreateSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional()
});

export type PlatformRegisterInput = z.infer<typeof platformRegisterSchema>;
export type BusinessUpdateInput = z.infer<typeof businessUpdateSchema>;
export type ServiceCreateInput = z.infer<typeof serviceCreateSchema>;
export type ClientRegisterInput = z.infer<typeof clientRegisterSchema>;
export type BookingCreateInput = z.infer<typeof bookingCreateSchema>;
export type AiExtractedBusiness = z.infer<typeof aiExtractedBusinessSchema>;
