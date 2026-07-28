import { BookingStatus } from "@prisma/client";
import { bookingStatusUpdateSchema } from "@gigflow/shared";
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireBusinessMembership, writeAuditLog } from "../../middleware/tenant-auth.js";
import { validateBody } from "../../middleware/validate.js";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../lib/errors.js";
import { param } from "../../lib/params.js";

export function createBookingManagementRouter(): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth, requireBusinessMembership());

  router.get("/", async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const status = typeof req.query.status === "string" ? req.query.status : undefined;
      const bookings = await prisma.booking.findMany({
        where: {
          businessId,
          ...(status ? { status: status as BookingStatus } : {})
        },
        include: {
          service: true,
          client: { include: { user: { select: { id: true, fullName: true, email: true, phoneNumber: true } } } }
        },
        orderBy: { scheduledAt: "desc" }
      });
      res.json(bookings);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:bookingId/status", validateBody(bookingStatusUpdateSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const booking = await prisma.booking.findFirst({
        where: { id: param(req, "bookingId"), businessId }
      });
      if (!booking) {
        throw new AppError("NOT_FOUND", 404, "NOT_FOUND");
      }

      const updated = await prisma.$transaction(async (tx) => {
        const result = await tx.booking.update({
          where: { id: booking.id },
          data: {
            status: req.body.status,
            ownerNotes: req.body.ownerNotes ?? booking.ownerNotes,
            scheduledAt: req.body.scheduledAt ? new Date(req.body.scheduledAt) : booking.scheduledAt
          },
          include: {
            service: true,
            client: { include: { user: { select: { fullName: true, email: true } } } }
          }
        });

        await tx.bookingStatusHistory.create({
          data: {
            bookingId: booking.id,
            fromStatus: booking.status,
            toStatus: req.body.status,
            changedBy: req.auth!.userId,
            note: req.body.ownerNotes
          }
        });

        return result;
      });

      await writeAuditLog({
        actorId: req.auth!.userId,
        businessId,
        action: "BOOKING_STATUS_UPDATED",
        entity: "Booking",
        entityId: booking.id,
        metadata: { status: req.body.status }
      });

      res.json(updated);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export async function createClientBooking(
  businessId: string,
  clientRecordId: string,
  input: {
    serviceId: string;
    scheduledAt: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    region: string;
    postalCode: string;
    country: string;
    formattedAddress?: string;
    clientNotes?: string;
  }
) {
  const service = await prisma.service.findFirst({
    where: { id: input.serviceId, businessId, isArchived: false, isBookable: true }
  });
  if (!service) {
    throw new AppError("SERVICE_NOT_FOUND", 404, "SERVICE_NOT_FOUND");
  }

  const booking = await prisma.$transaction(async (tx) => {
    const created = await tx.booking.create({
      data: {
        businessId,
        clientId: clientRecordId,
        serviceId: service.id,
        status: BookingStatus.REQUESTED,
        scheduledAt: new Date(input.scheduledAt),
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2,
        city: input.city,
        region: input.region,
        postalCode: input.postalCode,
        country: input.country,
        formattedAddress: input.formattedAddress,
        clientNotes: input.clientNotes,
        estimatedCents: service.priceCents
      },
      include: { service: true }
    });

    await tx.bookingStatusHistory.create({
      data: {
        bookingId: created.id,
        toStatus: BookingStatus.REQUESTED,
        note: "Booking requested by client"
      }
    });

    return created;
  });

  return booking;
}

export async function listClientBookings(businessId: string, clientRecordId: string) {
  return prisma.booking.findMany({
    where: { businessId, clientId: clientRecordId },
    include: { service: true, review: true },
    orderBy: { scheduledAt: "desc" }
  });
}
