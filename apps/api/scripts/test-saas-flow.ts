/**
 * Phase 1 SaaS integration tests — run against local API with migrated DB.
 * Usage: npm run test:saas --workspace @gigflow/api
 */
import "dotenv/config";

const API = process.env.API_URL ?? "http://localhost:4000/v1";

async function request(path: string, options: RequestInit = {}, token?: string) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>)
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

async function main() {
  const suffix = Date.now();
  const ownerEmail = `owner-${suffix}@test.local`;
  const clientEmail = `client-${suffix}@test.local`;

  console.log("1. Business owner registration");
  const reg = await request("/platform/register", {
    method: "POST",
    body: JSON.stringify({
      ownerName: "Test Owner",
      ownerEmail,
      password: "Test1234!",
      confirmPassword: "Test1234!",
      businessName: `Bright Home ${suffix}`,
      industry: "CLEANING",
      country: "US",
      phoneNumber: `203555${String(suffix).slice(-4)}`
    })
  });
  assert(reg.status === 201, `Registration failed: ${JSON.stringify(reg.body)}`);
  const ownerToken = reg.body.token as string;
  const businessId = reg.body.business.id as string;
  const slug = reg.body.business.slug as string;
  console.log("   OK", { businessId, slug });

  console.log("2. Tenant isolation — wrong business access");
  const forbidden = await request(`/platform/businesses/${businessId}/dashboard`, {}, "invalid-token");
  assert(forbidden.status === 401, "Expected 401 for invalid token");

  console.log("3. AI onboarding extraction");
  const ai = await request(
    `/platform/businesses/${businessId}/ai/onboarding/chat`,
    {
      method: "POST",
      body: JSON.stringify({
        message:
          "I own Bright Home Cleaning in New Haven, Connecticut. We offer regular cleaning and deep cleaning in New Haven and Hamden."
      })
    },
    ownerToken
  );
  assert(ai.status === 200, `AI onboarding failed: ${JSON.stringify(ai.body)}`);
  assert(Boolean(ai.body.extracted), "Expected extracted data");

  console.log("4. Apply onboarding + add service");
  await request(
    `/platform/businesses/${businessId}/ai/onboarding/apply`,
    { method: "POST", body: JSON.stringify(ai.body.extracted) },
    ownerToken
  );
  const serviceRes = await request(
    `/platform/businesses/${businessId}/services`,
    {
      method: "POST",
      body: JSON.stringify({
        name: "Move-out cleaning",
        pricingType: "FIXED",
        priceCents: 25000,
        durationMinutes: 180,
        isBookable: true
      })
    },
    ownerToken
  );
  assert(serviceRes.status === 201, "Service creation failed");

  console.log("5. Publish website");
  const pub = await request(
    `/platform/businesses/${businessId}/website/publish`,
    { method: "POST", body: JSON.stringify({ publish: true }) },
    ownerToken
  );
  assert(pub.status === 200, "Publish failed");

  console.log("5b. Website document has sections");
  const website = await request(`/platform/businesses/${businessId}/website`, {}, ownerToken);
  assert(website.status === 200, "Website document failed");
  assert(Array.isArray(website.body.sections), "Expected website sections array");
  assert(Boolean(website.body.theme), "Expected theme tokens on document");

  console.log("5c. AI assistant patch preview + apply");
  const assistant = await request(
    `/platform/businesses/${businessId}/ai/assistant/chat`,
    {
      method: "POST",
      body: JSON.stringify({ message: "Change the brand colors to black and gold." })
    },
    ownerToken
  );
  assert(assistant.status === 200, `Assistant chat failed: ${JSON.stringify(assistant.body)}`);
  assert(Array.isArray(assistant.body.patches), "Expected assistant patches");
  if (assistant.body.patches.length > 0) {
    const applied = await request(
      `/platform/businesses/${businessId}/ai/assistant/apply`,
      {
        method: "POST",
        body: JSON.stringify({
          patches: assistant.body.patches,
          summary: assistant.body.preview?.summary ?? "Assistant apply"
        })
      },
      ownerToken
    );
    assert(applied.status === 200, `Assistant apply failed: ${JSON.stringify(applied.body)}`);
  }

  console.log("6. Subdomain resolution + public site");
  const site = await request("/public/site", { headers: { "X-Tenant-Slug": slug } });
  assert(site.status === 200, `Public site failed: ${JSON.stringify(site.body)}`);

  console.log("7. Client registration under business");
  const clientReg = await request(
    "/public/register",
    {
      method: "POST",
      headers: { "X-Tenant-Slug": slug },
      body: JSON.stringify({
        fullName: "Test Client",
        email: clientEmail,
        phoneNumber: `203556${String(suffix).slice(-4)}`,
        password: "Test1234!",
        confirmPassword: "Test1234!",
        acceptTerms: true
      })
    }
  );
  assert(clientReg.status === 201, `Client reg failed: ${JSON.stringify(clientReg.body)}`);
  const clientToken = clientReg.body.token as string;

  console.log("8. Client login branding path");
  const clientLogin = await request(
    "/public/login",
    {
      method: "POST",
      headers: { "X-Tenant-Slug": slug },
      body: JSON.stringify({ email: clientEmail, password: "Test1234!" })
    }
  );
  assert(clientLogin.status === 200, "Client login failed");

  console.log("9. Booking creation");
  const services = await request("/public/services", { headers: { "X-Tenant-Slug": slug } });
  const serviceId = services.body[0]?.id as string;
  assert(Boolean(serviceId), "No bookable service");
  const booking = await request(
    "/public/bookings",
    {
      method: "POST",
      headers: { "X-Tenant-Slug": slug },
      body: JSON.stringify({
        serviceId,
        scheduledAt: new Date(Date.now() + 86400000).toISOString(),
        addressLine1: "100 Test St",
        city: "New Haven",
        region: "CT",
        postalCode: "06510",
        country: "US",
        clientNotes: "Please call on arrival"
      })
    },
    clientToken
  );
  assert(booking.status === 201, `Booking failed: ${JSON.stringify(booking.body)}`);
  const bookingId = booking.body.id as string;

  console.log("10. Owner manages booking");
  const confirm = await request(
    `/platform/businesses/${businessId}/bookings/${bookingId}/status`,
    { method: "PATCH", body: JSON.stringify({ status: "CONFIRMED" }) },
    ownerToken
  );
  assert(confirm.status === 200, "Owner confirm failed");

  console.log("11. Client portal view");
  const portal = await request("/public/portal", { headers: { "X-Tenant-Slug": slug } }, clientToken);
  assert(portal.status === 200, "Portal failed");
  assert(Array.isArray(portal.body.bookings), "Expected bookings array");

  console.log("12. Cross-tenant rejection");
  const reg2 = await request("/platform/register", {
    method: "POST",
    body: JSON.stringify({
      ownerName: "Other Owner",
      ownerEmail: `other-${suffix}@test.local`,
      password: "Test1234!",
      confirmPassword: "Test1234!",
      businessName: `Other Biz ${suffix}`,
      industry: "LANDSCAPING",
      country: "US",
      phoneNumber: `203557${String(suffix).slice(-4)}`
    })
  });
  const otherToken = reg2.body.token as string;
  const cross = await request(`/platform/businesses/${businessId}/bookings`, {}, otherToken);
  assert(cross.status === 403, "Cross-tenant access should be forbidden");

  console.log("13. Marketplace routes permanently removed");
  const gigs = await request("/gigs/categories");
  assert(gigs.status === 404, "Gig routes must not exist");
  const workers = await request("/workers/me");
  assert(workers.status === 404, "Worker routes must not exist");
  const onboarding = await request("/onboarding", { method: "POST", body: "{}" });
  assert(onboarding.status === 404, "Marketplace onboarding routes must not exist");

  console.log("\nAll SaaS foundation tests passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
