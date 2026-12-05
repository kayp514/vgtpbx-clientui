import prisma from "@vgtpbx/db";
import type { ResolvedOrg } from "@/lib/org-header";

/**
 * Finds an organization by its web label (`pbx_domains.portalName`). Used by the
 * proxy only. Never look an organization up by `pbx_domains.name` from web code:
 * that is the SIP domain (VGT-14).
 */
export async function findOrgByPortalName(
  portalName: string,
): Promise<ResolvedOrg | null> {
  const row = await prisma.pbx_domains.findUnique({
    where: { portalName },
    select: {
      id: true,
      name: true,
      portalName: true,
      firebaseTenantId: true,
      disabled: true,
    },
  });
  if (!row || !row.portalName) return null;
  return { ...row, portalName: row.portalName };
}
