// Built on the server in app/(shell)/layout.tsx. Plain functions, not in a
// "use client" module, so server code can call them.
import type { UserData } from "@/app/(shell)/type";

/** Firebase ID token claims, as TernSecure's `auth()` returns them. */
type TokenClaims = Record<string, unknown> | null | undefined;

function stringClaim(claims: TokenClaims, key: string): string | undefined {
  const value = claims?.[key];
  return typeof value === "string" && value !== "" ? value : undefined;
}

/**
 * The signed-in user as the calls and chat UI expects it, from the verified
 * session (was the client user in dev-vogat-v1's app/v0). On an org host the
 * browser has no Firebase user, only the session cookie, so the client
 * `useAuth().user` is null there.
 */
export function userDataFromSession(userId: string, claims: TokenClaims): UserData {
  const email = stringClaim(claims, "email") ?? "";
  return {
    id: "me",
    name: stringClaim(claims, "name") ?? (email ? email.split("@")[0] : userId.substring(0, 8)),
    email,
    uid: userId,
    avatar: stringClaim(claims, "picture") ?? "",
    phoneNumber: stringClaim(claims, "phone_number") ?? "",
  };
}
