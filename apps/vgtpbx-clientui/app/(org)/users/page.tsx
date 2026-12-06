import { UsersClient } from "@/components/users-client";
import { listUsersByDomainId } from "@/lib/db/queries_v2";
import { requireCurrentOrg } from "@/lib/org";
import { auth } from "@tern-secure/nextjs/server";
import type { AuthUsers } from "@/lib/db/types";

export default async function UsersPage() {
  const org = await requireCurrentOrg();
  const { userId, redirectToSignIn, require } = await auth();

  if ((require({ admin: true }), !userId)) {
    // Fallback only: the proxy already redirects signed-out requests with the
    // org's sign-in URL (`org_id`, VGT-56). `auth().redirectToSignIn()` uses the
    // static NEXT_PUBLIC_SIGN_IN_URL and drops `org_id` (spike section 6.7).
    return redirectToSignIn();
  }

  const domainUsers = await listUsersByDomainId(org.id);

  // TODO(VGT-32): build this list from pbx_users plus Firebase profile data
  // (name, photo) and the role in pbx_users.groupId. Until then only the
  // fields stored in pbx_users are shown, and pending rows with no Firebase
  // account are left out.
  const users: AuthUsers[] = domainUsers
    .filter((user) => user.firebaseUid !== null)
    .map((user) => ({
      uid: user.firebaseUid!,
      displayName: user.username,
      email: user.email,
      firstName: "",
      lastName: "",
      phoneNumber: null,
      disabled: user.status === "disabled",
      isAdmin: false,
      isStaff: false,
      isSuperuser: false,
    }));

  return <UsersClient data={users} />;
}
