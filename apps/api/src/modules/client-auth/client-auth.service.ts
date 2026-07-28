import { UserRole } from "@prisma/client";
import { clientRegisterSchema, loginSchema, bookingCreateSchema, reviewCreateSchema } from "@gigflow/shared";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../lib/errors.js";
import { hashPassword } from "../../lib/password.js";
import { issueToken, sanitizeUser, login } from "../auth/auth.service.js";
import { createClientBooking, listClientBookings } from "../bookings/booking.routes.js";
import { writeAuditLog } from "../../middleware/tenant-auth.js";

export async function registerBusinessClient(businessId: string, input: unknown) {
  const parsed = clientRegisterSchema.parse(input);
  const email = parsed.email.toLowerCase();

  const business = await prisma.business.findUniqueOrThrow({ where: { id: businessId } });

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    const existingClient = await prisma.businessClient.findUnique({
      where: { businessId_userId: { businessId, userId: existingUser.id } }
    });
    if (existingClient) {
      throw new AppError("EMAIL_IN_USE", 409, "EMAIL_IN_USE");
    }
    throw new AppError("EMAIL_EXISTS", 409, "EMAIL_EXISTS", {
      message: "An account with this email already exists. Please log in."
    });
  }

  const passwordHash = await hashPassword(parsed.password);

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        fullName: parsed.fullName.trim(),
        phoneNumber: parsed.phoneNumber,
        passwordHash,
        roles: [UserRole.BUSINESS_CLIENT],
        defaultRole: UserRole.BUSINESS_CLIENT,
        profileCompleted: true,
        addressLine1: parsed.addressLine1,
        city: parsed.city,
        region: parsed.region,
        postalCode: parsed.postalCode,
        country: parsed.country
      }
    });

    const client = await tx.businessClient.create({
      data: { businessId, userId: user.id }
    });

    return { user, client };
  });

  await writeAuditLog({
    actorId: result.user.id,
    businessId,
    action: "CLIENT_REGISTERED",
    entity: "BusinessClient",
    entityId: result.client.id
  });

  const token = issueToken(result.user);
  return {
    token,
    user: sanitizeUser(result.user),
    business: { id: business.id, name: business.name, slug: business.slug },
    clientId: result.client.id
  };
}

export async function loginBusinessClient(businessId: string, input: unknown) {
  const parsed = loginSchema.parse(input);
  const loginResult = await login(parsed);

  const client = await prisma.businessClient.findUnique({
    where: { businessId_userId: { businessId, userId: loginResult.user.id } }
  });

  if (!client || !client.isActive) {
    throw new AppError("FORBIDDEN", 403, "FORBIDDEN", {
      message: "You do not have a client account with this business."
    });
  }

  const business = await prisma.business.findUniqueOrThrow({ where: { id: businessId } });

  return {
    ...loginResult,
    business: { id: business.id, name: business.name, slug: business.slug },
    clientId: client.id
  };
}

export async function submitClientBooking(businessId: string, userId: string, input: unknown) {
  const parsed = bookingCreateSchema.parse(input);
  const client = await prisma.businessClient.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  const booking = await createClientBooking(businessId, client.id, parsed);

  await writeAuditLog({
    actorId: userId,
    businessId,
    action: "BOOKING_REQUESTED",
    entity: "Booking",
    entityId: booking.id
  });

  return booking;
}

export async function getClientPortal(businessId: string, userId: string) {
  const client = await prisma.businessClient.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } },
    include: { user: true }
  });

  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    select: {
      id: true,
      name: true,
      slug: true,
      brandPrimaryColor: true,
      brandSecondaryColor: true,
      logoUrl: true,
      themeId: true
    }
  });

  const bookings = await listClientBookings(businessId, client.id);
  return { business, client, bookings };
}

export async function createBookingReview(
  businessId: string,
  userId: string,
  bookingId: string,
  input: unknown
) {
  const parsed = reviewCreateSchema.parse(input);
  const client = await prisma.businessClient.findUniqueOrThrow({
    where: { businessId_userId: { businessId, userId } }
  });

  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, businessId, clientId: client.id, status: "COMPLETED" }
  });

  if (!booking) {
    throw new AppError("NOT_FOUND", 404, "NOT_FOUND");
  }

  const existing = await prisma.businessReview.findUnique({ where: { bookingId } });
  if (existing) {
    throw new AppError("REVIEW_EXISTS", 409, "REVIEW_EXISTS");
  }

  return prisma.businessReview.create({
    data: {
      businessId,
      bookingId,
      clientId: client.id,
      rating: parsed.rating,
      comment: parsed.comment
    }
  });
}
