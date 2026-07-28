import cors from "cors";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { env, resolveCorsOrigin } from "./config/env.js";
import { redis } from "./config/redis.js";
import { mapErrorToResponse } from "./lib/errors.js";
import { getHealthStatus } from "./lib/health.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { pushRouter } from "./modules/notifications/push.routes.js";
import { platformRouter } from "./modules/platform/platform.routes.js";
import { publicRouter } from "./modules/public/public.routes.js";
import { resolveTenant } from "./middleware/tenant-resolver.js";

export function createApp() {
  const app = express();

  if (env.TRUST_PROXY) {
    app.set("trust proxy", 1);
  }

  app.use(helmet());

  const corsOrigin = resolveCorsOrigin();
  app.use(
    cors({
      origin: corsOrigin,
      credentials: true
    })
  );

  app.use(express.json({ limit: "15mb" }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, uptime: process.uptime(), timestamp: new Date().toISOString() });
  });

  app.get("/", (_req, res) => {
    res.json({
      name: "DUTS Platform API",
      version: "0.4.0",
      product: "ai-website-business-app-platform",
      health: "/health",
      ready: "/ready"
    });
  });

  app.get("/ready", async (_req, res) => {
    const health = await getHealthStatus();
    if (!health.ok) {
      res.status(503).json({ ready: false, checks: health.checks });
      return;
    }
    res.json({ ready: true, checks: health.checks });
  });

  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: env.NODE_ENV === "production" ? 120 : 300,
      standardHeaders: true,
      legacyHeaders: false,
      store: new RedisStore({
        sendCommand: (command: string, ...args: string[]) => redis.call(command, ...args) as Promise<number>
      })
    })
  );

  app.use(resolveTenant);

  app.use("/v1/platform", platformRouter);
  app.use("/v1/public", publicRouter);
  app.use("/v1/auth", authRouter);
  app.use("/v1/push", pushRouter);

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    const { status, body } = mapErrorToResponse(error);
    if (status >= 500) {
      console.error(error);
    }
    res.status(status).json(body);
  };

  app.use(errorHandler);

  return app;
}
