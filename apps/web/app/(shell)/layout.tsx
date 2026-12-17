import { auth } from "@tern-secure/nextjs/server";
import { requireCurrentOrg } from "@/lib/org";
import { AppProviders } from "@/app/(shell)/providers/AppProviders";
import { userDataFromSession } from "@/app/(shell)/user-data";
import { CallShell } from "@/components/calls-chat/call-shell";

export default async function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [, { userId, sessionClaims, redirectToSignIn }] = await Promise.all([
    requireCurrentOrg(),
    auth(),
  ]);

  if (!userId) return redirectToSignIn();

  const userData = userDataFromSession(userId, sessionClaims);
  // Everyone sees Admin until the admin guard decides it here (VGT-93).
  const showAdmin = true;

  return (
    <AppProviders userData={userData}>
      <CallShell userData={userData} showAdmin={showAdmin}>
        {children}
      </CallShell>
    </AppProviders>
  );
}
