import { auth } from "@tern-secure/nextjs/server";
import { requireCurrentOrg } from "@/lib/org";
import { AppProviders } from "@/app/(app)/providers/AppProviders";
import { userDataFromSession } from "@/app/(app)/user-data";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Only on an org host, like /admin.
  const [, { userId, sessionClaims, redirectToSignIn }] = await Promise.all([
    requireCurrentOrg(),
    auth(),
  ]);

  if (!userId) return redirectToSignIn();

  return (
    <AppProviders userData={userDataFromSession(userId, sessionClaims)}>
      {children}
    </AppProviders>
  );
}
