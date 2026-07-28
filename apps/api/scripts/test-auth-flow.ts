/**
 * Manual auth integration checks against a running API (default http://localhost:4000).
 * Run: npx tsx scripts/test-auth-flow.ts
 */
const API = process.env.API_URL ?? "http://127.0.0.1:4000/v1";

type Json = Record<string, unknown>;

async function request(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    }
  });
  const body = (await res.json().catch(() => ({}))) as Json;
  return { status: res.status, body };
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function main() {
  const stamp = Date.now();
  const ownerEmail = `auth-test-${stamp}@example.com`;
  const ownerPhone = `+1555${String(stamp).slice(-7)}`;
  const password = "TestPass123!";

  console.log("1. Business owner email/password signup");
  const register = await request("/auth/register/owner", {
    method: "POST",
    body: JSON.stringify({
      fullName: "Auth Test Owner",
      email: ownerEmail,
      phoneNumber: ownerPhone,
      password,
      confirmPassword: password,
      acceptTerms: true
    })
  });
  assert(register.status === 201, `register failed: ${register.status} ${JSON.stringify(register.body)}`);
  const token = register.body.token as string;
  const user = register.body.user as Json;
  assert(user.emailVerified === false, "new owner should require email verification");

  console.log("2. Duplicate email prevention");
  const dupEmail = await request("/auth/register/owner", {
    method: "POST",
    body: JSON.stringify({
      fullName: "Dup",
      email: ownerEmail,
      phoneNumber: `+1555${String(stamp + 1).slice(-7)}`,
      password,
      confirmPassword: password,
      acceptTerms: true
    })
  });
  assert(dupEmail.status === 409, "duplicate email should be rejected");

  console.log("3. Login with existing account");
  const login = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email: ownerEmail, password })
  });
  assert(login.status === 200, "login should succeed for unverified user");

  console.log("4. Resend verification email");
  const resend = await request("/auth/verify-email/resend", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(resend.status === 200, "resend verification should succeed");

  console.log("5. Phone OTP request + verify");
  const otpReq = await request("/auth/verify-phone/request", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ phoneNumber: ownerPhone })
  });
  assert(otpReq.status === 200, `otp request failed: ${JSON.stringify(otpReq.body)}`);
  const devCode = otpReq.body.devCode as string | undefined;
  assert(Boolean(devCode), "dev OTP code should be returned in development");

  const otpConfirm = await request("/auth/verify-phone/confirm", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ phoneNumber: ownerPhone, code: devCode })
  });
  assert(otpConfirm.status === 200, `otp confirm failed: ${JSON.stringify(otpConfirm.body)}`);
  const verifiedUser = otpConfirm.body.user as Json;
  assert(verifiedUser.phoneVerified === true, "phone should be verified");

  console.log("6. Duplicate phone prevention");
  const otherEmail = `auth-test-other-${stamp}@example.com`;
  const otherRegister = await request("/auth/register/owner", {
    method: "POST",
    body: JSON.stringify({
      fullName: "Other User",
      email: otherEmail,
      phoneNumber: ownerPhone,
      password,
      confirmPassword: password,
      acceptTerms: true
    })
  });
  assert(otherRegister.status === 409, "duplicate phone at signup should be rejected");

  console.log("7. /auth/me returns authenticated user");
  const me = await request("/auth/me", {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert(me.status === 200, `GET /auth/me failed: ${me.status}`);
  assert(Boolean((me.body.user as Json)?.id), "/auth/me should return user with id");

  console.log("\nAll auth flow checks passed.");
}

main().catch((error) => {
  console.error("\nAuth flow test failed:", error);
  process.exit(1);
});
