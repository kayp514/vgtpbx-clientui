import "server-only";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ORG_HEADER, decodeOrg, type ResolvedOrg } from "@/lib/org-header";

export type { ResolvedOrg };

/**
 * The organization the proxy resolved from the host, or `null` on a host that
 * is not an organization (the bare root domain). No database lookup.
 */
export async function getCurrentOrg(): Promise<ResolvedOrg | null> {
  return decodeOrg((await headers()).get(ORG_HEADER));
}

/** Like `getCurrentOrg`, but shows the not-found page when there is none. */
export async function requireCurrentOrg(): Promise<ResolvedOrg> {
  const org = await getCurrentOrg();
  if (!org) notFound();
  return org;
}
