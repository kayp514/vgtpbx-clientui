"use client";

import Link from "next/link";
import { Bell, MessageCircle, Phone, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHAT_ENABLED } from "@/lib/flags";
import { ADMIN_HOME } from "@/lib/navigation";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AppSideBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const navigation = [
  ...(CHAT_ENABLED ? [{ name: "Chat", id: "chat", icon: MessageCircle }] : []),
  { name: "Calls", id: "calls", icon: Phone },
  { name: "Notifications", id: "notifications", icon: Bell },
];

const itemClass =
  "relative flex size-12 items-center justify-center rounded-xl border border-transparent bg-background/80 text-muted-foreground shadow-xs transition-all duration-200 ease-in-out hover:scale-105 hover:bg-accent hover:text-accent-foreground";

export function AppSideBar({ activeTab, setActiveTab }: AppSideBarProps) {
  return (
    <TooltipProvider>
      <nav
        aria-label="App"
        className="flex h-full w-full flex-col items-center border-r border-border/40 bg-muted py-4"
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          {navigation.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      itemClass,
                      isActive && "border-primary/30 bg-primary/10 text-primary shadow-md",
                    )}
                  >
                    {isActive && (
                      <span className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-background bg-primary" />
                    )}
                    <item.icon
                      aria-hidden="true"
                      className={cn("size-6 transition-all", isActive && "scale-110")}
                    />
                    <span className="sr-only">{item.name}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={6} className="font-medium">
                  {item.name}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
        {/* Shown to everyone for now; the admin guard (VGT-93) hides it. */}
        <div className="mt-auto">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link href={ADMIN_HOME} className={itemClass}>
                <Settings2 aria-hidden="true" className="size-6" />
                <span className="sr-only">Admin</span>
              </Link>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={6} className="font-medium">
              Admin
            </TooltipContent>
          </Tooltip>
        </div>
      </nav>
    </TooltipProvider>
  );
}
