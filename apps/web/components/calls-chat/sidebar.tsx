"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, MessageCircle, Phone, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CHAT_ENABLED } from "@/lib/flags";
import { ADMIN_HOME } from "@/lib/navigation";
import { useShell, type ShellTab } from "@/components/calls-chat/call-shell";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const tabs: { name: string; id: ShellTab; icon: React.ElementType }[] = [
  ...(CHAT_ENABLED ? [{ name: "Chat", id: "chat" as const, icon: MessageCircle }] : []),
  { name: "Calls", id: "calls", icon: Phone },
  { name: "Notifications", id: "notifications", icon: Bell },
];

const itemClass =
  "relative flex size-12 items-center justify-center rounded-xl border border-transparent bg-background/80 text-muted-foreground shadow-xs transition-all duration-200 ease-in-out hover:scale-105 hover:bg-accent hover:text-accent-foreground";
const activeClass = "border-primary/30 bg-primary/10 text-primary shadow-md";

function ActiveDot() {
  return (
    <span className="absolute -top-1 -right-1 size-2.5 rounded-full border-2 border-background bg-primary" />
  );
}

/** Icon rail of the shell. Tabs switch by state on `/`; elsewhere they link back to `/`. */
export function AppSideBar({ showAdmin }: { showAdmin: boolean }) {
  const pathname = usePathname();
  const { activeTab, setActiveTab } = useShell();
  const onAppRoot = pathname === "/";
  const onAdmin = pathname === ADMIN_HOME || pathname.startsWith(`${ADMIN_HOME}/`);

  return (
    <TooltipProvider>
      <nav
        aria-label="App"
        className="flex h-full w-full flex-col items-center border-r border-border/40 bg-muted py-4"
      >
        <div className="flex flex-col items-center justify-center space-y-4">
          {tabs.map((item) => {
            const isActive = onAppRoot && activeTab === item.id;
            const content = (
              <>
                {isActive && <ActiveDot />}
                <item.icon
                  aria-hidden="true"
                  className={cn("size-6 transition-all", isActive && "scale-110")}
                />
                <span className="sr-only">{item.name}</span>
              </>
            );
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  {onAppRoot ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(itemClass, isActive && activeClass)}
                    >
                      {content}
                    </button>
                  ) : (
                    <Link href="/" onClick={() => setActiveTab(item.id)} className={itemClass}>
                      {content}
                    </Link>
                  )}
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={6} className="font-medium">
                  {item.name}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
        {showAdmin && (
          <div className="mt-auto">
            <Tooltip>
              <TooltipTrigger asChild>
                {/* No prefetch: a member on `/` must not load admin route chunks. */}
                <Link
                  href={ADMIN_HOME}
                  prefetch={false}
                  aria-current={onAdmin ? "page" : undefined}
                  className={cn(itemClass, onAdmin && activeClass)}
                >
                  {onAdmin && <ActiveDot />}
                  <Settings2 aria-hidden="true" className="size-6" />
                  <span className="sr-only">Admin</span>
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" sideOffset={6} className="font-medium">
                Admin
              </TooltipContent>
            </Tooltip>
          </div>
        )}
      </nav>
    </TooltipProvider>
  );
}
