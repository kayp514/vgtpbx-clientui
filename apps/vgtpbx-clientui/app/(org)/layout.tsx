import { requireCurrentOrg } from "@/lib/org";
import { DashboardLayout } from "@/components/dashboard-layout";
import { ThemeProvider } from "@/components/theme-provider";
import { ProvisioningProvider } from "@/ctx/ProvisionCtxProvider";
import { Toaster } from "@/components/ui/sonner";

interface LayoutProps {
  children: React.ReactNode;
}

export default async function Layout({ children }: LayoutProps) {
  // The proxy resolved the organization from the host (VGT-14). On a host that
  // is not an organization (the bare root domain), these pages are not found.
  await requireCurrentOrg();

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <ProvisioningProvider>
        <DashboardLayout>
          {children}
          <Toaster position="top-center" />
        </DashboardLayout>
      </ProvisioningProvider>
    </ThemeProvider>
  );
}
