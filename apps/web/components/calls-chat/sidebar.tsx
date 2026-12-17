"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Bell, MessageCircle, Phone, Settings2, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CHAT_ENABLED } from "@/lib/flags";
import { ADMIN_HOME } from "@/lib/navigation";
import { tabFromParam, type ShellTab } from "@/components/calls-chat/shell-tabs";

type RailItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  isActive: boolean;
  disabled?: boolean;
  prefetch?: boolean;
};

function RailLink({ item }: { item: RailItem }) {
  const Icon = item.icon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {item.disabled ? (
          // A disabled button gets no pointer events; the span keeps the tooltip.
          <span tabIndex={0} className="rounded-md">
            <Button variant="ghost" size="icon-lg" disabled aria-label={item.name}>
              <Icon aria-hidden="true" />
            </Button>
          </span>
        ) : (
          <Button
            asChild
            variant={item.isActive ? "secondary" : "ghost"}
            size="icon-lg"
          >
            <Link
              href={item.href}
              prefetch={item.prefetch}
              aria-label={item.name}
              aria-current={item.isActive ? "page" : undefined}
            >
              <Icon aria-hidden="true" />
            </Link>
          </Button>
        )}
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={6}>
        {item.disabled ? `${item.name} · Soon` : item.name}
      </TooltipContent>
    </Tooltip>
  );
}

const tabs: { id: ShellTab; name: string; icon: LucideIcon; disabled?: boolean }[] = [
  { id: "chat", name: "Chat", icon: MessageCircle, disabled: !CHAT_ENABLED },
  { id: "calls", name: "Calls", icon: Phone },
  { id: "notifications", name: "Notifications", icon: Bell },
];

/**
 * Icon rail of the shell (VGT-114). Every item is a link, so tabs live in the
 * URL (`/?tab=`) and moving between `/` and `/admin` is a soft navigation.
 */
export function AppSideBar({ showAdmin }: { showAdmin: boolean }) {
  const pathname = usePathname();
  const activeTab = tabFromParam(useSearchParams().get("tab"));
  const onAppRoot = pathname === "/";
  const onAdmin = pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`);

  return (
    <TooltipProvider>
      <nav
        aria-label="App"
        className="flex h-full w-full flex-col items-center gap-2 border-r bg-muted py-4"
      >
        {tabs.map((tab) => (
          <RailLink
            key={tab.id}
            item={{
              name: tab.name,
              href: tab.id === "calls" ? "/" : `/?tab=${tab.id}`,
              icon: tab.icon,
              isActive: onAppRoot && activeTab === tab.id,
              disabled: tab.disabled,
            }}
          />
        ))}
        {showAdmin && (
          <>
            <Separator className="my-1 w-8" />
            <RailLink
              item={{
                name: "Admin",
                href: ADMIN_HOME,
                icon: Settings2,
                isActive: onAdmin,
                // A member on `/` must not load admin route chunks.
                prefetch: false,
              }}
            />
          </>
        )}
      </nav>
    </TooltipProvider>
  );
}
