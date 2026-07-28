import type { IndustryConfig } from "./types.js";

export const landscapingIndustry: IndustryConfig = {
  id: "LANDSCAPING",
  label: "Landscaping",
  tagline: "Lawn care and outdoor project sites with quote requests",
  defaultThemeId: "PREMIUM",
  layoutFamily: "EDITORIAL",
  heroVariant: "SPLIT",
  defaultBrandPrimary: "#3f6212",
  defaultBrandSecondary: "#1a2e05",
  brandTone: "Grounded, capable, and outdoors-forward",
  heroHeadline: "Outdoor spaces that look cared for",
  heroSubheadline: "Lawn maintenance, seasonal work and custom landscaping projects.",
  heroCtaText: "Request a quote",
  aboutSeed: "We maintain and transform outdoor spaces with clear communication and seasonal expertise.",
  suggestedServices: [
    {
      name: "Lawn maintenance",
      description: "Regular mowing, edging and tidy-up for a consistent curb appeal.",
      pricingType: "STARTING_AT",
      priceCents: 7500,
      durationMinutes: 60
    },
    {
      name: "Seasonal clean-up",
      description: "Spring or autumn clear-out for beds, leaves and debris.",
      pricingType: "QUOTE_REQUIRED",
      priceCents: null,
      durationMinutes: 180
    },
    {
      name: "Garden design consult",
      description: "On-site visit to plan planting, hardscape and project scope.",
      pricingType: "FIXED",
      priceCents: 12000,
      durationMinutes: 90
    }
  ],
  suggestedFaqs: [
    {
      question: "Do you offer free estimates?",
      answer: "Yes — send photos and property details, and we will schedule a site visit when needed."
    },
    {
      question: "What areas do you cover?",
      answer: "We serve surrounding neighborhoods. Check our service areas or ask when requesting a quote."
    },
    {
      question: "Are materials included?",
      answer: "Maintenance visits include standard tools. Project materials are quoted separately."
    }
  ],
  intakeHints: ["Property size", "Project photos", "Seasonal needs", "Site visit preferred"],
  bookingEmphasis: ["Quote requests", "Property size", "Seasonal services", "Site visits"],
  pageRecommendations: ["Services", "Gallery", "Service areas", "Quote CTA", "FAQ"],
  aiPromptFragment: `Industry: landscaping. Emphasize quote requests, property size, project photos,
seasonal services and site visits. Prefer grounded outdoor language; avoid cleaning terminology.`,
  enabledExtraSections: ["GALLERY", "TESTIMONIALS"]
};
