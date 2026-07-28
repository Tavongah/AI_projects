-- Website document architecture: layout/hero variants + revision history

DO $$ BEGIN
  CREATE TYPE "LayoutFamily" AS ENUM ('CLASSIC', 'EDITORIAL', 'BOLD_SPLIT', 'MINIMAL_STACK');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE "HeroVariant" AS ENUM ('CENTERED', 'SPLIT', 'OVERLAY', 'MINIMAL');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

ALTER TABLE "Business"
  ADD COLUMN IF NOT EXISTS "layoutFamily" "LayoutFamily" NOT NULL DEFAULT 'CLASSIC',
  ADD COLUMN IF NOT EXISTS "heroVariant" "HeroVariant" NOT NULL DEFAULT 'CENTERED';

CREATE TABLE IF NOT EXISTS "WebsiteRevision" (
  "id" TEXT NOT NULL,
  "businessId" TEXT NOT NULL,
  "source" TEXT NOT NULL,
  "label" TEXT,
  "snapshot" JSONB NOT NULL,
  "createdBy" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WebsiteRevision_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "WebsiteRevision_businessId_createdAt_idx"
  ON "WebsiteRevision"("businessId", "createdAt");

DO $$ BEGIN
  ALTER TABLE "WebsiteRevision"
    ADD CONSTRAINT "WebsiteRevision_businessId_fkey"
    FOREIGN KEY ("businessId") REFERENCES "Business"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;
