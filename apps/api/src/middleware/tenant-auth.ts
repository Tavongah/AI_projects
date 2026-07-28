import type { NextFunction, Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { BusinessMembershipRole, UserRole } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { AppError } from "../lib/errors.js";
import { param } from "../lib/params.js";

export async function assertBusinessAccess(
  userId: string,
  businessId: string,
  allowedRoles: BusinessMembershipRole[] = [
    BusinessMembershipRole.OWNER,
    BusinessMembershipRole.MANAGER,
    BusinessMembershipRole.SCHEDULER,
    BusinessMembershipRole.RECEPTIONIST
  ]
): Promise<{ businessId: string; role: BusinessMembershipRole }> {
  const membership = await prisma.businessMembership.findUnique({
    where: { businessId_userId: { businessId, userId } }
  });

  if (!membership || !allowedRoles.includes(membership.role)) {
    throw new AppError("FORBIDDEN", 403, "FORBIDDEN", {
      message: "You do not have access to this business."
    });
  }

  return { businessId, role: membership.role };
}

export async function assertBusinessOwner(userId: string, businessId: string) {
  return assertBusinessAccess(userId, businessId, [BusinessMembershipRole.OWNER]);
}

export async function assertBusinessClient(userId: string, businessId: string) {
  const client = await prisma.businessClient.findUnique({
    where: { businessId_userId: { businessId, userId } }
  });

  if (!client || !client.isActive) {
    throw new AppError("FORBIDDEN", 403, "FORBIDDEN", {
      message: "You are not a client of this business."
    });
  }

  return client;
}

export function requirePlatformAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.auth?.roles.some((r) => r === UserRole.PLATFORM_ADMIN || r === UserRole.ADMIN)) {
    res.status(403).json({ error: "FORBIDDEN" });
    return;
  }
  next();
}

export function requireBusinessOwner() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) {
        res.status(401).json({ error: "AUTH_REQUIRED" });
        return;
      }

      const businessId = param(req, "businessId");

      const access = await assertBusinessOwner(req.auth.userId, businessId);
      req.businessAccess = access;
      next();
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ error: error.code, message: error.message });
        return;
      }
      next(error);
    }
  };
}

export function requireBusinessMembership(
  roles: BusinessMembershipRole[] = [
    BusinessMembershipRole.OWNER,
    BusinessMembershipRole.MANAGER,
    BusinessMembershipRole.SCHEDULER,
    BusinessMembershipRole.RECEPTIONIST
  ]
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) {
        res.status(401).json({ error: "AUTH_REQUIRED" });
        return;
      }

      const businessId = param(req, "businessId");

      const access = await assertBusinessAccess(req.auth.userId, businessId, roles);
      req.businessAccess = access;
      next();
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ error: error.code, message: error.message });
        return;
      }
      next(error);
    }
  };
}

export function requireBusinessClient() {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.auth) {
        res.status(401).json({ error: "AUTH_REQUIRED" });
        return;
      }

      const businessId =
        req.tenant?.businessId ??
        (typeof req.params.businessId === "string" ? req.params.businessId : undefined);
      if (!businessId) {
        res.status(400).json({ error: "BUSINESS_ID_REQUIRED" });
        return;
      }

      const client = await assertBusinessClient(req.auth.userId, businessId);
      req.businessClient = client;
      next();
    } catch (error) {
      if (error instanceof AppError) {
        res.status(error.statusCode).json({ error: error.code, message: error.message });
        return;
      }
      next(error);
    }
  };
}

export async function writeAuditLog(input: {
  actorId?: string;
  businessId?: string;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: input.actorId,
      businessId: input.businessId,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId,
      metadata: input.metadata ? (input.metadata as Prisma.InputJsonValue) : undefined
    }
  });
}
