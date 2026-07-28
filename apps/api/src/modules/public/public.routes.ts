import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requirePublishedTenant, resolveTenant } from "../../middleware/tenant-resolver.js";
import { requireBusinessClient } from "../../middleware/tenant-auth.js";
import { getPublicSite } from "../website/website.routes.js";
import { prisma } from "../../config/prisma.js";
import {
  createBookingReview,
  getClientPortal,
  loginBusinessClient,
  registerBusinessClient,
  submitClientBooking
} from "../client-auth/client-auth.service.js";
import { param } from "../../lib/params.js";

export const publicRouter = Router();

publicRouter.use(resolveTenant);

publicRouter.get("/site", requirePublishedTenant, async (req, res, next) => {
  try {
    const site = await getPublicSite(req.tenant!.businessId);
    res.json(site);
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/services", requirePublishedTenant, async (req, res, next) => {
  try {
    const services = await prisma.service.findMany({
      where: { businessId: req.tenant!.businessId, isArchived: false, isBookable: true },
      orderBy: { sortOrder: "asc" }
    });
    res.json(services);
  } catch (error) {
    next(error);
  }
});

publicRouter.post("/register", requirePublishedTenant, async (req, res, next) => {
  try {
    const result = await registerBusinessClient(req.tenant!.businessId, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

publicRouter.post("/login", requirePublishedTenant, async (req, res, next) => {
  try {
    const result = await loginBusinessClient(req.tenant!.businessId, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

publicRouter.post("/bookings", requireAuth, requirePublishedTenant, requireBusinessClient(), async (req, res, next) => {
  try {
    const booking = await submitClientBooking(req.tenant!.businessId, req.auth!.userId, req.body);
    res.status(201).json(booking);
  } catch (error) {
    next(error);
  }
});

publicRouter.get("/portal", requireAuth, requirePublishedTenant, requireBusinessClient(), async (req, res, next) => {
  try {
    const portal = await getClientPortal(req.tenant!.businessId, req.auth!.userId);
    res.json(portal);
  } catch (error) {
    next(error);
  }
});

publicRouter.post(
  "/bookings/:bookingId/review",
  requireAuth,
  requirePublishedTenant,
  requireBusinessClient(),
  async (req, res, next) => {
    try {
      const review = await createBookingReview(
        req.tenant!.businessId,
        req.auth!.userId,
        param(req, "bookingId"),
        req.body
      );
      res.status(201).json(review);
    } catch (error) {
      next(error);
    }
  }
);

// Tenant preview for owners (unpublished)
publicRouter.get("/preview", async (req, res, next) => {
  try {
    if (!req.tenant) {
      res.status(400).json({ error: "TENANT_REQUIRED" });
      return;
    }
    const site = await getPublicSite(req.tenant.businessId);
    res.json(site);
  } catch (error) {
    next(error);
  }
});
