import type { TernSecureUser } from "@tern-secure/nextjs";
import type { UserData } from "@/app/(app)/type";

/** The signed-in user as the calls and chat UI expects it (was app/v0 in dev-vogat-v1). */
export function toUserData(user: TernSecureUser): UserData {
  return {
    id: "me",
    name:
      user.displayName ||
      (user.email ? user.email.split("@")[0] : user.uid.substring(0, 8)),
    email: user.email || "",
    uid: user.uid,
    avatar: user.photoURL || "",
    phoneNumber: user.phoneNumber || "",
  };
}
