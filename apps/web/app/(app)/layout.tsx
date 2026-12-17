import { requireCurrentOrg } from "@/lib/org";
import { AppProviders } from "@/app/(app)/providers/AppProviders";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Only on an org host, like /admin.
  await requireCurrentOrg();

  return <AppProviders>{children}</AppProviders>;
}
