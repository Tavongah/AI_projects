import type { IndustryConfig } from "./types.js";

export const cleaningIndustry: IndustryConfig = {
  id: "CLEANING",
  label: "Cleaning",
  tagline: "Residential and commercial cleaning websites with booking",
  defaultThemeId: "CLEAN_MODERN",
  layoutFamily: "CLASSIC",
  heroVariant: "CENTERED",
  defaultBrandPrimary: "#0f766e",
  defaultBrandSecondary: "#134e4a",
  brandTone: "Fresh, trustworthy, and detail-oriented",
  heroHeadline: "A cleaner home, without the hassle",
  heroSubheadline: "Professional cleaning tailored to your space and schedule.",
  heroCtaText: "Book a cleaning",
  aboutSeed: "We deliver reliable cleaning with clear pricing and easy online booking.",
  suggestedServices: [
    {
      name: "Weekly cleaning",
      description: "Recurring tidy-up for kitchens, bathrooms, dusting and floors.",
      pricingType: "FIXED",
      priceCents: 15000,
      durationMinutes: 120
    },
    {
      name: "Deep cleaning",
      description: "Thorough clean including baseboards, appliances and hard-to-reach areas.",
      pricingType: "STARTING_AT",
      priceCents: 25000,
      durationMinutes: 240
    },
    {
      name: "Move-out cleaning",
      description: "End-of-tenancy clean ready for inspections and new occupants.",
      pricingType: "QUOTE_REQUIRED",
      priceCents: null,
      durationMinutes: 300
    }
  ],
  suggestedFaqs: [
    {
      question: "Do you bring supplies?",
      answer: "Yes — we arrive with professional-grade supplies unless you prefer we use yours."
    },
    {
      question: "Can I book recurring cleans?",
      answer: "Absolutely. Choose weekly, bi-weekly or monthly when you book."
    },
    {
      question: "How do I prepare?",
      answer: "Clear surfaces where possible and note any pets, alarms or access instructions."
    }
  ],
  intakeHints: ["Home size", "Bedrooms", "Bathrooms", "Cleaning frequency", "Pets"],
  bookingEmphasis: ["Recurring bookings", "Home size", "Frequency"],
  pageRecommendations: ["Services", "Pricing", "Service areas", "FAQ", "Booking"],
  aiPromptFragment: `Industry: cleaning. Emphasize recurring bookings, home size, bedrooms/bathrooms,
frequency options, and clear fixed or starting-at pricing. Prefer approachable, polished copy.`,
  enabledExtraSections: ["TESTIMONIALS", "PRICING"]
};
