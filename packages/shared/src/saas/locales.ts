export type LocaleProfile = {
  country: string;
  currency: string;
  locale: string;
  timezone: string;
  regionLabel: string;
  postalLabel: string;
  phoneHint: string;
  dateFormat: string;
  bookingCtaDefault: string;
  spelling: "us" | "uk" | "intl";
};

/** Launch locales — extend without hardcoding US terminology in product code. */
export const LOCALE_PROFILES: Record<string, LocaleProfile> = {
  US: {
    country: "US",
    currency: "USD",
    locale: "en-US",
    timezone: "America/New_York",
    regionLabel: "State",
    postalLabel: "ZIP code",
    phoneHint: "(555) 555-0100",
    dateFormat: "MM/dd/yyyy",
    bookingCtaDefault: "Schedule a cleaning",
    spelling: "us"
  },
  GB: {
    country: "GB",
    currency: "GBP",
    locale: "en-GB",
    timezone: "Europe/London",
    regionLabel: "County",
    postalLabel: "Postcode",
    phoneHint: "020 7946 0000",
    dateFormat: "dd/MM/yyyy",
    bookingCtaDefault: "Book a clean",
    spelling: "uk"
  },
  CA: {
    country: "CA",
    currency: "CAD",
    locale: "en-CA",
    timezone: "America/Toronto",
    regionLabel: "Province",
    postalLabel: "Postal code",
    phoneHint: "(416) 555-0100",
    dateFormat: "yyyy-MM-dd",
    bookingCtaDefault: "Book a service",
    spelling: "intl"
  },
  AU: {
    country: "AU",
    currency: "AUD",
    locale: "en-AU",
    timezone: "Australia/Sydney",
    regionLabel: "State/Territory",
    postalLabel: "Postcode",
    phoneHint: "02 5550 0100",
    dateFormat: "dd/MM/yyyy",
    bookingCtaDefault: "Book a service",
    spelling: "intl"
  }
};

export function getLocaleProfile(country?: string | null): LocaleProfile {
  const key = (country ?? "US").toUpperCase();
  return LOCALE_PROFILES[key] ?? LOCALE_PROFILES.US!;
}

export function formatMoney(cents: number, currency = "USD", locale = "en-US"): string {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency
  }).format(cents / 100);
}

export const SUPPORTED_COUNTRIES = Object.keys(LOCALE_PROFILES) as Array<keyof typeof LOCALE_PROFILES>;
