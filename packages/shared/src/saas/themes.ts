export const layoutFamilies = ["CLASSIC", "EDITORIAL", "BOLD_SPLIT", "MINIMAL_STACK"] as const;
export const heroVariants = ["CENTERED", "SPLIT", "OVERLAY", "MINIMAL"] as const;
export const navStyles = ["INLINE", "CENTERED", "MINIMAL"] as const;
export const cardStyles = ["SOFT", "OUTLINE", "FLAT", "ELEVATED"] as const;
export const themeIds = ["CLEAN_MODERN", "PREMIUM", "MINIMAL", "BOLD"] as const;

export type LayoutFamily = (typeof layoutFamilies)[number];
export type HeroVariant = (typeof heroVariants)[number];
export type NavStyle = (typeof navStyles)[number];
export type CardStyle = (typeof cardStyles)[number];
export type WebsiteThemeId = (typeof themeIds)[number];

export type WebsiteTheme = {
  id: WebsiteThemeId;
  name: string;
  fontHeading: string;
  fontBody: string;
  borderRadius: string;
  buttonStyle: string;
  cardStyle: CardStyle;
  sectionSpacing: string;
  navStyle: NavStyle;
  defaultLayoutFamily: LayoutFamily;
  defaultHeroVariant: HeroVariant;
  surfaceGradient: string;
  imageTreatment: "soft" | "sharp" | "duotone-hint";
};

/**
 * Theme systems for controlled variation. Fonts avoid generic AI-default stacks
 * (Inter / Roboto / Arial / pure system). Components stay reusable; tokens vary.
 */
export const WEBSITE_THEMES: Record<WebsiteThemeId, WebsiteTheme> = {
  CLEAN_MODERN: {
    id: "CLEAN_MODERN",
    name: "Clean and Modern",
    fontHeading: '"DM Sans", "Segoe UI", sans-serif',
    fontBody: '"Source Sans 3", "Segoe UI", sans-serif',
    borderRadius: "0.75rem",
    buttonStyle: "rounded-lg shadow-sm",
    cardStyle: "SOFT",
    sectionSpacing: "py-16 md:py-24",
    navStyle: "INLINE",
    defaultLayoutFamily: "CLASSIC",
    defaultHeroVariant: "CENTERED",
    surfaceGradient: "linear-gradient(180deg, #f0fdfa 0%, #f8fafc 40%, #ffffff 100%)",
    imageTreatment: "soft"
  },
  PREMIUM: {
    id: "PREMIUM",
    name: "Premium",
    fontHeading: '"Fraunces", Georgia, serif',
    fontBody: '"Source Sans 3", "Segoe UI", sans-serif',
    borderRadius: "0.25rem",
    buttonStyle: "rounded-sm uppercase tracking-wide",
    cardStyle: "OUTLINE",
    sectionSpacing: "py-20 md:py-28",
    navStyle: "CENTERED",
    defaultLayoutFamily: "EDITORIAL",
    defaultHeroVariant: "SPLIT",
    surfaceGradient: "linear-gradient(160deg, #faf6f1 0%, #f5f0e8 45%, #ffffff 100%)",
    imageTreatment: "sharp"
  },
  MINIMAL: {
    id: "MINIMAL",
    name: "Minimal",
    fontHeading: '"Space Grotesk", "Segoe UI", sans-serif',
    fontBody: '"IBM Plex Sans", "Segoe UI", sans-serif',
    borderRadius: "0",
    buttonStyle: "rounded-none border-2",
    cardStyle: "FLAT",
    sectionSpacing: "py-12 md:py-16",
    navStyle: "MINIMAL",
    defaultLayoutFamily: "MINIMAL_STACK",
    defaultHeroVariant: "MINIMAL",
    surfaceGradient: "linear-gradient(180deg, #fafafa 0%, #ffffff 100%)",
    imageTreatment: "sharp"
  },
  BOLD: {
    id: "BOLD",
    name: "Bold",
    fontHeading: '"Bricolage Grotesque", "Segoe UI", sans-serif',
    fontBody: '"Manrope", "Segoe UI", sans-serif',
    borderRadius: "1rem",
    buttonStyle: "rounded-full font-bold shadow-lg",
    cardStyle: "ELEVATED",
    sectionSpacing: "py-16 md:py-20",
    navStyle: "INLINE",
    defaultLayoutFamily: "BOLD_SPLIT",
    defaultHeroVariant: "OVERLAY",
    surfaceGradient: "linear-gradient(135deg, #ecfeff 0%, #f0f9ff 50%, #ffffff 100%)",
    imageTreatment: "duotone-hint"
  }
} as const;

export function getWebsiteTheme(themeId?: string | null): WebsiteTheme {
  if (themeId && themeId in WEBSITE_THEMES) {
    return WEBSITE_THEMES[themeId as WebsiteThemeId];
  }
  return WEBSITE_THEMES.CLEAN_MODERN;
}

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
