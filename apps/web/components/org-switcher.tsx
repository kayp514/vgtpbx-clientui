"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { ROOT_DOMAIN, orgOrigin } from "@/lib/hosts";
import type { ShellOrg } from "@/components/app-shell";

interface OrgSwitcherProps {
  currentOrg: ShellOrg;
  orgs: ShellOrg[];
  port?: string;
}

/**
 * Shows the current organization and lists the organizations the user belongs
 * to. Each one lives on its own host, `<portalName>.<ROOT_DOMAIN>`, so
 * switching is a full navigation to that host (VGT-75).
 */
export function OrgSwitcher({ currentOrg, orgs, port }: OrgSwitcherProps) {
  const { isMobile } = useSidebar();

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <OrgMark name={currentOrg.portalName} />
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {currentOrg.portalName}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {currentOrg.portalName}.{ROOT_DOMAIN}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto" aria-hidden="true" />
              <span className="sr-only">Switch organization</span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuLabel className="text-xs text-muted-foreground">
              Organizations
            </DropdownMenuLabel>
            <DropdownMenuGroup>
              {orgs.map((org) => {
                const isCurrent = org.id === currentOrg.id;
                return (
                  <DropdownMenuItem key={org.id} asChild>
                    {/* Another host: a full page load, not a client-side Link. */}
                    <a
                      href={`${orgOrigin(org.portalName, port)}/admin`}
                      aria-current={isCurrent ? "true" : undefined}
                    >
                      <OrgMark name={org.portalName} size="sm" />
                      <span className="truncate">{org.portalName}</span>
                      {isCurrent && (
                        <Check
                          className="ml-auto"
                          aria-label="Current organization"
                        />
                      )}
                    </a>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function OrgMark({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  return (
    <span
      aria-hidden="true"
      className={
        size === "md"
          ? "flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold uppercase text-primary-foreground"
          : "flex size-6 shrink-0 items-center justify-center rounded-md border text-xs font-semibold uppercase"
      }
    >
      {name.charAt(0)}
    </span>
  );
}
