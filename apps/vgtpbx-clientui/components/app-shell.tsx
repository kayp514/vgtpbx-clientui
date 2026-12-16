"use client";

import type { ReactNode } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Header } from "@/components/dashboard-header";
import type { ShellOrg, ShellUser } from "@/lib/shell";

export type { ShellOrg, ShellUser };

interface AppShellProps {
  children: ReactNode;
  currentOrg: ShellOrg;
  orgs: ShellOrg[];
  /** Development port of the current host, kept when switching organizations. */
  port?: string;
  user: ShellUser | null;
  defaultOpen: boolean;
}

export function AppShell({
  children,
  currentOrg,
  orgs,
  port,
  user,
  defaultOpen,
}: AppShellProps) {
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:shadow-md focus:ring-2 focus:ring-ring"
      >
        Skip to content
      </a>
      <AppSidebar currentOrg={currentOrg} orgs={orgs} port={port} />
      <SidebarInset className="min-w-0">
        <Header user={user} />
        <div
          id="main-content"
          tabIndex={-1}
          className="container mx-auto max-w-7xl px-4 py-6 outline-none md:px-6 lg:px-8"
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
