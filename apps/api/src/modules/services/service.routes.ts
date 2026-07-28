import { Router } from "express";
import { serviceCreateSchema, serviceUpdateSchema } from "@gigflow/shared";
import { requireAuth } from "../../middleware/auth.js";
import { requireBusinessMembership, writeAuditLog } from "../../middleware/tenant-auth.js";
import { validateBody } from "../../middleware/validate.js";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../lib/errors.js";
import { param } from "../../lib/params.js";

export function createServiceRouter(): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth, requireBusinessMembership());

  router.get("/", async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const services = await prisma.service.findMany({
        where: { businessId, isArchived: false },
        orderBy: { sortOrder: "asc" }
      });
      res.json(services);
    } catch (error) {
      next(error);
    }
  });

  router.post("/", validateBody(serviceCreateSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const count = await prisma.service.count({ where: { businessId } });
      const service = await prisma.service.create({
        data: { ...req.body, businessId, sortOrder: count }
      });
      await writeAuditLog({
        actorId: req.auth!.userId,
        businessId,
        action: "SERVICE_CREATED",
        entity: "Service",
        entityId: service.id
      });
      res.status(201).json(service);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:serviceId", validateBody(serviceUpdateSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const existing = await prisma.service.findFirst({
        where: { id: param(req, "serviceId"), businessId }
      });
      if (!existing) {
        throw new AppError("NOT_FOUND", 404, "NOT_FOUND");
      }
      const service = await prisma.service.update({
        where: { id: existing.id },
        data: req.body
      });
      res.json(service);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
