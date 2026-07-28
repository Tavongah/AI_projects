import { createHash, randomInt } from "node:crypto";
import { AccountStatus, AuthProvider, type User } from "@prisma/client";
import { AppError } from "../../lib/errors.js";

export function normalizePhoneNumber(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return digits.startsWith("+") ? digits : `+${digits}`;
}

/** Asserts the account is in a usable state (not suspended or pending). */
export function assertActiveAccount(
  user: Pick<User, "accountStatus">
): void {
  if (user.accountStatus === AccountStatus.SUSPENDED) {
    throw new AppError("ACCOUNT_SUSPENDED", 403, "ACCOUNT_SUSPENDED", {
      status: "Your account has been suspended. Contact support."
    });
  }
}

export function hashOtpCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export function generateOtpCode(): string {
  return String(randomInt(100000, 999999));
}

export function mapAuthProvider(provider: "google" | "apple"): AuthProvider {
  return provider === "google" ? AuthProvider.GOOGLE : AuthProvider.APPLE;
}
