// Data the app shell (VGT-75) needs, built on the server in app/(org)/layout.tsx.
// Plain functions, not in a "use client" module, so server code can call them.

export type ShellOrg = { id: string; portalName: string };

export type ShellUser = {
  name: string;
  email: string;
  picture: string | null;
};

/** Firebase ID token claims, as TernSecure's `auth()` returns them. */
type TokenClaims = Record<string, unknown> | null | undefined;

function stringClaim(claims: TokenClaims, key: string): string | undefined {
  const value = claims?.[key];
  return typeof value === "string" && value !== "" ? value : undefined;
}

/** The signed-in user's name, email and photo from the token claims. */
export function toShellUser(claims: TokenClaims): ShellUser {
  const email = stringClaim(claims, "email");
  return {
    name: stringClaim(claims, "name") ?? email ?? "User",
    email: email ?? "",
    picture: stringClaim(claims, "picture") ?? null,
  };
}

/** The user's organizations, with the current one added when it is missing. */
export function withCurrentOrg(
  memberships: ShellOrg[],
  current: ShellOrg,
): ShellOrg[] {
  return memberships.some((org) => org.id === current.id)
    ? memberships
    : [{ id: current.id, portalName: current.portalName }, ...memberships];
}
