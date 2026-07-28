import { WebsiteStatus } from "@prisma/client";
import { websitePublishSchema } from "@gigflow/shared";
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireBusinessMembership, writeAuditLog } from "../../middleware/tenant-auth.js";
import { validateBody } from "../../middleware/validate.js";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { param } from "../../lib/params.js";

export function createWebsiteRouter(): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth, requireBusinessMembership());

  router.get("/", async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const [business, sections] = await Promise.all([
        prisma.business.findUniqueOrThrow({ where: { id: businessId } }),
        prisma.websiteSection.findMany({ where: { businessId }, orderBy: { sortOrder: "asc" } })
      ]);
      res.json({
        business,
        sections,
        previewUrl: `https://${business.slug}.${env.PLATFORM_DOMAIN}`,
        published: business.websiteStatus === WebsiteStatus.PUBLISHED
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/sections/:sectionType", async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const data: Record<string, unknown> = {};
      if (req.body.enabled !== undefined) data.enabled = Boolean(req.body.enabled);
      if (req.body.sortOrder !== undefined) data.sortOrder = Number(req.body.sortOrder);
      if (req.body.content !== undefined) data.content = req.body.content;

      const section = await prisma.websiteSection.update({
        where: {
          businessId_type: { businessId, type: param(req, "sectionType") as never }
        },
        data
      });
      res.json(section);
    } catch (error) {
      next(error);
    }
  });

  router.post("/publish", validateBody(websitePublishSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const business = await prisma.business.update({
        where: { id: businessId },
        data: {
          websiteStatus: req.body.publish ? WebsiteStatus.PUBLISHED : WebsiteStatus.UNPUBLISHED
        }
      });
      await writeAuditLog({
        actorId: req.auth!.userId,
        businessId,
        action: req.body.publish ? "WEBSITE_PUBLISHED" : "WEBSITE_UNPUBLISHED",
        entity: "Business",
        entityId: businessId
      });
      res.json(business);
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export async function getPublicSite(businessId: string) {
  const business = await prisma.business.findUniqueOrThrow({
    where: { id: businessId },
    include: {
      services: { where: { isArchived: false, isBookable: true }, orderBy: { sortOrder: "asc" } },
      serviceAreas: true,
      websiteSections: { where: { enabled: true }, orderBy: { sortOrder: "asc" } },
      policies: true,
      reviews: {
        where: { flagged: false },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { client: { include: { user: { select: { fullName: true } } } } }
      }
    }
  });

  return business;
}
