import { requireCurrentOrg } from "@/lib/org";
import { DashboardLayout } from "@/components/dashboard-layout";
import { ThemeProvider } from "@/components/theme-provider";
import { ProvisioningProvider } from "@/ctx/ProvisionCtxProvider";
import { Toaster } from "@/components/ui/sonner";

interface LayoutProps {
  children: React.ReactNode;
}

export default async function Layout({ children }: LayoutProps) {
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
