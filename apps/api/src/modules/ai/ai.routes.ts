import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { requireBusinessMembership } from "../../middleware/tenant-auth.js";
import {
  applyAssistantPatches,
  applyOnboardingExtraction,
  processAssistantMessage,
  processOnboardingMessage
} from "./ai.service.js";
import { param } from "../../lib/params.js";

export function createAiRouter(): Router {
  const router = Router({ mergeParams: true });

  router.use(requireAuth, requireBusinessMembership());

  router.post("/onboarding/chat", async (req, res, next) => {
    try {
      const result = await processOnboardingMessage(param(req, "businessId"), req.auth!.userId, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.post("/onboarding/apply", async (req, res, next) => {
    try {
      const document = await applyOnboardingExtraction(param(req, "businessId"), req.auth!.userId, req.body);
      res.json(document);
    } catch (error) {
      next(error);
    }
  });

  router.post("/assistant/chat", async (req, res, next) => {
    try {
      const result = await processAssistantMessage(param(req, "businessId"), req.auth!.userId, req.body);
      res.json(result);
    } catch (error) {
      next(error);
    }
  });

  router.post("/assistant/apply", async (req, res, next) => {
    try {
      const document = await applyAssistantPatches(param(req, "businessId"), req.auth!.userId, req.body);
      res.json(document);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
