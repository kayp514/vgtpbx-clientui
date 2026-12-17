"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { OrgSwitcher } from "@/components/org-switcher";
import { NavMain } from "@/components/nav-main";
import type { ShellOrg } from "@/components/app-shell";

interface AppSidebarProps {
  currentOrg: ShellOrg;
  orgs: ShellOrg[];
  port?: string;
}

export function AppSidebar({ currentOrg, orgs, port }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" className="md:left-16">
      <SidebarHeader>
        <OrgSwitcher currentOrg={currentOrg} orgs={orgs} port={port} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
