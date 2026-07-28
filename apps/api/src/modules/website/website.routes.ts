import { WebsiteStatus } from "@prisma/client";
import {
  websitePublishSchema,
  websiteSectionsReorderSchema,
  websiteSectionUpdateSchema
} from "@gigflow/shared";
import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireBusinessMembership, writeAuditLog } from "../../middleware/tenant-auth.js";
import { validateBody } from "../../middleware/validate.js";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { param } from "../../lib/params.js";
import {
  applyWebsitePatches,
  getWebsiteDocument,
  listWebsiteRevisions,
  restoreWebsiteRevision,
  saveWebsiteRevision,
  updateWebsiteSection
} from "./website.document.js";

export function createWebsiteRouter(): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth, requireBusinessMembership());

  router.get("/", async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const document = await getWebsiteDocument(businessId, { includeDisabledSections: true });
      res.json({
        ...document,
        previewUrl: `https://${document.business.slug}.${env.PLATFORM_DOMAIN}`,
        published: document.published
      });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/sections/:sectionType", validateBody(websiteSectionUpdateSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const section = await updateWebsiteSection(
        businessId,
        param(req, "sectionType"),
        req.body,
        req.auth!.userId
      );
      res.json(section);
    } catch (error) {
      next(error);
    }
  });

  router.post("/sections/reorder", validateBody(websiteSectionsReorderSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const document = await applyWebsitePatches(
        businessId,
        req.auth!.userId,
        {
          patches: [{ op: "reorderSections", order: req.body.order }],
          summary: "Manual section reorder"
        },
        { source: "manual_edit" }
      );
      res.json(document);
    } catch (error) {
      next(error);
    }
  });

  router.post("/patches", async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      const document = await applyWebsitePatches(businessId, req.auth!.userId, req.body, {
        source: "manual_edit"
      });
      res.json(document);
    } catch (error) {
      next(error);
    }
  });

  router.get("/revisions", async (req, res, next) => {
    try {
      const revisions = await listWebsiteRevisions(param(req, "businessId"));
      res.json(revisions);
    } catch (error) {
      next(error);
    }
  });

  router.post("/revisions/:revisionId/restore", async (req, res, next) => {
    try {
      const document = await restoreWebsiteRevision(
        param(req, "businessId"),
        param(req, "revisionId"),
        req.auth!.userId
      );
      res.json(document);
    } catch (error) {
      next(error);
    }
  });

  router.post("/publish", validateBody(websitePublishSchema), async (req, res, next) => {
    try {
      const businessId = param(req, "businessId");
      if (req.body.publish) {
        await saveWebsiteRevision({
          businessId,
          source: "publish",
          label: "Published snapshot",
          createdBy: req.auth!.userId
        });
      }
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
      const document = await getWebsiteDocument(businessId, { includeDisabledSections: true });
      res.json({ ...document, businessRecord: business });
    } catch (error) {
      next(error);
    }
  });

  return router;
}

export async function getPublicSite(businessId: string) {
  return getWebsiteDocument(businessId, { includeDisabledSections: false });
}
