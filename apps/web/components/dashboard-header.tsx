"use client";

import { useState } from "react";
import { BreadcrumbNav } from "@/components/breadcrumb-nav";
import { cn } from "@/lib/utils";
import { ModeToggle } from "@/components/mode-toggle";
import { ProvisioningStatusIndicatorNew } from "./provisioning-status-indicator-new";
import {
  FlushCacheButton,
  ReloadAclButton,
  ReloadXmlButton,
  RefreshButton,
} from "@/components/switch-control-button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserMenu } from "@/components/user-menu";
import type { ShellUser } from "@/components/app-shell";
import { toast } from "sonner";

interface HeaderProps {
  className?: string;
  user: ShellUser | null;
}

type ActionType = "flushCache" | "reloadAcl" | "reloadXml" | "refresh";

export function Header({ className, user }: HeaderProps) {
  const [isLoading, setIsLoading] = useState({
    flushCache: false,
    reloadAcl: false,
    reloadXml: false,
    refresh: false,
  });

  const handleAction = async (action: ActionType) => {
    setIsLoading((prev) => ({ ...prev, [action]: true }));

    try {
      // Simulate API call - replace with actual implementation
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const messages = {
        flushCache: "Cache flushed successfully",
        reloadAcl: "ACL reloaded successfully",
        reloadXml: "XML configuration reloaded successfully",
        refresh: "Data refreshed successfully",
      };

      toast.success(messages[action]);
    } catch (error) {
      toast.error(
        `Failed to ${action.replace(/([A-Z])/g, " $1").toLowerCase()}`
      );
    } finally {
      setIsLoading((prev) => ({ ...prev, [action]: false }));
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        className
      )}
    >
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />

      <div className="flex min-w-0 flex-1 items-center">
        <BreadcrumbNav />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ProvisioningStatusIndicatorNew />

        {/* Switch actions: desktop only, the header has no room on a phone. */}
        <div className="hidden items-center gap-2 md:flex">
          <Separator orientation="vertical" className="data-[orientation=vertical]:h-6" />
          <FlushCacheButton
            isLoading={isLoading.flushCache}
            onClick={() => handleAction("flushCache")}
          />
          <ReloadAclButton
            isLoading={isLoading.reloadAcl}
            onClick={() => handleAction("reloadAcl")}
          />
          <ReloadXmlButton
            isLoading={isLoading.reloadXml}
            onClick={() => handleAction("reloadXml")}
          />
          <RefreshButton
            isLoading={isLoading.refresh}
            onClick={() => handleAction("refresh")}
          />
          <Separator orientation="vertical" className="data-[orientation=vertical]:h-6" />
        </div>

        <ModeToggle />
        {user && <UserMenu user={user} />}
      </div>
    </header>
  );
}
