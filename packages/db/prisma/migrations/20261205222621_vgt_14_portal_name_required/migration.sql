-- VGT-14: portalName is the web label the proxy routes on. A row without it
-- cannot be reached on the web. Fill existing rows first
-- (packages/db/scripts/vgt-14-org-identifiers.ts), or this statement fails.

-- AlterTable
ALTER TABLE "pbx_domains" ALTER COLUMN "portalName" SET NOT NULL;
