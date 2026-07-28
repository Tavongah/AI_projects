export const WEBSITE_THEMES = {
  CLEAN_MODERN: {
    id: "CLEAN_MODERN",
    name: "Clean and Modern",
    fontHeading: "Inter, system-ui, sans-serif",
    fontBody: "Inter, system-ui, sans-serif",
    borderRadius: "0.75rem",
    buttonStyle: "rounded-lg shadow-sm",
    cardStyle: "border border-slate-200 shadow-sm",
    sectionSpacing: "py-16 md:py-24"
  },
  PREMIUM: {
    id: "PREMIUM",
    name: "Premium",
    fontHeading: "Georgia, serif",
    fontBody: "Inter, system-ui, sans-serif",
    borderRadius: "0.25rem",
    buttonStyle: "rounded-sm uppercase tracking-wide",
    cardStyle: "border border-amber-200/60 shadow-md",
    sectionSpacing: "py-20 md:py-28"
  },
  MINIMAL: {
    id: "MINIMAL",
    name: "Minimal",
    fontHeading: "Helvetica Neue, Arial, sans-serif",
    fontBody: "Helvetica Neue, Arial, sans-serif",
    borderRadius: "0",
    buttonStyle: "rounded-none border-2",
    cardStyle: "border-b border-slate-300",
    sectionSpacing: "py-12 md:py-16"
  },
  BOLD: {
    id: "BOLD",
    name: "Bold",
    fontHeading: "Impact, Arial Black, sans-serif",
    fontBody: "Arial, sans-serif",
    borderRadius: "1rem",
    buttonStyle: "rounded-full font-bold shadow-lg",
    cardStyle: "border-2 border-current shadow-lg",
    sectionSpacing: "py-16 md:py-20"
  }
} as const;

export const DEFAULT_WEBSITE_SECTIONS = [
  { type: "HEADER", sortOrder: 0, enabled: true },
  { type: "HERO", sortOrder: 1, enabled: true },
  { type: "ABOUT", sortOrder: 2, enabled: true },
  { type: "SERVICES", sortOrder: 3, enabled: true },
  { type: "PRICING", sortOrder: 4, enabled: true },
  { type: "SERVICE_AREAS", sortOrder: 5, enabled: true },
  { type: "GALLERY", sortOrder: 6, enabled: false },
  { type: "TESTIMONIALS", sortOrder: 7, enabled: true },
  { type: "FAQ", sortOrder: 8, enabled: true },
  { type: "BOOKING_CTA", sortOrder: 9, enabled: true },
  { type: "CONTACT", sortOrder: 10, enabled: true },
  { type: "FOOTER", sortOrder: 11, enabled: true }
] as const;
