import type { AccountStatus, UserRole, BusinessMembershipRole } from "@prisma/client";

declare global {
  namespace Express {
    interface AuthContext {
      userId: string;
      roles: UserRole[];
      accountStatus: AccountStatus;
      defaultRole: UserRole;
    }

    interface TenantContext {
      businessId: string;
      slug: string;
      name: string;
      websiteStatus: string;
      branding: {
        primaryColor: string;
        secondaryColor: string;
        logoUrl: string | null;
        themeId: string;
      };
    }

    interface BusinessAccessContext {
      businessId: string;
      role: BusinessMembershipRole;
    }

    interface Request {
      auth?: AuthContext;
      tenant?: TenantContext;
      businessAccess?: BusinessAccessContext;
      businessClient?: { id: string; businessId: string; userId: string };
    }
  }
}

export {};
