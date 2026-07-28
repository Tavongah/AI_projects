import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { AccountStatus, PrismaClient, UserRole } from "@prisma/client";
import { hashPassword } from "../src/lib/password.js";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required to seed the database.");
}

const adapter = new PrismaPg({ connectionString: databaseUrl });
const prisma = new PrismaClient({ adapter });

async function main(): Promise<void> {
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error("Set ADMIN_SEED_PASSWORD (min 12 characters) in apps/api/.env before seeding.");
  }

  const adminPasswordHash = await hashPassword(adminPassword);
  const adminEmail = "info@duts.tech";

  const adminData = {
    fullName: "DUTS Admin",
    roles: [UserRole.PLATFORM_ADMIN],
    defaultRole: UserRole.PLATFORM_ADMIN,
    accountStatus: AccountStatus.ACTIVE,
    passwordHash: adminPasswordHash,
    emailVerified: true,
    phoneVerified: true,
    profileCompleted: true,
    isVerified: true
  };

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: adminData,
    create: { email: adminEmail, ...adminData }
  });

  console.log("Seeded PLATFORM_ADMIN account.");
  console.log(`  ${adminEmail} — password from ADMIN_SEED_PASSWORD in apps/api/.env`);
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
