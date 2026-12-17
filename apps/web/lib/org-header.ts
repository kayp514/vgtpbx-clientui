// The organization resolved by the proxy travels to server components and
// server actions in one request header (VGT-14). The proxy always overwrites or
// removes it, so a value sent by the client is never trusted.

export const ORG_HEADER = "x-vgt-org";

/** The `pbx_domains` row the proxy resolved from the host. */
export type ResolvedOrg = {
  id: string;
  /** SIP domain. Web code must not use it to find or scope the organization. */
  name: string;
  /** Web label: the host is `<portalName>.<ROOT_DOMAIN>`. */
  portalName: string;
  firebaseTenantId: string;
  disabled: boolean;
};

export function encodeOrg(org: ResolvedOrg): string {
  return encodeURIComponent(JSON.stringify(org));
}

export function decodeOrg(value: string | null): ResolvedOrg | null {
  if (!value) return null;
  try {
    return JSON.parse(decodeURIComponent(value)) as ResolvedOrg;
  } catch {
    return null;
  }
}
