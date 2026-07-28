import { Router } from "express";
import { loginSchema } from "@gigflow/shared";
import { requireAuth } from "../../middleware/auth.js";
import { requireBusinessMembership } from "../../middleware/tenant-auth.js";
import { validateBody } from "../../middleware/validate.js";
import {
  exportAsCsv,
  exportBusinessData,
  getBusinessForOwner,
  getOwnerDashboard,
  listBusinessesForUser,
  registerPlatformOwner,
  updateBusiness
} from "./platform.service.js";
import { login } from "../auth/auth.service.js";
import { param } from "../../lib/params.js";
import { createServiceRouter } from "../services/service.routes.js";
import { createBookingManagementRouter } from "../bookings/booking.routes.js";
import { createWebsiteRouter } from "../website/website.routes.js";
import { createAiRouter } from "../ai/ai.routes.js";

export const platformRouter = Router();

platformRouter.post("/register", async (req, res, next) => {
  try {
    const result = await registerPlatformOwner(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

platformRouter.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const result = await login(parsed);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

platformRouter.get("/me", requireAuth, async (req, res, next) => {
  try {
    const businesses = await listBusinessesForUser(req.auth!.userId);
    res.json({ businesses });
  } catch (error) {
    next(error);
  }
});

platformRouter.get("/businesses/:businessId", requireAuth, requireBusinessMembership(), async (req, res, next) => {
  try {
    const business = await getBusinessForOwner(req.auth!.userId, param(req, "businessId"));
    res.json(business);
  } catch (error) {
    next(error);
  }
});

platformRouter.patch(
  "/businesses/:businessId",
  requireAuth,
  requireBusinessMembership(),
  async (req, res, next) => {
    try {
      const business = await updateBusiness(param(req, "businessId"), req.auth!.userId, req.body);
      res.json(business);
    } catch (error) {
      next(error);
    }
  }
);

platformRouter.get(
  "/businesses/:businessId/dashboard",
  requireAuth,
  requireBusinessMembership(),
  async (req, res, next) => {
    try {
      const dashboard = await getOwnerDashboard(param(req, "businessId"), req.auth!.userId);
      res.json(dashboard);
    } catch (error) {
      next(error);
    }
  }
);

platformRouter.get(
  "/businesses/:businessId/export/:type",
  requireAuth,
  requireBusinessMembership(),
  async (req, res, next) => {
    try {
      const type = param(req, "type") as "clients" | "services" | "bookings";
      if (!["clients", "services", "bookings"].includes(type)) {
        res.status(400).json({ error: "INVALID_EXPORT_TYPE" });
        return;
      }
      const data = await exportBusinessData(param(req, "businessId"), req.auth!.userId, type);
      const format = req.query.format ?? "json";
      if (format === "csv") {
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", `attachment; filename="${type}.csv"`);
        res.send(exportAsCsv(data as Record<string, unknown>[]));
        return;
      }
      res.json(data);
    } catch (error) {
      next(error);
    }
  }
);

platformRouter.use("/businesses/:businessId/services", createServiceRouter());
platformRouter.use("/businesses/:businessId/bookings", createBookingManagementRouter());
platformRouter.use("/businesses/:businessId/website", createWebsiteRouter());
platformRouter.use("/businesses/:businessId/ai", createAiRouter());
