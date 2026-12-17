import { cookies, headers } from "next/headers";
import { auth } from "@tern-secure/nextjs/server";
import { requireCurrentOrg } from "@/lib/org";
import { listOrgsForUser } from "@/lib/db/queries_v2";
import { hostPort } from "@/lib/hosts";
import { toShellUser, withCurrentOrg } from "@/lib/shell";
import { AppShell } from "@/components/app-shell";
import { ThemeProvider } from "@/components/theme-provider";
import { ProvisioningProvider } from "@/ctx/ProvisionCtxProvider";
import { Toaster } from "@/components/ui/sonner";

interface LayoutProps {
  children: React.ReactNode;
}

export default async function Layout({ children }: LayoutProps) {
  const [org, { userId, sessionClaims }] = await Promise.all([
    requireCurrentOrg(),
    auth(),
  ]);

  const [memberships, headerList, cookieStore] = await Promise.all([
    userId ? listOrgsForUser(userId) : Promise.resolve([]),
    headers(),
    cookies(),
  ]);

  const currentOrg = { id: org.id, portalName: org.portalName };
  const user = userId ? toShellUser(sessionClaims) : null;
  const orgs = withCurrentOrg(memberships, currentOrg);
  const port = hostPort(headerList.get("host"));
  const sidebarOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <ProvisioningProvider>
        <AppShell
          currentOrg={currentOrg}
          orgs={orgs}
          port={port}
          user={user}
          defaultOpen={sidebarOpen}
        >
          {children}
        </AppShell>
        <Toaster position="top-center" />
      </ProvisioningProvider>
    </ThemeProvider>
  );
}
