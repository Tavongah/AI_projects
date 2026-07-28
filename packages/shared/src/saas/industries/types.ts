import type { WebsiteThemeId } from "../themes.js";

export type IndustryId = "CLEANING" | "LANDSCAPING";

export type IndustryServiceTemplate = {
  name: string;
  description: string;
  pricingType: "FIXED" | "HOURLY" | "STARTING_AT" | "QUOTE_REQUIRED";
  priceCents: number | null;
  durationMinutes: number | null;
};

export type IndustryConfig = {
  id: IndustryId;
  label: string;
  tagline: string;
  defaultThemeId: WebsiteThemeId;
  layoutFamily: "CLASSIC" | "EDITORIAL" | "BOLD_SPLIT" | "MINIMAL_STACK";
  heroVariant: "CENTERED" | "SPLIT" | "OVERLAY" | "MINIMAL";
  defaultBrandPrimary: string;
  defaultBrandSecondary: string;
  brandTone: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaText: string;
  aboutSeed: string;
  suggestedServices: IndustryServiceTemplate[];
  suggestedFaqs: Array<{ question: string; answer: string }>;
  intakeHints: string[];
  bookingEmphasis: string[];
  pageRecommendations: string[];
  aiPromptFragment: string;
  /** Section types enabled by default beyond the shared baseline */
  enabledExtraSections: Array<"GALLERY" | "TESTIMONIALS" | "PRICING">;
};
