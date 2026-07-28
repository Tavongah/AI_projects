import { z } from "zod";

export const userRoles = [
  "PLATFORM_ADMIN",
  "BUSINESS_OWNER",
  "BUSINESS_STAFF",
  "BUSINESS_CLIENT"
] as const;

export type UserRole = (typeof userRoles)[number];

export { MAX_AVATAR_URL_LENGTH } from "./limits.js";

export const geoPointSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  addressLine1: z.string().min(5).max(150),
  addressLine2: z.string().max(160).optional(),
  city: z.string().min(2).max(80),
  region: z.string().min(2).max(80),
  postalCode: z.string().min(3).max(20),
  country: z.string().length(2).default("US")
});

export type GeoPointInput = z.infer<typeof geoPointSchema>;

/** Map Zod issues to a simple field → message map for forms. */
export function zodErrorsToFieldMap(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    if (!map[key]) {
      map[key] = issue.message;
    }
  }
  return map;
}

export { createReviewSchema, type CreateReviewInput } from "./review-validation.js";

export {
  CT_SALES_TAX_RATE_BPS,
  calculateApplicableTaxCents,
  calculateCustomerTotalCents,
  resolveTaxRateBps,
  type TaxCalculation,
  type TaxLocationInput
} from "./tax.js";

export {
  accountStatuses,
  changePasswordSchema,
  businessOwnerRegisterSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  socialLoginSchema,
  phoneOtpRequestSchema,
  phoneOtpVerifySchema,
  completeProfileSchema,
  type AccountStatus,
  type AuthProvider,
  type ChangePasswordInput,
  type CompleteProfileInput,
  type BusinessOwnerRegisterInput,
  type ForgotPasswordInput,
  type LoginInput,
  type PhoneOtpRequestInput,
  type PhoneOtpVerifyInput,
  type ResetPasswordInput,
  type SocialLoginInput
} from "./auth.js";

/** @deprecated Use businessOwnerRegisterSchema */
export {
  businessOwnerRegisterSchema as customerRegisterSchema,
  type BusinessOwnerRegisterInput as CustomerRegisterInput
} from "./auth.js";

export { APP_BRAND, brandSanitizeText } from "./brand.js";

export * from "./saas/schemas.js";
export * from "./saas/themes.js";
export * from "./saas/locales.js";
export * from "./saas/section-schemas.js";
export * from "./saas/ai-patches.js";
export * from "./saas/industries/index.js";
